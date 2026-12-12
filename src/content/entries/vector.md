---
name:
  en: Vector
aliases:
  - vector.dev
  - VRL
  - Vector Remap Language
category:
  main: observability
  sub: logging
tags:
  - oss
  - cli
  - server
summary:
  ja: Datadog が開発する Rust 製の高性能オブザーバビリティデータパイプライン。ログ・メトリクスを sources → transforms → sinks の構成で収集・加工・転送し、変換には専用言語 VRL（Vector Remap Language）を使う。エージェントとしても集約サーバーとしても動き、Loki・Elasticsearch・S3・Kafka・各種 SaaS へ送れる。MPL-2.0。
  en: A high-performance observability data pipeline.
useCases:
  - ログを収集して加工してから Loki や S3 など複数の宛先へ送りたいとき
  - VRL でログのフィールド変換やマスキングを書きたいとき
  - Fluentd より軽量なエージェントでログ転送の負荷を下げたいとき
links:
  website: https://vector.dev/
  repo: https://github.com/vectordotdev/vector
  docs: https://vector.dev/docs/
sources:
  github: vectordotdev/vector
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - yaml
relations:
  alternatives:
    - fluent-bit
    - fluentd
  pairs:
    - loki
    - datadog
---

### インストールと実行

```sh
curl --proto '=https' --tlsv1.2 -sSfL https://sh.vector.dev | bash
vector validate vector.yaml    # 設定とシンク接続の検証
vector --config vector.yaml
vector top                     # コンポーネントごとのスループットを表示
```

```sh
docker run -d -v "$(pwd)/vector.yaml:/etc/vector/vector.yaml:ro" -v /var/log:/var/log:ro \
  timberio/vector:latest-alpine
```

### vector.yaml

JSON ログをパースして機密フィールドを削除し、Loki と標準出力へ送る

```yaml
sources:
  app_logs:
    type: file
    include: ["/var/log/app/*.log"]

transforms:
  parse:
    type: remap
    inputs: ["app_logs"]
    source: |
      . = parse_json!(.message)
      .env = "prod"
      del(.password)

sinks:
  loki:
    type: loki
    inputs: ["parse"]
    endpoint: http://loki:3100
    encoding:
      codec: json
    labels:
      app: myapp
  debug:
    type: console
    inputs: ["parse"]
    encoding:
      codec: json
```

### VRL を試す

```sh
vector vrl    # VRL の対話シェル（REPL）
```
