---
name:
  en: ktlint
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:kotlin/kotlin-original.svg
summary:
  ja: 設定をほぼ持たないKotlin用のLinter兼フォーマッタ。Kotlin公式のコーディング規約に沿ってチェックし、--formatで自動修正する。設定は.editorconfigで行い、Gradleプラグイン（ktlint-gradle・Spotless）経由で使われることも多い。
  en: An anti-bikeshedding Kotlin linter with built-in formatter.
useCases:
  - Kotlin 公式のコーディング規約に沿って自動整形したいとき
  - 設定をほぼせずに Kotlin の書式チェックを導入したいとき
  - Android プロジェクトの CI で Kotlin の書式を検査したいとき
links:
  repo: https://github.com/pinterest/ktlint
sources:
  github: pinterest/ktlint
platforms:
  - linux
  - macos
  - windows
languages:
  - kotlin
relations:
  pairs:
    - kotlin
---

### よく使うコマンド

インストール（macOS）

```sh
brew install ktlint
```

生成コードを除いて検査

```sh
ktlint "src/**/*.kt" "!src/**/generated/**"
```

自動修正

```sh
ktlint --format "src/**/*.kt"
```

### 設定（.editorconfig）

```ini
[*.{kt,kts}]
ktlint_code_style = ktlint_official
max_line_length = 120
ktlint_standard_no-wildcard-imports = disabled
```
