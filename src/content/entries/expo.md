---
name:
  en: Expo
category:
  main: mobile
  sub: cross-platform
tags:
  - oss
  - framework
  - freemium
icon: devicon:expo/expo-original.svg
summary:
  ja: React Nativeアプリの開発・ビルド・配信を簡単にするフレームワークとサービス群。ネイティブ環境なしで始められる。
  en: Framework and platform for React Native apps.
links:
  website: https://expo.dev/
  repo: https://github.com/expo/expo
  docs: https://docs.expo.dev/
sources:
  github: expo/expo
  npm: expo
platforms:
  - ios
  - android
  - web
languages:
  - javascript
  - typescript
relations:
  depends:
    - react-native
---

### よく使うコマンド

プロジェクト作成

```sh
npx create-expo-app@latest
```

開発サーバー

```sh
npx expo start
```

クラウドビルド（EAS）

```sh
npx eas-cli build --platform all
```
