---
name:
  en: Pinpoint
aliases:
  - pinpoint-apm
category:
  main: observability
  sub: tracing
tags:
  - oss
  - self-hosted
  - server
summary:
  ja: 韓国 NAVER 発の Java 向け APM。バイトコード計装のエージェントをアタッチするだけでコード変更なしに分散トレースを取り、サービス間の呼び出しを ServerMap として可視化する。PHP・Python のエージェントもある。保存先は HBase と Apache Pinot。韓国・中国を中心に大規模採用がある。Apache-2.0。
  en: APM (Application Performance Management) tool for large-scale distributed systems.
useCases:
  - Java アプリのコードを変えずに分散トレースを取りたいとき
  - 大規模な Java システムのサービス間の呼び出しを図で把握したいとき
  - OSS の APM をセルフホストで運用したいとき
links:
  website: https://pinpoint-apm.gitbook.io/pinpoint
  repo: https://github.com/pinpoint-apm/pinpoint
  docs: https://pinpoint-apm.gitbook.io/pinpoint
sources:
  github: pinpoint-apm/pinpoint
platforms:
  - linux
  - web
languages:
  - java
  - typescript
relations:
  alternatives:
    - skywalking
    - jaeger
---

### Java エージェントをアタッチ

エージェントのアーカイブを展開し、JVM 起動オプションに追加する（jar 名はバージョンによって番号付きの場合がある）

```sh
java -javaagent:/opt/pinpoint-agent/pinpoint-bootstrap.jar \
  -Dpinpoint.agentId=order-api-01 \
  -Dpinpoint.applicationName=order-api \
  -Dpinpoint.profiler.profiles.active=release \
  -jar app.jar
```

### エージェント設定

`pinpoint-agent/profiles/release/pinpoint.config` で Collector の接続先とサンプリング率を指定する

```properties
profiler.transport.grpc.collector.ip=pinpoint-collector.example.com
profiler.sampling.enable=true
profiler.sampling.type=COUNTING
profiler.sampling.counting.sampling-rate=20
```
