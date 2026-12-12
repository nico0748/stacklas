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
  ja: 使いやすさと型安全性を重視したRustのWebフレームワーク。属性マクロでルートを書き、リクエストガードやフォーム・JSONの検証を型で表現する。0.5で安定版Rustとasyncに対応した。リポジトリはRocket Web Framework Foundation（rwf2）へ移管されたが、リリースは数年おきと少なめ。
  en: A web framework for Rust that makes it simple to write fast, secure web applications.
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
