---
name:
  en: Scala
aliases:
  - Scala 3
  - Dotty
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:scala/scala-original.svg
summary:
  ja: EPFLのMartin Odersky氏が開発した、オブジェクト指向と関数型を融合したJVM言語。強力な型システムを持ち、Apache Sparkなどのデータ処理基盤や、金融・大規模サービスのバックエンドで使われる。2026年9月に次の長期サポート版Scala 3.9 LTSが出て、3.3 LTSから移行先の基準が切り替わった。Scala.jsやScala Nativeでブラウザやネイティブ向けにも出力できる。
  en: A statically typed language that fuses object-oriented and functional programming on the JVM.
useCases:
  - Apache Sparkで大規模なデータ処理基盤を作りたいとき
  - オブジェクト指向と関数型を併用してJVM上のバックエンドを書きたいとき
  - Scala.jsやScala Nativeで同じ言語のままブラウザやネイティブ向けにも出力したいとき
links:
  website: https://www.scala-lang.org/
  repo: https://github.com/scala/scala3
  docs: https://docs.scala-lang.org/
sources:
  github: scala/scala3
  versionFrom: github
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - scala
relations:
  pairs:
    - java
    - intellij-idea
  alternatives:
    - kotlin
---

### Scala CLI

`scala` コマンド（Scala 3.5 以降は Scala CLI）でバージョン確認・実行・REPL

```sh
scala version
scala run hello.scala
scala
```

ファイル先頭のディレクティブで Scala のバージョンと依存を指定

```scala
//> using scala 3.9
//> using dep com.lihaoyi::os-lib:0.11.10
```

テスト・整形・実行可能ファイルの作成

```sh
scala test .
scala fmt .
scala --power package . -o app --assembly
```

### sbt でビルド

ひな形からプロジェクトを作り、対話シェルでコンパイル・テスト

```sh
sbt new scala/scala3.g8
sbt
> ~compile
> test
> run
```

依存関係は build.sbt に書く（%% で Scala のバージョンに合った成果物を選ぶ）

```scala
scalaVersion := "3.9.0"
libraryDependencies += "org.typelevel" %% "cats-effect" % "3.7.1"
```
