---
name:
  en: Spotless
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: GradleとMaven向けのフォーマッタ統合プラグイン。google-java-format・ktlint・Prettier・ESLintなど多数のフォーマッタを言語ごとに設定し、spotlessCheck／spotlessApplyで一括実行する。JVM系プロジェクトでフォーマットをCIに組み込む定番。
  en: Keep your code spotless.
useCases:
  - Gradle や Maven で複数言語のフォーマッタを一括実行したいとき
  - JVM 系プロジェクトの CI で書式チェックを強制したいとき
  - google-java-format や ktlint をビルドから使いたいとき
links:
  repo: https://github.com/diffplug/spotless
  docs: https://github.com/diffplug/spotless/tree/main/plugin-gradle
sources:
  github: diffplug/spotless
  tagPattern: '^gradle/(\d+\.\d+\.\d+)$' # Gradle プラグインの版（Maven 版・ライブラリ版のタグと分ける）
platforms:
  - linux
  - macos
  - windows
languages:
  - java
  - kotlin
relations:
  pairs:
    - gradle
    - maven
    - ktlint
---

### Gradle で導入（build.gradle.kts）

```kotlin
plugins {
    id("com.diffplug.spotless") version "8.12.0"
}

spotless {
    java {
        googleJavaFormat()
        removeUnusedImports()
    }
    kotlin {
        ktlint()
    }
}
```

### よく使うコマンド

整形されていないファイルを検出（CI 向け）

```sh
./gradlew spotlessCheck
```

整形を適用

```sh
./gradlew spotlessApply
```

### Maven

```sh
mvn spotless:apply
```
