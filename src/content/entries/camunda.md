---
name:
  en: Camunda
aliases:
  - Camunda 8
  - Zeebe
  - Camunda Platform
category:
  main: automation
  sub: orchestration
tags:
  - paid
  - saas
  - self-hosted
  - gui
icon: si:camunda
summary:
  ja: BPMN 2.0 でモデリングした業務プロセスを実行するプロセスオーケストレーション基盤。クラウドネイティブなエンジン Zeebe を中心に、Operate（監視）・Tasklist（人のタスク）・Optimize（分析）・Connectors を備え、AI エージェントをプロセスに組み込む機能もある。Camunda 8 の主要コンポーネントは Camunda License 1.0 で、セルフマネージドの本番利用には商用ライセンスが必要（クライアント SDK などは Apache-2.0）。旧来の Camunda 7 Community Edition は 2025年10月で終了。
  en: Agentic orchestration platform for business processes built on BPMN and DMN.
useCases:
  - BPMNで描いた業務プロセスをそのまま実行したいとき
  - 人の承認タスクを含む業務フローを管理したいとき
  - 業務プロセスの実行状況を監視・分析したいとき
links:
  website: https://camunda.com/
  repo: https://github.com/camunda/camunda
  docs: https://docs.camunda.io/
sources:
  github: camunda/camunda
license: Camunda License 1.0
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - java
  - typescript
relations:
  alternatives:
    - temporal
    - conductor
---

### ローカル開発（Camunda 8 Run）

ダウンロードした c8run を展開して起動（http://localhost:8080 で Operate・Tasklist）

```sh
./c8run start
```

### REST API でプロセスを開始

```sh
curl -X POST http://localhost:8080/v2/process-instances \
  -H 'Content-Type: application/json' \
  -d '{"processDefinitionId":"order-process","variables":{"orderId":"A-1"}}'
```

### ジョブワーカー（Spring Boot）

BPMN のサービスタスクに設定した type のジョブを処理する

```java
@JobWorker(type = "send-email")
public Map<String, Object> sendEmail(@Variable String orderId) {
    // メール送信
    return Map.of("sent", true);
}
```
