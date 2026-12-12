---
name:
  en: Microsoft Power Automate
aliases:
  - Power Automate
  - Microsoft Flow
  - Power Automate for desktop
  - PAD
category:
  main: automation
  sub: workflow
tags:
  - saas
  - freemium
  - gui
summary:
  ja: Microsoft 365・Dynamics 365・Azure と密に連携するワークフロー自動化サービス（旧 Microsoft Flow）。API 連携の「クラウドフロー」と、Windows の画面操作を自動化する RPA の「デスクトップフロー」を GUI で作れ、Copilot で自然言語からフローを作ることもできる。クラウドフローは Microsoft 365 のライセンスで標準コネクタが使え、プレミアムコネクタは有料。Power Automate for desktop は Windows 11 に標準で入っている。
  en: Automate processes across apps and services with cloud flows and desktop flows.
useCases:
  - Teams や SharePoint の定型作業を自動化したいとき
  - Windows の画面操作を伴う定型作業を RPA で自動化したいとき
  - Outlook のメール受信をきっかけに承認フローを回したいとき
links:
  website: https://www.microsoft.com/power-platform/products/power-automate
  docs: https://learn.microsoft.com/power-automate/
license: Proprietary
platforms:
  - web
  - windows
  - ios
  - android
relations:
  alternatives:
    - zapier
    - make
---

### HTTP 要求でクラウドフローを起動

トリガー「HTTP 要求の受信時」を置いて保存すると URL が発行される

```sh
curl -X POST 'https://<発行されたURL>' \
  -H 'Content-Type: application/json' -d '{"name":"Taro","amount":1200}'
```

### よく使う式

```text
triggerBody()?['name']
formatDateTime(utcNow(), 'yyyy-MM-dd')
concat('Hello, ', variables('userName'))
if(equals(outputs('Get_item')?['body/Status'], 'Done'), 'OK', 'NG')
```

### Power Platform CLI でソリューションを出し入れ

フローはソリューションに入れておくと環境間で移行できる

```sh
pac auth create --environment https://contoso.crm7.dynamics.com
pac solution export --name MyFlows --path ./MyFlows.zip
pac solution import --path ./MyFlows.zip
```
