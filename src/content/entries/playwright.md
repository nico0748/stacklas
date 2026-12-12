---
name:
  en: Playwright
category:
  main: devtools
  sub: testing
tags:
  - oss
  - cli
  - framework
icon: devicon:playwright/playwright-original.svg
summary:
  ja: Microsoft製のブラウザ自動化・E2Eテストフレームワーク。Chromium・Firefox・WebKitを1つのAPIで操作できる。
  en: Reliable end-to-end testing for modern web apps.
useCases:
  - WebアプリのE2EテストをChromium・Firefox・WebKitで回したいとき
  - ブラウザ操作を自動化して定型作業やスクレイピングをしたいとき
  - ブラウザ操作を記録してテストコードの雛形を作りたいとき
links:
  website: https://playwright.dev/
  repo: https://github.com/microsoft/playwright
sources:
  github: microsoft/playwright
  npm: playwright
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
  - python
  - java
  - csharp
relations:
  pairs:
    - vitest
---

### よく使うコマンド

セットアップ

```sh
npm init playwright@latest
```

テスト実行 / UIモード

```sh
npx playwright test
npx playwright test --ui
```

操作を記録してコード生成

```sh
npx playwright codegen https://example.com
```

レポートを開く

```sh
npx playwright show-report
```
