---
name:
  en: Java
aliases:
  - OpenJDK
  - JDK
  - Java SE
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:java/java-original.svg
summary:
  ja: 1995年に登場した、JVM（Java仮想マシン）上で動く静的型付きのオブジェクト指向言語。Spring Bootによる業務システムやWebバックエンド、Androidアプリ、ビッグデータ基盤などで広く使われ、6か月ごとに新バージョンが出る。最新のLTSは2025年9月のJava 25で、2026年9月のJava 27ではG1がすべての環境で既定のGCになり、TLS 1.3に耐量子のハイブリッド鍵交換が入った。
  en: A statically typed, object-oriented language for the JVM, released every six months.
useCases:
  - Spring Bootで業務システムやWebバックエンドを作りたいとき
  - Androidアプリや長期運用するエンタープライズ向けシステムを開発したいとき
  - 豊富なライブラリとJVMの安定性を活かして大規模システムを作りたいとき
links:
  website: https://dev.java/
  repo: https://github.com/openjdk/jdk
  docs: https://docs.oracle.com/en/java/javase/
sources:
  github: openjdk/jdk
  endoflife: oracle-jdk
  versionFrom: endoflife
license: GPL-2.0 WITH Classpath-exception-2.0
platforms:
  - linux
  - macos
  - windows
  - android
languages:
  - java
relations:
  pairs:
    - maven
    - gradle
    - spring-boot
    - intellij-idea
    - sdkman
  alternatives:
    - kotlin
---

### 実行とコンパイル

バージョン確認と、1 ファイルのプログラムをそのまま実行

```sh
java -version
java Hello.java
```

コンパイルしてから実行・JAR にまとめる

```sh
javac -d out src/com/example/App.java
java -cp out com.example.App
jar --create --file app.jar --main-class com.example.App -C out .
java -jar app.jar
```

対話環境（REPL）を起動

```sh
jshell
```

### JDK の管理

SDKMAN! で JDK を入れて切り替える（Temurin などのディストリビューションを選べる）

```sh
sdk list java
sdk install java 25.0.1-tem   # sdk list java に出る識別子を指定
sdk use java 25.0.1-tem
```

### ビルドツール

Maven と Gradle のラッパーで、プロジェクト固定のバージョンを使ってビルド・テスト

```sh
./mvnw verify
./gradlew build
```

### JVM の調査

実行中の JVM の一覧・スレッドダンプ・ヒープ情報

```sh
jps -l
jcmd <pid> Thread.print
jcmd <pid> GC.heap_info
```

Flight Recorder でプロファイルを記録

```sh
java -XX:StartFlightRecording=duration=60s,filename=app.jfr -jar app.jar
jfr print --events jdk.CPULoad app.jfr
```
