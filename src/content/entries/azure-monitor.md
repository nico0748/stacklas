---
name:
  en: Azure Monitor
aliases:
  - Application Insights
  - Log Analytics
  - azure-monitor-opentelemetry
category:
  main: observability
  sub: monitoring
tags:
  - saas
  - paid
  - cli
icon: devicon:azure/azure-original.svg
summary:
  ja: Azure の監視基盤。メトリクス・ログ（Log Analytics ワークスペース）・アラートを担い、APM の Application Insights やマネージド Prometheus／Grafana を含む。ログは KQL（Kusto Query Language）で検索する。アプリの計装には Azure Monitor OpenTelemetry Distro が推奨されている。
  en: Collect, analyze, and act on telemetry data from your Azure and on-premises environments.
useCases:
  - Azure 上の VM やアプリのメトリクスとログを一元監視したいとき
  - Log Analytics に集めたログを KQL で分析したいとき
  - Application Insights で Web アプリの性能やエラーを追いたいとき
links:
  website: https://azure.microsoft.com/products/monitor
  docs: https://learn.microsoft.com/azure/azure-monitor/
license: Proprietary
platforms:
  - linux
  - windows
  - web
relations:
  pairs:
    - opentelemetry
---

### アプリの計装（Application Insights）

接続文字列は Application Insights リソースの概要ページにある（環境変数 `APPLICATIONINSIGHTS_CONNECTION_STRING` でも可）

```sh
pip install azure-monitor-opentelemetry
```

```python
from azure.monitor.opentelemetry import configure_azure_monitor

configure_azure_monitor(connection_string="InstrumentationKey=...;IngestionEndpoint=...")
```

```js
// npm install @azure/monitor-opentelemetry
const { useAzureMonitor } = require('@azure/monitor-opentelemetry');
useAzureMonitor();
```

### KQL

```text
AppRequests
| where TimeGenerated > ago(1h) and Success == false
| summarize failures = count() by Name, ResultCode
| order by failures desc
```

### Azure CLI

```sh
az monitor metrics list --resource <resource-id> --metric "Percentage CPU" --interval PT5M
az monitor log-analytics query -w <workspace-guid> \
  --analytics-query "AppExceptions | take 10"
```
