---
name:
  en: Verdaccio
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - self-hosted
  - server
icon: si:verdaccio
summary:
  ja: Node.js製の軽量なプライベートnpmレジストリ兼プロキシ。社内パッケージの公開先や、npmjs.orgのキャッシュ（アップリンク）として使える。設定ファイル1つで動き、npm・pnpm・Yarnからそのまま使える。モノレポのローカル公開テストにも便利。
  en: A lightweight Node.js private proxy registry.
useCases:
  - 社内限定のnpmパッケージを置くレジストリを手軽に立てたいとき
  - モノレポのパッケージを本番公開前にローカルで公開テストしたいとき
  - npmjs.orgのキャッシュを置いてインストールを安定させたいとき
links:
  website: https://verdaccio.org/
  repo: https://github.com/verdaccio/verdaccio
  docs: https://verdaccio.org/docs/what-is-verdaccio
sources:
  github: verdaccio/verdaccio
  npm: verdaccio
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  alternatives:
    - artifactory
    - nexus-repository
  pairs:
    - npm
    - pnpm
    - yarn
---

### 起動

npm で入れて起動（http://localhost:4873）

```sh
npm install -g verdaccio
verdaccio
```

Docker で起動

```sh
docker run -it --rm --name verdaccio -p 4873:4873 verdaccio/verdaccio
```

### レジストリとして使う

ユーザー登録して公開

```sh
npm adduser --registry http://localhost:4873/
npm publish --registry http://localhost:4873/
```

プロジェクトで使う（.npmrc）

```ini
registry=http://localhost:4873/
```

### config.yaml（抜粋）

```yaml
uplinks:
  npmjs:
    url: https://registry.npmjs.org/
packages:
  '@mycorp/*':
    access: $authenticated
    publish: $authenticated
  '**':
    access: $all
    proxy: npmjs
```
