---
intro: Rust の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは fn main を含む完全なプログラムなので、cargo new で作ったプロジェクトの src/main.rs に貼って cargo run で実行できます。
requires: Rust 1.85 以降（Edition 2024。rustup で入れた安定版なら OK）
playground: https://play.rust-lang.org/
resources:
  - { label: The Rust Programming Language 日本語版, url: https://doc.rust-jp.rs/book-ja/ }
  - { label: Rust by Example 日本語版, url: https://doc.rust-jp.rs/rust-by-example-ja/ }
  - { label: 標準ライブラリリファレンス, url: https://doc.rust-lang.org/std/ }
---

### はじめの一歩

`cargo new` でプロジェクトを作ると、`src/main.rs` に Hello World が用意されます。実行の入口は `main` 関数です。

```rust
fn main() {
    println!("Hello, World!");
    let name = "Ferris";
    println!("こんにちは、{name} さん");
}
```

```sh
cargo new hello && cd hello
cargo run              # ビルドして実行
rustc main.rs && ./main  # 1 ファイルだけなら rustc でも OK
```

`println!` の `!` は、関数ではなくマクロであることを表します。文末には `;` が必要です。

### 変数と基本の型

変数は `let` で宣言し、標準では変更できません（イミュータブル）。変更したいときは `mut` を付けます。

```rust
fn main() {
    let count: i32 = 3;      // 型を明示（i32 は 32 ビット整数）
    let price = 1.5;         // f64 と推論される
    let is_ok = true;        // bool
    let initial = 'R';       // char（Unicode の 1 文字）
    let mut total = 0;       // mut を付けると再代入できる
    total += count;

    let x = "42";
    let x: i32 = x.parse().unwrap(); // 同じ名前で新しく宣言し直せる（シャドーイング）

    println!("{total} {price} {is_ok} {initial} {}", x + 1); // 3 1.5 true R 43
    println!("{} {} {}", 7 / 2, 7.0 / 2.0, 7 % 2);           // 3 3.5 1
    println!("{}", count as f64 * price);                     // 4.5（型変換は as で明示）

    let point: (i32, i32) = (10, 20); // タプル
    let (px, py) = point;             // 分割代入
    let arr = [1, 2, 3];              // 固定長の配列
    println!("{px} {py} {} {}", point.0, arr.len()); // 10 20 10 3
}
```

整数は `i8`〜`i128`（符号あり）と `u8`〜`u128`（符号なし）、インデックスなどに使う `usize` があります。異なる数値型どうしは、そのままでは計算できません。

### 文字列の操作

文字列には、中身を所有して伸び縮みできる `String` と、どこかにある文字列を借りて見る `&str` の 2 種類があります。関数の引数は `&str` で受け取るのが一般的です。

```rust
fn main() {
    let lang = "rust";                       // &str（文字列リテラル）
    let mut s = String::from("Hello");       // String
    s.push_str(", ");
    s += lang;
    println!("{s} は {} バイト", s.len());   // Hello, rust は 11 バイト

    let msg = format!("{:.2}|{:>5}|{:?}", 3.14159, 42, vec![1, 2]);
    println!("{msg}"); // 3.14|   42|[1, 2]

    let parts: Vec<&str> = "a,b,c".split(',').collect();
    println!("{:?} {}", parts, parts.join("-"));                  // ["a", "b", "c"] a-b-c
    println!("{} {}", "  hi  ".trim(), lang.to_uppercase());       // hi RUST
    println!("{} {}", lang.contains("us"), lang.replace("r", "R")); // true Rust
    println!("{}", &lang[0..2]);                                  // ru（バイト位置で切り出す）

    let jp = "日本語";
    println!("{} {}", jp.len(), jp.chars().count()); // 9 3（len はバイト数）
    for (i, c) in jp.char_indices() {
        print!("{i}:{c} "); // 0:日 3:本 6:語
    }
    println!();
}
```

`&jp[0..1]` のように文字の途中で切ると実行時にパニックします。日本語を扱うときは `chars()` で 1 文字ずつ処理します。

### 条件分岐とループ

`if` や `loop` は値を返す「式」です。条件に `()` は不要ですが、`{}` は省略できません。

```rust
fn main() {
    let score = 72;
    let grade = if score >= 80 {
        "A"
    } else if score >= 60 {
        "B"
    } else {
        "C"
    };
    println!("{grade}"); // B

    for i in 0..3 {      // 0, 1, 2（0..=3 なら 3 も含む）
        print!("{i} ");
    }
    for (i, fruit) in ["apple", "banana"].iter().enumerate() {
        print!("{i}:{fruit} ");
    }
    println!(); // 0 1 2 0:apple 1:banana

    let mut n = 0;
    while n < 3 {
        n += 1;
    }

    let mut count = 0;
    let found = loop {   // 無限ループ。break で値を返せる
        count += 1;
        if count * count > 50 {
            break count;
        }
    };
    println!("{found}"); // 8

    'outer: for x in 0..5 { // ラベル付きループで外側を抜ける
        for y in 0..5 {
            if x * y == 6 {
                println!("{x} x {y}"); // 2 x 3
                break 'outer;
            }
        }
    }
}
```

### 関数とクロージャ

引数と戻り値の型は必ず書きます。最後の式に `;` を付けないと、それが戻り値になります。

```rust
fn add(a: i32, b: i32) -> i32 {
    a + b // return を書かなくてよい
}

fn divmod(a: i32, b: i32) -> (i32, i32) { // 複数の値はタプルで返す
    (a / b, a % b)
}

fn apply<F: Fn(i32) -> i32>(f: F, x: i32) -> i32 { // 関数を引数に取る
    f(x)
}

fn main() {
    let (q, r) = divmod(17, 5);
    println!("{} {q} {r}", add(1, 2)); // 3 3 2

    let offset = 10;
    let plus = |x| x + offset;              // クロージャ（外の変数を使える）
    println!("{}", apply(plus, 5));         // 15
    println!("{}", apply(|x| x * x, 4));    // 16

    let mut calls = 0;
    let mut tick = || calls += 1;           // 外の変数を書き換えるなら mut
    tick();
    tick();
    println!("{calls}"); // 2
}
```

### 所有権と借用

Rust の最大の特徴です。値には「所有者」となる変数がちょうど 1 つあり、所有者がスコープを抜けると値は自動で解放されます。ガベージコレクタがなくてもメモリ安全なのはこの仕組みのおかげです。

```rust
fn print_len(s: &str) {        // & は「借りる」（所有権は移らない）
    println!("{s}: {}", s.len());
}

fn add_suffix(s: &mut String) { // &mut は「書き換え可能に借りる」
    s.push_str("!");
}

fn consume(s: String) {         // 所有権ごと受け取る
    println!("{s} を受け取りました");
} // ここで s は解放される

fn main() {
    let a = String::from("hello");
    let b = a;                   // 所有権が a から b へ移動（ムーブ）
    // println!("{a}");          // エラー: a はもう使えない
    let c = b.clone();           // 中身をコピーすれば両方使える
    print_len(&c);               // hello: 5

    let mut s = String::from("hey");
    add_suffix(&mut s);
    println!("{s}");             // hey!
    consume(s);
    // println!("{s}");          // エラー: s は consume に渡した

    let n = 5;
    let m = n;                   // 整数などの小さな型はコピーされる（Copy）
    println!("{n} {m}");         // 5 5
}
```

借用のルールは 2 つだけです。

- `&T`（共有参照）は同時にいくつでも作れる
- `&mut T`（可変参照）は同時に 1 つだけで、その間は `&T` も作れない

このルールにより、データ競合がコンパイル時に防がれます。エラーメッセージが丁寧なので、まずはコンパイラの指示どおりに直してみましょう。

### Vec と HashMap

可変長の配列は `Vec<T>`、キーと値の組は `HashMap<K, V>` です。`HashMap` は `use` で読み込んでから使います。

```rust
use std::collections::{HashMap, HashSet};

fn main() {
    let mut nums = vec![3, 1, 2];
    nums.push(5);
    nums.sort();
    println!("{:?} {} {:?}", nums, nums.len(), &nums[1..3]); // [1, 2, 3, 5] 4 [2, 3]
    println!("{:?} {:?}", nums.first(), nums.get(10));       // Some(1) None
    println!("{}", nums.contains(&3));                       // true

    let mut ages: HashMap<&str, u32> = HashMap::new();
    ages.insert("Ann", 20);
    ages.insert("Bob", 30);
    *ages.entry("Ann").or_insert(0) += 1;     // あれば更新、なければ挿入
    match ages.get("Dan") {                   // 結果は Option で返る
        Some(age) => println!("Dan は {age} 歳"),
        None => println!("Dan は未登録"),
    }
    let mut names: Vec<_> = ages.keys().collect(); // HashMap の順序は不定なので並べ替える
    names.sort();
    for name in names {
        println!("{name} {}", ages[name]); // Ann 21 / Bob 30
    }

    let tags: HashSet<&str> = ["web", "cli", "web"].into_iter().collect();
    println!("{}", tags.len()); // 2（重複なし）
}
```

### 構造体とメソッド

データは構造体（`struct`）で定義し、メソッドは `impl` ブロックに書きます。`#[derive(...)]` で表示や比較の機能を自動で付けられます。

```rust
#[derive(Debug, Clone, PartialEq)]
struct Tool {
    name: String,
    stars: u32,
}

impl Tool {
    fn new(name: &str) -> Self {   // 関連関数（コンストラクタの慣習名は new）
        Self { name: name.to_string(), stars: 0 }
    }

    fn popular(&self) -> bool {    // &self: 読むだけ
        self.stars >= 10_000
    }

    fn star(&mut self, n: u32) {   // &mut self: 中身を変更する
        self.stars += n;
    }
}

fn main() {
    let mut t = Tool::new("ripgrep");
    t.star(50_000);
    println!("{} {} {}", t.name, t.stars, t.popular()); // ripgrep 50000 true
    println!("{:?}", t);   // Tool { name: "ripgrep", stars: 50000 }

    let u = Tool { stars: 0, ..t.clone() }; // 残りのフィールドを t からコピー
    println!("{}", u == t); // false
}
```

### 列挙型と match

`enum` の各バリアントはデータを持てます。`match` はすべての場合を網羅しないとコンパイルエラーになるので、処理漏れを防げます。

```rust
enum Shape {
    Circle(f64),               // 半径
    Rect { w: f64, h: f64 },
    Point,
}

fn area(s: &Shape) -> f64 {
    match s {
        Shape::Circle(r) => std::f64::consts::PI * r * r,
        Shape::Rect { w, h } => w * h,
        Shape::Point => 0.0,
    }
}

fn classify(n: i32) -> &'static str {
    match n {
        0 => "ゼロ",
        1..=9 => "1 桁",
        x if x < 0 => "負の数",   // ガード条件
        _ => "その他",             // それ以外すべて
    }
}

fn main() {
    let shapes = [Shape::Circle(1.0), Shape::Rect { w: 3.0, h: 4.0 }, Shape::Point];
    for s in &shapes {
        print!("{:.2} ", area(s)); // 3.14 12.00 0.00
    }
    println!();
    println!("{} {}", classify(7), classify(-3)); // 1 桁 負の数

    // 値がないかもしれないときは null の代わりに Option<T> を使う
    let maybe: Option<i32> = "42".parse().ok();
    if let Some(n) = maybe {         // 1 パターンだけ見たいときは if let
        println!("数値: {n}");        // 数値: 42
    }
    let Some(n) = maybe else {       // 合わなければ早期 return（let-else）
        return;
    };
    println!("{}", n * 2);           // 84
    println!("{}", maybe.map(|v| v + 1).unwrap_or(0)); // 43（None なら 0）
}
```

### トレイト

トレイトは「型が持つべき振る舞い」の定義で、他言語のインターフェースに近いものです。ジェネリクスと組み合わせて、そのトレイトを実装した型だけを受け取れます。

```rust
use std::fmt;

trait Shape {
    fn area(&self) -> f64;
    fn describe(&self) -> String {          // デフォルト実装
        format!("面積 {:.1}", self.area())
    }
}

struct Rect { w: f64, h: f64 }
struct Circle { r: f64 }

impl Shape for Rect {
    fn area(&self) -> f64 { self.w * self.h }
}

impl Shape for Circle {
    fn area(&self) -> f64 { std::f64::consts::PI * self.r * self.r }
}

impl fmt::Display for Rect {                // {} で表示できるようにする
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "Rect({}x{})", self.w, self.h)
    }
}

fn total_area<T: Shape>(items: &[T]) -> f64 {  // トレイト境界付きジェネリクス
    items.iter().map(|s| s.area()).sum()
}

fn print_it(s: &impl Shape) {                   // impl Trait でも書ける
    println!("{}", s.describe());
}

fn main() {
    let r = Rect { w: 3.0, h: 4.0 };
    println!("{r}");          // Rect(3x4)
    print_it(&r);             // 面積 12.0
    println!("{}", total_area(&[Rect { w: 1.0, h: 2.0 }, Rect { w: 2.0, h: 2.0 }])); // 6

    let shapes: Vec<Box<dyn Shape>> = vec![Box::new(r), Box::new(Circle { r: 1.0 })]; // 型の違うものを混ぜる
    for s in &shapes {
        println!("{}", s.describe()); // 面積 12.0 / 面積 3.1
    }
}
```

### Result と ? 演算子

例外はなく、失敗するかもしれない処理は `Result<T, E>`（成功 `Ok(T)` か失敗 `Err(E)`）を返します。`?` を付けると、エラーならその場で呼び出し元に返してくれます。

```rust
use std::fmt;
use std::num::ParseIntError;

#[derive(Debug)]
enum PortError {
    NotNumber(ParseIntError),
    OutOfRange(u32),
}

impl fmt::Display for PortError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            PortError::NotNumber(e) => write!(f, "数値ではありません: {e}"),
            PortError::OutOfRange(n) => write!(f, "範囲外のポート番号: {n}"),
        }
    }
}

impl From<ParseIntError> for PortError {   // ? で自動変換されるようにする
    fn from(e: ParseIntError) -> Self {
        PortError::NotNumber(e)
    }
}

fn parse_port(text: &str) -> Result<u16, PortError> {
    let n: u32 = text.trim().parse()?;      // 失敗したらここで Err を返す
    if n == 0 || n > 65535 {
        return Err(PortError::OutOfRange(n));
    }
    Ok(n as u16)
}

fn main() {
    for input in ["8080", "http", "70000"] {
        match parse_port(input) {
            Ok(port) => println!("OK: {port}"),
            Err(e) => println!("エラー: {e}"),
        }
    }
    // OK: 8080
    // エラー: 数値ではありません: invalid digit found in string
    // エラー: 範囲外のポート番号: 70000

    let port = parse_port("443").unwrap_or(80); // 失敗時の既定値
    println!("{port}"); // 443
}
```

`unwrap()` や `expect("理由")` は失敗するとパニック（異常終了）します。試し書きでは便利ですが、本番コードでは `?` や `match` で扱いましょう。アプリケーションでは `anyhow`、ライブラリでは `thiserror` クレートがよく使われます。

### イテレーター

`iter()` で作ったイテレーターに `map` や `filter` をつなげ、最後に `collect` や `sum` で結果を作ります。遅延評価なので、途中で余計な `Vec` は作られません。

```rust
fn main() {
    let nums = vec![1, 2, 3, 4, 5, 6];

    let squares: Vec<i32> = nums.iter().filter(|&&n| n % 2 == 0).map(|n| n * n).collect();
    println!("{:?}", squares); // [4, 16, 36]

    let total: i32 = nums.iter().sum();
    let max = nums.iter().max();
    println!("{total} {:?}", max); // 21 Some(6)

    let words = ["go", "rust", "python"];
    let lengths: Vec<(&str, usize)> = words.iter().map(|w| (*w, w.len())).collect();
    println!("{:?}", lengths); // [("go", 2), ("rust", 4), ("python", 6)]

    println!("{:?}", words.iter().position(|&w| w == "rust")); // Some(1)
    println!("{}", words.iter().any(|w| w.starts_with('p')));  // true
    let joined: String = words.iter().rev().cloned().collect::<Vec<_>>().join(",");
    println!("{joined}"); // python,rust,go

    for (a, b) in nums.iter().zip(nums.iter().skip(1)).take(2) {
        print!("{a}-{b} "); // 1-2 2-3
    }
    println!();
}
```

`iter()` は要素の参照（`&T`）を、`into_iter()` は要素そのもの（所有権ごと）を、`iter_mut()` は書き換え可能な参照を順に返します。

### ライフタイムの基本

参照を返す関数では、「戻り値がどの引数から借りているか」をコンパイラに伝える必要がある場合があります。これがライフタイム注釈（`'a`）です。

```rust
// 戻り値は x と y の両方より長く生きない、という約束
fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

struct Excerpt<'a> {     // 参照を持つ構造体にも注釈が必要
    part: &'a str,
}

fn first_word(s: &str) -> &str { // 引数が 1 つなら省略できる
    s.split(' ').next().unwrap_or("")
}

fn main() {
    let a = String::from("rustacean");
    let result;
    {
        let b = String::from("go");
        result = longest(&a, &b);
        println!("{result}"); // rustacean
    }
    // ここで result を使うと b が解放済みなのでコンパイルエラーになる

    let text = String::from("Hello Rust world");
    let ex = Excerpt { part: first_word(&text) };
    println!("{}", ex.part); // Hello
}
```

ほとんどの場合は省略ルールで自動的に決まるので、コンパイラに求められたときだけ書けば十分です。迷ったら参照ではなく `String` などの所有する型を返すのも手です。

### モジュールとクレート

`mod` でモジュールを分け、`pub` を付けたものだけが外から使えます。`mod greet;` と書くと `src/greet.rs` が読み込まれます。

```rust
// src/greet.rs
pub fn hello(name: &str) -> String {
    format!("こんにちは、{}", capitalize(name))
}

fn capitalize(s: &str) -> String { // pub がないのでモジュール内専用
    let mut c = s.chars();
    match c.next() {
        Some(first) => first.to_uppercase().collect::<String>() + c.as_str(),
        None => String::new(),
    }
}
```

```rust
// src/main.rs
mod greet;               // src/greet.rs を読み込む

use greet::hello;        // 短い名前で使えるようにする

fn main() {
    println!("{}", hello("ferris")); // こんにちは、Ferris
}
```

外部のライブラリ（クレート）は `cargo add クレート名` で `Cargo.toml` に追加し、`use クレート名::...` で使います。クレートは [crates.io](https://crates.io/) で探せます。コマンドの一覧はこのページのチートシートを参照してください。

### よく使う標準ライブラリ

```rust
use std::collections::{BTreeMap, HashMap};
use std::fs;
use std::io::{self, BufRead};
use std::time::Instant;

fn main() -> Result<(), Box<dyn std::error::Error>> { // main でも ? が使える
    let start = Instant::now();

    let path = std::env::temp_dir().join("tools.txt");
    fs::write(&path, "uv\nruff\nuv\n")?;               // ファイルに書く
    let text = fs::read_to_string(&path)?;             // 丸ごと読む

    let mut counts: HashMap<&str, usize> = HashMap::new();
    for line in text.lines() {
        *counts.entry(line).or_default() += 1;
    }
    let sorted: BTreeMap<_, _> = counts.into_iter().collect(); // キー順に並ぶマップ
    println!("{:?}", sorted); // {"ruff": 1, "uv": 2}

    let args: Vec<String> = std::env::args().collect(); // コマンドライン引数
    println!("引数の数: {}", args.len() - 1);

    let home = std::env::var("HOME").unwrap_or_default(); // 環境変数
    println!("HOME = {home}");

    for line in io::stdin().lock().lines().take(1) {     // 標準入力を 1 行読む
        println!("入力: {}", line?);
    }

    println!("{:?} 経過", start.elapsed());
    Ok(())
}
```

JSON の読み書きは標準にはないので、`serde` と `serde_json` クレートを使うのが定番です。

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `top_words(text: &str, n: usize)` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```rust
use std::collections::HashMap;

fn top_words(text: &str, n: usize) -> Vec<(String, usize)> {
    let mut counts: HashMap<String, usize> = HashMap::new();
    for word in text
        .to_lowercase()
        .split(|c: char| !c.is_alphabetic() && c != '\'')
        .filter(|w| !w.is_empty())
    {
        *counts.entry(word.to_string()).or_insert(0) += 1;
    }

    let mut result: Vec<(String, usize)> = counts.into_iter().collect();
    // 回数の多い順、同数なら辞書順
    result.sort_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(&b.0)));
    result.truncate(n);
    result
}

fn main() {
    println!("{:?}", top_words("The cat and the hat. The END and the start", 3));
    // [("the", 4), ("and", 2), ("cat", 1)]
}
```

</details>
