---
name:
  en: SpotBugs
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
  - gui
summary:
  ja: FindBugsの後継となるJavaバイトコード向けの静的解析ツール。nullポインタ参照・equals/hashCodeの不整合・リソースリークなどのバグパターンを検出する。セキュリティ向けプラグインFind Security Bugsも定番。LGPL-2.1ライセンス。
  en: SpotBugs is FindBugs' successor. A tool for static analysis to look for bugs in Java code.
useCases:
  - Java のバイトコードから null 参照などのバグパターンを見つけたいとき
  - Find Security Bugs で Java の脆弱性パターンを検出したいとき
  - Gradle や Maven のビルドにバグ検出を組み込みたいとき
links:
  website: https://spotbugs.github.io/
  repo: https://github.com/spotbugs/spotbugs
  docs: https://spotbugs.readthedocs.io/
sources:
  github: spotbugs/spotbugs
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

```kotlin
plugins {
    java
    id("com.github.spotbugs") version "6.5.15"
}
```

解析を実行

```sh
./gradlew spotbugsMain
```

### Maven

解析して問題があれば失敗させる

```sh
mvn spotbugs:check
```

結果を GUI で確認

```sh
mvn spotbugs:gui
```
