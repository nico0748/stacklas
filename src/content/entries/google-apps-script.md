---
name:
  en: Google Apps Script
aliases:
  - GAS
  - Apps Script
  - clasp
category:
  main: automation
  sub: workflow
tags:
  - saas
  - freemium
summary:
  ja: Google スプレッドシート・Gmail・カレンダー・ドライブなど Google Workspace を JavaScript で自動化できるクラウドのスクリプト環境。時間主導やフォーム送信のトリガーで定期処理・業務フローを組め、Web アプリや API としても公開できる。無料で使えるが実行時間などの割り当て上限がある。ローカル開発には公式 CLI の clasp を使う。
  en: Cloud-based JavaScript platform to automate and extend Google Workspace.
useCases:
  - Googleスプレッドシートの集計や転記を自動化したいとき
  - フォーム送信をきっかけにメール通知などを送りたいとき
  - Google Workspace上で簡単な社内Webアプリを作りたいとき
links:
  website: https://www.google.com/script/start/
  repo: https://github.com/google/clasp
  docs: https://developers.google.com/apps-script
icon: devicon:googleappscript/googleappscript-original.svg
license: Proprietary
platforms:
  - web
languages:
  - javascript
  - typescript
relations:
  alternatives:
    - power-automate
---

### スプレッドシートの最終行をメールで通知

```js
function notifyLastRow() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('申込');
  const values = sheet.getDataRange().getValues();
  const last = values[values.length - 1];
  GmailApp.sendEmail('team@example.com', '新しい申込', `${last[0]} さんから申込がありました`);
}
```

### トリガーをコードで登録

```js
function createTrigger() {
  ScriptApp.newTrigger('notifyLastRow').timeBased().everyHours(1).create();
}
```

### clasp でローカル開発

事前に https://script.google.com/home/usersettings で Apps Script API を有効にする

```sh
npm install -g @google/clasp
clasp login
clasp create-script --type standalone --title "My Script"
clasp push
clasp open-script
```
