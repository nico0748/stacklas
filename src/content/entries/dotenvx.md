---
name:
  en: dotenvx
category:
  main: security
  sub: secret-injection
tags:
  - oss
  - cli
summary:
  ja: dotenv の作者による次世代 .env ツール。.env を公開鍵暗号で暗号化してリポジトリにコミットでき、dotenvx run で言語を問わず環境変数を注入する。複数環境（.env.production など）にも対応。BSD-3-Clause。
  en: A secure dotenv from the creator of dotenv.
useCases:
  - .env を暗号化したままリポジトリにコミットしたいとき
  - 言語を問わず .env の値をコマンドに注入したいとき
  - .env.production など複数環境の設定を使い分けたいとき
links:
  website: https://dotenvx.com/
  repo: https://github.com/dotenvx/dotenvx
  docs: https://dotenvx.com/docs
sources:
  github: dotenvx/dotenvx
  npm: '@dotenvx/dotenvx'
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  alternatives:
    - sops
security:
  caution: false
---

### .env を読み込んで実行

```sh
npm install @dotenvx/dotenvx --save
npx dotenvx run -- node index.js
dotenvx run -f .env.production -- node index.js
```

### 暗号化

値を暗号化して設定（.env.keys に秘密鍵が出力される。.env.keys はコミットしない）

```sh
dotenvx set API_KEY s3cr3t
dotenvx encrypt
dotenvx get API_KEY
```

### 本番での復号

秘密鍵を環境変数で渡して実行

```sh
DOTENV_PRIVATE_KEY_PRODUCTION="xxxx" dotenvx run -f .env.production -- node index.js
```
