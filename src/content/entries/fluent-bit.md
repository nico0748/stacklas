---
name:
  en: Fluent Bit
aliases:
  - fluent-bit
  - fluentbit
category:
  main: observability
  sub: logging
tags:
  - oss
  - cli
  - server
icon: si:fluentbit
summary:
  ja: C で書かれた軽量・高速なログ／メトリクス／トレースのプロセッサ兼フォワーダ。ノードやコンテナからログを集め、Loki・Elasticsearch・S3・各種 SaaS へ転送する。Kubernetes の DaemonSet 用途で定番。CNCF Graduated（Fluentd プロジェクト傘下）、Apache-2.0。
  en: Fast and lightweight logs, metrics and traces processor and forwarder.
useCases:
  - Kubernetesの各ノードからコンテナログを集めたいとき
  - リソースの限られた環境で軽量にログを転送したいとき
  - ログをLokiやS3など複数の宛先に振り分けたいとき
links:
  website: https://fluentbit.io/
  repo: https://github.com/fluent/fluent-bit
  docs: https://docs.fluentbit.io/
sources:
  github: fluent/fluent-bit
platforms:
  - linux
  - macos
  - windows
languages:
  - c
  - yaml
relations:
  pairs:
    - kubernetes
---

### 起動

CPU 使用率を収集して標準出力へ（動作確認）

```sh
docker run -ti cr.fluentbit.io/fluent/fluent-bit:latest -i cpu -o stdout -f 1
```

設定ファイルを指定して起動

```sh
fluent-bit -c fluent-bit.yaml
```

Kubernetes に DaemonSet として導入

```sh
helm repo add fluent https://fluent.github.io/helm-charts
helm install fluent-bit fluent/fluent-bit -n logging --create-namespace
```

### YAML 設定（コンテナログ → Loki / Elasticsearch）

```yaml
service:
  flush: 1
  log_level: info

pipeline:
  inputs:
    - name: tail
      path: /var/log/containers/*.log
      multiline.parser: docker, cri
      tag: kube.*

  filters:
    - name: kubernetes
      match: kube.*

  outputs:
    - name: loki
      match: kube.*
      host: loki
      port: 3100
      labels: job=fluent-bit
    - name: es
      match: kube.*
      host: elasticsearch
      port: 9200
      logstash_format: on
```
