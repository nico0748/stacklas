---
name:
  en: google-java-format
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:google/google-original.svg
summary:
  ja: Google製のJavaコードフォーマッタ。Google Java Styleに沿って設定なしで整形し、--aospで4スペースのAOSPスタイルにもできる。CLI・IntelliJプラグイン・Spotless経由で使う。実行にはJDK（現在は21以上）が必要。
  en: Reformats Java source code to comply with Google Java Style.
useCases:
  - Java のコードを設定なしで Google Java Style に整形したいとき
  - Android の AOSP スタイルでコードを揃えたいとき
  - Spotless 経由で Gradle のビルドに整形を組み込みたいとき
links:
  repo: https://github.com/google/google-java-format
  docs: https://github.com/google/google-java-format#readme
sources:
  github: google/google-java-format
platforms:
  - linux
  - macos
  - windows
languages:
  - java
relations:
  pairs:
    - spotless
    - checkstyle
---

### CLI

上書き整形

```sh
java -jar google-java-format-2.0.0-all-deps.jar --replace src/main/java/com/example/*.java
```

整形が必要なら終了コード 1（CI 向け）

```sh
java -jar google-java-format-2.0.0-all-deps.jar --dry-run --set-exit-if-changed $(git ls-files '*.java')
```

AOSP スタイル（4 スペース）で整形

```sh
java -jar google-java-format-2.0.0-all-deps.jar --aosp --replace Main.java
```
