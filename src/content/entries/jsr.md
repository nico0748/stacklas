---
name:
  en: JSR
aliases:
  - JavaScript Registry
  - jsr.io
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - saas
icon: si:jsr
summary:
  ja: Denoチームが開発した、TypeScriptファーストのJavaScriptパッケージレジストリ。TypeScriptのソースをそのまま公開でき、型ドキュメントの自動生成や来歴（provenance）付きの公開に対応する。Deno・npm・pnpm・Yarn・Bunから使え、npmの代替ではなく上位互換的な位置づけ。
  en: The open-source package registry for modern JavaScript and TypeScript.
useCases:
  - TypeScriptのソースをビルドせずにそのままパッケージ公開したいとき
  - DenoとNode.jsの両方から使えるライブラリを配布したいとき
  - 型ドキュメントが自動生成されるレジストリにパッケージを置きたいとき
links:
  website: https://jsr.io/
  repo: https://github.com/jsr-io/jsr
  docs: https://jsr.io/docs
sources:
  github: jsr-io/jsr
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  pairs:
    - npm
    - deno
---

### パッケージを使う

```sh
deno add jsr:@std/path
pnpm add jsr:@std/path
yarn add jsr:@std/path
npx jsr add @std/path
```

### パッケージを公開する

jsr.json（Deno なら deno.json）

```json
{
  "name": "@myscope/mylib",
  "version": "0.1.0",
  "exports": "./mod.ts"
}
```

公開（初回はブラウザで認証。GitHub Actions ならトークン不要）

```sh
npx jsr publish
deno publish
```
