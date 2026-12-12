---
intro: Salesforce の上で動く Apex の基本文法を、上から順に読めるようにまとめています。Apex は Java によく似た構文の言語で、コードは Salesforce のサーバーで実行されます。試すには無料の Developer Edition 組織か Trailhead Playground を用意し、開発者コンソールの「匿名実行（Execute Anonymous）」か、Salesforce CLI の sf apex run を使います。
requires: Salesforce の組織と Salesforce CLI（sf）。API バージョン 60.0（Spring '24）以降（?? 演算子を使うため。最新は Winter '27 の 68.0）
resources:
  - { label: Apex 開発者ガイド（日本語）, url: https://developer.salesforce.com/docs/atlas.ja-jp.apexcode.meta/apexcode/apex_dev_guide.htm }
  - { label: Apex リファレンスガイド, url: https://developer.salesforce.com/docs/atlas.en-us.apexref.meta/apexref/ }
  - { label: Trailhead「Apex の基本とデータベース」, url: https://trailhead.salesforce.com/ja/content/learn/modules/apex_database }
  - { label: Salesforce CLI コマンドリファレンス, url: https://developer.salesforce.com/docs/platform/salesforce-cli-reference/overview }
---

### はじめの一歩

まずは匿名実行で 1 行動かします。`System.debug` の出力はデバッグログ（`USER_DEBUG` の行）に出ます。

```apex
System.debug('Hello, World!');
String name = 'Apex';
System.debug('こんにちは、' + name + ' さん');
```

```sh
sf org login web --alias dev                    # 組織にログイン
sf apex run --file hello.apex --target-org dev  # 匿名実行してログを表示
sf apex run --target-org dev                    # 標準入力から実行（Ctrl+D で送信）
```

普段のコードは `force-app/main/default/classes/` に `.cls` ファイル（とメタデータの `.cls-meta.xml`）として置き、組織にデプロイして使います。文末は `;`、ブロックは `{ }` で、Java とほぼ同じ見た目です。ただし**キーワードや変数名の大文字・小文字は区別されません**。

### 変数とデータ型

変数は型を書いて宣言します。初期化しない変数は数値でも `null` になる点に注意します。

```apex
Integer count = 3;                 // 32 ビット整数
Long big = 9000000000L;            // 64 ビット整数
Decimal price = 1.50;              // 金額などの 10 進数（通貨項目の型）
Double ratio = 0.25;
String title = 'Stacklas';
Boolean ok = true;
Date d = Date.newInstance(2026, 4, 1);
Id accountId;                      // レコード ID（18 桁の文字列）
Integer nothing;                   // 何も代入しないと null

System.debug(7 / 2);               // 3（整数どうしは切り捨て）
System.debug(7.0 / 2);             // 3.5
System.debug(Math.mod(7, 2));      // 1
System.debug(nothing == null);     // true
System.debug(Integer.valueOf('42') + 1);  // 43
final Integer MAX_SIZE = 100;      // final で再代入を禁止
```

`var` による型推論はなく、`Object` 型の変数に入れた値は `instanceof` で型を確かめてからキャストします。

### 文字列

文字列は**シングルクォート**で書きます（ダブルクォートは使えません）。連結は `+` で、埋め込みは `String.format` を使います。

```apex
String lang = 'apex';
System.debug(lang.toUpperCase() + ' は ' + lang.length() + ' 文字');  // APEX は 4 文字
System.debug(String.format('{0} 件中 {1} 件', new List<Object>{ 10, 3 }));  // 10 件中 3 件
System.debug('It\'s');                       // It's（' は \' でエスケープ）

String s = '  a,b,c  ';
System.debug(s.trim().split(','));           // (a, b, c)
System.debug(String.join(new List<String>{ 'x', 'y' }, '-'));  // x-y
System.debug(lang.contains('pe'));           // true
System.debug(lang.substring(1, 3));          // pe
System.debug(lang.replace('a', 'A'));        // Apex
System.debug(String.isBlank('  '));          // true（null・空・空白だけなら true）
System.debug('abc'.equals('ABC'));           // false
System.debug('abc' == 'ABC');                // true（== は大文字・小文字を区別しない）
```

### 条件分岐

`if` / `else` と三項演算子は Java と同じです。値で分けるときは `switch on` を使います。

```apex
Integer score = 72;
if (score >= 80) {
    System.debug('A');
} else if (score >= 60) {
    System.debug('B');                   // B
} else {
    System.debug('C');
}
String result = score >= 60 ? '合格' : '不合格';

String day = 'SUN';
switch on day {
    when 'SAT', 'SUN' {
        System.debug('週末');            // 週末
    }
    when else {
        System.debug('平日');
    }
}
```

`?.`（安全なナビゲーション）は途中が `null` なら `null` を返し、`??` は左側が `null` のとき右側を使います。

```apex
Account acc = null;
String accName = acc?.Name;                    // acc が null でも例外にならない
System.debug(accName ?? '名前なし');           // 名前なし
Integer retries = null;
System.debug((retries ?? 3) + 1);              // 4
```

### ループ

```apex
for (Integer i = 0; i < 3; i++) {
    System.debug('i = ' + i);
}

List<String> fruits = new List<String>{ 'apple', 'banana' };
for (String f : fruits) {
    System.debug(f);
}

Integer n = 0;
while (n < 5) {
    n++;
}
System.debug(n);                                // 5
```

`break` と `continue` も使えます。SOQL の結果を `for` で直接回す書き方は、後の「SOQL」の節で扱います。

### コレクション（List・Set・Map）

Apex のコレクションは `List`（順序あり）、`Set`（重複なし）、`Map`（キーと値）の 3 つです。

```apex
List<Integer> nums = new List<Integer>{ 3, 1, 4, 1, 5 };
nums.add(9);
nums.sort();
System.debug(nums);                    // (1, 1, 3, 4, 5, 9)
System.debug(nums.size());             // 6
System.debug(nums[0]);                 // 1（添字は 0 から）
System.debug(nums.contains(4));        // true

Set<String> tags = new Set<String>{ 'web', 'cli', 'web' };
System.debug(tags.size());             // 2

Map<String, Integer> stock = new Map<String, Integer>{ 'apple' => 3, 'banana' => 5 };
stock.put('cherry', 7);
System.debug(stock.get('apple'));      // 3
System.debug(stock.containsKey('grape'));  // false
System.debug(stock.get('grape') ?? 0);     // 0
for (String key : stock.keySet()) {
    System.debug(key + '=' + stock.get(key));
}
```

`Map<Id, Account>` のように、レコードの ID をキーにした Map を作ると、関連するデータをまとめて引くときに便利です。

### クラスとインターフェース

クラスはアクセス修飾子（`public`・`private`・`global` など）を付けて定義します。`{ get; set; }` でプロパティを簡単に作れます。

```apex
public class BankAccount {
    public String owner { get; private set; }   // 外からは読み取りだけ
    private Decimal balance = 0;

    public BankAccount(String owner) {
        this.owner = owner;
    }

    public void deposit(Decimal amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException('金額は正の数にしてください');
        }
        balance += amount;
    }

    public Decimal getBalance() {
        return balance;
    }

    public static BankAccount open(String owner) {
        return new BankAccount(owner);
    }
}
```

```apex
BankAccount acc = BankAccount.open('Alice');
acc.deposit(100);
acc.deposit(50);
System.debug(acc.owner + ': ' + acc.getBalance());   // Alice: 150
```

継承するには親クラスに `virtual` か `abstract` を付け、上書きするメソッドに `override` を付けます。インターフェースは `interface` で定義して `implements` で実装します。

```apex
public interface Shape {
    Decimal area();
}

public virtual class Rect implements Shape {
    protected Decimal w, h;
    public Rect(Decimal w, Decimal h) { this.w = w; this.h = h; }
    public virtual Decimal area() { return w * h; }
}

public class Square extends Rect {
    public Square(Decimal side) { super(side, side); }
    public override Decimal area() { return super.area(); }
}
```

クラスには `with sharing`（実行ユーザーの共有設定に従う）か `without sharing` を付けて、レコードの見える範囲を明示するのが基本です。

### sObject と SOQL

Salesforce のレコード（取引先・商談・カスタムオブジェクトなど）は **sObject** 型で表し、項目は `.` で参照します。データの検索には SQL に似た **SOQL** をコードの中に直接書けます。Apex の変数は `:変数名` で埋め込みます（バインド変数）。

```apex
Account acc = new Account(Name = 'Acme', Industry = 'Technology');
System.debug(acc.Name);                         // Acme

String industry = 'Technology';
List<Account> accounts = [
    SELECT Id, Name, (SELECT LastName FROM Contacts)
    FROM Account
    WHERE Industry = :industry
    WITH USER_MODE
    ORDER BY Name
    LIMIT 10
];
for (Account a : accounts) {
    System.debug(a.Name + ': 取引先責任者 ' + a.Contacts.size() + ' 人');
}

Integer total = [SELECT COUNT() FROM Account WHERE Industry = :industry];
```

`WITH USER_MODE` を付けると、実行ユーザーの項目・オブジェクトの権限に従って検索します。カスタムオブジェクトや項目は `Invoice__c`、`Amount__c` のように `__c` が付いた名前になります。

### DML（レコードの作成・更新・削除）

`insert`・`update`・`delete`・`upsert` 文でレコードを保存します。1 件ずつではなく **List をまとめて**渡すのが基本です。

```apex
List<Contact> contacts = new List<Contact>();
for (Integer i = 1; i <= 3; i++) {
    contacts.add(new Contact(LastName = 'Test ' + i));
}
insert contacts;                            // 3 件を 1 回の DML で作成
System.debug(contacts[0].Id != null);       // true（保存後は Id が入る）

contacts[0].Email = 'test1@example.com';
update contacts[0];
delete contacts[2];

// 一部が失敗しても残りを保存する（第 2 引数 false）
List<Database.SaveResult> results = Database.insert(new List<Account>{
    new Account(Name = 'OK'),
    new Account()                            // Name が無いので失敗する
}, false);
for (Database.SaveResult r : results) {
    System.debug(r.isSuccess());             // true, false の順
}
```

### ガバナ制限とバルク化

Salesforce は多くの組織でサーバーを共有するため、1 回の処理（トランザクション）で使える量に**ガバナ制限**があります。例えば同期処理では SOQL は 100 回まで、DML は 150 回まで、CPU 時間は 10 秒までです。

```apex
// 悪い例: ループの中で SOQL を発行する（件数が増えると制限を超える）
for (Contact c : contacts) {
    Account a = [SELECT Name FROM Account WHERE Id = :c.AccountId];
}

// 良い例: ID を集めて 1 回で取り出し、Map で引く
Set<Id> accountIds = new Set<Id>();
for (Contact c : contacts) {
    accountIds.add(c.AccountId);
}
Map<Id, Account> accountsById = new Map<Id, Account>(
    [SELECT Id, Name FROM Account WHERE Id IN :accountIds]
);

System.debug(Limits.getQueries() + ' / ' + Limits.getLimitQueries());  // 使った回数 / 上限
```

このように「何件来ても SOQL と DML の回数が変わらない」書き方を**バルク化**と呼びます。トリガーでは一度に最大 200 件が渡されるので特に重要です。

### 例外処理

`try` / `catch` / `finally` は Java と同じです。独自の例外は `Exception` を継承し、クラス名を `Exception` で終わらせます。

```apex
public class StockException extends Exception {}
```

```apex
try {
    Integer zero = 0;
    Integer r = 10 / zero;
} catch (MathException e) {
    System.debug('エラー: ' + e.getMessage());   // エラー: Divide by 0
}

try {
    insert new Account();                         // 必須項目 Name が無い
} catch (DmlException e) {
    System.debug(e.getDmlType(0));                // REQUIRED_FIELD_MISSING
} finally {
    System.debug('後片付け');
}

try {
    throw new StockException('在庫切れ');
} catch (StockException e) {
    System.debug(e.getMessage());                 // 在庫切れ
}
```

ガバナ制限を超えたときの `LimitException` は `catch` できず、トランザクション全体が取り消されます。

### トリガー

**トリガー**はレコードの保存の前後に自動で動く Apex です。`Trigger.new` に保存されるレコードの List が入ります。処理はハンドラークラスに分け、トリガー本体は薄く保つのが定番です。

```apex
trigger AccountTrigger on Account (before insert, before update, after insert) {
    if (Trigger.isBefore) {
        AccountTriggerHandler.normalize(Trigger.new);
    } else if (Trigger.isAfter && Trigger.isInsert) {
        AccountTriggerHandler.createDefaultContacts(Trigger.new);
    }
}
```

```apex
public with sharing class AccountTriggerHandler {
    public static void normalize(List<Account> accounts) {
        for (Account a : accounts) {
            a.Name = a.Name?.trim();          // before では項目を直接書き換えられる
        }
    }

    public static void createDefaultContacts(List<Account> accounts) {
        List<Contact> contacts = new List<Contact>();
        for (Account a : accounts) {
            contacts.add(new Contact(LastName = '担当者', AccountId = a.Id));
        }
        insert contacts;                      // まとめて 1 回の DML
    }
}
```

### 非同期 Apex

時間のかかる処理や外部 API の呼び出し（コールアウト）は非同期で実行します。今は `Queueable` を使うのが一般的です。

```apex
public class SyncToErpJob implements Queueable, Database.AllowsCallouts {
    private List<Id> accountIds;

    public SyncToErpJob(List<Id> accountIds) {
        this.accountIds = accountIds;
    }

    public void execute(QueueableContext ctx) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:ERP_API/accounts');   // 指定ログイン情報（Named Credential）
        req.setMethod('POST');
        req.setHeader('Content-Type', 'application/json');
        req.setBody(JSON.serialize(accountIds));
        HttpResponse res = new Http().send(req);
        System.debug(res.getStatusCode());
    }
}
```

```apex
Id jobId = System.enqueueJob(new SyncToErpJob(new List<Id>{ '001000000000001AAA' }));
```

大量データの一括処理には `Database.Batchable`、定期実行には `Schedulable` を実装したクラスを使います。

### テストクラス

本番組織にデプロイするには、Apex のテストでコード全体の **75% 以上**を実行（カバー）する必要があります。テストは `@IsTest` を付けたクラスに書き、テスト用のデータはテストの中で作ります（組織の実データは見えません）。

```apex
@IsTest
private class BankAccountTest {
    @IsTest
    static void depositAddsToBalance() {
        BankAccount acc = BankAccount.open('Alice');

        Test.startTest();
        acc.deposit(100);
        Test.stopTest();

        Assert.areEqual(100, acc.getBalance(), '入金額が残高に反映される');
    }

    @IsTest
    static void depositRejectsNegative() {
        try {
            BankAccount.open('Bob').deposit(-1);
            Assert.fail('例外が発生するはず');
        } catch (IllegalArgumentException e) {
            Assert.isTrue(e.getMessage().contains('正の数'));
        }
    }
}
```

```sh
sf apex run test --class-names BankAccountTest --code-coverage --wait 10 --target-org dev
```

### よく使う組み込みクラス

```apex
System.debug(Math.max(3, 9));                         // 9
System.debug(Math.roundToLong(3.6));                  // 4
System.debug(Decimal.valueOf('10.456').setScale(2));  // 10.46

Date d = Date.newInstance(2026, 4, 1);
System.debug(String.valueOf(d.addDays(30)));          // 2026-05-01
System.debug(d.daysBetween(Date.newInstance(2026, 12, 31)));  // 274
System.debug(Date.today() <= Date.today().addDays(1));       // true

Map<String, Object> data = new Map<String, Object>{ 'name' => 'Alice', 'age' => 30 };
String json = JSON.serialize(data);
System.debug(json);                                   // {"name":"Alice","age":30}
Map<String, Object> parsed = (Map<String, Object>) JSON.deserializeUntyped('{"n": 1}');
System.debug(parsed.get('n'));                        // 1

Pattern p = Pattern.compile('(\\d+)-(\\d+)');
Matcher m = p.matcher('2026-12');
if (m.matches()) {
    System.debug(m.group(1));                         // 2026
}
System.debug(UserInfo.getUserName() != null);         // true（実行ユーザーの情報）
```

`Schema`（オブジェクトや項目の定義を調べる）、`Crypto`（ハッシュ・暗号化）、`EncodingUtil`（Base64・URL エンコード）、`Messaging`（メール送信）などもよく使います。

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を「単語: 回数」の形の List で返す静的メソッド `WordCounter.topWords(text, n)` を書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```apex
public with sharing class WordCounter {
    public static List<String> topWords(String text, Integer n) {
        Map<String, Integer> counts = new Map<String, Integer>();
        Matcher m = Pattern.compile('[a-z\']+').matcher(text.toLowerCase());
        while (m.find()) {
            String word = m.group();
            counts.put(word, (counts.get(word) ?? 0) + 1);
        }

        List<String> words = new List<String>(counts.keySet());
        words.sort(new ByCount(counts));

        List<String> result = new List<String>();
        for (Integer i = 0; i < Math.min(n, words.size()); i++) {
            result.add(words[i] + ': ' + counts.get(words[i]));
        }
        return result;
    }

    // 回数の多い順、同数なら辞書順に並べる
    private class ByCount implements Comparator<String> {
        private Map<String, Integer> counts;
        public ByCount(Map<String, Integer> counts) { this.counts = counts; }
        public Integer compare(String a, String b) {
            Integer diff = counts.get(b) - counts.get(a);
            return diff != 0 ? diff : a.compareTo(b);
        }
    }
}
```

```apex
System.debug(WordCounter.topWords('The cat and the hat. The END and the start', 3));
// (the: 4, and: 2, cat: 1)
```

`Comparator` インターフェース（API 59.0 以降）を実装したクラスを `sort` に渡すと、独自の順番で並べ替えられます。`counts.get(word) ?? 0` で、まだ数えていない単語を 0 として扱っています。

</details>
