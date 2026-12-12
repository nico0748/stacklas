---
intro: WebAssembly（Wasm）の基本を、テキスト形式（WAT）で小さなモジュールを書き、JavaScript から呼びながら上から順に読めるようにまとめています。実際の開発では Rust や C などからコンパイルして使うことが多いですが、WAT を読めると生成されたコードの確認やデバッグに役立ちます。後半では C・Rust からのコンパイルと、ブラウザの外（WASI）で動かす方法も扱います。
requires: wabt の wat2wasm（1.0.39 以降。npm の wabt パッケージでも可）と Node.js 22 以降。WASI の例は Wasmtime で実行
playground: https://webassembly.github.io/wabt/demo/wat2wasm/
resources:
  - { label: WebAssembly（MDN 日本語）, url: https://developer.mozilla.org/ja/docs/WebAssembly }
  - { label: WebAssembly Core Specification, url: https://webassembly.github.io/spec/core/ }
  - { label: WebAssembly Component Model のドキュメント, url: https://component-model.bytecodealliance.org/ }
---

### はじめの一歩

WebAssembly はブラウザやサーバーで動く、CPU に依存しないバイナリ形式の命令セットです。バイナリ（`.wasm`）と 1 対 1 に対応するテキスト形式（WAT、`.wat`）があり、括弧で囲む S 式で書きます。2 つの数を足す関数を作ってみます。

```wasm
;; add.wat
(module
  ;; i32 を 2 つ受け取って足し、"add" という名前で公開する
  (func $add (export "add") (param $a i32) (param $b i32) (result i32)
    local.get $a
    local.get $b
    i32.add)
)
```

wabt（WebAssembly Binary Toolkit）の `wat2wasm` でバイナリに変換します。

```sh
npm install -g wabt        # または brew install wabt / apt install wabt
wat2wasm add.wat -o add.wasm
wasm2wat add.wasm          # バイナリからテキストに戻す
```

JavaScript から読み込んで呼び出します。Node.js でもブラウザでも同じ `WebAssembly` API を使います。

```js
// run.mjs（node run.mjs で実行）
import { readFile } from "node:fs/promises";

const bytes = await readFile("add.wasm");
const { instance } = await WebAssembly.instantiate(bytes); // コンパイルとインスタンス化
console.log(instance.exports.add(2, 40)); // 42
```

### モジュールの構成

1 つの `.wasm` ファイルが 1 つのモジュールです。モジュールは次のような部品（セクション）を持ち、外部とのやり取りは import と export だけで行います。

| 部品 | 役割 |
| --- | --- |
| `type` | 関数の型（引数と戻り値） |
| `import` | 外部（JavaScript やホスト）から受け取る関数・メモリなど |
| `func` | 関数の本体 |
| `memory` | 線形メモリ（64 KiB 単位のバイト配列） |
| `global` | グローバル変数 |
| `table` | 関数参照の表（間接呼び出し用） |
| `data` / `elem` | メモリ・テーブルの初期値 |
| `export` | 外部に公開する名前 |
| `start` | インスタンス化したときに自動で呼ぶ関数 |

```wasm
;; parts.wat
(module
  (import "env" "log" (func $log (param i32)))   ;; JavaScript から受け取る関数
  (memory (export "memory") 1)                   ;; 1 ページ = 64 KiB
  (global $calls (mut i32) (i32.const 0))        ;; 書き換え可能なグローバル変数
  (data (i32.const 0) "Wasm")                    ;; メモリの 0 番地からの初期値

  (func $init                                    ;; start で自動実行される
    (call $log (i32.const 1)))
  (start $init)

  (func $first_byte (result i32)                 ;; メモリの 0 番地を 1 バイト読む
    (global.set $calls (i32.add (global.get $calls) (i32.const 1)))
    (i32.load8_u (i32.const 0)))
  (export "firstByte" (func $first_byte))        ;; export は別に書いてもよい
)
```

```js
// parts.mjs
import { readFile } from "node:fs/promises";

const { instance } = await WebAssembly.instantiate(await readFile("parts.wasm"), {
  env: { log: (n) => console.log("start で呼ばれた:", n) }, // import に渡すオブジェクト
});
console.log(instance.exports.firstByte()); // 87（"W" の文字コード）
console.log(Object.keys(instance.exports)); // [ 'memory', 'firstByte' ]
```

実行すると、インスタンス化の時点で先に「start で呼ばれた: 1」が表示されます。コメントは `;;` で行末まで、`(; ... ;)` で範囲を囲みます。

### 値の型と数値演算

基本の型は 32・64 ビット整数（`i32`、`i64`）と浮動小数点数（`f32`、`f64`）の 4 つです。整数には「符号付き」「符号なし」の区別がなく、割り算や比較の命令名（`_s` / `_u`）で解釈を選びます。

```wasm
;; numbers.wat
(module
  (func (export "divS") (param i32 i32) (result i32)
    (i32.div_s (local.get 0) (local.get 1)))     ;; 符号付きとして割る
  (func (export "divU") (param i32 i32) (result i32)
    (i32.div_u (local.get 0) (local.get 1)))     ;; 符号なしとして割る
  (func (export "mega") (param i64) (result i64)
    (i64.mul (local.get 0) (i64.const 1000000)))
  (func (export "hypot") (param f64 f64) (result f64)
    (f64.sqrt (f64.add (f64.mul (local.get 0) (local.get 0))
                       (f64.mul (local.get 1) (local.get 1)))))
  (func (export "toInt") (param f64) (result i32)
    (i32.trunc_sat_f64_s (local.get 0)))         ;; 範囲外は最大・最小値に丸める変換
)
```

```js
// numbers.mjs
import { readFile } from "node:fs/promises";

const { instance } = await WebAssembly.instantiate(await readFile("numbers.wasm"));
const { divS, divU, mega, hypot, toInt } = instance.exports;
console.log(divS(-7, 2), divU(-7, 2)); // -3 2147483644
console.log(mega(5_000_000_000n));     // 5000000000000000n（i64 は BigInt でやり取りする）
console.log(hypot(3, 4));              // 5
console.log(toInt(-3.9), toInt(1e20)); // -3 2147483647
```

型変換は `i64.extend_i32_s`（i32 → i64）、`i32.wrap_i64`（i64 → i32）、`f64.convert_i32_s`（整数 → 浮動小数点）のように、すべて明示的な命令で行います。

### スタックマシンと折り畳み形式

Wasm の命令は「値をスタックに積み、命令がスタックから取り出して結果を積む」スタックマシンとして動きます。同じ処理を、命令を並べる形式と、括弧で入れ子にする折り畳み形式（folded form）の両方で書けます。

```wasm
;; stack.wat
(module
  ;; (a + b) * c を命令の並びで書く
  (func (export "calc1") (param $a i32) (param $b i32) (param $c i32) (result i32)
    local.get $a   ;; スタック: [a]
    local.get $b   ;; [a, b]
    i32.add        ;; [a+b]
    local.get $c   ;; [a+b, c]
    i32.mul)       ;; [(a+b)*c] が戻り値になる

  ;; 同じ計算を折り畳み形式で書く（内側から順に評価される）
  (func (export "calc2") (param $a i32) (param $b i32) (param $c i32) (result i32)
    (i32.mul (i32.add (local.get $a) (local.get $b)) (local.get $c)))

  ;; ローカル変数と local.tee（代入しつつ値をスタックにも残す）
  (func (export "twiceSquare") (param $x i32) (result i32)
    (local $sq i32)
    (i32.add
      (local.tee $sq (i32.mul (local.get $x) (local.get $x)))
      (local.get $sq)))
)
```

```js
// stack.mjs
import { readFile } from "node:fs/promises";

const { instance } = await WebAssembly.instantiate(await readFile("stack.wasm"));
const { calc1, calc2, twiceSquare } = instance.exports;
console.log(calc1(2, 3, 4), calc2(2, 3, 4), twiceSquare(3)); // 20 20 18
```

`wasm2wat` が出力するのは命令の並びの形式です。関数の終わりでスタックに残っている値が、`result` で宣言した型・個数とちょうど一致している必要があり、合わないとコンパイル時（検証時）にエラーになります。

### 関数と複数の戻り値

関数は `call` で呼びます。戻り値を複数返すこともでき、JavaScript には配列として渡されます。

```wasm
;; funcs.wat
(module
  (func $divmod (export "divmod") (param $a i32) (param $b i32) (result i32 i32)
    (i32.div_s (local.get $a) (local.get $b))    ;; 1 つ目の戻り値
    (i32.rem_s (local.get $a) (local.get $b)))   ;; 2 つ目の戻り値

  (func $fact (export "fact") (param $n i64) (result i64)
    (if (result i64) (i64.le_s (local.get $n) (i64.const 1))
      (then (i64.const 1))
      (else
        (i64.mul (local.get $n)
                 (call $fact (i64.sub (local.get $n) (i64.const 1)))))))

  (func (export "sumOfDivmod") (param i32 i32) (result i32)
    (call $divmod (local.get 0) (local.get 1))   ;; スタックに 2 つ積まれる
    i32.add)
)
```

```js
// funcs.mjs
import { readFile } from "node:fs/promises";

const { instance } = await WebAssembly.instantiate(await readFile("funcs.wasm"));
const { divmod, fact, sumOfDivmod } = instance.exports;
console.log(divmod(17, 5));      // [ 3, 2 ]
console.log(fact(20n));          // 2432902008176640000n
console.log(sumOfDivmod(17, 5)); // 5
```

### 制御構造

制御構造は `block`・`loop`・`if` の 3 つで、`br`（無条件）と `br_if`（条件付き）で抜けたり戻ったりします。`br` の行き先は、`block` なら「その終わり」、`loop` なら「その先頭」です。

```wasm
;; control.wat
(module
  ;; 1 から n までの合計
  (func (export "sumTo") (param $n i32) (result i32)
    (local $i i32)
    (local $sum i32)
    (local.set $i (i32.const 1))
    (block $done
      (loop $next
        (br_if $done (i32.gt_s (local.get $i) (local.get $n)))  ;; i > n なら block を抜ける
        (local.set $sum (i32.add (local.get $sum) (local.get $i)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $next)))                                             ;; loop の先頭に戻る
    (local.get $sum))

  ;; 符号を -1 / 0 / 1 で返す
  (func (export "sign") (param $x i32) (result i32)
    (if (result i32) (i32.lt_s (local.get $x) (i32.const 0))
      (then (i32.const -1))
      (else
        (select (i32.const 1) (i32.const 0) (local.get $x)))))  ;; x が 0 以外なら 1
)
```

```js
// control.mjs
import { readFile } from "node:fs/promises";

const { instance } = await WebAssembly.instantiate(await readFile("control.wasm"));
const { sumTo, sign } = instance.exports;
console.log(sumTo(100));                  // 5050
console.log(sign(-5), sign(0), sign(9));  // -1 0 1
```

条件は i32 で表し、0 が偽、それ以外が真です。`goto` のような任意のジャンプはなく、この構造化された制御だけで書くため、検証や高速なコンパイルがしやすくなっています。

### JavaScript の関数を呼ぶ

Wasm から画面表示や時刻取得などはできないので、必要な機能は import で外から受け取ります。

```wasm
;; imports.wat
(module
  (import "env" "log" (func $log (param i32)))
  (func (export "countdown") (param $n i32)
    (loop $again
      (call $log (local.get $n))
      (local.set $n (i32.sub (local.get $n) (i32.const 1)))
      (br_if $again (i32.gt_s (local.get $n) (i32.const 0)))))
)
```

```js
// imports.mjs
import { readFile } from "node:fs/promises";

const imports = {
  env: { log: (n) => console.log("残り", n) }, // "env" "log" に対応する
};
const { instance } = await WebAssembly.instantiate(await readFile("imports.wasm"), imports);
instance.exports.countdown(3); // 残り 3 / 残り 2 / 残り 1
```

import に必要な関数が足りないと、インスタンス化の時点で `LinkError` になります。

### 線形メモリと文字列

Wasm が直接扱えるのは数値だけです。文字列や配列は「線形メモリ」というバイト配列に置き、先頭位置（ポインタ）と長さを数値でやり取りします。JavaScript からは `memory.buffer`（`ArrayBuffer`）として同じメモリを読み書きできます。

```wasm
;; memory.wat
(module
  (import "env" "print" (func $print (param i32 i32)))  ;; (ポインタ, 長さ)
  (memory (export "memory") 1)
  (data (i32.const 16) "Hello, Wasm!")                  ;; 16 番地から 12 バイト

  (func (export "hello")
    (call $print (i32.const 16) (i32.const 12)))

  ;; メモリ上の英小文字を大文字にする
  (func (export "upper") (param $ptr i32) (param $len i32)
    (local $end i32)
    (local $c i32)
    (local.set $end (i32.add (local.get $ptr) (local.get $len)))
    (block $done
      (loop $next
        (br_if $done (i32.ge_u (local.get $ptr) (local.get $end)))
        (local.set $c (i32.load8_u (local.get $ptr)))            ;; 1 バイト読む
        (if (i32.and (i32.ge_u (local.get $c) (i32.const 97))    ;; 'a' 以上
                     (i32.le_u (local.get $c) (i32.const 122)))  ;; 'z' 以下
          (then
            (i32.store8 (local.get $ptr) (i32.sub (local.get $c) (i32.const 32)))))
        (local.set $ptr (i32.add (local.get $ptr) (i32.const 1)))
        (br $next))))
)
```

```js
// memory.mjs
import { readFile } from "node:fs/promises";

let memory;
const { instance } = await WebAssembly.instantiate(await readFile("memory.wasm"), {
  env: {
    print: (ptr, len) => {
      const bytes = new Uint8Array(memory.buffer, ptr, len); // メモリの一部を見る窓
      console.log(new TextDecoder().decode(bytes));
    },
  },
});
memory = instance.exports.memory;
instance.exports.hello(); // Hello, Wasm!

const input = new TextEncoder().encode("make me loud"); // UTF-8 のバイト列にする
new Uint8Array(memory.buffer, 100, input.length).set(input); // 100 番地に書き込む
instance.exports.upper(100, input.length);
console.log(new TextDecoder().decode(new Uint8Array(memory.buffer, 100, input.length))); // MAKE ME LOUD
console.log(memory.buffer.byteLength); // 65536
```

メモリは `memory.grow` 命令（JavaScript からは `memory.grow(ページ数)`）で増やせます。増やすと古い `ArrayBuffer` は使えなくなるので、`Uint8Array` は使うたびに作り直します。範囲外のアドレスを読み書きするとトラップ（実行時エラー）になり、ほかのメモリを壊すことはありません。

### グローバル変数とテーブル

`global` は関数の外で値を持つ変数です。`table` には関数の参照を並べておき、`call_indirect` で番号を指定して呼び出します（C の関数ポインタや仮想関数はこれで実現されます）。

```wasm
;; table.wat
(module
  (global $counter (mut i32) (i32.const 0))
  (global (export "VERSION") i32 (i32.const 3))     ;; 書き換えできない定数

  (func (export "inc") (result i32)
    (global.set $counter (i32.add (global.get $counter) (i32.const 1)))
    (global.get $counter))

  (type $binop (func (param i32 i32) (result i32)))
  (func $add (type $binop) (i32.add (local.get 0) (local.get 1)))
  (func $sub (type $binop) (i32.sub (local.get 0) (local.get 1)))
  (func $mul (type $binop) (i32.mul (local.get 0) (local.get 1)))
  (table 3 funcref)
  (elem (i32.const 0) $add $sub $mul)              ;; テーブルの 0〜2 番に並べる

  (func (export "apply") (param $op i32) (param $a i32) (param $b i32) (result i32)
    (call_indirect (type $binop) (local.get $a) (local.get $b) (local.get $op)))
)
```

```js
// table.mjs
import { readFile } from "node:fs/promises";

const { instance } = await WebAssembly.instantiate(await readFile("table.wasm"));
const { inc, VERSION, apply } = instance.exports;
inc();
console.log(inc(), VERSION.value);        // 2 3（global は WebAssembly.Global として見える）
console.log(apply(0, 6, 7), apply(2, 6, 7)); // 13 42
```

`call_indirect` は呼び出し時に関数の型を確かめ、型が違えば実行を止めます。

### トラップとエラーの扱い

0 での割り算、範囲外のメモリアクセス、`unreachable` 命令などはトラップになり、Wasm の実行がその場で止まります。JavaScript 側には `WebAssembly.RuntimeError` として届きます。

```wasm
;; trap.wat
(module
  (func (export "div") (param i32 i32) (result i32)
    (i32.div_s (local.get 0) (local.get 1)))
  (func (export "fail")
    unreachable)                         ;; ここに来たら必ずトラップ
  (memory 1)
  (func (export "peek") (param i32) (result i32)
    (i32.load (local.get 0)))
)
```

```js
// trap.mjs
import { readFile } from "node:fs/promises";

const { instance } = await WebAssembly.instantiate(await readFile("trap.wasm"));
for (const run of [
  () => instance.exports.div(1, 0),
  () => instance.exports.fail(),
  () => instance.exports.peek(70000),
]) {
  try {
    run();
  } catch (e) {
    console.log(e instanceof WebAssembly.RuntimeError, e.message);
  }
}
// true divide by zero
// true unreachable
// true memory access out of bounds
```

メッセージの文言は実行環境（ここでは Node.js の V8）によって変わります。Wasm 3.0 では `throw` / `try_table` による例外処理も標準になり、C++ や Kotlin などの例外を Wasm の中で扱えるようになりました。

### ブラウザで読み込む

ブラウザでは `fetch` と `WebAssembly.instantiateStreaming` を組み合わせると、ダウンロードしながらコンパイルできます。サーバーは `.wasm` を `Content-Type: application/wasm` で返す必要があります。

```html
<!-- index.html -->
<!doctype html>
<meta charset="utf-8">
<p id="out"></p>
<script type="module">
  const { instance } = await WebAssembly.instantiateStreaming(fetch("add.wasm"));
  document.querySelector("#out").textContent = `2 + 40 = ${instance.exports.add(2, 40)}`;
</script>
```

```sh
python3 -m http.server 8000   # http://localhost:8000/ を開く（file:// では fetch できない）
```

### C や Rust からコンパイルする

実際のアプリでは、ほかの言語のコンパイラに `.wasm` を出力させます。Clang は標準で `wasm32` ターゲットを持っています。

```c
// fib.c
__attribute__((export_name("fib")))   // "fib" という名前で export する
int fib(int n) {
    return n < 2 ? n : fib(n - 1) + fib(n - 2);
}
```

```sh
clang --target=wasm32 -O2 -nostdlib -Wl,--no-entry -o fib.wasm fib.c
wasm2wat fib.wasm | head -20   # 生成された WAT を確かめる
```

Rust では `wasm32-unknown-unknown` ターゲットを追加してビルドします。

```rust
// fib.rs
#[unsafe(no_mangle)] // 関数名を変えずに export する
pub extern "C" fn fib(n: i32) -> i32 {
    if n < 2 { n } else { fib(n - 1) + fib(n - 2) }
}
```

```sh
rustup target add wasm32-unknown-unknown
rustc --edition 2024 --target wasm32-unknown-unknown --crate-type cdylib -O fib.rs -o fib_rs.wasm
```

どちらの `.wasm` も「はじめの一歩」と同じ JavaScript で読み込み、`instance.exports.fib(20)` で `6765` が返ります。文字列や構造体を JavaScript とやり取りするコードを手で書くのは大変なので、Rust なら wasm-bindgen / wasm-pack、C・C++ なら Emscripten といった「つなぎのコード」を生成するツールを使うのが一般的です。

### WASI でブラウザの外で動かす

WASI（WebAssembly System Interface）は、ファイルや標準出力などの OS の機能を Wasm から使うための標準インターフェースです。Wasmtime や Wasmer などのランタイムで、ブラウザの外でも実行できます。WASI の `fd_write` を import して標準出力に書いてみます。

```wasm
;; hello_wasi.wat
(module
  (import "wasi_snapshot_preview1" "fd_write"
    (func $fd_write (param i32 i32 i32 i32) (result i32)))
  (memory (export "memory") 1)
  (data (i32.const 8) "Hello, WASI!\n")

  (func (export "_start")            ;; WASI のプログラムの入口
    ;; iovec（書き出すデータの位置と長さの組）を 0 番地に作る
    (i32.store (i32.const 0) (i32.const 8))    ;; 位置
    (i32.store (i32.const 4) (i32.const 13))   ;; 長さ
    (drop
      (call $fd_write
        (i32.const 1)                ;; fd 1 = 標準出力
        (i32.const 0)                ;; iovec の配列の位置
        (i32.const 1)                ;; iovec の個数
        (i32.const 100))))           ;; 書いたバイト数を受け取る場所
)
```

```sh
wasmtime hello_wasi.wat       # Hello, WASI!（Wasmtime は .wat も直接実行できる）
wat2wasm hello_wasi.wat && wasmtime hello_wasi.wasm
```

`wasi_snapshot_preview1` は最初期の WASI（0.1）です。現在の WASI 0.2 以降は Component Model の上に定義され、WIT というインターフェース定義言語で型付きの関数（文字列やレコードを含む）を定義して、言語の違うコンポーネント同士をつなげます。Rust の `wasm32-wasip2` ターゲットや Go の `GOOS=wasip1` などで、WASI 向けのバイナリを直接出力できます。

### 練習問題

線形メモリに並んだ i32 の配列（先頭位置 `ptr`、要素数 `len`）の合計を返す関数 `sum` を WAT で書き、JavaScript から `[3, 1, 4, 1, 5, 9, 2, 6]` を書き込んで呼んでみましょう。i32 は 1 要素 4 バイトです。

<details>
<summary>解答例</summary>

```wasm
;; sum.wat
(module
  (memory (export "memory") 1)
  (func (export "sum") (param $ptr i32) (param $len i32) (result i32)
    (local $end i32)
    (local $total i32)
    (local.set $end
      (i32.add (local.get $ptr) (i32.mul (local.get $len) (i32.const 4))))
    (block $done
      (loop $next
        (br_if $done (i32.ge_u (local.get $ptr) (local.get $end)))
        (local.set $total
          (i32.add (local.get $total) (i32.load (local.get $ptr))))
        (local.set $ptr (i32.add (local.get $ptr) (i32.const 4)))
        (br $next)))
    (local.get $total))
)
```

```js
// sum.mjs
import { readFile } from "node:fs/promises";

const { instance } = await WebAssembly.instantiate(await readFile("sum.wasm"));
const { memory, sum } = instance.exports;
const data = [3, 1, 4, 1, 5, 9, 2, 6];
new Int32Array(memory.buffer, 0, data.length).set(data); // 0 番地から書き込む
console.log(sum(0, data.length)); // 31
```

</details>
