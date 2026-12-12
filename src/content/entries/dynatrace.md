---
name:
  en: Dynatrace
aliases:
  - OneAgent
  - Dynatrace Operator
  - DQL
category:
  main: observability
  sub: monitoring
tags:
  - saas
  - paid
icon: devicon:dynatrace/dynatrace-original.svg
summary:
  ja: OneAgent を入れるだけでホスト・プロセス・サービス間の依存関係を自動検出し、APM・インフラ・ログ・RUM・セキュリティを統合する商用オブザーバビリティ基盤。AI エンジン Davis による根本原因分析と、データレイク Grail を DQL で横断検索できるのが特徴。大企業向けで、課金は利用量ベース。
  en: AI-powered observability, security and business analytics platform.
useCases:
  - エージェント1つでサービス間の依存関係を自動で可視化したいとき
  - 大規模システムの障害で AI による根本原因分析を使いたいとき
  - エンタープライズ環境で APM とインフラ監視を統合したいとき
links:
  website: https://www.dynatrace.com/
  docs: https://docs.dynatrace.com/
license: Proprietary
platforms:
  - linux
  - windows
  - web
relations:
  alternatives:
    - datadog
    - new-relic
---

### OneAgent の導入（Linux）

環境 ID と PaaS トークンは Web UI の「Deploy OneAgent」で発行する

```sh
wget -O Dynatrace-OneAgent-Linux.sh \
  "https://<environment-id>.live.dynatrace.com/api/v1/deployment/installer/agent/unix/default/latest?arch=x86" \
  --header="Authorization: Api-Token <PAAS_TOKEN>"
sudo /bin/sh Dynatrace-OneAgent-Linux.sh --set-monitoring-mode=fullstack --set-app-log-content-access=true
```

### Kubernetes

Dynatrace Operator を入れてから DynaKube カスタムリソースを適用する

```sh
helm install dynatrace-operator oci://public.ecr.aws/dynatrace/dynatrace-operator \
  --create-namespace --namespace dynatrace --atomic
kubectl apply -f dynakube.yaml
```

### DQL（Dynatrace Query Language）

```text
fetch logs
| filter loglevel == "ERROR"
| summarize errors = count(), by: {dt.entity.service}
| sort errors desc
```

```text
timeseries cpu = avg(dt.host.cpu.usage), by: {dt.entity.host}
```
