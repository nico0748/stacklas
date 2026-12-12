---
name:
  en: Splunk
aliases:
  - Splunk Enterprise
  - Splunk Cloud Platform
  - SPL
  - Splunk Universal Forwarder
category:
  main: observability
  sub: logging
tags:
  - paid
  - saas
  - self-hosted
  - server
icon: si:splunk
summary:
  ja: ログ・マシンデータの収集・検索・分析を行う商用プラットフォーム。独自の検索言語 SPL で集計・相関分析・ダッシュボード・アラートを作り、SIEM（Splunk Enterprise Security）としても広く使われる。オンプレの Splunk Enterprise と SaaS の Splunk Cloud Platform があり、2024 年に Cisco が買収。データ取り込み量やワークロードに応じた課金で高額になりやすい。
  en: The platform for searching, monitoring and analyzing machine-generated data.
useCases:
  - 大量のマシンデータを SPL で相関分析してダッシュボード化したいとき
  - 企業の SOC で SIEM としてセキュリティログを分析したいとき
  - オンプレとクラウドどちらでも使える商用ログ基盤を選びたいとき
links:
  website: https://www.splunk.com/
  docs: https://help.splunk.com/
license: Proprietary
platforms:
  - linux
  - windows
  - web
relations:
  alternatives:
    - elastic-stack
    - datadog
---

### Docker で試す（Splunk Enterprise）

10.x 以降のイメージは `SPLUNK_GENERAL_TERMS` の同意も必要。Web UI は http://localhost:8000、HEC は :8088

```sh
docker run -d --name splunk -p 8000:8000 -p 8088:8088 \
  -e "SPLUNK_PASSWORD=$SPLUNK_PASSWORD" \
  -e "SPLUNK_START_ARGS=--accept-license" \
  -e "SPLUNK_GENERAL_TERMS=--accept-sgt-current-at-splunk-com" \
  splunk/splunk:latest
```

### HTTP Event Collector（HEC）で送る

```sh
curl -k https://localhost:8088/services/collector/event \
  -H "Authorization: Splunk <HEC_TOKEN>" \
  -d '{"event": {"level": "error", "msg": "payment timeout"}, "sourcetype": "_json", "index": "main"}'
```

### SPL

```text
index=web sourcetype=access_combined status>=500
| stats count by host, uri_path
| sort - count
```

```text
index=app level=error earliest=-24h
| timechart span=1h count by service
```
