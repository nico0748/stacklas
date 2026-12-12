---
name:
  en: Metro
aliases:
  - Metro bundler
  - metro-bundler
category:
  main: web
  sub: build
tags:
  - oss
  - cli
icon: si:metro
summary:
  ja: React Native用のJavaScriptバンドラ。React NativeとExpoの開発サーバー・本番バンドル作成に標準で使われ、高速なリフレッシュとモバイル向けのアセット処理を行う。Meta製で、リポジトリはreact/metroに移管済み。
  en: The JavaScript bundler for React Native.
useCases:
  - React Native アプリのバンドル設定をカスタマイズしたいとき
  - Expo の開発サーバーでアセットの解決を調整したいとき
links:
  website: https://metrobundler.dev/
  repo: https://github.com/react/metro
sources:
  github: react/metro
  npm: metro
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  pairs:
    - react-native
    - expo
---

### 開発サーバー

React Native（キャッシュをクリアして起動）

```sh
npx react-native start --reset-cache
```

Expo（キャッシュをクリアして起動）

```sh
npx expo start --clear
```

### 設定（metro.config.js）

React Native CLI のプロジェクト

```js
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const config = {};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
```

Expo のプロジェクト

```js
const { getDefaultConfig } = require('expo/metro-config');

module.exports = getDefaultConfig(__dirname);
```
