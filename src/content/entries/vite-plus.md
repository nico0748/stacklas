---
name:
  en: Vite+
aliases:
  - vite-plus
  - vp
category:
  main: web
  sub: build
tags:
  - oss
  - cli
summary:
  ja: VoidZero製のWeb開発向け統合ツールチェーン。Vite・Vitest・Rolldown・tsdown・Oxlintなどを1つのCLI（vp）にまとめ、Node.js管理・開発・Lint・テスト・ビルド・モノレポのタスクキャッシュを扱う。2026年に1.0となり、MITライセンスのOSS。
  en: The unified toolchain for the web.
useCases:
  - Lint・テスト・ビルドを 1 つの CLI にまとめたいとき
  - 新規プロジェクトでツールチェーンの組み合わせを考えたくないとき
  - Node.js のバージョン管理やモノレポのキャッシュもまとめて扱いたいとき
links:
  website: https://viteplus.dev/
  repo: https://github.com/voidzero-dev/vite-plus
sources:
  github: voidzero-dev/vite-plus
  npm: vite-plus
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - typescript
relations:
  depends:
    - vite
    - vitest
    - rolldown
    - oxlint
    - oxfmt
    - tsdown
---

### インストール

macOS / Linux

```sh
curl -fsSL https://vite.plus | bash
```

Windows（PowerShell）

```powershell
irm https://viteplus.dev/install.ps1 | iex
```

### よく使うコマンド

新規作成と既存プロジェクトの移行

```sh
vp create
vp migrate
```

開発サーバー

```sh
vp dev
```

整形・Lint・型チェックをまとめて実行

```sh
vp check
```

テストとビルド

```sh
vp test
vp build
```

ライブラリをビルド（tsdown）

```sh
vp pack
```
