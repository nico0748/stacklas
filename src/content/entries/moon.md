---
name:
  en: moon
aliases:
  - moonrepo
  - '@moonrepo/cli'
category:
  main: web
  sub: build
tags:
  - oss
  - cli
icon: si:moonrepo
summary:
  ja: moonrepo社のRust製モノレポ管理・ビルドシステム（MIT）。プロジェクト単位のタスクをYAMLで定義し、入力のハッシュによるキャッシュ（リモートキャッシュ対応）、依存グラフ、変更の影響を受けたものだけの実行、コード生成を備える。同社のproto経由でNode.js・Bun・Deno・Pythonなどのツールチェーンのバージョンもワークスペース全体で固定できる。JavaScript/TypeScript中心だが言語を問わず使える。
  en: A build system and monorepo management tool for the web ecosystem, written in Rust.
useCases:
  - YAML でタスクを定義した言語横断のモノレポを管理したいとき
  - 変更の影響を受けたプロジェクトだけをキャッシュ付きで実行したいとき
  - Node.js などのツールのバージョンをワークスペース全体で固定したいとき
links:
  website: https://moonrepo.dev/moon
  repo: https://github.com/moonrepo/moon
  docs: https://moonrepo.dev/docs
sources:
  github: moonrepo/moon
  npm: '@moonrepo/cli'
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - typescript
  - javascript
relations:
  pairs:
    - proto
  alternatives:
    - nx
    - turborepo
---

### インストールと初期化

インストーラー / npm / proto

```sh
curl -fsSL https://moonrepo.dev/install/moon.sh | bash
npm install -g @moonrepo/cli
proto install moon
```

ワークスペースを初期化（.moon/ を作成）

```sh
moon init
```

### タスク実行

1プロジェクトのタスク / 全プロジェクトの同名タスク / 変更の影響を受けたものを CI で実行

```sh
moon run app:build
moon run :lint
moon ci
```

### タスク定義（moon.yml）

```yaml
tasks:
  build:
    command: 'vite build'
    inputs:
      - 'src/**/*'
    outputs:
      - 'dist'
```
