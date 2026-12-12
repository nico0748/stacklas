---
name:
  en: Checkstyle
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: Javaのコーディング規約（命名・インデント・Javadoc・import順など）を検査する定番ツール。Google Java StyleとSun規約の設定を同梱し、GradleとMavenに標準的なプラグインがある。LGPL-2.1ライセンス。
  en: Checkstyle is a development tool to help programmers write Java code that adheres to a coding standard.
useCases:
  - Java の命名やインデント、Javadoc の規約を自動で検査したいとき
  - Google Java Style に沿っているかを CI で確認したいとき
  - Gradle や Maven のビルドに規約チェックを組み込みたいとき
links:
  website: https://checkstyle.org/
  repo: https://github.com/checkstyle/checkstyle
sources:
  github: checkstyle/checkstyle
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
    - pmd
    - spotbugs
---

### Gradle で導入（build.gradle.kts）

```kotlin
plugins {
    java
    checkstyle
}

checkstyle {
    toolVersion = "14.5.0"
}
```

検査を実行

```sh
./gradlew checkstyleMain
```

### Maven

```sh
mvn checkstyle:check
```

### CLI

同梱の Google Java Style 設定で検査

```sh
java -jar checkstyle-14.5.0-all.jar -c /google_checks.xml src/main/java
```
