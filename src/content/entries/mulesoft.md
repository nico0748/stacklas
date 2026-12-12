---
name:
  en: MuleSoft Anypoint Platform
aliases:
  - MuleSoft
  - Mule
  - Anypoint Studio
  - DataWeave
category:
  main: automation
  sub: workflow
tags:
  - paid
  - saas
  - self-hosted
  - gui
summary:
  ja: Salesforce 傘下の企業向け統合基盤。Mule ランタイム上で連携アプリと API を開発し、API の設計・公開・管理まで Anypoint Platform で一元化する「API 主導の連携」が特徴。開発は Anypoint Studio（Eclipse ベース）か VS Code ベースの Anypoint Code Builder、データ変換は DataWeave 言語で書く。商用製品（アイコンは親会社 Salesforce のロゴ）。
  en: Integration and API management platform.
useCases:
  - 社内の基幹システムや Salesforce を API で統合したいとき
  - 企業全体の API を設計から公開・管理まで一元化したいとき
  - DataWeave で複雑なデータ変換を伴う連携を開発したいとき
links:
  website: https://www.mulesoft.com/
  docs: https://docs.mulesoft.com/
license: Proprietary
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - java
relations:
  alternatives:
    - workato
---

### フロー（Mule XML）

HTTP で受けてクエリの値を返す

```xml
<flow name="hello-flow">
  <http:listener config-ref="HTTP_Listener_config" path="/hello"/>
  <set-payload value='#[{ message: "Hello, " ++ (attributes.queryParams.name default "world") }]'/>
</flow>
```

### DataWeave で変換

```dw
%dw 2.0
output application/json
---
payload.items map (item) -> {
  id: item.id,
  name: upper(item.name),
  total: item.price * item.qty
}
```

### Maven でビルド・デプロイ

Mule アプリは mule-maven-plugin を使う Maven プロジェクト

```sh
mvn clean package
mvn clean deploy -DmuleDeploy
```
