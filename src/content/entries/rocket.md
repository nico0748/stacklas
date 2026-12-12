---
name:
  en: Rocket
aliases:
  - rocket.rs
  - rocket-rs
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
icon: si:rocket
summary:
  ja: 使いやすさと型安全性を重視したRustのWebフレームワーク。属性マクロでルートを書き、リクエストガードやフォーム・JSONの検証を型で表現する。リポジトリはrwf2へ移管。0.5以降は長く停滞したが、2026年11月に0.6.0-rc.1（tracingベースのログ、HTTP/3プレビューなど）が出た。
  en: A web framework for Rust that makes it simple to write fast, secure web applications.
useCases:
  - Rust で型安全にリクエストを検証する Web アプリを書きたいとき
  - 属性マクロで読みやすくルートを定義した Rust の API を作りたいとき
links:
  website: https://rocket.rs/
  repo: https://github.com/rwf2/Rocket
  docs: https://rocket.rs/guide/
sources:
  github: rwf2/Rocket
  crates: rocket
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
    - axum
    - actix-web
---

### インストール

```sh
cargo add rocket --features json
```

### アプリ

```rust
#[macro_use]
extern crate rocket;

#[get("/hello/<name>")]
fn hello(name: &str) -> String {
    format!("Hello, {name}!")
}

#[launch]
fn rocket() -> _ {
    rocket::build().mount("/", routes![hello])
}
```

```sh
cargo run
```
