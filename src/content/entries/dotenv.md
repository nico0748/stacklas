---
name:
  en: dotenv
category:
  main: security
  sub: secret-injection
tags:
  - oss
  - library
icon: si:dotenv
summary:
  ja: .env ファイルの内容を process.env に読み込む Node.js の定番ライブラリ。設定や API キーをコードから分離する Twelve-Factor App の慣習を広めた。Node.js 20.6 以降は --env-file オプションで標準でも読み込めるが、今も利用は非常に多い。.env は平文なので Git にコミットしない（暗号化したい場合は同じ作者の dotenvx）。BSD-2-Clause。
  en: Loads environment variables from .env for Node.js projects.
useCases:
  - Node.js アプリで .env の設定値を process.env に読み込みたいとき
  - API キーなどの設定をソースコードから分離したいとき
  - 古い Node.js でも .env を読み込む必要があるとき
links:
  repo: https://github.com/motdotla/dotenv
  docs: https://github.com/motdotla/dotenv#readme
sources:
  github: motdotla/dotenv
  npm: dotenv
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  depends:
    - nodejs
  alternatives:
    - dotenvx
security:
  caution: false
---

### インストールと .env

```sh
npm install dotenv
```

```sh
# .env（.gitignore に入れる）
DATABASE_URL=postgres://localhost/mydb
API_KEY=xxxx
```

### 読み込む

```js
import 'dotenv/config';
console.log(process.env.API_KEY);
```

コードを変えずに起動時に読み込む

```sh
node -r dotenv/config app.js
node -r dotenv/config app.js dotenv_config_path=.env.local
node --env-file=.env app.js
```
