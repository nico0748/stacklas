---
name:
  en: Actix Web
aliases:
  - actix
  - actix-web
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
icon: si:actix
summary:
  ja: Rustの高速で実用的なWebフレームワーク。属性マクロでルートを定義でき、型付きのエクストラクター（Path・Json・Query）、ミドルウェア、WebSocketを備える。各種ベンチマークで上位に入る性能が特徴。
  en: A powerful, pragmatic, and extremely fast web framework for Rust.
useCases:
  - Rust で高いスループットが必要な Web API を作りたいとき
  - 属性マクロでルートを簡潔に書きたいとき
  - WebSocket を使うサーバーを Rust で実装したいとき
links:
  website: https://actix.rs/
  repo: https://github.com/actix/actix-web
  docs: https://actix.rs/docs/
sources:
  github: actix/actix-web
  crates: actix-web
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  depends:
    - rust
---

### インストール

```sh
cargo add actix-web
```

### サーバー

```rust
use actix_web::{get, web, App, HttpServer, Responder};

#[get("/hello/{name}")]
async fn greet(name: web::Path<String>) -> impl Responder {
    format!("Hello {name}!")
}

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    HttpServer::new(|| App::new().service(greet))
        .bind(("127.0.0.1", 8080))?
        .run()
        .await
}
```
