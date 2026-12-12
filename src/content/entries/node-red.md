---
name:
  en: Node-RED
aliases:
  - nodered
category:
  main: automation
  sub: workflow
tags:
  - oss
  - self-hosted
  - gui
icon: devicon:nodered/nodered-original.svg
summary:
  ja: ブラウザ上でノードを配線してフローを作るローコード開発ツール。IoT・MQTT・HTTP API の連携に強く、Raspberry Pi などでも動く。OpenJS Foundation のプロジェクトで Apache-2.0。
  en: Low-code programming for event-driven applications.
useCases:
  - MQTT でセンサーデータを受けて処理する IoT のフローを作りたいとき
  - Raspberry Pi 上で機器制御や連携処理をローコードで組みたいとき
  - HTTP API を受け口にした簡単な連携処理をブラウザで作りたいとき
links:
  website: https://nodered.org/
  repo: https://github.com/node-red/node-red
  docs: https://nodered.org/docs/
sources:
  github: node-red/node-red
  npm: node-red
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - javascript
relations:
  depends:
    - nodejs
---

### インストールと起動

npm でグローバルインストールして起動（http://localhost:1880）

```sh
npm install -g --unsafe-perm node-red
node-red
```

Docker で起動

```sh
docker run -it -p 1880:1880 -v node_red_data:/data --name mynodered nodered/node-red
```

### ノードの追加

ユーザーディレクトリにコントリビュートノードを入れる（エディタの「パレットの管理」からも可）

```sh
cd ~/.node-red
npm install node-red-dashboard
```

### Function ノード

msg.payload を加工して次のノードへ渡す

```js
msg.payload = { temp: msg.payload.temperature * 1.8 + 32 };
return msg;
```
