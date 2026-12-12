---
name:
  en: Apache SkyWalking
aliases:
  - skywalking
  - SkyWalking OAP
  - BanyanDB
category:
  main: observability
  sub: tracing
tags:
  - oss
  - self-hosted
  - server
summary:
  ja: Apache 財団の APM（アプリケーション性能監視）システム。Java・.NET・Go・Python・Node.js などのエージェントで分散トレース・メトリクス・ログを集め、サービス間トポロジーを可視化する。中国を中心に大規模採用が多く、eBPF によるプロファイリング（Rover）や専用 DB の BanyanDB も持つ。Web UI は Booster UI から次世代の Horizon UI へ移行中。Apache-2.0。
  en: APM, Application Performance Monitoring System.
useCases:
  - Java や .NET などの多言語サービスを1つの APM で監視したいとき
  - サービス間のトポロジーを自動で可視化したいとき
  - Apache 財団の OSS で APM をセルフホストしたいとき
links:
  website: https://skywalking.apache.org/
  repo: https://github.com/apache/skywalking
  docs: https://skywalking.apache.org/docs/
sources:
  github: apache/skywalking
platforms:
  - linux
  - web
languages:
  - java
relations:
  alternatives:
    - jaeger
    - zipkin
  pairs:
    - kubernetes
---

### クイックスタート

ストレージ（BanyanDB または Elasticsearch）・OAP サーバー・UI を Docker Compose でまとめて起動する公式スクリプト

```sh
bash <(curl -sSL https://skywalking.apache.org/quickstart-docker.sh)
docker compose --project-name=skywalking-quickstart down   # 停止
```

OAP サーバー単体（BanyanDB を保存先にする例。エージェントの受信は gRPC :11800）

```sh
docker run -d --name oap -e SW_STORAGE=banyandb -e SW_STORAGE_BANYANDB_TARGETS=banyandb:17912 \
  apache/skywalking-oap-server:<version>
```

### Java エージェント

```sh
java -javaagent:/opt/skywalking-agent/skywalking-agent.jar \
  -Dskywalking.agent.service_name=order-service \
  -Dskywalking.collector.backend_service=oap:11800 \
  -jar app.jar
```

### Python エージェント

```sh
pip install apache-skywalking
export SW_AGENT_NAME=my-python-service
export SW_AGENT_COLLECTOR_BACKEND_SERVICES=oap:11800
sw-python run python app.py
```
