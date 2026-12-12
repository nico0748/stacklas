---
name:
  en: npm
aliases:
  - npx
  - npm CLI
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: devicon:npm/npm-original-wordmark.svg
summary:
  ja: Node.jsに同梱される標準のパッケージマネージャと、そのレジストリ（npmjs.com）。package.jsonとpackage-lock.jsonで依存を管理し、npxでパッケージのCLIを直接実行できる。運営はGitHub（Microsoft）。
  en: The package manager for JavaScript.
useCases:
  - Node.jsプロジェクトにライブラリを追加して依存を管理したいとき
  - npxでインストールせずにパッケージのCLIを実行したいとき
  - 自作のJavaScriptライブラリをnpmjs.comに公開したいとき
links:
  website: https://www.npmjs.com/
  repo: https://github.com/npm/cli
  docs: https://docs.npmjs.com/
sources:
  github: npm/cli
  npm: npm
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  depends:
    - nodejs
  alternatives:
    - pnpm
    - yarn
    - bun
---

### 依存の管理

初期化 / 追加 / 開発依存として追加

```sh
npm init -y
npm install express
npm install -D vitest
```

CI ではロックファイルどおりにクリーンインストール

```sh
npm ci
```

古い依存・脆弱性の確認

```sh
npm outdated
npm audit
```

### 実行と公開

package.json の scripts を実行 / パッケージのCLIを一時実行

```sh
npm run build
npx create-vite@latest
```

公開

```sh
npm publish --access public
```
