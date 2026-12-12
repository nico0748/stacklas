---
name:
  en: detekt
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: Kotlin向けの静的解析ツール。複雑度・コードスメル・潜在的なバグ・命名などを検出し、ベースライン機能で既存の指摘を棚上げして段階的に導入できる。Gradleプラグインで使うのが一般的で、ktlintをラップした整形ルールセットもある。2.0はアルファ版で、プラグインIDがdev.detektに変わる。
  en: Static code analysis for Kotlin.
useCases:
  - Kotlin コードの複雑度やコードスメルを検出したいとき
  - 既存の指摘を棚上げして Android プロジェクトに段階的に Lint を導入したいとき
  - Gradle のビルドに Kotlin の静的解析を組み込みたいとき
links:
  website: https://detekt.dev/
  repo: https://github.com/detekt/detekt
sources:
  github: detekt/detekt
platforms:
  - linux
  - macos
  - windows
languages:
  - kotlin
relations:
  pairs:
    - kotlin
    - gradle
    - ktlint
---

### Gradle で導入（build.gradle.kts）

```kotlin
plugins {
    id("io.gitlab.arturbosch.detekt") version "1.23.8"
}

detekt {
    buildUponDefaultConfig = true
    config.setFrom("config/detekt/detekt.yml")
}
```

### よく使うコマンド

解析を実行

```sh
./gradlew detekt
```

既定の設定ファイルを書き出す

```sh
./gradlew detektGenerateConfig
```

現在の指摘をベースラインに記録

```sh
./gradlew detektBaseline
```
