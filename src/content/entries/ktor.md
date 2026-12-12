---
name:
  en: Ktor
aliases:
  - ktor
  - ktor-server
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
icon: devicon:ktor/ktor-original.svg
summary:
  ja: JetBrains製のKotlin用非同期Webフレームワーク。コルーチンベースで、ルーティングや機能をDSLとプラグインで組み立てる。サーバーとHTTPクライアント（Kotlin Multiplatform対応）の両方を提供する。
  en: Create asynchronous client and server applications in Kotlin.
useCases:
  - Kotlin のコルーチンで非同期な Web API を書きたいとき
  - Spring Boot より軽量な Kotlin のサーバーを立てたいとき
  - Kotlin Multiplatform のアプリで共通の HTTP クライアントを使いたいとき
links:
  website: https://ktor.io/
  repo: https://github.com/ktorio/ktor
  docs: https://ktor.io/docs/
sources:
  github: ktorio/ktor
platforms:
  - linux
  - macos
  - windows
languages:
  - kotlin
relations:
  depends:
    - kotlin
  alternatives:
    - spring-boot
---

### プロジェクト作成

https://start.ktor.io/ でプロジェクトを生成して起動

```sh
./gradlew run
```

依存関係（Gradle Kotlin DSL）

```kotlin
dependencies {
    implementation("io.ktor:ktor-server-core:$ktor_version")
    implementation("io.ktor:ktor-server-netty:$ktor_version")
}
```

### サーバー

```kotlin
import io.ktor.server.engine.*
import io.ktor.server.netty.*
import io.ktor.server.response.*
import io.ktor.server.routing.*

fun main() {
    embeddedServer(Netty, port = 8080) {
        routing {
            get("/") { call.respondText("Hello, world!") }
            get("/users/{id}") { call.respondText("user ${call.parameters["id"]}") }
        }
    }.start(wait = true)
}
```
