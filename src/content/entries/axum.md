---
name:
  en: Axum
aliases:
  - axum
  - tokio-rs/axum
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
summary:
  ja: Tokioチームが開発するRustのWebフレームワーク。マクロに頼らずエクストラクターとトレイトでハンドラーを書き、ミドルウェアはTower/tower-httpのエコシステムをそのまま使える。現在Rustで最も使われているWebフレームワークの一つ（アイコンは親プロジェクトのTokio）。
  en: HTTP routing and request handling library for Rust that focuses on ergonomics and modularity.
useCases:
  - Tokio ベースで Rust の Web API を書きたいとき
  - Tower のミドルウェアを再利用してサーバーを組み立てたいとき
  - マクロに頼らない型安全なハンドラーで Rust のサーバーを作りたいとき
links:
  repo: https://github.com/tokio-rs/axum
  docs: https://docs.rs/axum
sources:
  github: tokio-rs/axum
  crates: axum
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  depends:
    - rust
  alternatives:
    - actix-web
---

### インストール

```sh
cargo add axum
cargo add tokio --features full
cargo add serde_json
```

### サーバー（0.8）

パスパラメータは `{id}` で書く

```rust
use axum::{extract::Path, routing::get, Json, Router};
use serde_json::{json, Value};

async fn get_user(Path(id): Path<u32>) -> Json<Value> {
    Json(json!({ "id": id }))
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/", get(|| async { "Hello, World!" }))
        .route("/users/{id}", get(get_user));

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```
