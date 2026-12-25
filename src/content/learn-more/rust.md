---
can:
  - { text: 手順の間違いやデータ競合を、動かす前にコンパイラのエラーとして見つけられる, see: self を消費して手順を型にする }
  - { text: 200 MB のログを、文字列を複製せずに複数のスレッドで集計できる, see: ログを複製せずに並列で集計する }
  - { text: 壊れたファイルを読ませても、メモリを壊さずエラーで止まる解析器を書ける, see: PNG の中身をバイト列から読む }
  - { text: 計算の重い処理を、ブラウザで動く WebAssembly にできる, see: 写真を白黒の点に変える WebAssembly }
  - { text: 型を宣言するだけで、JSON の読み書きやコマンドの解析、SQL の検査まで作らせられる, see: SQLx で SQL をビルド時に調べる }
checked: Rust 1.97.0（Edition 2024、Linux）と Chromium で実行。Serde 1.0、serde_json 1.0、toml 1.2、clap 4.6、Axum 0.8、Tokio 1.55、SQLx 0.9（SQLite）
note: コメントにしてあるエラーの行は、先頭の // を外すと、書いてあるエラーで止まります。
---

## この言語ならではの書き方

### self を消費して手順を型にする

> 「下書きの編集は公開前だけ」のような順番の決まりを、コンパイラに守らせる。

```rust
struct Draft { body: String }
struct Published { url: String }

impl Draft {
    fn new(body: &str) -> Self {
        Draft { body: body.to_string() }
    }
    fn append(mut self, text: &str) -> Self { // 受け取って、直して、返す
        self.body.push_str(text);
        self
    }
    fn publish(self) -> Published {           // &self ではなく self
        Published { url: format!("/posts/{}", self.body.len()) }
    }
}

impl Published {
    fn share(&self) -> String {
        format!("https://example.com{}", self.url)
    }
}

fn main() {
    let draft = Draft::new("Rust").append(" 入門");
    let post = draft.publish();   // draft はここで消える
    println!("{}", post.share()); // https://example.com/posts/11

    // draft.append("追記");      // error[E0382]: use of moved value: `draft`
    // Draft::new("x").share();   // error[E0599]: no method named `share` found for struct `Draft`
}
```

メソッドの引数が `self`（`&` なし）だと、呼び出しで所有権がメソッドへ移り、元の変数は使えなくなります。状態ごとに型を分けて `self` から次の型を返すと、「公開したあとに追記する」「公開前に共有する」という間違いがどちらもコンパイルエラーになります。実行時に `if self.published` で確かめる処理も、その処理のテストも要りません。

標準ライブラリでは、`JoinHandle::join(self)` が同じ形です。スレッドの終わりを 2 回待つコードは書けません。

状態が設定ファイルや利用者の操作で決まり、1 つの変数や `Vec` に混ぜて入れたいときは、型を分けずに `enum` にします。

### 受け取る型で変わる parse と collect

> 同じ `collect()` で、一覧にも辞書にも「1 つでも失敗なら全体が失敗」にもする。

```rust
use std::collections::BTreeMap;
use std::net::IpAddr;

fn main() {
    let port: u16 = "8080".parse().unwrap();
    let ip = "::1".parse::<IpAddr>().unwrap(); // 型をその場で渡す書き方
    println!("{port} {}", ip.is_loopback());   // 8080 true

    let read = |text: &'static str| text.split(',').map(|s| s.parse::<i32>());
    let all: Result<Vec<i32>, _> = read("1,2,3").collect();
    let ng: Result<Vec<i32>, _> = read("1,x,3").collect();
    println!("{all:?} {ng:?}"); // Ok([1, 2, 3]) Err(ParseIntError { kind: InvalidDigit })

    let sum: Result<i32, _> = read("1,2,3").sum();
    let good: Vec<i32> = read("1,x,3").flatten().collect(); // 失敗した分は捨てる
    println!("{sum:?} {good:?}"); // Ok(6) [1, 3]

    let env = "HOST=localhost\nPORT=80";
    let vars: BTreeMap<&str, &str> = env.lines().filter_map(|l| l.split_once('=')).collect();
    let initials: String = vars.keys().filter_map(|k| k.chars().next()).collect();
    println!("{vars:?} {initials}"); // {"HOST": "localhost", "PORT": "80"} HP
}
```

どの処理が動くかは、引数ではなく戻り値の型で選ばれます。`parse` は `FromStr`、`collect` は `FromIterator` というトレイトを、受け取る側の型から探します。`Result<Vec<_>, _>` に集めると、最初の `Err` で読むのをやめてそのエラーを返すので、ループと `?` を書かずに済みます。

型を渡す `::<IpAddr>` は、記号の形からターボフィッシュと呼ばれます。変数に型を書いても同じ意味です。どこにも型がないと、`error[E0284]: type annotations needed` で止まります。`Vec<_>` のように、推論できる部分は `_` で省けます。

`flatten` は `Result` を「0 個か 1 個の並び」とみなすので、失敗した分は黙って消えます。何件失敗したかを知りたいときは、`partition(Result::is_ok)` で 2 つに分けます。

### 並びの形で分けるパターンと let チェーン

> 引数の数と中身、値の範囲を、添字も長さの確認も書かずに見分ける。

```rust
fn run(args: &[&str]) -> String {
    match args {
        [] | ["help"] => "使い方: add <名前> [タグ…]".to_string(),
        ["add", name] => format!("{name} を追加"),
        ["add", name, tags @ ..] => format!("{name} を追加（{} 個のタグ）", tags.len()),
        [cmd @ ("rm" | "remove"), ids @ ..] => format!("{cmd}: {ids:?}"),
        [other, ..] => format!("{other} は知らない命令"),
    }
}

fn port(line: &str) -> Option<u16> {
    if let Some((key, value)) = line.split_once('=')
        && key.trim() == "port"
        && let Ok(n @ 1024..) = value.trim().parse::<u16>()
    {
        return Some(n);
    }
    None
}

fn main() {
    println!("{}", run(&["add", "vite"]));                 // vite を追加
    println!("{}", run(&["add", "vite", "web", "build"])); // vite を追加（2 個のタグ）
    println!("{}", run(&["rm", "3", "5"]));                // rm: ["3", "5"]
    println!("{}", run(&["push", "-f"]));                  // push は知らない命令
    println!("{:?} {:?} {:?}", port("port = 8080"), port("port = 80"), port("host = a"));
    // Some(8080) None None
}
```

スライスのパターンは長さと中身を同時に調べます。`..` は残り全部で、`tags @ ..` とすると残りに名前が付きます。`@` は「この形に合ったら、合った値に名前を付ける」という記号で、`n @ 1024..` は 1024 以上の数だけを `n` に入れます。範囲の外を読む心配がなく、長さの場合分けを漏らすと ``error[E0004]: non-exhaustive patterns: `&[_, _, _, ..]` not covered`` のように、足りない形を教えられます。

`if let` を `&&` でつなぐ書き方は let チェーンといい、Edition 2024 の Rust 1.88 から使えます。左から順に試し、途中で合わなければそこで終わります。`||` ではつなげません。

調べる形が 1 つなら `if let` や `let else`、真偽だけなら `matches!(args, ["add", ..])` で足ります。

### 既存の型に足す拡張トレイト

> 標準の `str` やすべてのイテレーターに、自作のメソッドを生やす。

```rust
use std::collections::BTreeMap;

trait Ellipsis {
    fn ellipsis(&self, max: usize) -> String;
}

impl Ellipsis for str {
    fn ellipsis(&self, max: usize) -> String {
        match self.char_indices().nth(max) {
            Some((end, _)) => format!("{}…", &self[..end]),
            None => self.to_string(),
        }
    }
}

trait Tally: Iterator {
    fn tally(self) -> BTreeMap<Self::Item, usize>;
}

impl<I: Iterator<Item: Ord>> Tally for I { // 条件に合う型すべてに、まとめて実装する
    fn tally(self) -> BTreeMap<I::Item, usize> {
        let mut counts = BTreeMap::new();
        self.for_each(|item| *counts.entry(item).or_default() += 1);
        counts
    }
}

fn main() {
    println!("{}", "所有権と借用の仕組み".ellipsis(5)); // 所有権と借…
    println!("{:?}", "banana".chars().tally());         // {'a': 3, 'b': 1, 'n': 2}
    println!("{:?}", [200, 404, 200].iter().tally());   // {200: 2, 404: 1}
}
```

自分で定義したトレイトなら、標準の型にも実装できます。`impl<I: Iterator<Item: Ord>> Tally for I` は「要素の順番を比べられるイテレーターすべて」が対象で、`chars()` の結果にも配列の `iter()` にも `tally` が付きます。JavaScript の `prototype` への追加と違い、メソッドが見えるのは、そのトレイトを `use` したモジュールの中だけです。

トレイトも型も他人のものだと実装できません。`Vec<i32>` に `Display` を付けようとすると、次のエラーになります。

```text
error[E0117]: only traits defined in the current crate can be implemented for types defined outside of the crate
```

2 つのクレートが同じ組み合わせを別々に実装して、ぶつかるのを防ぐための決まりです。このときは `struct Ids(Vec<i32>);` のように自分の型で包み、そちらに実装します。1 か所でしか使わない処理なら、トレイトを作らず普通の関数にします。

### Drop でスコープの終わりに片付ける

> 閉じ忘れや戻し忘れを、`?` で途中で抜けた場合も含めてなくす。

```rust
use std::sync::Mutex;

struct Step(&'static str);

impl Step {
    fn start(name: &'static str) -> Self {
        println!("開始 {name}");
        Step(name)
    }
}

impl Drop for Step {
    fn drop(&mut self) {
        println!("終了 {}", self.0);
    }
}

fn build(input: &str) -> Result<i32, std::num::ParseIntError> {
    let _step = Step::start("build");
    let n: i32 = input.parse()?; // ここで抜けても「終了」は出る
    println!("計算");
    Ok(n * 2)
}

fn main() {
    println!("{:?}", build("21"));        // 開始 build → 計算 → 終了 build → Ok(42)
    println!("{}", build("x").is_err());  // 開始 build → 終了 build → true
    let _ = Step::start("すぐ終わる");    // 開始 すぐ終わる → 終了 すぐ終わる
    println!("次の行");                   // 次の行

    let total = Mutex::new(0);
    *total.lock().unwrap() += 5; // 鍵は、この行の終わりで外れる
    println!("{}", total.lock().unwrap()); // 5
}
```

値の持ち主がスコープを抜けると `drop` が呼ばれます。`return` でも `?` でも、既定の設定なら `panic!` でも通るので、`finally` や `with` に当たる構文がありません。`File` は閉じ、`TcpStream` は切断し、`Mutex` の鍵は外れます。自作の型でも、一時ファイルの削除や設定の巻き戻しに同じ形が使えます。

`let _ = 値` は変数に入れたことにならず、その場で `drop` されます。上の「すぐ終わる」が「次の行」より先に終わっているのはこのためです。最後まで生かしておくには `_step` のように名前を付けます。

`drop` の中からは `Result` を返せません。`File` を閉じるときの失敗も捨てられるので、書き込みが確実に済んだかを知りたいときは、先に `file.sync_all()?` を呼びます。早めに片付けるときは `drop(値)` と書きます。

### 借用の先から中身を取り出す take

> `&mut self` のまま、中の `Vec` や状態を複製せずに持ち出す。

```rust
use std::mem;

struct Batch { rows: Vec<String>, size: usize }

impl Batch {
    fn push(&mut self, row: &str) -> Option<Vec<String>> {
        self.rows.push(row.to_string());
        // Some(self.rows) と書くと、借りているものは動かせないというエラーになる
        (self.rows.len() >= self.size).then(|| mem::take(&mut self.rows))
    }
}

enum Job {
    Running { log: Vec<String> },
    Done { lines: usize, last: Option<String> },
}

impl Job {
    fn finish(&mut self) {
        let empty = Job::Done { lines: 0, last: None };
        *self = match mem::replace(self, empty) { // 代わりを置いて、今の状態を受け取る
            Job::Running { mut log } => Job::Done { lines: log.len(), last: log.pop() },
            done => done,
        };
    }
}

fn main() {
    let mut batch = Batch { rows: vec![], size: 2 };
    println!("{:?} {:?} {}", batch.push("a"), batch.push("b"), batch.rows.len());
    // None Some(["a", "b"]) 0

    let mut job = Job::Running { log: vec!["取得".into(), "変換".into()] };
    job.finish();
    if let Job::Done { lines, last } = &job {
        println!("{lines} {last:?}"); // 2 Some("変換")
    }
}
```

`&mut self` は借りているだけなので、フィールドを持ち出して空席のままにはできません。コメントのとおりに書くと ``error[E0507]: cannot move out of `self.rows` which is behind a mutable reference`` で止まります。`mem::take` は空の値（`Default`）を代わりに置いて、元の値を返します。動くのは `Vec` の管理情報だけで、中の文字列は写しません。

`Default` のない型には、置く値を自分で渡す `mem::replace` を使います。`Job` のように、今の状態の持ち物を次の状態へ引き継ぐ処理がこの形になります。`Option` には専用の `take()` があり、`self.conn.take()` で中身を抜いて `None` にします。

エラー文は `clone()` を勧めますが、それだと中身がすべて複製され、元の `Vec` も空になりません。元の値も残したいときだけ `clone()` にします。

## 一歩進んだ記法

### Fn・FnMut・FnOnce と move

> 渡された処理を「何度呼べるか」「何を持ち出すか」まで型で決める。

```rust
fn retry<T>(times: u32, mut f: impl FnMut(u32) -> Option<T>) -> Option<T> {
    (1..=times).find_map(|n| f(n)) // 外の値を書き換える処理も、何度でも呼べる
}

fn with_header(name: &str) -> impl Fn(&str) -> String { // クロージャを返す
    let prefix = format!("[{name}] ");
    move |text| format!("{prefix}{text}") // prefix をクロージャの中へ移す
}

fn main() {
    let mut tried = vec![];
    let found = retry(5, |n| {
        tried.push(n);
        (n == 3).then(|| format!("{n} 回目で成功"))
    });
    println!("{found:?} {tried:?}"); // Some("3 回目で成功") [1, 2, 3]

    let log = with_header("web");
    let rules: Vec<(&str, Box<dyn Fn(&str) -> bool>)> = vec![
        ("短い", Box::new(|s| s.len() < 8)),
        ("英字だけ", Box::new(|s| s.chars().all(|c| c.is_ascii_alphabetic()))),
    ];
    for (name, check) in &rules {
        println!("{}", log(&format!("{name}: {}", check("password1"))));
    }
    // [web] 短い: false
    // [web] 英字だけ: false

    let report = String::from("本文");
    let send = move || report; // 中の値を渡してしまうので FnOnce
    println!("{}", send()); // 本文
    // send();              // error[E0382]: use of moved value: `send`
}
```

クロージャの型は、外の変数の使い方で決まります。読むだけなら `Fn`、書き換えるなら `FnMut`、中の値を手放すなら 1 度しか呼べない `FnOnce` です。受け取る側は、必要な中でいちばん緩いものを書きます。1 回だけ呼ぶなら `FnOnce`、順に何度も呼ぶなら `FnMut` です。`FnMut` でよいところに `Fn` と書くと、`tried.push(n)` のような処理を渡せません。

クロージャは、中の値を手放すとき以外は外の変数を借りています。`with_header` の `move` を消すと、`prefix` が関数の終わりで消えるため `error[E0373]: closure may outlive the current function` になります。スレッドに渡すときに `move` が要るのも同じ理由です。

`impl Fn` はコンパイル時に具体的な型が決まるので、呼び出しの余分な負担がありません。形の違うクロージャを 1 つの `Vec` に並べるときだけ、`Box<dyn Fn>` で型をそろえます。

### macro_rules! で宣言を書き足す

> 列挙型と文字列の対応を 1 か所に書き、変換の関数までまとめて作る。

```rust
macro_rules! names {
    ($vis:vis enum $ty:ident { $($item:ident => $text:literal),+ $(,)? }) => {
        #[derive(Debug, Clone, Copy, PartialEq)]
        $vis enum $ty { $($item),+ }

        impl $ty {
            const ALL: &[$ty] = &[$($ty::$item),+];
            fn as_str(self) -> &'static str {
                match self { $($ty::$item => $text),+ }
            }
        }

        impl std::str::FromStr for $ty {
            type Err = String;
            fn from_str(s: &str) -> Result<Self, String> {
                match s {
                    $($text => Ok($ty::$item),)+
                    _ => Err(format!("{s} は {} のどれでもない", [$($text),+].join(" / "))),
                }
            }
        }
    };
}

names! {
    pub enum Method { Get => "GET", Post => "POST", Delete => "DELETE" }
}

fn main() {
    println!("{:?} {}", "POST".parse::<Method>(), Method::Delete.as_str()); // Ok(Post) DELETE
    println!("{:?}", "PATCH".parse::<Method>());
    // Err("PATCH は GET / POST / DELETE のどれでもない")
    println!("{}", Method::ALL.len()); // 3
}
```

マクロは、コンパイルの前半でコードの断片をコードに置き換えます。左側が受け付ける形、右側が作るコードです。`$item:ident` は名前、`$text:literal` はリテラルに合い、`$( … ),+` は「カンマ区切りで 1 回以上」の繰り返しを表します。右側で同じ `$( … )` を書くと、その数だけ展開されます。`Patch` を足すときに直すのは呼び出し側の 1 か所だけで、`as_str` や `from_str` への書き忘れが起きません。

文字列の置換とは違い、断片は構文として読まれます。形が合わなければ、使った側の行で `no rules expected` というエラーになります。展開後のコードは `cargo expand` で見られます。別に入れるコマンドで、nightly（開発版）の Rust も必要です。

普通の関数やジェネリクスで書けるものは、そちらを先に選びます。型の定義や `impl` を作る、引数の数が決まらない、という場面がマクロの出番です。`#[derive(…)]` を自作するときは、手続き型マクロという別の仕組みを使います。

### 値を中に持つ Mutex と Send

> ロックの取り忘れと、スレッドに渡してはいけない値を、実行前に見つける。

```rust
use std::collections::HashMap;
use std::sync::{Arc, Mutex, mpsc};
use std::thread;

fn main() {
    let hits = Arc::new(Mutex::new(HashMap::new())); // 値は Mutex の中にある
    let (tx, rx) = mpsc::channel();

    for id in 0..4 {
        let hits = Arc::clone(&hits); // 数えながら共有する参照を、1 つ増やす
        let tx = tx.clone();
        thread::spawn(move || {
            for path in ["/", "/docs", "/"] {
                *hits.lock().unwrap().entry(path).or_insert(0) += 1;
            }
            tx.send(id).unwrap();
        });
    }
    drop(tx); // 送り手が全員いなくなると、下の受信が終わる

    let mut finished: Vec<i32> = rx.iter().collect();
    finished.sort();
    println!("{finished:?} {}", hits.lock().unwrap()["/"]); // [0, 1, 2, 3] 8
}
```

`Mutex` は隣に置く鍵ではなく、守る値を中に入れた箱です。`lock()` を通らないと `HashMap` に触れないので、鍵の取り忘れはコンパイルを通りません。

スレッドへ渡せる型には `Send` という印のトレイトが付きます。`Arc` は数え方がスレッドに対応していて `Send`、軽い代わりに対応していない `Rc` は `Send` ではありません。`Arc` を `Rc` に替えると、次のエラーになります。

```text
error[E0277]: `Rc<std::sync::Mutex<HashMap<&str, i32>>>` cannot be sent between threads safely
```

デッドロックまでは防げません。次の書き方では、取り出した仕事の処理が終わるまで鍵を持ち続けます。

```rust
use std::sync::Mutex;

fn main() {
    let queue = Mutex::new(vec!["a", "b"]);
    while let Some(job) = queue.lock().unwrap().pop() {
        println!("{job} {}", queue.try_lock().is_err()); // b true / a true（鍵がかかったまま）
    }

    queue.lock().unwrap().push("c");
    loop {
        let Some(job) = queue.lock().unwrap().pop() else { break };
        println!("{job} {}", queue.try_lock().is_err()); // c false
    }
}
```

`while let` の右辺で作った鍵は、本体が終わるまで生きています。`let … else` は文の終わりで鍵を手放すので、処理の間はほかのスレッドも仕事を取り出せます。1 つのスレッドだけで共有するなら、`Rc<RefCell<T>>` で足ります。

### poll されるまで動かない async

> `async` の戻り値が何で、`await` の裏で誰が処理を進めるのかを確かめる。

```rust
use std::future::Future;
use std::pin::Pin;
use std::task::{Context, Poll, Waker};

struct Wait(u32); // あと何回「まだ」と答えるか

impl Future for Wait {
    type Output = ();
    fn poll(mut self: Pin<&mut Self>, _cx: &mut Context) -> Poll<()> {
        if self.0 == 0 {
            return Poll::Ready(());
        }
        self.0 -= 1;
        Poll::Pending
    }
}

async fn job(name: &'static str, steps: u32) {
    println!("{name} 開始");
    Wait(steps).await; // Pending なら、ここで呼び出し元へ戻る
    println!("{name} 完了");
}

fn run_all(mut tasks: Vec<Pin<Box<dyn Future<Output = ()>>>>) {
    let mut cx = Context::from_waker(Waker::noop());
    while !tasks.is_empty() {
        println!("-- 1 周");
        tasks.retain_mut(|task| task.as_mut().poll(&mut cx).is_pending()); // 終わったら外す
    }
}

fn main() {
    let (a, b) = (job("取得", 2), job("計算", 1));
    println!("まだ何も動いていない");
    run_all(vec![Box::pin(a), Box::pin(b)]);
}
```

```text
まだ何も動いていない
-- 1 周
取得 開始
計算 開始
-- 1 周
計算 完了
-- 1 周
取得 完了
```

`async fn` を呼んで返るのは、`Future` という「どこまで進んだかを覚えている値」です。中の処理は `poll` されるたびに進み、待つ必要があれば `Pending` を返して呼び出し元へ戻ります。JavaScript の Promise は作った時点で走り始めますが、Rust では `await` を書き忘れると処理が 1 行も動きません。コンパイラは ``unused implementer of `Future` that must be used`` と警告します。

標準ライブラリには `poll` を回す側（ランタイム）が入っていません。`run_all` は 1 本のスレッドで 2 つの処理を交互に進める、いちばん小さなランタイムです。ただし休まずに回り続けるので、CPU を使い切ります。実際には Tokio のようなランタイムを使い、通信が届いたときに `Waker` で起こしてもらいます。

`Pin` は、途中まで進んだ `Future` をメモリの別の場所へ動かさない、という約束を表す型です。普段は `Box::pin` か `pin!` で包むだけで足ります。

### 大きさまで型に入れる const ジェネリクス

> 行列の大きさが合わない掛け算を、実行する前にエラーにする。

```rust
use std::ops::Mul;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Matrix<const R: usize, const C: usize>([[f64; C]; R]);

impl<const R: usize, const N: usize, const C: usize> Mul<Matrix<N, C>> for Matrix<R, N> {
    type Output = Matrix<R, C>; // 2×3 と 3×1 を掛けると 2×1
    fn mul(self, rhs: Matrix<N, C>) -> Matrix<R, C> {
        let cell = |r: usize, c: usize| (0..N).map(|i| self.0[r][i] * rhs.0[i][c]).sum();
        Matrix(std::array::from_fn(|r| std::array::from_fn(|c| cell(r, c))))
    }
}

fn main() {
    let price = Matrix([[120.0, 80.0, 200.0], [100.0, 95.0, 190.0]]); // 2 店 × 3 品
    let count = Matrix([[2.0], [1.0], [3.0]]);                        // 3 品 × 1
    println!("{:?}", price * count);          // Matrix([[920.0], [865.0]])
    println!("{}", size_of_val(&price));      // 48
    // count * price;   // error[E0308]: mismatched types … expected `1`, found `2`
}
```

`<const N: usize>` は、型ではなく数を受け取るジェネリクスです。`Matrix<2, 3>` と `Matrix<3, 1>` は別の型になり、内側の数がそろわない掛け算は型の不一致で止まります。大きさは型の側にあるので、値が持つのは 6 個の `f64`（48 バイト）だけです。`a * b` は `a.mul(b)` の書き換えで、`Mul` を実装すればどの型でも使えます。`type Output` は「答えの型」を実装する側が決める欄で、関連型といいます。

大きさがビルドの時点で決まっているもの（通信のヘッダー、3D の座標、暗号の鍵）に向きます。ファイルを読んで初めて大きさが分かる表は型に書けないので、`Vec` に入れて実行時に確かめます。

## 小さな実装例

### ログを複製せずに並列で集計する

> 読み込んだ文字列を全スレッドで借りて使い、写しを作らずに数える。

「日時 方法 経路 状態 ミリ秒」が空白で並ぶアクセスログから、件数の多い経路と平均時間を出すコマンドです。`main.rs` として保存します。

```rust
use std::collections::HashMap;
use std::thread;
use std::time::Instant;

type Totals<'a> = HashMap<&'a str, (u64, u64)>; // 経路 → (件数, 合計ミリ秒)

fn count(part: &str) -> Totals<'_> {
    let mut totals = Totals::new();
    for line in part.lines() {
        let mut cols = line.split(' ');
        // nth は読み進めるので、この 2 つで 3 列目の経路と 5 列目のミリ秒が取れる
        let (Some(path), Some(Ok(ms))) = (cols.nth(2), cols.nth(1).map(str::parse::<u64>)) else {
            continue; // 形の合わない行は飛ばす
        };
        let t = totals.entry(path).or_default(); // キーは複製せず、元の文字列を指す
        t.0 += 1;
        t.1 += ms;
    }
    totals
}

fn split_lines(mut text: &str, n: usize) -> Vec<&str> {
    let size = text.len() / n + 1;
    let mut parts = vec![];
    while text.len() > size {
        let Some(end) = text.as_bytes()[size..].iter().position(|&b| b == b'\n') else { break };
        let (head, tail) = text.split_at(size + end + 1); // 行の途中では切らない
        parts.push(head);
        text = tail;
    }
    parts.push(text);
    parts
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut args = std::env::args().skip(1);
    let text = std::fs::read_to_string(args.next().ok_or("ログのファイル名がない")?)?;
    let threads: usize = args.next().map_or(Ok(4), |n| n.parse())?;

    let start = Instant::now();
    let mut totals = Totals::new();
    thread::scope(|s| {
        let parts = split_lines(&text, threads);
        let handles: Vec<_> = parts.into_iter().map(|p| s.spawn(move || count(p))).collect();
        for (path, (n, ms)) in handles.into_iter().flat_map(|h| h.join().unwrap()) {
            let t = totals.entry(path).or_default();
            t.0 += n;
            t.1 += ms;
        }
    }); // ここまでに、すべてのスレッドが終わっている
    eprintln!("{} MB を {:?}", text.len() / 1_000_000, start.elapsed());

    let mut rows: Vec<_> = totals.into_iter().collect();
    rows.sort_by_key(|&(path, (n, _))| (std::cmp::Reverse(n), path));
    for (path, (n, ms)) in rows.into_iter().take(3) {
        println!("{n:>8} 件 平均 {:>4} ms {path}", ms / n);
    }
    Ok(())
}
```

600 万行（213 MB）のログを、4 コアのマシンで 1 スレッドと 4 スレッドに分けて集計した結果です。時間は実行のたびに変わります。

```sh
rustc --edition 2024 -O main.rs
./main access.log 1
./main access.log 4
```

```text
213 MB を 643.317284ms
 1801515 件 平均   19 ms /
 1198828 件 平均   29 ms /docs
  900795 件 平均   89 ms /api/users

213 MB を 337.790717ms
 1801515 件 平均   19 ms /
 1198828 件 平均   29 ms /docs
  900795 件 平均   89 ms /api/users
```

`HashMap` のキーは `&'a str`、つまり読み込んだ `text` の一部を指す参照です。600 万行あっても、経路の文字列を新しく作ることはありません。`Totals<'a>` の `'a` が「元の文字列より長くは使えない」という約束で、`text` を先に手放すコードはコンパイルされません。

`thread::spawn` に渡す処理は、いつまでも動く可能性があるため、`main` の変数を借りられません。`thread::scope` は、かっこの終わりで全スレッドを待つので、`&text` をそのまま渡せます。`Vec` の要素ごとに分けられる処理なら、Rayon クレートを入れて `iter()` を `par_iter()` に替えるだけで、同じように分担できます。

### PNG の中身をバイト列から読む

> 信用できないファイルを、範囲の外を読まずに、名前の付いた値へ分解する。

PNG ファイルの大きさ、埋め込まれた文字情報、データの並びを表示するコマンドです。`main.rs` として保存します。

```rust
enum Chunk<'a> {
    Header { width: u32, height: u32, depth: u8 },
    Text { key: &'a [u8], value: &'a [u8] },
    Data(usize),
    Other(&'a [u8]),
}

fn next_chunk(bytes: &[u8]) -> Option<(Chunk<'_>, &[u8])> {
    let (len, rest) = bytes.split_first_chunk::<4>()?; // 先頭の 4 バイトと残り
    let (kind, rest) = rest.split_first_chunk::<4>()?;
    let (data, rest) = rest.split_at_checked(u32::from_be_bytes(*len) as usize)?;
    let (_crc, rest) = rest.split_first_chunk::<4>()?;
    let chunk = match (kind, data) {
        (b"IHDR", &[w0, w1, w2, w3, h0, h1, h2, h3, depth, ..]) => Chunk::Header {
            width: u32::from_be_bytes([w0, w1, w2, w3]),
            height: u32::from_be_bytes([h0, h1, h2, h3]),
            depth,
        },
        (b"tEXt", data) => {
            let (key, value) = data.split_at(data.iter().position(|&b| b == 0)?);
            Chunk::Text { key, value: &value[1..] }
        }
        (b"IDAT", data) => Chunk::Data(data.len()),
        (kind, _) => Chunk::Other(kind),
    };
    Some((chunk, rest))
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let file = std::fs::read(std::env::args().nth(1).ok_or("PNG のファイル名がない")?)?;
    let mut rest = file.strip_prefix(b"\x89PNG\r\n\x1a\n").ok_or("PNG ではない")?;
    while !rest.is_empty() {
        let at = file.len() - rest.len();
        let (chunk, next) = next_chunk(rest).ok_or(format!("{at} バイト目で途切れている"))?;
        match chunk {
            Chunk::Header { width, height, depth } => println!("{width}×{height}, {depth} ビット"),
            Chunk::Text { key, value } => {
                println!("{} = {}", key.escape_ascii(), value.escape_ascii());
            }
            Chunk::Data(len) => println!("画像データ {len} バイト"),
            Chunk::Other(kind) => println!("[{}]", kind.escape_ascii()),
        }
        rest = next;
    }
    Ok(())
}
```

```sh
rustc --edition 2024 main.rs
./main photo.png
./main cut.png      # 先頭の 200 バイトだけを残したファイル
```

```text
320×200, 8 ビット
Software = demo
Author = Ann
画像データ 35901 バイト
[IEND]

320×200, 8 ビット
Software = demo
Author = Ann
Error: "80 バイト目で途切れている"
```

`split_first_chunk::<4>()` は、4 バイト足りなければ `None`、足りれば `&[u8; 4]` を返します。長さを確かめる処理と切り出す処理が 1 つになっていて、`?` がそのまま「途切れていた」になります。長さの欄に実際より大きな数が書かれていても、`split_at_checked` が `None` を返すだけです。C ではこの確認を忘れると、隣のメモリを読み書きする脆弱性につながります。

`rest = next` で読む範囲を狭めていくので、位置を数える変数はありません。`Chunk` の中身も `file` を指すだけで、文字情報は複製しません。

### 写真を白黒の点に変える WebAssembly

> 1 点ずつの重い計算を Rust で書き、写真を外へ送らずにブラウザの中で動かす。

選んだ写真を、感熱プリンターや電子ペーパー向けの白と黒だけの画像に変えるページです。[WebAssembly](/entries/webassembly/) は、ブラウザが実行できるバイナリ形式です。同じフォルダーに `dither.rs` と `index.html` を置きます。

```rust
use std::slice;

#[unsafe(no_mangle)] // JavaScript から、この名前のまま呼べるようにする
pub extern "C" fn alloc(len: usize) -> *mut u8 {
    vec![0; len].leak().as_mut_ptr() // 解放せずに、場所だけを渡す
}

/// # Safety
/// `ptr` は `alloc(width * height * 4)` が返したものに限る。
#[unsafe(no_mangle)]
pub unsafe extern "C" fn dither(ptr: *mut u8, width: usize, height: usize) {
    // SAFETY: 上の約束により、この範囲はほかの誰も使っていない
    let pixels = unsafe { slice::from_raw_parts_mut(ptr, width * height * 4) };
    let mut gray: Vec<f32> = pixels
        .chunks_exact(4) // 赤、緑、青、透明度の 4 バイトで 1 点
        .map(|p| 0.299 * p[0] as f32 + 0.587 * p[1] as f32 + 0.114 * p[2] as f32)
        .collect();

    for (i, out) in pixels.chunks_exact_mut(4).enumerate() {
        let (x, old) = (i % width, gray[i]);
        let new = if old < 128.0 { 0 } else { 255 };
        out[..3].fill(new);
        let rest = (old - new as f32) / 16.0; // 白黒にした誤差を、まだ塗っていない隣へ配る
        let mut spread = |ok: bool, at: usize, weight: f32| {
            if ok && let Some(g) = gray.get_mut(at) {
                *g += rest * weight;
            }
        };
        spread(x + 1 < width, i + 1, 7.0);
        spread(x > 0, i + width - 1, 3.0);
        spread(true, i + width, 5.0);
        spread(x + 1 < width, i + width + 1, 1.0);
    }
}
```

```html
<!doctype html>
<meta charset="utf-8">
<input type="file" id="file" accept="image/*">
<canvas id="canvas"></canvas>
<script type="module">
  const { instance } = await WebAssembly.instantiateStreaming(fetch("dither.wasm"));
  const { memory, alloc, dither } = instance.exports;

  document.getElementById("file").addEventListener("change", async (event) => {
    const image = await createImageBitmap(event.target.files[0]);
    const { width, height } = image;
    const canvas = document.getElementById("canvas");
    const ctx = Object.assign(canvas, { width, height }).getContext("2d");
    ctx.drawImage(image, 0, 0);
    const source = ctx.getImageData(0, 0, width, height).data;

    const ptr = alloc(source.length);
    new Uint8Array(memory.buffer, ptr, source.length).set(source);   // wasm のメモリへ写す
    dither(ptr, width, height);
    const result = new Uint8ClampedArray(memory.buffer, ptr, source.length).slice();
    ctx.putImageData(new ImageData(result, width, height), 0, 0);
  });
</script>
```

```sh
rustup target add wasm32-unknown-unknown
rustc --edition 2024 --target wasm32-unknown-unknown --crate-type cdylib \
  -O -C strip=debuginfo dither.rs
python3 -m http.server 8000   # http://localhost:8000 を開く
```

できあがる `dither.wasm` は約 20 KB です。Rust はガベージコレクターを持たないので、必要なコードだけの小さなファイルになります。

この作り方で JavaScript と受け渡しできるのは数値だけなので、画像は wasm のメモリに置き、その場所を番号で渡します。番号が正しいかはコンパイラに分からないため、`unsafe` で囲み、守るべき条件を `# Safety` に書きます。範囲を決めたあとの計算は普通の Rust に戻り、`get_mut` が画像の外への書き込みを防ぎます。

`alloc` した場所は解放していないので、写真を選ぶたびに使うメモリが増えます。関数や型が増えてきたら、文字列や構造体の受け渡しも作ってくれる `wasm-bindgen` を使います。

## ライブラリと組み合わせる

### Serde で JSON を型に変える

> 型を宣言するだけで、読み込み、検査、書き出しのコードを作らせる。

```sh
cargo add serde --features derive
cargo add serde_json toml
```

```rust
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")] // "type" の値で、どの形かを見分ける
enum Event<'a> {
    Push { branch: &'a str, commits: u32 },
    IssueOpened {
        title: &'a str,
        #[serde(default)] // なければ空の Vec
        labels: Vec<&'a str>,
    },
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct Config {
    port: u16,
    #[serde(default = "one")]
    workers: usize,
}

fn one() -> usize {
    1
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let body = r#"[
        {"type": "push", "branch": "main", "commits": 3},
        {"type": "issue_opened", "title": "表示が崩れる"}
    ]"#;
    let events: Vec<Event> = serde_json::from_str(body)?;
    for event in &events {
        match event {
            Event::Push { branch, commits } => println!("{branch} に {commits} 件"),
            Event::IssueOpened { title, labels } => println!("{title} {labels:?}"),
        }
    }
    println!("{}", serde_json::to_string(&events[0])?);

    let config: Config = toml::from_str("port = 8080")?;
    println!("{} {}", config.port, config.workers);
    println!("{}", serde_json::from_str::<Config>(r#"{"port": 80800}"#).unwrap_err());
    println!("{}", serde_json::from_str::<Config>(r#"{"prot": 8080}"#).unwrap_err());
    Ok(())
}
```

標準ライブラリに JSON の機能はなく、自分で書くなら文字を 1 つずつ調べることになります。Serde の `#[derive(Deserialize)]` は、その型専用の読み取りコードをコンパイルの途中で書き足すマクロです。実行時に型の情報を調べる仕組みは使いません。Serde 自身は形式を知らず、`serde_json` や `toml` を差し替えると、同じ `Config` をほかの形式からも読めます。

`port` が `u16` なので、`80800` は範囲外だと行と列付きで分かります。知らない項目は、既定では無視されます。設定ファイルの書き間違いを見つけたいときは、`deny_unknown_fields` を付けます。

`&'a str` のフィールドは、入力の文字列を指すだけで複製しません。ただし `"1 行目\n2 行目"` のように `\` を含む値は、元の文字列にそのままの形では存在しないので、`expected a borrowed string` というエラーになります。外から来る JSON では `String` にするか、必要なときだけ複製する `Cow<'a, str>` に `#[serde(borrow)]` を付けます。

### clap 4 で引数を構造体にする

> 構造体とコメントを書くと、引数の解析、検査、ヘルプがそろう。

```sh
cargo new imgc && cd imgc
cargo add clap --features derive
```

```rust
use clap::{Parser, Subcommand, ValueEnum};
use std::path::PathBuf;

/// 画像をまとめて変換する
#[derive(Parser)]
#[command(name = "imgc", version)]
struct Cli {
    /// 同時に処理する枚数
    #[arg(short, long, global = true, default_value_t = 4,
          value_parser = clap::value_parser!(u8).range(1..=16))]
    jobs: u8,
    #[command(subcommand)]
    command: Command,
}

#[derive(Subcommand)]
enum Command {
    /// 形式を変える
    Convert {
        #[arg(required = true)]
        files: Vec<PathBuf>,
        /// 変換後の形式
        #[arg(long, value_enum)]
        to: Format,
    },
    /// 大きさを表示する
    Info { file: PathBuf },
}

#[derive(Clone, Copy, Debug, ValueEnum)]
enum Format { Webp, Avif }

fn main() {
    let cli = Cli::parse(); // 間違いがあれば、説明を出してここで終わる
    match cli.command {
        Command::Convert { files, to } => println!("{} 枚を {to:?} へ（{} 並列）", files.len(), cli.jobs),
        Command::Info { file } => println!("{}", file.display()),
    }
}
```

```sh
imgc convert a.png b.png --to webp -j 8   # 2 枚を Webp へ（8 並列）
```

```text
$ imgc convert a.png --to wepb
error: invalid value 'wepb' for '--to <TO>'
  [possible values: webp, avif]

  tip: a similar value exists: 'webp'

For more information, try '--help'.

$ imgc --help
画像をまとめて変換する

Usage: imgc [OPTIONS] <COMMAND>

Commands:
  convert  形式を変える
  info     大きさを表示する
  help     Print this message or the help of the given subcommand(s)

Options:
  -j, --jobs <JOBS>  同時に処理する枚数 [default: 4]
  -h, --help         Print help
  -V, --version      Print version
```

標準の `std::env::args()` で受け取れるのは文字列の並びだけです。clap ではフィールドの型が決まりになり、`Vec<PathBuf>` は複数、`Option<T>` は省略可、`bool` は値なしの旗、`ValueEnum` を付けた `enum` は選択肢を表します。`///` のコメントはヘルプの文章に、`Cargo.toml` の `version` は `--version` の表示になります。

`parse()` から戻った時点で、`jobs` は 1〜16 の `u8`、`to` は `Webp` か `Avif` のどちらかに決まっています。`match` はサブコマンドをすべて扱うまでコンパイルを通らないので、命令を足したときに処理を書き忘れません。引数が 1 つか 2 つなら `std::env::args()` で済みます。

### Axum 0.8 で引数から入力を受け取る

> 関数の引数の型を書くだけで、URL、本文、共有の状態が取り出されて届く。

```sh
cargo add axum
cargo add tokio --features full
cargo add serde --features derive
```

```rust
use axum::extract::{Path, State};
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use axum::routing::{get, post};
use axum::{Json, Router};
use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};

#[derive(Clone, Serialize)]
struct Note { id: usize, title: String }

#[derive(Deserialize)]
struct NewNote { title: String }

type Db = Arc<Mutex<Vec<Note>>>;

enum AppError { NotFound, EmptyTitle }

impl IntoResponse for AppError { // エラーを、HTTP の応答へ変える方法
    fn into_response(self) -> Response {
        let (status, text) = match self {
            AppError::NotFound => (StatusCode::NOT_FOUND, "見つかりません"),
            AppError::EmptyTitle => (StatusCode::UNPROCESSABLE_ENTITY, "title が空です"),
        };
        (status, text).into_response()
    }
}

async fn show(State(db): State<Db>, Path(id): Path<usize>) -> Result<Json<Note>, AppError> {
    let note = db.lock().unwrap().get(id).cloned().ok_or(AppError::NotFound)?;
    Ok(Json(note))
}

async fn create(
    State(db): State<Db>,
    Json(input): Json<NewNote>, // 本文を読むものは最後に置く
) -> Result<(StatusCode, Json<Note>), AppError> {
    if input.title.is_empty() {
        return Err(AppError::EmptyTitle);
    }
    let mut notes = db.lock().unwrap();
    let note = Note { id: notes.len(), title: input.title };
    notes.push(note.clone());
    Ok((StatusCode::CREATED, Json(note)))
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/notes", post(create))
        .route("/notes/{id}", get(show))
        .with_state(Db::default());
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

```sh
curl localhost:3000/notes -H "Content-Type: application/json" \
  -d '{"title":"掃除"}'         # {"id":0,"title":"掃除"}
curl localhost:3000/notes/0     # {"id":0,"title":"掃除"}
curl localhost:3000/notes/9     # 見つかりません
curl localhost:3000/notes/abc   # Invalid URL: Cannot parse `abc` to a `u64`
```

標準ライブラリの通信は `TcpListener` までで、HTTP の読み取りから自分で書くことになります。[Axum](/entries/axum/) の `Path` や `Json` は、リクエストから値を取り出す型です。取り出せなかったときは関数を呼ばずに 4xx を返すので、関数の中には正しい値だけが届きます。戻り値も `IntoResponse` を実装した型なら何でもよく、`AppError` は `?` でそのまま返せます。`#[tokio::main]` は、`async` を動かすランタイムの Tokio を起動するコードに置き換わります。

本文は 1 度しか読めないため、`Json` は最後の引数にします。順番を逆にすると `` the trait `Handler<_, _>` is not implemented `` という分かりにくいエラーが出ます。`cargo add axum --features macros` をして関数に `#[axum::debug_handler]` を付けると、`` `Json<_>` consumes the request body and thus must be the last argument `` と原因が出ます。

`db.lock()` の鍵を持ったまま `.await` すると、これもコンパイルエラーになります。`debug_handler` を付けていれば、`` future returned by `create` is not `Send` `` と出ます。鍵を持った処理は、別のスレッドへ移せないからです。鍵は `.await` の前に手放します。

### SQLx で SQL をビルド時に調べる

> 普通の SQL を書いたまま、列名、引数の数、`NULL` の扱いをコンパイラに確かめさせる。

```sh
cargo add sqlx --features runtime-tokio,sqlite
cargo add tokio --features full
sqlite3 app.db "CREATE TABLE tools (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, stars INTEGER NOT NULL, note TEXT)"
echo "DATABASE_URL=sqlite:app.db" > .env
```

```rust
use sqlx::SqlitePool;

#[tokio::main]
async fn main() -> Result<(), sqlx::Error> {
    let pool = SqlitePool::connect("sqlite:app.db").await?;

    let mut tx = pool.begin().await?;
    for (name, stars) in [("ripgrep", 50_000), ("fd", 35_000), ("hyperfine", 24_000)] {
        sqlx::query!("INSERT INTO tools (name, stars) VALUES (?, ?)", name, stars)
            .execute(&mut *tx)
            .await?;
    }
    tx.commit().await?; // ここまで来なければ、tx が消えるときに取り消される

    let min = 30_000;
    let sql = sqlx::query!(
        "SELECT name, stars, note FROM tools WHERE stars >= ? ORDER BY name",
        min
    );
    let rows = sql.fetch_all(&pool).await?;
    for row in rows {
        let note: Option<String> = row.note; // NULL になりうる列は Option になる
        println!("{} {} {}", row.name, row.stars, note.unwrap_or_default());
    }
    Ok(())
}
```

`query!` はビルドの最中に `.env` のデータベースへつなぎ、SQL を解析させて、列の名前と型を受け取ります。`row.name` や `row.stars` を持つ構造体はその場で作られるので、自分では宣言しません。`stars` を `star` と書き間違えると、`cargo build` がこう答えます。

```text
error: error returned from database: (code: 1) no such column: star
```

`note` は `NOT NULL` ではないので、型が `Option<String>` になり、値がない場合を書かないと使えません。素の `sqlx::query("…")` は文字列を渡すだけの関数で、間違いは実行するまで分かりません。検索条件を実行時に組み立てる SQL は `query!` に書けないので、`sqlx::QueryBuilder` で作ります。

ビルドする場所にもデータベースが要ります。`sqlx-cli` を入れて `cargo sqlx prepare` を実行すると、調べた結果が `.sqlx` フォルダーに残り、CI ではつながずにビルドできます。[PostgreSQL](/entries/postgresql/) でも書き方はほぼ同じで、`SqlitePool` が `PgPool` に、`?` が `$1` に変わります。
