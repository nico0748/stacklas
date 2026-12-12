---
name:
  en: Apache Groovy
aliases:
  - Groovy
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:groovy/groovy-original.svg
summary:
  ja: Javaとほぼ同じ文法で書ける、JVM上の動的スクリプト言語。クロージャを使ったDSLが得意で、GradleのビルドスクリプトやJenkins Pipeline、テストフレームワークのSpock、WebフレームワークのGrailsで使われている。2026年のGroovy 6では、仮想スレッドを使うasync/awaitなどの並行処理機能（試験段階）が入り、最低要件がJDK 17になった。
  en: A Java-syntax-compatible dynamic language for the JVM with strong DSL support.
useCases:
  - Gradleのビルドスクリプトを書いたり調整したいとき
  - Jenkins Pipelineで自動化の流れを組みたいとき
  - Spockで読みやすいテストを書きたいとき
links:
  website: https://groovy-lang.org/
  repo: https://github.com/apache/groovy
  docs: https://groovy-lang.org/documentation.html
sources:
  github: apache/groovy
  endoflife: apache-groovy
  versionFrom: endoflife
license: Apache-2.0
platforms:
  - linux
  - macos
  - windows
languages:
  - groovy
relations:
  pairs:
    - gradle
    - java
    - sdkman
  alternatives:
    - kotlin
---

### スクリプトの実行

インストールとバージョン確認（SDKMAN! を使う場合）

```sh
sdk install groovy
groovy --version
```

スクリプトを実行・1 行だけ実行・REPL

```sh
groovy script.groovy
groovy -e 'println System.getProperty("java.version")'
groovysh
```

テキスト処理の 1 行スクリプト（-n で各行を line に入れて実行）

```sh
groovy -n -e 'if (line.contains("ERROR")) println line' app.log
```

### Grape で依存を取得

スクリプトの先頭に @Grab を書くと、Maven Central からライブラリを取ってきて使える（Groovy 6 では解決エンジンが groovy-grape-ivy / groovy-grape-maven の別モジュールに分かれた）

```groovy
@Grab('org.apache.commons:commons-lang3:3.22.0')
import org.apache.commons.lang3.StringUtils

println StringUtils.abbreviate("Groovy scripting", 10)
```

### コンパイル

クラスファイルにコンパイルして java で実行（実行時に Groovy の JAR が必要）

```sh
groovyc -d out Hello.groovy
java -cp "out:$GROOVY_HOME/lib/*" Hello
```
