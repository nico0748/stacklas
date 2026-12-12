---
name:
  en: Error Prone
aliases:
  - errorprone
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - library
icon: devicon:google/google-original.svg
summary:
  ja: Google製のJavaコンパイラ（javac）プラグイン型の静的解析ツール。コンパイル時によくあるバグパターンをエラー・警告として検出し、修正案も示す。null安全性チェックのNullAwayもこの上で動く。
  en: Catch common Java mistakes as compile-time errors.
useCases:
  - Java のよくあるバグパターンをコンパイル時に検出したいとき
  - NullAway で Java の null 安全性をチェックしたいとき
  - javac のビルドにそのまま静的解析を組み込みたいとき
links:
  website: https://errorprone.info/
  repo: https://github.com/google/error-prone
  docs: https://errorprone.info/bugpatterns
sources:
  github: google/error-prone
platforms:
  - linux
  - macos
  - windows
languages:
  - java
relations:
  pairs:
    - gradle
    - maven
---

### Gradle で導入（build.gradle.kts）

gradle-errorprone-plugin を使う

```kotlin
plugins {
    java
    id("net.ltgt.errorprone") version "5.2.0"
}

dependencies {
    errorprone("com.google.errorprone:error_prone_core:2.53.0")
}
```

通常どおりコンパイルすると検査される

```sh
./gradlew compileJava
```

### 個別に抑制

```java
@SuppressWarnings("UnusedVariable")
private final int reserved = 0;
```
