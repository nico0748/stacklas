---
name:
  en: Apex
aliases:
  - Salesforce Apex
category:
  main: languages
  sub: language
tags:
  - paid
  - saas
icon: devicon:apex/apex-original.svg
summary:
  ja: Salesforce のプラットフォーム上で動く、Java に似た構文の強い型付け言語。レコード保存時に動くトリガーや業務ロジック、Lightning Web Components の処理、外部システムとの連携に使われ、SOQL によるデータ検索や DML をコードに直接書ける。共有環境のためガバナ制限があり、2026年秋の Winter '27（API 68.0）ではヒープの上限が同期処理で 6 MB から 10 MB、非同期処理で 12 MB から 25 MB に引き上げられる予定（段階的に提供）。
  en: Salesforce's proprietary, strongly typed, Java-like language that runs on the Salesforce Platform.
useCases:
  - Salesforceでレコード保存時に動くトリガーや業務ロジックを書きたいとき
  - SOQLで取得したデータをコードで加工して更新したいとき
  - Salesforceと外部システムをAPIで連携させたいとき
links:
  website: https://developer.salesforce.com/developer-centers/apex
  docs: https://developer.salesforce.com/docs/atlas.ja-jp.apexcode.meta/apexcode/apex_dev_guide.htm
version: Winter '27（API 68.0）
license: Proprietary
platforms:
  - web
languages:
  - apex
relations:
  pairs:
    - vscode
    - mulesoft
    - github-actions
  alternatives:
    - java
---

### Salesforce CLI でプロジェクトを作る

プロジェクトの作成・組織へのログイン・Apex クラスの雛形

```sh
npm install --global @salesforce/cli
sf project generate --name my-project
sf org login web --alias dev --set-default
sf apex generate class --name AccountService --output-dir force-app/main/default/classes
```

組織へのデプロイと、組織からの取得

```sh
sf project deploy start --source-dir force-app
sf project retrieve start --metadata ApexClass
```

### 匿名実行・テスト・ログ

匿名 Apex を実行する（ファイルの中身をその場で実行）

```sh
sf apex run --file scripts/apex/hello.apex
```

テストを実行してカバー率を表示（本番デプロイには 75% 以上が必要）

```sh
sf apex run test --test-level RunLocalTests --code-coverage --wait 10
```

デバッグログを見る

```sh
sf apex tail log --color
sf apex list log
sf apex get log --number 1
```

### 構文の早見表

SOQL・DML・コレクション・`?.` と `??`

```apex
String industry = 'Technology';
List<Account> accounts = [
    SELECT Id, Name FROM Account
    WHERE Industry = :industry
    WITH USER_MODE
    LIMIT 10
];

Map<Id, Account> byId = new Map<Id, Account>(accounts);
for (Account a : accounts) {
    a.Description = a.Name?.toUpperCase() ?? '名前なし';
}
update accounts;   // ループの外でまとめて 1 回だけ DML
```
