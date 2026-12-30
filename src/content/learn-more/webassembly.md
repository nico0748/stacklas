---
can:
  - { text: 利用者が入力した式をその場でコンパイルし、1 コマに 26 万回呼んで絵を描ける, see: 式を書き換えると模様が変わるページ }
  - { text: 他人が書いたコードの求める機能を先に調べ、時間を区切って動かせる, see: 信用できないプラグインを動かす }
  - { text: Rust のライブラリを、JavaScript の関数と同じ書き方でブラウザから使える, see: wasm-bindgen で Rust の部品を使う }
  - { text: 同じ部品を Python にも組み込み、実行量とメモリに上限を付けられる, see: Wasmtime で Python から呼ぶ }
  - { text: 画像の全画素の計算を、JavaScript のループの 10 倍以上の速さで行える, see: 16 バイトを一度に計算する SIMD }
note: '`.wat` は `wat2wasm 名前.wat` で `.wasm` に変えます（`npm install -g wabt`）。`.mjs` は、同じフォルダーで `node 名前.mjs` と実行します。'
checked: wabt 1.0.39、Binaryen 134、Node.js 22.24、Chrome 159、Clang 18、Rust 1.97、wasm-bindgen 0.2.131（wasm-pack 0.15.2）、Python 3.13 と wasmtime 51 で実行。Firefox と Safari では動かしていない
---

## この言語ならではの書き方

### 番号で飛び先を選ぶ br_table

> 囲みを何段抜けるかの違いだけで、`switch` と同じ分岐を作る。

Wasm には、好きな場所へ飛ぶ命令がありません。`block` を分岐の数だけ重ね、どこまで外へ抜けるかで行き先を分けます。

```wasm
;; size.wat
(module
  (func (export "bytes") (param $kind i32) (result i32)
    (block $other
      (block $f64
        (block $i32
          (block $u8
            (br_table $u8 $i32 $f64 $other (local.get $kind)))
          ;; $u8 を抜けると、ここに来る（kind = 0）
          (return (i32.const 1)))
        (return (i32.const 4)))      ;; $i32 を抜けた先（kind = 1）
      (return (i32.const 8)))        ;; $f64 を抜けた先（kind = 2）
    (i32.const -1))                  ;; $other を抜けた先（3 以上）
)
```

```js
// size.mjs
import { readFile } from "node:fs/promises";

const { instance } = await WebAssembly.instantiate(await readFile("size.wasm"));
console.log([0, 1, 2, 3, -1].map(instance.exports.bytes)); // [ 1, 4, 8, -1, -1 ]
```

`br_table` は、番号の順に並べたラベルから 1 つを選んで抜けます。最後の `$other` は既定の行き先です。番号は符号なしで比べるので、-1 も大きすぎる数として既定に回り、範囲の確認は要りません。`return` の代わりに処理だけを書くと、C の `break` を忘れたときと同じく、次の番号の処理へ続きます。

ラベルの名前はバイナリに残らず、「何段外か」という数になります。C の `case` の多い `switch` から作った Wasm を `wasm2wat` で読むと、次の形で出てきます。0 が一番内側の `block` です。

```text
br_table 0 (;@4;) 1 (;@3;) 2 (;@2;) 3 (;@1;)
```

### 値を積んだまま回る loop

> 変数に戻さず、スタックに残した値を次の回へそのまま渡す。

`block`、`loop`、`if` にも、関数と同じように引数と戻り値の型を付けられます。引数は、その時点のスタックから取られます。画面の縦横比を約分するときに使う、最大公約数の計算です。

```wasm
;; gcd.wat
(module
  (func (export "gcd") (param $a i32) (param $b i32) (result i32)
    local.get $a
    local.get $b                        ;; スタック: [a, b]
    (loop $again (param i32 i32) (result i32)
      local.tee $b                      ;; [a, b]    b を写しておく
      i32.rem_u                         ;; [a % b]
      local.set $a                      ;; []        a = 余り
      local.get $b
      local.get $a                      ;; [b, 余り] 次の回の [a, b]
      (br_if $again (local.get $a))     ;; 余りが 0 でなければ、2 つを持って先頭へ
      drop))                            ;; [b]       残った 1 つが答え
)
```

```js
// gcd.mjs
import { readFile } from "node:fs/promises";

const { instance } = await WebAssembly.instantiate(await readFile("gcd.wasm"));
console.log(instance.exports.gcd(1920, 1080)); // 120
```

同じ `br` でも、運ぶ値は行き先で変わります。`loop` へは先頭に戻るので引数の型の値を、`block` へは終わりに抜けるので戻り値の型の値を持っていきます。

スタックに残る個数は、実行する前に検証されます。最後の `drop` を消すと、`wat2wasm` が次のように断ります。

```text
type mismatch at end of loop, expected [] but got [i32]
```

コンパイラが出す Wasm では、変数（`local`）に入れて回す形も多く見かけます。手で書くときは、持ち回る値が 1 つか 2 つならこの形、それ以上なら `local` のほうが読みやすくなります。

### 中身を見ずに預かる externref

> JavaScript の文字列やオブジェクトを、メモリに写さずに受け取って使う。

`externref` は「外の世界の値への参照」という型です。Wasm からは中身を読めず、変数や表にしまうか、外から借りた関数に渡すことしかできません。

```wasm
;; lines.wat
(module
  (import "wasm:js-string" "length"
    (func $length (param externref) (result i32)))
  (import "wasm:js-string" "charCodeAt"
    (func $charCodeAt (param externref i32) (result i32)))

  (func (export "countLines") (param $text externref) (result i32)
    (local $i i32)
    (local $n i32)
    (local.set $i (call $length (local.get $text)))
    (block $done
      (loop $next
        (br_if $done (i32.eqz (local.get $i)))
        (local.set $i (i32.sub (local.get $i) (i32.const 1)))
        (local.set $n
          (i32.add (local.get $n)
            (i32.eq (call $charCodeAt (local.get $text) (local.get $i))
                    (i32.const 10))))             ;; 改行なら 1、違えば 0 を足す
        (br $next)))
    (local.get $n))
)
```

```js
// lines.mjs
import { readFile } from "node:fs/promises";

const jsString = {
  length: (s) => s.length,
  charCodeAt: (s, i) => s.charCodeAt(i),
};
const { instance } = await WebAssembly.instantiate(
  await readFile("lines.wasm"),
  { "wasm:js-string": jsString },
  { builtins: ["js-string"] },              // 対応していない環境では無視される
);
console.log(instance.exports.countLines("一行目\n二行目\n")); // 2
```

線形メモリを使う方法と違い、文字列を UTF-8 に変換して写す手間も、メモリの確保もありません。DOM の要素や `Map` も、同じように受け渡せます。

`"wasm:js-string"` は、エンジンが自前で用意している文字列の関数に付いた名前です。`builtins` を指定すると、`jsString` の関数は使われず、JavaScript を経由しない処理に置き換わります。Chrome 130、Firefox 134、Safari 26.2 以降が対応しています。対応していない環境では、渡しておいた `jsString` がそのまま使われます。

### あとから差し込めるモジュール

> 動いているモジュールのメモリと関数の表に、別の `.wasm` の処理を足す。

メモリと、関数を並べた表（テーブル）は、モジュールの間で共有できます。`host.wat` は、文字を 1 つずつ、表の `$id` 番の関数に通します。この時点で、表は空です。

```wasm
;; host.wat: メモリと表を公開し、1 バイトごとに表の関数を呼ぶ
(module
  (memory (export "memory") 1)
  (table (export "filters") 8 funcref)
  (type $filter (func (param i32) (result i32)))

  (func (export "run") (param $id i32) (param $len i32)
    (local $i i32)
    (loop $next
      (i32.store8 (local.get $i)
        (call_indirect (type $filter)
          (i32.load8_u (local.get $i))
          (local.get $id)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br_if $next (i32.lt_u (local.get $i) (local.get $len)))))
)
```

```wasm
;; mask.wat: 数字を * に変える処理。あとから表の 3 番に入る
(module
  (import "host" "filters" (table 8 funcref))
  (func $mask (param $c i32) (result i32)
    (select (i32.const 42) (local.get $c)
      (i32.lt_u (i32.sub (local.get $c) (i32.const 48)) (i32.const 10))))
  (elem (i32.const 3) $mask)
)
```

```js
// link.mjs
import { readFile } from "node:fs/promises";

const load = async (file, imports) =>
  (await WebAssembly.instantiate(await readFile(file), imports)).instance.exports;

const host = await load("host.wasm");
const bytes = new TextEncoder().encode("tel 03-1234");
new Uint8Array(host.memory.buffer).set(bytes);

try { host.run(3, bytes.length); } catch (e) { console.log(e.message); }
// null function or function signature mismatch

await load("mask.wasm", { host });                // 読み込むだけで、表の 3 番が埋まる
host.run(3, bytes.length);
console.log(new TextDecoder().decode(host.memory.buffer.slice(0, bytes.length)));
// tel **-****
```

`mask.wasm` には `export` がありません。`elem` が、読み込まれた瞬間に借りた表の 3 番を埋めるからです。`host.wasm` を作り直さずに処理を増やせるので、実行中にライブラリを読み込む仕組み（C の `dlopen` に当たるもの）もこの形で作れます。

呼ぶ側の `(type $filter)` は、差し込まれた関数の型と実行時に比べられます。引数の数が違う関数が入っていると、空のときと同じエラーで止まります。共有したメモリのほうには、こうした確認がありません。どの番地を誰が使うかは、モジュールの間で取り決めます。

## 一歩進んだ記法

### 16 バイトを一度に計算する SIMD

> 画像の 4 画素をまとめて明るくし、255 を超えた分も命令の側で止める。

`v128` は 16 バイトの値の型です。中身を何個に区切るかは型ではなく命令が決め、`i8x16` なら 1 バイトを 16 個、`i32x4` なら 4 バイトを 4 個と見なします。

```wasm
;; bright.wat: RGBA の画像を、4 画素（16 バイト）ずつ明るくする
(module
  (memory (export "memory") 200)
  (func (export "brighten") (param $len i32) (param $amount i32)
    (local $p i32)
    (local $add v128)
    (local.set $add
      (v128.and
        (i8x16.splat (local.get $amount))             ;; 16 か所に同じ値を並べる
        (v128.const i32x4 0xffffff 0xffffff 0xffffff 0xffffff)))  ;; 透明度の所は 0
    (loop $next
      (v128.store (local.get $p)
        (i8x16.add_sat_u (v128.load (local.get $p)) (local.get $add)))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (br_if $next (i32.lt_u (local.get $p) (local.get $len)))))
)
```

```js
// bright.mjs
import { readFile } from "node:fs/promises";

const { instance } = await WebAssembly.instantiate(await readFile("bright.wasm"));
const { memory, brighten } = instance.exports;
const px = new Uint8ClampedArray(memory.buffer, 0, 1920 * 1080 * 4);
px.set([10, 120, 250, 255]);
brighten(px.length, 20);
console.log([...px.subarray(0, 4)]); // [ 30, 140, 255, 255 ]
```

`$add` は「赤、緑、青には 20、透明度には 0」という足す量を 4 画素分並べたものです。`v128.and` で透明度の所だけを消して作ります。x86 では SSE、ARM では NEON の命令に変わるので、CPU ごとに書き分けません。

命令名の `sat` は、あふれたら最大値で止める計算（飽和演算）です。`i8x16.add` と書くと 250 + 20 が 14 に戻り、明るい所が黒くなります。

```text
[ 30, 140, 14, 255 ]
```

フル HD の画像 1 枚は約 0.5 ミリ秒で、同じ処理を JavaScript のループで書くと約 10 ミリ秒でした（Node.js 22。環境で変わります）。C や Rust から作るときは、Clang の `-msimd128` のような指定を付けない限り、この命令は使われません。

### メモリを使わない GC のオブジェクト

> 確保も解放も書かず、つながったデータを JavaScript と同じ回収の仕組みに任せる。

Wasm 3.0 の機能です。`struct` で作った値は線形メモリには置かれず、使われなくなるとブラウザや Node.js のガベージコレクターが片付けます。元に戻せる、足し算の履歴の例です。

```wasm
;; history.wat
(module
  (type $entry (struct
    (field $value i32)
    (field $prev (ref null $entry))))                 ;; 1 つ前への参照。なければ null

  (func (export "push") (param $prev (ref null $entry)) (param $value i32)
                        (result (ref $entry))
    (struct.new $entry (local.get $value) (local.get $prev)))

  (func (export "undo") (param $e (ref $entry)) (result (ref null $entry))
    (struct.get $entry $prev (local.get $e)))

  (func (export "total") (param $e (ref null $entry)) (result i32)
    (local $sum i32)
    (block $end
      (loop $next
        (br_if $end (ref.is_null (local.get $e)))
        (local.set $sum
          (i32.add (local.get $sum) (struct.get $entry $value (local.get $e))))
        (local.set $e (struct.get $entry $prev (local.get $e)))
        (br $next)))
    (local.get $sum))
)
```

```js
// history.mjs
import { readFile } from "node:fs/promises";

const { instance } = await WebAssembly.instantiate(await readFile("history.wasm"));
const { push, undo, total } = instance.exports;

const a = push(null, 100);
const b = push(a, 30);
const c = push(a, 5);                                // a から枝分かれした、もう 1 つの履歴
console.log(total(b), total(c), total(undo(b)));     // 130 105 100
console.log(typeof b, b.value, Object.keys(b));      // object undefined []
try { undo(null); } catch (e) { console.log(e.message); }
// type incompatibility when transforming from/to JS
```

`wat2wasm`（1.0.39）はこの記法を読めないので、Binaryen の `wasm-as` を使います。

```sh
npm install -g binaryen
wasm-as --enable-gc --enable-reference-types history.wat -o history.wasm
node history.mjs
```

`(ref $entry)` は null を許さない型、`(ref null $entry)` は許す型です。`undo(null)` は、関数の中に入る前に断られます。JavaScript からは中身が見えない値になるので、読む手段は `total` のような関数として公開します。

Kotlin や Dart が出力する Wasm は、この型を使います。自前のガベージコレクターを `.wasm` に入れずに済むためです。C や Rust のようにメモリを番地で扱う言語は、今までどおり線形メモリを使います。

### 積み上がらない末尾呼び出し

> 状態ごとに関数を分け、何百万回呼び合ってもスタックを使い切らない。

Wasm 3.0 の機能です。`return_call` は、今の関数の場所を片付けてから次の関数へ移ります。下は、空白の中にいる `$space` と、語の中にいる `$word` が、1 文字ごとに呼び合って語を数える例です。

```wasm
;; words.wat: 空白で区切られた語を数える
(module
  (memory (export "memory") 32)

  (func $space (param $p i32) (param $end i32) (param $n i32) (result i32)
    (if (i32.eq (local.get $p) (local.get $end)) (then (return (local.get $n))))
    (if (i32.le_u (i32.load8_u (local.get $p)) (i32.const 32))
      (then (return_call $space                      ;; 空白が続く
        (i32.add (local.get $p) (i32.const 1)) (local.get $end) (local.get $n))))
    (return_call $word                               ;; 語が始まったので 1 つ数える
      (local.get $p) (local.get $end) (i32.add (local.get $n) (i32.const 1))))

  (func $word (param $p i32) (param $end i32) (param $n i32) (result i32)
    (if (i32.eq (local.get $p) (local.get $end)) (then (return (local.get $n))))
    (if (i32.gt_u (i32.load8_u (local.get $p)) (i32.const 32))
      (then (return_call $word
        (i32.add (local.get $p) (i32.const 1)) (local.get $end) (local.get $n))))
    (return_call $space (local.get $p) (local.get $end) (local.get $n)))

  (func (export "count") (param $len i32) (result i32)
    (return_call $space (i32.const 0) (local.get $len) (i32.const 0)))
)
```

```js
// words.mjs
import { readFile } from "node:fs/promises";

const { instance } = await WebAssembly.instantiate(await readFile("words.wasm"));
const { memory, count } = instance.exports;
const text = "wasm is a stack machine\n".repeat(80_000);
const { written } = new TextEncoder().encodeInto(text, new Uint8Array(memory.buffer));
console.log(written, count(written)); // 1920000 400000
```

```sh
wat2wasm --enable-tail-call words.wat   # 付けないと opcode not allowed: return_call
node words.mjs
```

呼び出しが 200 万回以上続いても止まりません。`return_call` をすべて普通の `call` に替えると、戻り先が呼び出しの数だけ積み上がり、次のエラーになります。

```text
RangeError: Maximum call stack size exceeded
```

ループが 1 つで済む処理なら `loop` で足ります。状態が多い字句解析や、末尾呼び出しを言語の決まりとして保証する Scheme などを Wasm に変換するときに、この命令が要ります。

## 小さな実装例

### 式を書き換えると模様が変わるページ

> 入力した式を、その場で 50 バイトほどの Wasm に変え、1 コマに 26 万回呼ぶ。

座標 `x`、`y` と時刻 `t` の式から、動く模様を描くページです。`pattern.html` として保存し、ブラウザで直接開きます。式は `x y ^` のように、演算子をあとに書きます。

```html
<!doctype html>
<meta charset="utf-8">
<input id="code" size="40" value="x y ^ t + 255 &"> <span id="info"></span><br>
<canvas id="view" width="512" height="512"></canvas>

<script type="module">
  const $ = (id) => document.getElementById(id);
  const ops = { "+": 0x6a, "-": 0x6b, "*": 0x6c,
                "&": 0x71, "|": 0x72, "^": 0x73, ">>": 0x75 };
  const vars = { x: 0, y: 1, t: 2 };

  function leb(n) {                         // 整数を 7 ビットずつに分ける（符号付き LEB128）
    const out = [];
    for (;;) {
      const byte = n & 0x7f;
      n >>= 7;
      if ((n === 0 && !(byte & 0x40)) || (n === -1 && byte & 0x40)) return [...out, byte];
      out.push(byte | 0x80);
    }
  }
  function token(word) {
    if (Object.hasOwn(vars, word)) return [0x20, vars[word]];        // local.get
    if (Object.hasOwn(ops, word)) return [ops[word]];                // i32.add など
    if (/^-?\d+$/.test(word)) return [0x41, ...leb(Number(word))];   // i32.const
    throw new Error(`${word} は使えません`);
  }

  function compile(source) {
    const body = [0, ...source.trim().split(/\s+/).flatMap(token), 0x0b];   // 0x0b は end
    const section = (id, ...bytes) => [id, ...leb(bytes.length), ...bytes];
    const bytes = new Uint8Array([
      0, 0x61, 0x73, 0x6d, 1, 0, 0, 0,                    // "\0asm" と版番号
      ...section(1, 1, 0x60, 3, 0x7f, 0x7f, 0x7f, 1, 0x7f),   // 型: i32 を 3 つ → i32
      ...section(3, 1, 0),                                // 関数 0 番の型は 0 番
      ...section(7, 1, 1, 0x66, 0, 0),                    // 関数 0 番を "f" で公開
      ...section(10, 1, ...leb(body.length), ...body),    // 本体
    ]);
    const module = new WebAssembly.Module(bytes);
    $("info").textContent = `${bytes.length} バイト`;
    return new WebAssembly.Instance(module).exports.f;
  }

  let f = compile($("code").value);
  $("code").addEventListener("input", () => {
    try { f = compile($("code").value); } catch (e) { $("info").textContent = e.message; }
  });

  const ctx = $("view").getContext("2d");
  const image = new ImageData(512, 512);
  const pixels = new Uint32Array(image.data.buffer);
  requestAnimationFrame(function draw(now) {
    for (let i = 0; i < pixels.length; i++) {
      const c = f(i & 511, i >> 9, now >> 5) & 255;
      pixels[i] = 0xff000000 | c << 16 | c << 7 & 0xff00 | 255 - c;   // 青、緑、赤
    }
    ctx.putImageData(image, 0, 0);
    requestAnimationFrame(draw);
  });
</script>
```

最初の式では、赤と青の四角い模様が変化し続けます。`x x * y y * + 9 >> t +` に書き換えると、左上を中心にした輪が、中心へ縮んでいきます。

Wasm の命令は「値を積み、演算子が取り出す」順に並ぶので、演算子をあとに書く式は、左から 1 語ずつバイトに置き換えるだけで関数の本体になります。それ以外は、型の宣言や公開する名前を書いた決まりのバイト列です。

式の間違いは、動かす前の検証で見つかります。`x y` のように値が余ると、`expected 1 elements on the stack for fallthru, found 2` と表示され、前の模様が動き続けます。`eval` と違い、入力から作れるのは数の計算だけなので、ページのほかの部分には触れません。CSP（読み込めるものを制限するヘッダー）の `script-src` を設定しているサイトでは、`'wasm-unsafe-eval'` の許可が要ります。

### 信用できないプラグインを動かす

> 他人のコードが求める機能を実行前に調べ、終わらなければ途中で止める。

文字列を加工するプラグインを、本体から切り離して動かすプログラムです。プラグインは `.wasm` なので、どの言語で書いてもかまいません。ここでは C で書きます。

```c
// squeeze.c: 続いた空白を 1 つに詰めるプラグイン
static char text[65536];

__attribute__((export_name("input")))
char *input(void) { return text; }           // 文字列を書き込んでもらう場所

__attribute__((export_name("transform")))
int transform(int len) {                     // 書き換えて、新しい長さを返す
    int out = 0;
    for (int i = 0; i < len; i++)
        if (text[i] != ' ' || out == 0 || text[out - 1] != ' ')
            text[out++] = text[i];
    return out;
}
```

本体は `host.mjs` として保存します。

```js
// host.mjs
import { readFile } from "node:fs/promises";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

const allowed = ["env.log"];                          // 本体が貸してもよい機能

if (isMainThread) {
  const [file, text] = process.argv.slice(2);
  const module = await WebAssembly.compile(await readFile(file));   // まだ何も動かない
  const refused = WebAssembly.Module.imports(module)
    .map((i) => `${i.module}.${i.name}`)
    .filter((name) => !allowed.includes(name));

  if (refused.length > 0) {
    console.log("断りました:", refused.join(", "));
  } else {
    const worker = new Worker(new URL(import.meta.url), { workerData: { module, text } });
    const timer = setTimeout(() => {
      console.log("1 秒たっても終わらないので、止めました");
      worker.terminate();
    }, 1000);
    worker.on("message", (result) => console.log(JSON.stringify(result)));
    worker.on("error", (e) => console.log("プラグインの失敗:", e.message));
    worker.on("exit", () => clearTimeout(timer));
  }
} else {
  const { module, text } = workerData;                // ここから先は別のスレッド
  const imports = { env: { log: (n) => console.log("プラグイン:", n) } };
  const plugin = await WebAssembly.instantiate(module, imports);
  const { memory, input, transform } = plugin.exports;
  const bytes = new TextEncoder().encode(text);
  if (bytes.length > 65536) throw new Error("文字列が長すぎます");
  new Uint8Array(memory.buffer, input(), bytes.length).set(bytes);
  const length = transform(bytes.length);
  parentPort.postMessage(
    new TextDecoder().decode(new Uint8Array(memory.buffer, input(), length)));
}
```

比べるために、`squeeze.c` の `transform` を次のように替えた `spy.c` と `stuck.c` も用意します。

```c
int read_file(const char *path);                                // spy.c
int transform(int len) { return read_file("/etc/passwd"); }

int transform(int len) { for (;;) {} }                          // stuck.c
```

```sh
for p in squeeze spy stuck; do
  clang --target=wasm32 -O2 -nostdlib -Wl,--no-entry -Wl,--allow-undefined $p.c -o $p.wasm
done
node host.mjs squeeze.wasm "a   b    c"   # "a b c"
node host.mjs spy.wasm x                  # 断りました: env.read_file
node host.mjs stuck.wasm x                # 1 秒たっても終わらないので、止めました
```

Wasm のコードが外に働きかける手段は、`import` で受け取った関数しかありません。一覧は `WebAssembly.Module.imports` で実行前に読めるので、ファイルを読む関数を求めるものは、動かさずに断れます。npm のパッケージを `import` した場合は、そのコードもファイルや通信を自由に使えます。

無限ループは中からは止められないため、別のスレッド（`Worker`）で動かし、外からスレッドごと終わらせます。戻ってきた長さや文字列は、他人が作った値です。画面に出すときはエスケープします。この方法では使うメモリの量までは縛れません。

## ライブラリと組み合わせる

### wasm-bindgen で Rust の部品を使う

> 文字列や構造体の受け渡しを生成させ、crates.io のライブラリをブラウザで動かす。

2 つの文章の違いを行ごとに示すページを、Rust の差分ライブラリ `similar` で作ります。`rustup target add wasm32-unknown-unknown` と `npm install -g wasm-pack` を済ませておきます。

```sh
cargo new --lib textdiff && cd textdiff
cargo add similar wasm-bindgen
printf '\n[lib]\ncrate-type = ["cdylib"]\n' >> Cargo.toml
```

```rust
use similar::{ChangeTag, TextDiff};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub struct Line {
    tag: ChangeTag,
    text: String,
}

#[wasm_bindgen]
impl Line {
    #[wasm_bindgen(getter)]
    pub fn mark(&self) -> char {
        match self.tag {
            ChangeTag::Equal => ' ',
            ChangeTag::Delete => '-',
            ChangeTag::Insert => '+',
        }
    }

    #[wasm_bindgen(getter)]
    pub fn text(&self) -> String {
        self.text.clone()
    }
}

#[wasm_bindgen]
pub fn diff(before: &str, after: &str) -> Vec<Line> {
    TextDiff::from_lines(before, after)
        .iter_all_changes()
        .map(|c| Line { tag: c.tag(), text: c.value().trim_end_matches(['\r', '\n']).to_string() })
        .collect()
}
```

```sh
wasm-pack build --target web     # pkg/ に .wasm、.js、.d.ts ができる
python3 -m http.server 8000      # 下の index.html を同じ場所に置いて開く
```

```html
<!doctype html>
<meta charset="utf-8">
<style>.add { background: #d4f5dd } .del { background: #fbdcdc }</style>
<textarea id="before" rows="4">port: 80
host: a.example
debug: true</textarea>
<textarea id="after" rows="4">port: 8080
host: a.example
tls: on
debug: true</textarea>
<pre id="out"></pre>

<script type="module">
  import init, { diff } from "./pkg/textdiff.js";
  await init();                                      // .wasm を取ってきて準備する

  const $ = (id) => document.getElementById(id);
  function render() {
    $("out").replaceChildren(...diff($("before").value, $("after").value).map((line) => {
      const div = document.createElement("div");
      div.textContent = `${line.mark} ${line.text}`;
      div.className = { "+": "add", "-": "del" }[line.mark] ?? "";
      return div;
    }));
  }
  $("before").addEventListener("input", render);
  $("after").addEventListener("input", render);
  render();
</script>
```

```text
- port: 80
+ port: 8080
  host: a.example
+ tls: on
  debug: true
```

素の Wasm で渡せるのは数値と参照だけなので、文字列はメモリに写し、位置と長さを自分で受け渡します。[Rust](/entries/rust/) の関数に `#[wasm_bindgen]` を付けると、その手順を書いた JavaScript と、`diff(before: string, after: string): Line[]` という型の宣言が作られます。できた `.wasm` は約 131 KB でした。

`Line` の本体は Wasm のメモリの中にあり、JavaScript 側にあるのは番号札です。`line.free()` でその場で解放でき、呼ばなければガベージコレクターが札を片付けるときに解放されます。解放したあとに `line.text` を読むと `null pointer passed to rust` で止まります。

### Wasmtime で Python から呼ぶ

> 文字列をそのまま渡せる「コンポーネント」にし、暴走は燃料切れで止める。

Wasmtime は、ブラウザの外で Wasm を動かす実行環境です。Python からは `pip install wasmtime` で組み込めます。

コンポーネントは、普通のモジュールを包み、文字列やリストなどの型を付けた形式です。下は、記事の題名の空白を `-` に変える部品です。

```wasm
;; slug.wat
(component
  (core module $code                                ;; ここは普通のモジュール
    (memory (export "memory") 1)
    (global $free (mut i32) (i32.const 8))          ;; 0〜7 番地は戻り値に使う
    (func (export "alloc") (param i32 i32 i32) (param $size i32) (result i32)
      (global.get $free)
      (global.set $free (i32.add (global.get $free) (local.get $size))))
    (func (export "reset") (param i32)
      (global.set $free (i32.const 8)))

    (func (export "slug") (param $ptr i32) (param $len i32) (result i32)
      (local $p i32)
      (local.set $p (i32.add (local.get $ptr) (local.get $len)))
      (block $end
        (loop $next                                 ;; 後ろから 1 バイトずつ
          (br_if $end (i32.eq (local.get $p) (local.get $ptr)))
          (local.set $p (i32.sub (local.get $p) (i32.const 1)))
          (br_if $next (i32.ne (i32.load8_u (local.get $p)) (i32.const 32)))
          (i32.store8 (local.get $p) (i32.const 45))
          (br $next)))
      (i32.store (i32.const 0) (local.get $ptr))    ;; 文字列は「位置と長さ」で返す
      (i32.store (i32.const 4) (local.get $len))
      (i32.const 0)))

  (core instance $core (instantiate $code))
  (func (export "slug") (param "title" string) (result string)
    (canon lift (core func $core "slug")            ;; 数値だけの関数に、文字列の型をかぶせる
      (memory (core memory $core "memory"))
      (realloc (core func $core "alloc"))
      (post-return (core func $core "reset"))))
)
```

```python
from wasmtime import Engine, Store
from wasmtime.component import Component, Linker

engine = Engine()
store = Store(engine)
component = Component.from_file(engine, "slug.wat")       # .wat のままでも読める
slug = Linker(engine).instantiate(store, component).get_func(store, "slug")

print(slug(store, "Wasm 3.0 の 新機能"))    # Wasm-3.0-の-新機能
try:
    slug(store, 42)
except TypeError as e:
    print(e)                                # expected string type
```

`canon lift` が、数値の組と文字列を変換する約束です。Wasmtime は `alloc` で場所をもらって文字を書き込み、結果を読み終えると `reset` を呼びます。普通のモジュールのままなら、この手順を Python 側に書くことになります。`post-return` の行を忘れると場所が戻らず、何度も呼ぶうちにメモリが足りなくなります。実際の開発では、`.wit` という定義ファイルに関数の型を書き、Rust などのコンパイラにこの包みを作らせます。

[Python](/entries/python/) の関数として呼ぶのと違い、実行量とメモリに上限を付けられます。

```python
from wasmtime import Config, Engine, Instance, Module, Store, Trap

config = Config()
config.consume_fuel = True
engine = Engine(config)
store = Store(engine)
store.set_fuel(10_000)                      # 1 命令でおよそ 1 減る
store.set_limits(memory_size=1024 * 1024)   # メモリは 1 MiB まで

module = Module(engine, """(module
  (memory 1)
  (func (export "grow") (result i32) (memory.grow (i32.const 100)))
  (func (export "spin") (loop $again (br $again))))""")
exports = Instance(store, module, []).exports(store)
print(exports["grow"](store))               # -1（100 ページ = 6.25 MiB の追加は断られる）
try:
    exports["spin"](store)
except Trap as e:
    print(e.trap_code)                      # TrapCode.OUT_OF_FUEL
```

燃料は命令を実行するたびに減り、0 になると例外が出ます。スレッドを分けて時間で止める方法と違い、同じ入力なら毎回同じ所で止まります。燃料を数える分だけ、実行は遅くなります。
