---
name:
  en: Apache Camel
aliases:
  - Camel JBang
  - Camel K
category:
  main: automation
  sub: workflow
tags:
  - oss
  - framework
  - library
summary:
  ja: エンタープライズ統合パターン（EIP）を実装した Java の統合フレームワーク。300 以上のコンポーネントで HTTP・Kafka・JMS・ファイル・DB・SaaS などをつなぐ「ルート」を Java・YAML・XML の DSL で書き、Spring Boot や Quarkus の上で動かす。Camel JBang で単一ファイルからすぐ試せる。Apache-2.0。
  en: Open source integration framework that lets you quickly integrate systems consuming or producing data.
useCases:
  - KafkaやJMS、ファイル、DBなど異なるシステムをJavaでつなぎたいとき
  - エンタープライズ統合パターンに沿って連携処理を書きたいとき
  - Spring BootやQuarkusのアプリにデータ連携ルートを組み込みたいとき
links:
  website: https://camel.apache.org/
  repo: https://github.com/apache/camel
  docs: https://camel.apache.org/manual/
sources:
  github: apache/camel
  tagPattern: '^camel-(\d+\.\d+\.\d+)$'
platforms:
  - linux
  - macos
  - windows
languages:
  - java
  - yaml
relations:
  alternatives:
    - mulesoft
  pairs:
    - spring-boot
---

### Camel JBang で試す

```sh
jbang app install camel@apache/camel
camel init hello.camel.yaml
camel run hello.camel.yaml
```

### YAML DSL のルート

5 秒ごとにメッセージを作ってログに出す

```yaml
- route:
    from:
      uri: timer:tick
      parameters:
        period: 5000
      steps:
        - setBody:
            simple: "Hello at ${date:now:HH:mm:ss}"
        - to: log:demo
```

### Java DSL

```java
public class OrderRoute extends RouteBuilder {
    @Override
    public void configure() {
        from("kafka:orders")
            .filter(simple("${body} contains 'priority'"))
            .to("http://api.example.com/urgent");
    }
}
```
