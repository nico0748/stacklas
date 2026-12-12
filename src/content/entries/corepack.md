---
name:
  en: Corepack
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
icon: devicon:nodejs/nodejs-original.svg
summary:
  ja: Node.jsプロジェクトで使うパッケージマネージャ（pnpm・Yarn）のバージョンをpackage.jsonのpackageManagerフィールドで固定し、自動で取得・実行するツール。Node.js 24までは実験的機能として同梱されているが、Node.js 25以降は同梱されなくなったため`npm install -g corepack`で別途入れる。
  en: Zero-runtime-dependency package acting as bridge between Node projects and their package managers.
useCases:
  - プロジェクトで使うpnpmやYarnのバージョンを固定したいとき
  - チーム全員が同じパッケージマネージャを自動で使うようにしたいとき
links:
  repo: https://github.com/nodejs/corepack
  docs: https://nodejs.org/api/corepack.html
sources:
  github: nodejs/corepack
  npm: corepack
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  alternatives:
    - volta
  pairs:
    - pnpm
    - yarn
    - nodejs
---

### セットアップ

pnpm / yarn のシムを有効にする（Node.js 25 以降は先に `npm install -g corepack`）

```sh
corepack enable
```

### バージョンの固定

package.json の packageManager に書き込む

```sh
corepack use pnpm@latest
corepack use yarn@4
```

書き込まれる内容

```json
{
  "packageManager": "pnpm@10.0.0"
}
```

固定したメジャー内で最新に上げる

```sh
corepack up
```
