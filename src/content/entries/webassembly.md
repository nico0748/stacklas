---
name:
  en: WebAssembly
aliases:
  - Wasm
  - WAT
  - WASI
category:
  main: languages
  sub: language
tags:
  - spec
icon: devicon:wasm/wasm-original.svg
summary:
  ja: ブラウザやサーバーで安全かつ高速に動く、CPU に依存しないバイナリ形式の命令セット。C/C++・Rust・Go・Kotlin などからコンパイルして使い、Figma のような重い Web アプリ、Cloudflare Workers などのエッジ環境、アプリのプラグイン基盤で使われる。2025 年 9 月に完成した Wasm 3.0 で、GC・64 ビットメモリ・例外処理・末尾呼び出しが標準になった。
  en: A portable binary instruction format for a stack-based virtual machine, running in browsers and beyond.
useCases:
  - Figmaのような重い処理をブラウザ上で高速に動かしたいとき
  - RustやC++で書いたコードをWebやサーバーで安全に実行したいとき
  - CPUに依存しない形式でプラグインを配布したいとき
links:
  website: https://webassembly.org/
  repo: https://github.com/WebAssembly/spec
  docs: https://webassembly.github.io/spec/core/
sources:
  github: WebAssembly/spec
  versionFrom: none
version: "3.0"
platforms:
  - web
  - linux
  - macos
  - windows
languages:
  - webassembly
relations:
  pairs:
    - rust
    - cpp
    - javascript
    - nodejs
    - cloudflare-workers
    - moonbit
---

### wabt でテキスト形式を変換

WAT（テキスト形式）と .wasm（バイナリ）を相互に変換する

```sh
npm install -g wabt
wat2wasm module.wat -o module.wasm
wasm2wat module.wasm -o module.wat
```

中身を調べる・検証する

```sh
wasm-objdump -x module.wasm   # セクション・import・export の一覧
wasm-validate module.wasm
```

### ランタイムで実行

Wasmtime で WASI のプログラムを実行する（.wat も直接実行できる）

```sh
wasmtime hello.wasm
wasmtime --dir . app.wasm input.txt   # カレントディレクトリへのアクセスを許可
wasmtime serve proxy.wasm             # WASI HTTP のコンポーネントをサーバーとして起動
```

JavaScript から読み込む

```js
const { instance } = await WebAssembly.instantiateStreaming(fetch("module.wasm"), { env: {} });
instance.exports.main();
```

### 各言語からビルド

C（Clang）・Rust・Go から .wasm を出力する

```sh
clang --target=wasm32 -O2 -nostdlib -Wl,--no-entry -o lib.wasm lib.c
cargo build --release --target wasm32-wasip2
GOOS=wasip1 GOARCH=wasm go build -o app.wasm .
```

Rust のライブラリを npm パッケージとして出力する（wasm-bindgen）

```sh
wasm-pack build --target web
```
