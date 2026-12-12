---
name:
  en: webpack
category:
  main: web
  sub: build
tags:
  - oss
  - cli
icon: devicon:webpack/webpack-original.svg
summary:
  ja: 長年の定番JavaScriptモジュールバンドラ。ローダーとプラグインの豊富なエコシステムが強み。新規プロジェクトではViteやRspack（webpack互換API）が選ばれることが多い。
  en: A bundler for JavaScript and friends.
useCases:
  - 既存の webpack プロジェクトのビルド設定を保守したいとき
  - 特殊なローダーやプラグインが必要なビルドを組みたいとき
  - Module Federation で複数アプリを組み合わせたいとき
links:
  website: https://webpack.js.org/
  repo: https://github.com/webpack/webpack
sources:
  github: webpack/webpack
  npm: webpack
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
    - vite
---

### よく使うコマンド

インストール

```sh
npm i -D webpack webpack-cli webpack-dev-server
```

本番ビルド / 開発ビルド

```sh
npx webpack --mode production
npx webpack --mode development --watch
```

開発サーバー

```sh
npx webpack serve
```

### 設定（webpack.config.js）

```js
const path = require('path');

module.exports = {
  entry: './src/index.js',
  output: { path: path.resolve(__dirname, 'dist'), filename: 'bundle.js' },
  module: {
    rules: [{ test: /\.css$/, use: ['style-loader', 'css-loader'] }],
  },
};
```
