---
name:
  en: PMD
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: Javaを中心とした静的解析ツール。未使用変数・空のcatch・過度な複雑さなどのコード上の問題を検出し、コピペ検出器CPDも同梱する。Apex（Salesforce）・Kotlin・JavaScriptなど他言語のルールもある。GradleとMavenに標準的なプラグインがある。
  en: An extensible multilanguage static code analyzer.
useCases:
  - Java の未使用変数や空の catch などの問題を検出したいとき
  - CPD でコピペされた重複コードを見つけたいとき
  - Salesforce の Apex コードを静的解析したいとき
links:
  website: https://pmd.github.io/
  repo: https://github.com/pmd/pmd
  docs: https://docs.pmd-code.org/latest/
sources:
  github: pmd/pmd
platforms:
  - linux
  - macos
  - windows
languages:
  - java
relations:
  pairs:
    - spotbugs
---

### CLI

クイックスタートのルールセットで解析

```sh
pmd check -d src/main/java -R rulesets/java/quickstart.xml -f text
```

コピー＆ペーストされたコードを検出（CPD）

```sh
pmd cpd --minimum-tokens 100 -d src/main/java
```

### Gradle で導入（build.gradle.kts）

```kotlin
plugins {
    java
    pmd
}

pmd {
    toolVersion = "7.30.0"
    isConsoleOutput = true
}
```

```sh
./gradlew pmdMain
```

### Maven

```sh
mvn pmd:check
```
