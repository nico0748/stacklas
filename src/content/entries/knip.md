---
name:
  en: Knip
aliases:
  - knip
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: si:knip
summary:
  ja: JavaScript/TypeScriptプロジェクトの未使用ファイル・未使用export・未使用（または未宣言）の依存パッケージを検出するツール。Next.js・Vite・Vitestなど多数のツール用プラグインで設定ファイルからエントリを自動認識し、モノレポにも対応する。
  en: Find and fix unused dependencies, exports and files in your JavaScript and TypeScript projects.
useCases:
  - JS/TS プロジェクトの未使用ファイルや export を削除したいとき
  - package.json に残った不要な依存パッケージを見つけたいとき
  - モノレポ全体のデッドコードを洗い出したいとき
links:
  website: https://knip.dev/
  repo: https://github.com/webpro-nl/knip
sources:
  github: webpro-nl/knip
  npm: knip
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  pairs:
    - eslint
    - typescript
---

### よく使うコマンド

knip を追加して package.json にスクリプトを設定

```sh
npm init @knip/config
```

未使用のファイル・export・依存関係を検出

```sh
npx knip
```

検出したものを自動で削除・修正

```sh
npx knip --fix
```

### 設定（knip.json）

```json
{
  "$schema": "https://unpkg.com/knip@6/schema.json",
  "entry": ["src/index.ts"],
  "project": ["src/**/*.ts"],
  "ignoreDependencies": ["@types/*"]
}
```
