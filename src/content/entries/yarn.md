---
name:
  en: Yarn
aliases:
  - Yarn Berry
  - Yarn Classic
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: devicon:yarn/yarn-original.svg
summary:
  ja: Node.js向けパッケージマネージャ。1.x系（Classic）はメンテナンスモードで、npmの`yarn`パッケージは今も1.xを指す。2.x以降（Berry、現行4.x）はPlug'n'Playやプラグイン、ワークスペースが特徴で、package.jsonの`packageManager`でプロジェクトごとに版を固定する。次期Yarn 6はRustで書き直し中。
  en: Fast, reliable, and secure dependency management.
useCases:
  - Plug'n'Playでnode_modulesを使わない依存管理をしたいとき
  - Yarnのワークスペースで複数パッケージのモノレポを管理したいとき
  - Yarn 1系で管理されている既存のNode.jsプロジェクトを保守するとき
links:
  website: https://yarnpkg.com/
  repo: https://github.com/yarnpkg/berry
sources:
  github: yarnpkg/berry
  npm: '@yarnpkg/cli-dist'
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  depends:
    - nodejs
  alternatives:
    - pnpm
    - bun
---

### Berry（2.x 以降）を使う

プロジェクトに最新安定版を設定（packageManager フィールドと .yarnrc.yml を更新）

```sh
yarn set version stable
```

node_modules 方式にする（PnP をやめる。.yarnrc.yml）

```yaml
nodeLinker: node-modules
```

### 依存の管理

追加 / 開発依存 / CI でロックファイルを変更させない

```sh
yarn add react
yarn add -D typescript
yarn install --immutable
```

パッケージを一時実行 / 全ワークスペースで build

```sh
yarn dlx create-vite
yarn workspaces foreach -A run build
```

### Classic（1.x）との違い

1.x のロックファイル固定オプションは `--frozen-lockfile`

```sh
yarn install --frozen-lockfile
```
