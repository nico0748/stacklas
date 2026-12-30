---
can:
  - { text: レコードが保存されるたびに、関連するレコードの集計値を自動でそろえられる, see: 未解決の問い合わせ件数を数えるトリガー }
  - { text: 外部のシステムから取り込んだデータを、Salesforce のレコードへ反映できる, see: 倉庫の在庫を取り込むジョブとテスト }
  - { text: 何百万件ものレコードを、上限にかからない大きさに分けて夜間に処理できる, see: Batch で大量のレコードを分けて処理する }
  - { text: Salesforce の画面に、自社の業務に合わせたボタンや一覧を足せる, see: LWC の画面から Apex を呼ぶ }
  - { text: コードを書かない担当者がフローやエージェントで使える部品を作れる, see: Flow から呼べる部品を作る }
checked: Apex は Salesforce の組織でしか動かないため、実行していない。apex-ls 6.4 と API 68.0 の標準クラスの定義で名前と型を、prettier-plugin-apex 3.0（Salesforce 製の構文解析器）で構文を検査し、動きの説明は Apex 開発者ガイドで確かめた。Lightning Web Components の画面側だけは、sfdx-lwc-jest 8.0 で Apex を偽物に替えて実行した
note: API 68.0（Winter '27）が前提で、指定のない SOQL と DML は実行者の権限を確かめます。「匿名実行」と書いた例以外は、クラスやトリガーとしてデプロイします。
---

## この言語ならではの書き方

### SOQL で親子をたどって集計する

> `JOIN` を書かずに親の項目を読み、合計と件数をデータベースの側で出す。

匿名実行で動かせます。1 つ目は、今年受注した商談の金額を取引先の業種ごとに合計します。2 つ目は、進行中の商談がある取引先の担当者を、取引先の所有者の名前と一緒に取り出します。

```apex
for (AggregateResult row : [
    SELECT Account.Industry industry, COUNT(Id) deals, SUM(Amount) total
    FROM Opportunity
    WHERE IsWon = true AND CloseDate = THIS_YEAR
    GROUP BY Account.Industry
    HAVING SUM(Amount) > 1000000
    ORDER BY SUM(Amount) DESC
]) {
    Decimal total = (Decimal) row.get('total');      // 別名を文字列で指定する
    System.debug(row.get('industry') + ': ' + total + ' / ' + row.get('deals') + ' 件');
}

for (Contact c : [
    SELECT LastName, Account.Name, Account.Owner.Name
    FROM Contact
    WHERE AccountId IN (SELECT AccountId FROM Opportunity WHERE IsClosed = false)
]) {
    System.debug(c.LastName + ' / ' + c.Account.Name + ' / ' + c.Account.Owner.Name);
}
```

オブジェクトどうしの関係は、項目を定義したときに決まっています。そのため SOQL には `JOIN` の条件を書く場所がなく、`Account.Owner.Name` のように `.` で親をたどります。カスタムの参照項目 `Invoice__c` をたどるときは、`Invoice__r.Name` と末尾が `__r` に変わります。

`GROUP BY` の結果は決まった型のレコードにならないので、`AggregateResult` から別名で値を取り出してキャストします。合計はデータベースの側で済むので、レコードを Apex のメモリに載せずに済みます。ただし `SUM` で足した行は、1 回の処理で取り出せる 5 万行の上限に数えられます。

`SELECT` に書いていない項目を読むと、`null` ではなく実行時の例外になります。上の例で `c.Email` を読めば、`SObject row was retrieved via SOQL without querying the requested field: Contact.Email` というメッセージです。

### 処理のあいだだけ残る static 変数

> 自分の更新で同じトリガーがもう一度動いても、同じレコードを 2 度処理しないようにする。

```apex
public with sharing class CaseEscalation {
    private static Set<Id> handled = new Set<Id>();   // トランザクションが終わると消える

    // Case の after insert と after update のトリガーから呼ぶ
    public static void run(List<Case> cases) {
        List<Case> updates = new List<Case>();
        for (Case c : cases) {
            // add は、すでに入っていれば false を返す
            if (c.Priority == 'High' && !c.IsClosed && handled.add(c.Id)) {
                updates.add(new Case(Id = c.Id, Status = 'Escalated'));
            }
        }
        if (!updates.isEmpty()) {
            update updates;                 // ここで同じトリガーがもう一度動く
        }
    }
}
```

Java の `static` は、サーバーが動いているあいだ残り、全員で共有します。Apex の `static` は 1 回のトランザクションの中だけで有効で、画面の保存 1 回、ジョブ 1 回ごとに初期値から始まります。そのため、ほかのユーザーと混ざる心配はなく、「この処理の中ではもう済んだ」という印や、同じ SOQL を繰り返さないための置き場所に使えます。リクエストをまたいで値を残すには、プラットフォームキャッシュかレコードに保存します。

印を `Boolean` にすると、大量の更新で漏れが出ます。

```apex
private static Boolean done = false;

public static void run(List<Case> cases) {
    if (done) return;                       // 201 件目からは、ここで飛ばされる
    done = true;
    // …
}
```

トリガーは最大 200 件ずつに分けて呼ばれますが、`static` 変数はその間もリセットされません。上の `Set<Id>` のように、レコードごとに覚えます。

### 外部 ID を使った upsert

> ほかのシステムの番号だけを頼りに、作成か更新かを調べずにレコードをまとめて保存する。

匿名実行で動かせます。取引先と商談に、`ERP_Id__c` というテキスト項目を作り、「外部 ID」と「ユニーク」をオンにしておきます。

```apex
List<Account> accounts = new List<Account>{
    new Account(ERP_Id__c = 'C-001', Name = '山田商店'),
    new Account(ERP_Id__c = 'C-002', Name = '鈴木書店')
};
List<Database.UpsertResult> results =
    Database.upsert(accounts, Account.Fields.ERP_Id__c, false);
for (Database.UpsertResult r : results) {
    if (r.isSuccess()) {
        System.debug(r.getId() + (r.isCreated() ? ' を作成' : ' を更新'));
    } else {
        System.debug(r.getErrors()[0].getMessage());
    }
}

Opportunity deal = new Opportunity(
    ERP_Id__c = 'D-100',
    Name = '棚の入れ替え',
    StageName = 'Prospecting',
    CloseDate = Date.today().addDays(30)
);
deal.Account = new Account(ERP_Id__c = 'C-001');   // Id を調べずに親とつなげる
upsert deal ERP_Id__c;
```

`upsert` に項目を渡すと、その値が一致するレコードがなければ作成、1 件あれば更新になります。先に SOQL で有無を調べる必要がなく、同じデータを何度送っても二重に登録されません。連携が途中で失敗しても、最初からやり直せます。

`deal.Account` に入れたのは保存する取引先ではなく、「外部 ID が C-001 の取引先」という目印です。`AccountId` に Id を入れる代わりになります。その番号の取引先がなければ、商談の保存はエラーになります。

一致するレコードが 2 件以上あると、どちらも更新されずエラーになります。項目の「ユニーク」を必ずオンにしておきます。

### だれの権限で動くかを書き分ける

> 見えるレコードの範囲と、使える項目の範囲を、クラスと文のそれぞれに書いて決める。

`Audit_Log__c` は、テキスト項目 `Message__c` を持つ、記録用のカスタムオブジェクトです。

```apex
public with sharing class DealService {              // 実行した人に見えるレコードだけ
    public static void close(Id dealId) {
        List<Opportunity> deals = [
            SELECT Id, Name FROM Opportunity WHERE Id = :dealId WITH USER_MODE
        ];
        if (deals.isEmpty()) {
            throw new IllegalArgumentException('商談がないか、見る権限がありません');
        }
        deals[0].StageName = 'Closed Won';
        update as user deals;                        // 編集できない項目があれば例外
        new Logger().write(deals[0].Name + ' を受注にした');
    }

    private without sharing class Logger {           // ここだけ共有設定を外す
        public void write(String message) {
            insert as system new Audit_Log__c(Message__c = message);
        }
    }
}
```

権限は 2 つの軸に分かれています。`with sharing` と `without sharing` は、どのレコードが見えるかをクラスごとに決めます。`USER_MODE` / `as user` と `SYSTEM_MODE` / `as system` は、オブジェクトと項目の権限を確かめるかを文ごとに決めます。上の例では、記録用のオブジェクトを触る権限がないユーザーの操作でも、記録だけは残せます。内側のクラスは、外側の `with sharing` を引き継ぎません。

違反したときの現れ方も違います。共有設定で見えないレコードは、エラーにならず結果から抜け落ちます。権限のない項目を `SELECT` に書くと、`QueryException` になります。

書かなかったときの既定は、API 67.0 で変わりました。66.0 まではシステムモードで、共有は呼び出し元しだいでした。67.0 からは、ユーザーモードと `with sharing` です。古いクラスの `apiVersion` を上げるだけで、権限の足りないユーザーの処理が止まることがあります。書かなくても動く箇所にも明記しておくと、版を上げたときに意味が変わりません。

## 一歩進んだ記法

### 項目名を変数で扱う動的 Apex

> どのオブジェクトのどの項目でも比べられる、使い回しのきく変更履歴を作る。

```apex
public with sharing class FieldDiff {
    public static List<String> changes(SObject before, SObject after, List<String> names) {
        Map<String, Schema.SObjectField> fields =
            after.getSObjectType().getDescribe().fields.getMap();
        List<String> lines = new List<String>();
        for (String name : names) {
            if (before.get(name) != after.get(name)) {
                String label = fields.get(name).getDescribe().getLabel();   // 画面での項目名
                lines.add(label + ': ' + before.get(name) + ' → ' + after.get(name));
            }
        }
        return lines;
    }
}
```

匿名実行で試すと、レコードを保存しなくても、変わった項目だけが並びます。

```apex
Account before = new Account(Name = 'Acme', Industry = 'Energy');
Account after = before.clone();
after.Industry = 'Banking';
System.debug(FieldDiff.changes(before, after, new List<String>{ 'Name', 'Industry' }));

List<SObject> rows = Database.queryWithBinds(
    'SELECT Id, Name FROM Account WHERE Industry = :industry LIMIT 10',
    new Map<String, Object>{ 'industry' => after.Industry },
    AccessLevel.USER_MODE
);
```

`SObject` は、`Account` や `Case` などすべてのレコードの親にあたる型です。`get` と `put` に項目名の文字列を渡すと、どのオブジェクトでも同じコードで扱えます。表示名、型、必須かどうかといった定義は `getDescribe()` で実行時に読めるので、管理者が画面で表示名を変えても、コードはそのまま追随します。

`acc.Industry` のように直接書いた項目は、デプロイのときに存在を確かめられ、使われている間は組織から削除できません。文字列の項目名にはこの検査が働かず、間違いは実行するまで分かりません。対象が決まっている処理は、直接書きます。

検索文を組み立てるときも、ユーザーの入力は文字列に連結せず、`:industry` のように名前で渡します。連結すると、入力に書かれた条件がそのまま検索文の一部になります。

### 失敗したジョブを Finalizer で再実行する

> `catch` できない上限超過で落ちた処理も含めて、結果を受け取り、間を空けてやり直す。

```apex
public with sharing class SendInvoiceJob
        implements Queueable, Finalizer, Database.AllowsCallouts {
    private Id invoiceId;
    private Integer attempt;

    public SendInvoiceJob(Id invoiceId, Integer attempt) {
        this.invoiceId = invoiceId;
        this.attempt = attempt;
    }

    public void execute(QueueableContext ctx) {
        System.attachFinalizer(this);               // 最初に付けておく
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:Billing/invoices/' + invoiceId);   // 指定ログイン情報
        req.setMethod('POST');
        HttpResponse res = new Http().send(req);
        if (res.getStatusCode() >= 500) {
            throw new CalloutException('請求 API: ' + res.getStatus());     // 再実行する
        } else if (res.getStatusCode() >= 300) {
            System.debug(LoggingLevel.ERROR, '請求不可: ' + res.getStatus()); // 記録だけ
        }
    }

    public void execute(FinalizerContext ctx) {     // 成功でも失敗でも呼ばれる
        if (ctx.getResult() == ParentJobResult.SUCCESS) return;
        System.debug(LoggingLevel.ERROR, ctx.getException().getMessage());
        if (attempt < 3) {
            System.enqueueJob(new SendInvoiceJob(invoiceId, attempt + 1), attempt * 2);
        }
    }
}
```

`System.enqueueJob(new SendInvoiceJob(id, 1));` で始めると、失敗したときに 2 分後、4 分後と間を延ばし、合わせて 3 回まで試します。`enqueueJob` の 2 つ目の引数は待つ分数で、10 分まで指定できます。

ガバナ制限を超えると、`try` の中にいてもジョブ全体が打ち切られます。Finalizer は本体とは別のトランザクションで動くため、そのあとでも後始末ができます。本体の変更は取り消されていますが、Finalizer の中の保存は残るので、失敗の記録もここで行います。

1 つのジョブに付けられる Finalizer は 1 つ、そこから登録できるジョブも 1 つです。失敗が続く間の再登録は、連続 5 回で止められます。相手の都合で起きる通信の失敗に使い、データの誤りのように何度やっても同じ結果になるものは、再実行せずに記録します。応答がないだけで相手は処理を終えていることもあるので、同じ請求を 2 度受け取っても二重にならない API を呼びます。

### Batch で大量のレコードを分けて処理する

> 1 回の上限に収まらない件数を小分けにし、件数を引き継ぎながら夜間に片付ける。

```apex
public with sharing class StaleLeadBatch
        implements Database.Batchable<SObject>, Database.Stateful, Schedulable {
    private Integer closed = 0;                     // Stateful がないと毎回 0 に戻る

    public Database.QueryLocator start(Database.BatchableContext ctx) {
        return Database.getQueryLocator([
            SELECT Id FROM Lead
            WHERE IsConverted = false AND LastModifiedDate < LAST_N_DAYS:365
        ]);
    }

    public void execute(Database.BatchableContext ctx, List<Lead> leads) {
        for (Lead l : leads) {
            l.Status = 'Closed - Not Converted';
        }
        for (Database.SaveResult r : Database.update(leads, false)) {
            if (r.isSuccess()) closed++;
        }
    }

    public void finish(Database.BatchableContext ctx) {
        System.debug(closed + ' 件のリードを終了にしました');
    }

    public void execute(SchedulableContext ctx) {   // 予定の時刻に呼ばれる
        Database.executeBatch(new StaleLeadBatch(), 200);
    }
}
```

匿名実行で 1 度登録すると、毎晩 2 時台に動きます。時刻の指定は秒から始まり、秒、分、時、日、月、曜日の順です。

```apex
System.schedule('古いリードの整理', '0 0 2 * * ?', new StaleLeadBatch());
```

`start` が対象を決め、`execute` が 200 件ずつ渡されて繰り返し呼ばれ、最後に `finish` が 1 度動きます。`execute` は 1 回ごとに別のトランザクションなので、SOQL や DML の上限も毎回新しく数え直されます。`QueryLocator` で扱えるのは 5,000 万件までです。

その代わり、途中の回が失敗しても、終わった回の更新は取り消されません。同じレコードを 2 度処理しても困らない条件（この例では未更新のものだけを選ぶ）にしておくと、やり直せます。数千件までなら、待ち時間の短い `Queueable` で足ります。

## 小さな実装例

### 未解決の問い合わせ件数を数えるトリガー

> 作成、更新、削除、ごみ箱からの復元のどれでも、取引先の件数を正しく保つ。

取引先の数値項目 `Open_Cases__c` に、解決していない問い合わせ（ケース）の数を入れ続けるトリガーです。`CaseTrigger.trigger` は、変わる前と後のレコードを渡すだけにします。

```apex
trigger CaseTrigger on Case (after insert, after update, after delete, after undelete) {
    OpenCaseCount.refresh(Trigger.old, Trigger.new);
}
```

```apex
// OpenCaseCount.cls
public without sharing class OpenCaseCount {
    public static void refresh(List<Case> before, List<Case> after) {
        List<Case> touched = new List<Case>();
        if (before != null) touched.addAll(before);      // 作成のときは null
        if (after != null) touched.addAll(after);        // 削除のときは null

        Map<Id, Account> accounts = new Map<Id, Account>();
        for (Case c : touched) {
            if (c.AccountId != null) {
                accounts.put(c.AccountId, new Account(Id = c.AccountId, Open_Cases__c = 0));
            }
        }
        if (accounts.isEmpty()) return;

        for (AggregateResult row : [
            SELECT AccountId, COUNT(Id) total
            FROM Case
            WHERE AccountId IN :accounts.keySet() AND IsClosed = false
            WITH SYSTEM_MODE
            GROUP BY AccountId
        ]) {
            Account a = accounts.get((Id) row.get('AccountId'));
            a.Open_Cases__c = (Integer) row.get('total');
        }
        update as system accounts.values();
    }
}
```

テストでは、トリガーが 2 回に分かれる 201 件を登録し、削除と付け替えも確かめます。

```apex
@IsTest
private class OpenCaseCountTest {
    @IsTest
    static void keepsCountAfterDeleteAndMove() {
        Account a = new Account(Name = 'A 社');
        Account b = new Account(Name = 'B 社');
        insert new List<Account>{ a, b };
        List<Case> cases = new List<Case>();
        for (Integer i = 0; i < 201; i++) {
            cases.add(new Case(Subject = '質問 ' + i, AccountId = a.Id));
        }

        Test.startTest();
        insert cases;
        delete cases[0];
        cases[1].AccountId = b.Id;                       // 取引先を付け替える
        update cases[1];
        Test.stopTest();

        Map<Id, Account> saved = new Map<Id, Account>([
            SELECT Id, Open_Cases__c FROM Account WITH SYSTEM_MODE
        ]);
        Assert.areEqual(199, saved.get(a.Id).Open_Cases__c.intValue());
        Assert.areEqual(1, saved.get(b.Id).Open_Cases__c.intValue());
    }
}
```

```sh
sf project deploy start --source-dir force-app --target-org dev
sf apex run test --class-names OpenCaseCountTest --wait 10 --target-org dev
```

変化した分を足し引きせず、関係する取引先だけを数え直しています。付け替えでは前後 2 つの取引先が変わるので、`Trigger.old` と `Trigger.new` の両方から Id を集めます。トリガーが 1 回動くごとに、何件来ても SOQL は 1 回、DML も 1 回です。

`without sharing` と `SYSTEM_MODE` にしているのは、件数を全員で同じにするためです。担当者に見えないケースが数から漏れたり、取引先を編集できない人の保存が失敗したりするのを防ぎます。主従関係のオブジェクトなら、同じことを積み上げ集計項目でコードなしに実現できます。ケースと取引先は参照関係なので、トリガーを使います。

### 倉庫の在庫を取り込むジョブとテスト

> 外部の API を呼ぶ処理を、相手につながずにテストまで済ませる。

倉庫のシステムから在庫の一覧を受け取り、商品マスターへ反映するジョブです。商品（`Product2`）には、外部 ID の `ERP_Id__c` と数値項目の `Stock__c` を用意します。接続先と認証は、`Warehouse` という名前の指定ログイン情報に登録しておきます。

```apex
public with sharing class StockSync implements Queueable, Database.AllowsCallouts {
    public class Item {                              // JSON の 1 件と同じ形にする
        public String sku;
        public String name;
        public Integer qty;
    }

    public void execute(QueueableContext ctx) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:Warehouse/stock');
        req.setMethod('GET');
        HttpResponse res = new Http().send(req);
        if (res.getStatusCode() != 200) {
            throw new CalloutException('在庫 API: ' + res.getStatusCode());
        }

        List<Item> items = (List<Item>) JSON.deserialize(res.getBody(), List<Item>.class);
        List<Product2> products = new List<Product2>();
        for (Item i : items) {
            products.add(new Product2(ERP_Id__c = i.sku, Name = i.name, Stock__c = i.qty));
        }
        upsert as system products ERP_Id__c;         // 保存は通信のあと
    }
}
```

```apex
@IsTest
private class StockSyncTest {
    private class FakeWarehouse implements HttpCalloutMock {
        public HttpResponse respond(HttpRequest req) {
            Assert.areEqual('GET', req.getMethod());
            HttpResponse res = new HttpResponse();
            res.setStatusCode(200);
            res.setBody('[{"sku": "P-1", "name": "ノート", "qty": 8},'
                + ' {"sku": "P-2", "name": "ペン", "qty": 0}]');
            return res;
        }
    }

    @IsTest
    static void updatesAndCreates() {
        insert as system new Product2(ERP_Id__c = 'P-1', Name = 'ノート', Stock__c = 3);

        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new FakeWarehouse());
        System.enqueueJob(new StockSync());
        Test.stopTest();                             // ここでジョブが動き終わる

        List<Product2> saved = [
            SELECT Stock__c FROM Product2 WITH SYSTEM_MODE ORDER BY ERP_Id__c
        ];
        Assert.areEqual(2, saved.size());
        Assert.areEqual(8, saved[0].Stock__c.intValue());
    }
}
```

組織では `System.enqueueJob(new StockSync());` で動かします。`callout:Warehouse` と書くと、URL と認証情報は組織の設定から補われ、コードにパスワードが残りません。テストの中では本物の通信ができないため、`Test.setMock` に渡したクラスの `respond` が、代わりに応答を返します。

通信の前に保存をすると、`You have uncommitted work pending` という `CalloutException` で止まります。確定していない変更を抱えたまま、相手の応答を待てないためです。取り込みは通信、保存の順に書きます。トリガーのように保存の途中で動く処理からは、このジョブのように非同期にして呼びます。

## ライブラリと組み合わせる

### LWC の画面から Apex を呼ぶ

> 取引先の画面に、未解決の問い合わせの一覧と、その場で解決にするボタンを足す。

Lightning Web Components（LWC）は、Salesforce の画面を JavaScript と HTML で作る標準の仕組みで、組織に初めから入っています。ひな形は CLI で作ります。

```sh
sf template generate lightning component --type lwc --name openCases \
  --output-dir force-app/main/default/lwc
```

```apex
public with sharing class CaseController {
    @AuraEnabled(cacheable=true)                     // 読むだけ。結果は画面側に残る
    public static List<Case> openCases(Id accountId) {
        return [
            SELECT Id, CaseNumber, Subject FROM Case
            WHERE AccountId = :accountId AND IsClosed = false
            WITH USER_MODE
            ORDER BY CreatedDate LIMIT 50
        ];
    }

    @AuraEnabled
    public static void closeCase(Id caseId) {
        try {
            update as user new Case(Id = caseId, Status = 'Closed');
        } catch (DmlException e) {
            throw new AuraHandledException(e.getDmlMessage(0));   // 画面に見せる文
        }
    }
}
```

```js
// openCases.js
import { LightningElement, api, wire } from "lwc";
import { refreshApex } from "@salesforce/apex";
import openCases from "@salesforce/apex/CaseController.openCases";
import closeCase from "@salesforce/apex/CaseController.closeCase";

export default class OpenCases extends LightningElement {
  @api recordId;                                     // 開いている取引先の Id が入る
  error;
  @wire(openCases, { accountId: "$recordId" }) cases;

  async handleClose(event) {
    this.error = undefined;
    try {
      await closeCase({ caseId: event.target.dataset.id });
      await refreshApex(this.cases);                 // 一覧を取り直す
    } catch (e) {
      this.error = e.body.message;
    }
  }
}
```

```html
<!-- openCases.html -->
<template>
  <lightning-card title="未解決の問い合わせ">
    <template lwc:if={cases.data}>
      <template for:each={cases.data} for:item="c">
        <p key={c.Id}>
          {c.CaseNumber} {c.Subject}
          <lightning-button label="解決" data-id={c.Id} onclick={handleClose}>
          </lightning-button>
        </p>
      </template>
    </template>
    <p lwc:if={error} class="error">{error}</p>
  </lightning-card>
</template>
```

`openCases.js-meta.xml` で `isExposed` を `true` にし、対象に `lightning__RecordPage` を足すと、取引先のページに置けるようになります。

Apex のメソッドは `import` すると、Promise を返す JavaScript の関数になります。URL も JSON の変換も書きません。引数は、Apex の引数名をキーにしたオブジェクトで渡します。`@wire` は読み込み用で、`$recordId` の値が変わるたびに自動で呼び直します。付けられるのは `cacheable=true` のメソッドだけで、その中では保存ができません。保存はボタンの処理から直接呼びます。

`cacheable=true` の結果は画面側に残るので、保存したあとに `refreshApex` を呼ばないと、解決したはずの問い合わせが一覧に残ります。データを読むだけ、1 件を編集するだけの画面なら、Apex を書かずに `lightning-record-form` などの標準部品で済みます。

### Flow から呼べる部品を作る

> 画面で処理を組み立てる担当者に、標準の部品にはない計算を 1 つ渡す。

Flow は、レコードの更新やメールの送信を、画面上で部品をつないで自動化する Salesforce の標準機能です。追加の導入は要りません。

```apex
public with sharing class BusinessDays {
    public class Request {
        @InvocableVariable(label='開始日' required=true)
        public Date start;
        @InvocableVariable(label='営業日数' required=true)
        public Integer days;
    }

    @InvocableMethod(label='営業日を足す' description='土日を飛ばして数えた日付を返す')
    public static List<Date> add(List<Request> requests) {
        List<Date> results = new List<Date>();
        for (Request r : requests) {
            Date day = r.start;
            Integer left = r.days;
            while (left > 0) {
                day = day.addDays(1);
                if (!isWeekend(day)) left--;
            }
            results.add(day);                        // 入力と同じ順番で返す
        }
        return results;
    }

    private static Boolean isWeekend(Date day) {
        Integer n = Math.mod(Date.newInstance(1900, 1, 7).daysBetween(day), 7);
        return n == 0 || n == 6;                     // 1900-01-07 は日曜日
    }
}
```

デプロイすると、Flow Builder のアクションの一覧に「営業日を足す」が現れ、`@InvocableVariable` の項目が入力欄になります。同じ部品は、Agentforce のエージェントの操作や、REST API からも呼べます。ただの `static` メソッドは Apex からしか呼べず、画面には出てきません。

引数が 1 件ではなく `List` なのは、Flow も最大 200 件をまとめて処理するためです。レコード 200 件が同時に保存されると、メソッドは 200 件の `requests` で 1 回だけ呼ばれます。戻り値は、入力と同じ件数、同じ順番にします。`requests[0]` だけを見る書き方は、1 件ずつ試している間は正しく動くので、間違いに気づきにくくなります。

`@InvocableMethod` は 1 つのクラスに 1 つだけ書けます。祝日や営業時間まで数えるなら、組織の設定を使う標準の `BusinessHours` クラスで計算します。
