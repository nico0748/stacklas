---
name:
  en: Micronaut
aliases:
  - micronaut
  - mn
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
  - cli
summary:
  ja: JVM向けのフルスタックフレームワーク。DIやAOPをリフレクションではなくコンパイル時に解決するため起動が速くメモリ消費が少なく、マイクロサービスやサーバーレス、GraalVMネイティブイメージに向く。Java・Kotlin・Groovyで書ける。
  en: A modern, JVM-based, full-stack framework for building modular, easily testable microservice and serverless applications.
useCases:
  - 起動が速くメモリの少ない Java のマイクロサービスを作りたいとき
  - サーバーレス環境で JVM アプリのコールドスタートを短くしたいとき
  - GraalVM でネイティブイメージ化しやすい JVM アプリを作りたいとき
links:
  website: https://micronaut.io/
  repo: https://github.com/micronaut-projects/micronaut-core
  docs: https://docs.micronaut.io/
sources:
  github: micronaut-projects/micronaut-core
platforms:
  - linux
  - macos
  - windows
languages:
  - java
  - kotlin
relations:
  alternatives:
    - spring-boot
    - quarkus
---

### プロジェクト作成

CLI（SDKMAN で導入）で作成して起動

```sh
sdk install micronaut
mn create-app example.micronaut.demo --build=gradle --lang=java
cd demo
./gradlew run
```

ブラウザから生成する場合は https://micronaut.io/launch/

### コントローラー

```java
import io.micronaut.http.MediaType;
import io.micronaut.http.annotation.Controller;
import io.micronaut.http.annotation.Get;

@Controller("/hello")
public class HelloController {
    @Get(produces = MediaType.TEXT_PLAIN)
    public String index() {
        return "Hello World";
    }
}
```
