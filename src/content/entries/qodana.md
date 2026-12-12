---
name:
  en: Qodana
category:
  main: devtools
  sub: lint-format
tags:
  - freemium
  - cli
  - saas
icon: devicon:qodana/qodana-original.svg
summary:
  ja: JetBrains製のコード品質プラットフォーム。IntelliJ IDEAなどと同じインスペクションをCIで実行し、Java・Kotlin・JS/TS・Python・PHP・Go・.NETなどを解析して品質ゲートやQodana Cloudで結果を共有する。一部のリンター（Community）は無料、多くは有料プラン。CLIはApache-2.0。
  en: The code quality platform by JetBrains that brings IDE inspections to your CI pipeline.
useCases:
  - IntelliJ IDEA と同じインスペクションを CI で実行したいとき
  - JetBrains IDE を使うチームで品質ゲートを導入したいとき
  - 複数言語の解析結果を Qodana Cloud で共有したいとき
links:
  website: https://www.jetbrains.com/qodana/
  repo: https://github.com/JetBrains/qodana-cli
  docs: https://www.jetbrains.com/help/qodana/
sources:
  github: JetBrains/qodana-cli
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  depends:
    - docker
  alternatives:
    - codacy
  pairs:
    - github-actions
---

### よく使うコマンド

インストール（macOS）

```sh
brew install jetbrains/utils/qodana
```

プロジェクトに合ったリンターを選んで qodana.yaml を作成

```sh
qodana init
```

解析してレポートをブラウザで開く

```sh
qodana scan --show-report
```

リンターを指定して解析（既定は Docker / Podman コンテナで実行）

```sh
qodana scan --linter qodana-js
```
