---
name:
  en: Flask
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
icon: devicon:flask/flask-original.svg
summary:
  ja: 軽量なPython Webフレームワーク。最小構成から始めて拡張機能で必要な機能を足していく。
  en: Lightweight Python WSGI framework.
useCases:
  - 小さな Web アプリや API を Python で最小構成から作りたいとき
  - 必要な機能だけを拡張機能で選んで組み合わせたいとき
  - 社内ツールやプロトタイプを手早く Web 化したいとき
links:
  website: https://flask.palletsprojects.com/
  repo: https://github.com/pallets/flask
sources:
  github: pallets/flask
  pypi: Flask
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - python
---

### よく使うコマンド

デバッグモードで起動

```sh
flask --app app run --debug
```
