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
  ja: VoidZero製のWeb開発向け統合ツールチェーン。Vite・Vitest・Rolldown・tsdown・Oxlint・Oxfmtを1つのCLI（vp）にまとめ、Node.jsとパッケージマネージャの管理、開発サーバー、Lint・整形・型チェック、テスト、ビルド、モノレポのタスクキャッシュまで扱う。2026年9月に1.0となった。当初は商用ライセンスの予定だったが、MITライセンスのOSSとして公開された。
  en: The unified toolchain for the web.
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
