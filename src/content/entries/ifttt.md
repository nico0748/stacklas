---
name:
  en: IFTTT
aliases:
  - If This Then That
category:
  main: automation
  sub: workflow
tags:
  - saas
  - freemium
  - gui
icon: devicon:ifttt/ifttt-original.svg
summary:
  ja: 「もし○○なら△△する」という Applet で Web サービス・スマートホーム機器・スマホの機能をつなぐ、個人向け自動化サービスの草分け。Webhooks サービスを使えば任意の HTTP リクエストから Applet を起動できる。無料プランは作れる Applet 数が少なく、複数アクションやフィルターコード（JavaScript）は有料プラン。
  en: Automation service that connects apps and devices with Applets.
useCases:
  - スマートホーム機器とスマホの機能を手軽に連携させたいとき
  - SNS の投稿や天気などをきっかけに個人的な自動化をしたいとき
  - Webhooks で自作スクリプトから Applet を起動したいとき
links:
  website: https://ifttt.com/
  docs: https://ifttt.com/docs
license: Proprietary
platforms:
  - web
  - ios
  - android
languages:
  - javascript
relations:
  alternatives:
    - zapier
    - make
---

### Webhooks で Applet を起動

Webhooks の「Receive a web request」トリガーに設定したイベント名と、Webhooks の設定画面にあるキーを使う

```sh
curl -X POST https://maker.ifttt.com/trigger/door_opened/with/key/YOUR_KEY \
  -H 'Content-Type: application/json' \
  -d '{"value1":"front","value2":"12:00","value3":"ok"}'
```

JSON をそのまま渡す（トリガーは「Receive a web request with a JSON payload」）

```sh
curl -X POST https://maker.ifttt.com/trigger/door_opened/json/with/key/YOUR_KEY \
  -H 'Content-Type: application/json' -d '{"door":"front"}'
```

### フィルターコード（有料プラン）

条件に合わないときはアクションをスキップする

```js
if (Meta.currentUserTime.hour() < 8) {
  Email.sendMeEmail.skip("朝8時前は通知しない");
}
```
