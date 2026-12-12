---
name:
  en: Gradle
aliases:
  - gradlew
  - Gradle Build Tool
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: devicon:gradle/gradle-original.svg
summary:
  ja: JVM系（Java・Kotlin・Android）の定番ビルドツール兼依存関係マネージャ。KotlinまたはGroovyのDSLでビルドを記述し、インクリメンタルビルドとビルドキャッシュで高速に動く。Androidの標準ビルドツール。プロジェクトにはGradle Wrapper（gradlew）を入れてバージョンを固定するのが基本。
  en: Gradle is a highly scalable build automation tool designed to handle everything from large, multi-project enterprise builds to quick development tasks.
useCases:
  - Androidアプリのビルドと依存関係を管理したいとき
  - Kotlin DSLでJavaやKotlinプロジェクトのビルドを書きたいとき
  - ビルドキャッシュで大規模なJVMプロジェクトのビルドを速くしたいとき
links:
  website: https://gradle.org/
  repo: https://github.com/gradle/gradle
  docs: https://docs.gradle.org/
sources:
  github: gradle/gradle
platforms:
  - linux
  - macos
  - windows
languages:
  - java
  - kotlin
relations:
  pairs:
    - kotlin
    - sdkman
    - spring-boot
    - jetpack-compose
---

### ビルド

プロジェクトの初期化（対話式）

```sh
gradle init
```

ビルド / テスト / タスク一覧

```sh
./gradlew build
./gradlew test
./gradlew tasks
```

Wrapper の Gradle バージョンを上げる

```sh
./gradlew wrapper --gradle-version latest
```

### 依存関係

build.gradle.kts に追加

```kotlin
plugins {
    application
}

repositories {
    mavenCentral()
}

dependencies {
    implementation("com.google.guava:guava:33.4.0-jre")
}
```

依存ツリーを表示

```sh
./gradlew dependencies --configuration runtimeClasspath
```
