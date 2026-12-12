---
name:
  en: UiPath
aliases:
  - UiPath Studio
  - UiPath Orchestrator
category:
  main: automation
  sub: workflow
tags:
  - saas
  - freemium
  - gui
summary:
  ja: RPA（ロボティック・プロセス・オートメーション）の代表的な製品。Studio で画面操作・Excel・メール・API 呼び出しを組み合わせたワークフローを作り、ロボットに実行させ、Orchestrator（Automation Cloud）でスケジュール実行・監視する。AI エージェントを組み込む Agentic Automation にも対応。個人・小規模向けの無料プランがあり、企業利用は有料。日本企業での導入も多い。
  en: Platform for agentic automation and RPA.
useCases:
  - 業務システムの画面操作や Excel 作業を RPA で自動化したいとき
  - 社内で多数のロボットをスケジュール実行・監視したいとき
  - API のない古い業務アプリを含めた定型業務を自動化したいとき
links:
  website: https://www.uipath.com/
  docs: https://docs.uipath.com/
license: Proprietary
platforms:
  - windows
  - web
languages:
  - csharp
relations:
  alternatives:
    - power-automate
---

### 基本の流れ

1. Studio で新規プロジェクト（プロセス）を作る
2. アクティビティ（Use Application/Browser、Click、Type Into、Excel Process Scope など）を並べる
3. パブリッシュして Orchestrator にパッケージを登録
4. Orchestrator でプロセスを作り、時間トリガーやキュートリガーで実行

### コード化されたオートメーション（C#）

```csharp
public class Main : CodedWorkflow
{
    [Workflow]
    public void Execute()
    {
        Log("Hello from coded automation");
    }
}
```

### UiPath CLI で CI からパッケージ化

```sh
uipcli package pack "C:\work\MyProcess\project.json" -o "C:\work\out"
```
