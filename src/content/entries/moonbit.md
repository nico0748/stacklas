---
name:
  en: MoonBit
aliases:
  - moonbitlang
category:
  main: languages
  sub: language
summary:
  ja: WebAssembly・JavaScript・ネイティブ（C / LLVM経由）へコンパイルできる静的型付き言語。Rust風の構文に自動メモリ管理・パターンマッチを備え、ビルド・テスト（スナップショット）・整形・パッケージ管理をCLIの moon がまとめて担う。2026年時点ではまだ0.x系で、1.0に向けて構文の整理が続いている。
  en: A statically typed language and toolchain targeting WebAssembly, JavaScript and native.
useCases:
  - WebAssembly向けの小さく高速なプログラムを書きたいとき
  - 1つのコードからWasm・JavaScript・ネイティブへ出力したいとき
  - Rust風の構文で自動メモリ管理のある言語を試したいとき
links:
  website: https://www.moonbitlang.com/
  repo: https://github.com/moonbitlang/core
  docs: https://docs.moonbitlang.com/
sources:
  github: moonbitlang/core
  versionFrom: none
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - moonbit
relations:
  alternatives:
    - rust
  pairs:
    - vscode
---

### インストール

macOS / Linux（Windows は公式サイトのダウンロードページを参照）

```sh
curl -fsSL https://cli.moonbitlang.com/install/unix.sh | bash
moon version
```

ツールチェーンを更新

```sh
moon upgrade
```

### プロジェクト

新しいモジュールを作成し、main パッケージを実行（引数はファイルではなくパッケージのパス）

```sh
moon new my_project
cd my_project
moon run cmd/main
```

型チェックだけ行う・整形する・公開 API（.mbti）を書き出す

```sh
moon check
moon fmt
moon info
```

### ビルドターゲット

出力先を選んでビルド（`wasm` / `wasm-gc` / `js` / `native` / `llvm` / `all`）

```sh
moon build --target js
moon build --target wasm-gc
moon build --target native
```

### テスト

テストを実行し、`inspect` のスナップショットを現在の出力で書き換える

```sh
moon test
moon test --update
```

### パッケージ

mooncakes.io のパッケージを依存に追加

```sh
moon add moonbitlang/x
moon tree
```

### 基本の構文

関数・可変変数・範囲ループ・文字列埋め込み

```moonbit
fn add(a : Int, b : Int) -> Int {
  a + b
}

fn main {
  let mut total = 0
  for i in 0..<5 {
    total = total + add(i, 1)
  }
  println("total = \{total}")
}
```

構造体とメソッド

```moonbit
struct Point {
  x : Int
  y : Int
}

fn Point::norm2(self : Point) -> Int {
  self.x * self.x + self.y * self.y
}

test "norm2" {
  let p = Point::{ x: 3, y: 4 }
  assert_eq(p.norm2(), 25)
}
```

列挙型とパターンマッチ

```moonbit
enum Shape {
  Circle(Int)
  Rect(Int, Int)
}

fn area(s : Shape) -> Int {
  match s {
    Circle(r) => 3 * r * r
    Rect(w, h) => w * h
  }
}
```

### テストブロック

`assert_eq` で比較し、`inspect` で出力をスナップショットとして固定する

```moonbit
test "add" {
  assert_eq(add(1, 2), 3)
  inspect(add(20, 22), content="42")
}
```

### エラー処理

`raise` 付きの関数で `fail` し、呼び出し側は `try` / `catch` で受ける

```moonbit
fn safe_div(a : Int, b : Int) -> Int raise Failure {
  if b == 0 {
    fail("division by zero")
  }
  a / b
}

fn main {
  try {
    println(safe_div(10, 0))
  } catch {
    Failure::Failure(msg) => println(msg)
  }
}
```
