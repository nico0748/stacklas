---
can:
  - { text: 設定ファイルや HTML の書き間違いを、実行する前にビルドのエラーで見つけられる, see: ビルド中に CSV を読んで検査する }
  - { text: 何百万行もあるログを、行をコピーせずに全コアで集計できる, see: アクセスログを全コアで集計する }
  - { text: インターフェースを 1 つ書くだけで、Web API のサーバーと呼び出し側の両方を作れる, see: vibe.d でインターフェースを API にする }
  - { text: C のライブラリを、つなぎのコードを書かずに読み込み、D の関数も渡せる, see: SQLite を C のヘッダーから直接使う }
checked: LDC 1.43（D 2.113、x86_64 の Linux）で実行。vibe.d 0.10.7、SQLite 3.45.1。vibe.d は code.dlang.org に接続できない環境だったため、GitHub から取得した各パッケージを dub に登録してビルドした。DMD と GDC では動かしていない
---

## この言語ならではの書き方

### ビルド中に CSV を読んで検査する

> 料金表の書き間違いを、公開する前にコンパイルエラーで止める。

```text
北海道,1200
東京,700
沖縄,1500
```

```d
import std.algorithm : filter, map;
import std.array : array;
import std.conv : text, to;
import std.stdio : writeln;
import std.string : isNumeric, lineSplitter, split;

struct Fare { string area; int yen; }

Fare toFare(string line)
{
    const cols = line.split(",");
    return Fare(cols[0], cols[1].isNumeric ? cols[1].to!int : -1);
}

static immutable Fare[] fares = import("fares.csv").lineSplitter.map!toFare.array;

static foreach (i, f; fares)
    static assert(f.yen > 0,
        text("fares.csv の ", i + 1, " 行目の送料が読めません: ", f.area));

void main()
{
    foreach (f; fares.filter!(f => f.yen > 1000))
        writeln(f.area, " ", f.yen);   // 北海道 1200 / 沖縄 1500
}
```

```sh
ldc2 -J. -run fare.d   # -J は、import("…") で読んでよいフォルダーの指定
```

`import("fares.csv")` は、ファイルの中身を文字列として埋め込む式です。`static immutable` の初期値はビルド中に決まっていなければならないので、`lineSplitter` も `toFare` もコンパイラの中で動きます。できあがるのは解析済みの配列で、実行するときに `fares.csv` は要りません。

2 行目を `東京,700円` にすると、`static assert` に渡した文でビルドが止まります。

```text
fare.d(18): Error: static assert:  "fares.csv の 2 行目の送料が読めません: 東京"
```

ビルド中に動くのは普通の関数ですが、ファイルを開く関数や通信は使えません。`readText("fares.csv")` に替えると `cannot be interpreted at compile time` というエラーになります。中身を差し替えるたびにビルドし直すことになるので、利用者が書き換える設定ファイルには向きません。

### 演算子の記号を文字列で受け取る

> `+` と `-` を 1 つの関数でまとめて定義し、金額どうしの掛け算は禁止する。

```d
import std.stdio;

struct Money
{
    long yen;

    Money opBinary(string op)(Money rhs) const
    if (op == "+" || op == "-")              // 受け付ける記号をここで絞る
    {
        return Money(mixin("yen " ~ op ~ " rhs.yen"));
    }
    Money opBinary(string op : "*")(long n) const => Money(yen * n);

    ref Money opOpAssign(string op, T)(T rhs) // += -= *= をまとめて引き受ける
    {
        this = mixin("this " ~ op ~ " rhs");
        return this;
    }
    int opCmp(Money rhs) const => (yen > rhs.yen) - (yen < rhs.yen);
}

void main()
{
    auto price = Money(1200);
    writeln(price * 3 - Money(500));          // Money(3100)
    price += Money(80);
    price *= 2;
    writeln(price, " ", price > Money(2000)); // Money(2560) true
    writeln(__traits(compiles, price * price)); // false
}
```

`a + b` は `a.opBinary!"+"(b)` の書き換えです。記号がテンプレート引数の文字列として届くので、`mixin` で式に埋め戻せば、同じ形の演算を 1 つの本体で書けます。`mixin` が文字列を展開するのはビルド中で、実行時に文字列を調べることはありません。比較は `opCmp` が返す正負だけで `<` `<=` `>` `>=` の 4 つがそろいます。

`opBinary` を書いても `+=` は付いてきません。`opOpAssign` を消すと、``operator `+=` not supported for `price` of type `Money` `` で止まります。`3 * price` のように自分の型が右に来る式には、`opBinaryRight` を別に書きます。

### 存在しないメンバー名を受け取る

> ベクトルの `p.zyx` や `p.xxyy` を、組み合わせを列挙せずに使えるようにする。

```d
import std.algorithm : all, canFind;
import std.stdio;
import std.string : indexOf;

enum at(char c) = "xyzw".indexOf(c);         // 'z' → 2 のように、ビルド中に決まる

struct Vec(size_t N)
{
    float[N] v;

    auto opDispatch(string name)() const
    if (name.all!(c => "xyzw"[0 .. N].canFind(c))) // 成分の名前だけを受け付ける
    {
        static if (name.length == 1)
            return v[at!(name[0])];
        else
        {
            Vec!(name.length) result;
            static foreach (i, c; name)
                result.v[i] = v[at!c];
            return result;
        }
    }
}

void main()
{
    auto p = Vec!3([1, 2, 3]);
    writeln(p.x, " ", p.z);   // 1 3
    writeln(p.zyx.v);         // [3, 2, 1]
    writeln(p.xxyy.v);        // [1, 1, 2, 2]
}
```

`p.zyx` というメンバーがないと分かると、コンパイラは `p.opDispatch!"zyx"` を試します。Python の `__getattr__` や Ruby の `method_missing` に似ていますが、名前を調べるのはビルド中です。`p.zyx` は 3 つの代入に展開され、名前の検索は残りません。戻り値の型も名前の長さで変わり、`p.x` は `float`、`p.xxyy` は `Vec!4` になります。

``no property `w` for `p` `` のように、条件に合わない名前はこれまでどおりコンパイルエラーになります。`if (…)` の条件を消すと、`p.w` は `opDispatch` の中へ入り、``array index 3 is out of bounds `this.v[0 .. 3]` `` という関係の見えにくいエラーになります。

### グローバル変数はスレッドごとに別

> ロックを書き忘れた共有を、動かす前にコンパイラに見つけてもらう。

```d
import core.atomic : atomicLoad, atomicOp;
import std.concurrency : ownerTid, receive, send, spawn;
import std.stdio : writeln;

int mine;               // 普通に書くと、スレッドごとに 1 つずつできる
shared int everyone;    // 全スレッドで 1 つ

void count(immutable(string)[] words)
{
    foreach (w; words)
    {
        mine++;
        everyone.atomicOp!"+="(1);
    }
    ownerTid.send(mine);
    ownerTid.send("終わり");
}

void main()
{
    spawn(&count, ["a", "b", "c"].idup);
    bool done;
    while (!done)
        receive(                              // 届いた値の型で分かれる
            (int n) => writeln("届いた: ", n),  // 届いた: 3
            (string s) { done = true; });
    writeln(mine, " ", everyone.atomicLoad);  // 0 3
}
```

`count` は `mine` を 3 回増やしましたが、`main` から見た `mine` は 0 のままです。C や Go のグローバル変数と違い、`shared` を付けない変数は別のスレッドから見えません。結果を返すには、上のように `send` で値を渡します。

`shared` にした変数は、うっかり触るとコンパイルエラーになります。

```text
everyone++;
// Error: read-modify-write operations are not allowed for `shared` variables

// count が string[]（書き換えられる配列）を受け取る形で、それを spawn に渡すと
// Error: static assert:  "Aliases to mutable thread-local data not allowed."
```

2 つ目は、渡したあとに元のスレッドが書き換えられる値を断るものです。受け取る側を `immutable(string)[]` にして、`.idup` で作った変わらないコピーを渡します。同じ計算を配列の要素に配るだけなら、`std.parallelism` の `parallel` のほうが短く書けます。

## 一歩進んだ記法

### 式のまま受け取る lazy 引数

> 普通の呼び出しに見える引数を、関数の中で何度でも計算し直す。

```d
import std.stdio;

T retry(T)(int times, lazy T job, string file = __FILE__, size_t line = __LINE__)
{
    foreach (i; 1 .. times + 1)
    {
        try
            return job;                 // 渡された式を、ここで計算する
        catch (Exception e)
        {
            writefln("%s:%s %s 回目: %s", file, line, i, e.msg);
            if (i == times) throw e;
        }
    }
    assert(0);
}

int calls;

int fetchStock(string item)             // 3 回目で成功する、通信の代わり
{
    if (++calls < 3) throw new Exception(item ~ " 503");
    return 42;
}

void main()
{
    writeln("残り ", retry(5, fetchStock("pen") * 2));
    // retry.d:28 1 回目: pen 503
    // retry.d:28 2 回目: pen 503
    // 残り 84
}
```

`lazy` を付けた引数は、値ではなく式のまま渡ります。`job` と書いた場所に来るたびに `fetchStock("pen") * 2` が最初から計算されるので、呼ぶ側は `() => …` で包まずに済みます。既定値の `__LINE__` は、`retry` の中ではなく呼び出した行の番号になります。

標準ライブラリでは、`enforce(ok, 重い文字列の組み立て)` の 2 番目や、連想配列の `cache.require(key, 計算)` が `lazy` です。`require` はキーがないときだけ式を計算し、結果をしまって返します。

呼ぶ側からは、引数が `lazy` かどうかを見分けられません。関数の中で `job` を 2 回書くと、式も 2 回動きます。値を 1 度だけ使いたいときは、先に `auto value = job;` と受けます。

### 印を付けた構造体から処理を作る

> 構造体にメンバーを足すだけで、環境変数の読み込みと説明文の両方に反映させる。

```d
import std.conv : to;
import std.stdio;
import std.traits : getUDAs;

struct Env { string name, help; }          // 印に使うのは普通の構造体

struct Settings
{
    @Env("PORT", "待ち受けるポート") ushort port = 8080;
    @Env("RATIO", "記録する割合") double ratio = 0.1;
    @Env("DEBUG", "詳しい記録を出す") bool verbose;
}

T load(T)(string[string] vars)
{
    T result;
    foreach (i, ref field; result.tupleof) // メンバーごとに、違う型の本体へ展開される
    {
        enum env = getUDAs!(T.tupleof[i], Env)[0];
        if (auto raw = env.name in vars)
            field = to!(typeof(field))(*raw);
        writefln("%s (%s) %s", env.name, typeof(field).stringof, env.help);
    }
    return result;
}

void main()
{
    writeln(load!Settings(["PORT": "3000", "DEBUG": "true"]));
    // PORT (ushort) 待ち受けるポート
    // RATIO (double) 記録する割合
    // DEBUG (bool) 詳しい記録を出す
    // Settings(3000, 0.1, true)
}
```

`@Env(…)` は、宣言に値を結び付けるだけの印です（ユーザー定義属性、UDA）。`tupleof` はメンバーの並びで、`foreach` は実行時に回るのではなく、メンバーの数だけ本体を写して型を当てはめます。`field` は 1 周目では `ushort`、2 周目では `double` です。Java のアノテーションのように実行中に調べることはなく、実行ファイルに残るのは項目ごとの代入と表示だけです。

変換先が `ushort` なので、`"PORT": "70000"` は `ConvOverflowException` になります。本物の環境変数を読むときは、`std.process` の `environment.toAA` を渡します。印のないメンバーを混ぜると `getUDAs` の結果が空になり、`[0]` でコンパイルが止まります。任意にしたいときは `hasUDA` で分けます。

### 自作の型をレンジにする

> 3 つのメンバーを書いた型に、`map` や `sum` をメモリを確保せずに使う。

```d
import core.bitop : bsf, popcnt;
import std.algorithm : map, sum;
import std.stdio;

struct Bits                               // 立っているビットの番号を、小さい順に出す
{
@safe @nogc nothrow pure:                 // この下のメンバーすべてに付く
    uint rest;
    bool empty() const => rest == 0;      // もう無いか
    int front() const => bsf(rest);       // 今の値
    void popFront() { rest &= rest - 1; } // 次へ（一番下のビットを消す）
    size_t length() const => popcnt(rest);
}

int score(uint picked) @safe @nogc nothrow pure
{
    static immutable points = [10, 20, 30, 40, 50];
    return Bits(picked).map!(i => points[i]).sum;
}

void main()
{
    writeln(Bits(0b10110));               // [1, 2, 4]
    foreach (i; Bits(0b10110))
        write(i, " ");                    // 1 2 4
    writeln(score(0b10110));              // 100
}
```

`empty`、`front`、`popFront` があれば、継承もインターフェースの宣言もなしにレンジとして扱われます。`length` は任意で、あると分かった関数が `static if` で速い方法に切り替えます。

`@nogc` を付けた関数は、GC を使う処理を呼べません。検査は呼び先の奥まで届きます。`score` の中で `.array.sum` と書くと、``cannot call non-@nogc function `std.array.array!(…)` `` に続けて、確保している行までの道筋が表示されます。音声処理やゲームの 1 コマのように、GC の停止を避けたい場所だけに付けられます。

`front` が返すものを、次の `popFront` のあとまで持っておくと壊れるレンジもあります。`File.byLine` は 1 行分の場所を使い回します。

```d
import std.array, std.file, std.stdio;

void main()
{
    std.file.write("a.txt", "one\ntwo\nsix\n");
    writeln(File("a.txt").byLine.array);     // ["six", "six", "six"]
    writeln(File("a.txt").byLineCopy.array); // ["one", "two", "six"]
}
```

## 小さな実装例

### アクセスログを全コアで集計する

> 大きなファイルをメモリに写さず、切り口だけを配って並列に数える。

時間のかかっているパスを、合計の長い順に 5 件まで出すコマンドです。`slow.d` として保存します。

```d
import std.algorithm, std.array, std.conv, std.range, std.stdio;
import std.mmfile : MmFile;
import std.parallelism : taskPool;
import std.string : lineSplitter;

struct Stat { long hits, ms, worst; }
alias Table = Stat[const(char)[]];           // パス → 集計

void add(ref Table table, const(char)[] path, Stat s)
{
    auto t = &table.require(path);           // なければ初期値を入れ、その場所を返す
    t.hits += s.hits;
    t.ms += s.ms;
    t.worst = max(t.worst, s.worst);
}

Table count(const(char)[] part)              // 各スレッドが担当する処理
{
    Table table;
    foreach (line; part.lineSplitter)        // 時刻 方法 パス 状態 ミリ秒
    {
        auto cols = line.splitter(' ').drop(2);
        const path = cols.front;
        const ms = cols.drop(2).front.to!long;
        table.add(path, Stat(1, ms, ms));
    }
    return table;
}
```

```d
// slow.d の続き
const(char)[][] cut(const(char)[] text, size_t step) // 行の途中で切らずに分ける
{
    const(char)[][] parts;
    while (text.length > step)
    {
        auto rest = text[step .. $].find('\n');
        if (rest.empty) break;
        parts ~= text[0 .. $ - rest.length + 1];
        text = rest[1 .. $];
    }
    return parts ~ text;
}

void main(string[] args)
{
    scope file = new MmFile(args[1]);        // ファイルを、メモリ上の配列として見る
    auto parts = cut(cast(const(char)[]) file[], 4 << 20);

    Table total;
    foreach (table; taskPool.amap!count(parts))
        foreach (path, s; table)
            total.add(path, s);

    auto rows = total.byPair.array.sort!((a, b) => a.value.ms > b.value.ms);
    foreach (r; rows.take(5))
        writefln("%-12s %6d 件  平均 %4d ms  最大 %4d ms",
            r.key, r.value.hits, r.value.ms / r.value.hits, r.value.worst);
}
```

次の `access.log` を渡した結果です。

```text
09:00:01 GET /api/items 200 12
09:00:01 GET /api/search 200 340
09:00:02 POST /api/orders 201 85
09:00:02 GET /api/search 200 410
09:00:03 GET /api/items 200 9
09:00:04 GET /api/search 500 1200
```

```sh
ldc2 -O3 slow.d
./slow access.log
```

```text
/api/search       3 件  平均  650 ms  最大 1200 ms
/api/orders       1 件  平均   85 ms  最大   85 ms
/api/items        2 件  平均   10 ms  最大   12 ms
```

配列は「先頭の位置と長さ」の組なので、`text[a .. b]` も `cols.front` も文字を写しません。連想配列のキーになったパスまで、`MmFile` が見せているファイルの中を指したままです。試しに 300 万行、約 100 MB のログを作ると、4 コアで 0.2 秒前後、1 コアに絞ると 0.3 秒台でした（時間は環境によって変わります）。

`taskPool.amap` は、部分ごとの `count` をコアの数だけ並べて動かし、結果を元の順に配列で返します。表は部分ごとに別なのでロックは要らず、最後に 1 本のスレッドでまとめます。

キーはファイルの中を指しているため、`file` を閉じたあとに `total` を使うと壊れます。集計を関数の外へ返すなら、`path.idup` で写してからキーにします。

### HTML をビルド中に D のコードへ変える

> テンプレートの変数名の打ち間違いを、ページを開く前にコンパイルエラーで見つける。

`{{ 式 }}` と `{{# 文 }} … {{/}}` を書ける HTML テンプレートを、文字列をつなぐだけの D のコードに変えるプログラムです。`page.d` として保存し、テンプレートは `views` フォルダーに置きます。

```html
<h1>{{ customer }} 様</h1>
<ul>
{{# foreach (item; items) }}  <li>{{ item.name }} × {{ item.count }}</li>
{{/}}</ul>
{{# if (items.length > 1) }}<p>まとめて送ります</p>
{{/}}
```

```d
import std.algorithm : findSplit, startsWith;
import std.array : replace;
import std.conv : text;
import std.stdio : write;
import std.string : strip;

string toCode(string tpl)                  // テンプレート → D のコード
{
    string code;
    while (true)
    {
        const head = tpl.findSplit("{{");
        code ~= "html ~= `" ~ head[0] ~ "`;\n";
        if (!head) return code;            // もう {{ がない
        const tag = head[2].findSplit("}}");
        const inner = tag[0].strip;
        if (inner.startsWith("#")) code ~= inner[1 .. $] ~ " {\n";
        else if (inner == "/")     code ~= "}\n";
        else                       code ~= "html ~= escape(text(" ~ inner ~ "));\n";
        tpl = tag[2];
    }
}

string escape(string s)
    => s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        .replace(`"`, "&quot;").replace("'", "&#39;");
```

```d
// page.d の続き
string render(string file, vars...)()
{
    static foreach (i, v; vars)            // 渡された変数を、元の名前のまま使えるようにする
        mixin("alias ", __traits(identifier, v), " = vars[i];");
    string html;
    mixin(toCode(import(file)));           // 作ったコードを、ここに書いたことにする
    return html;
}

struct Item { string name; int count; }

void main()
{
    string customer = "A & B 商店";
    auto items = [Item("ペン", 3), Item("<b>ノート</b>", 1)];
    write(render!("order.html", customer, items));
}
```

```sh
ldc2 -J=views -run page.d
```

```html
<h1>A &amp; B 商店 様</h1>
<ul>
  <li>ペン × 3</li>
  <li>&lt;b&gt;ノート&lt;/b&gt; × 1</li>
</ul>
<p>まとめて送ります</p>
```

`toCode` は文字列を返す普通の関数です。`mixin` に渡すとビルド中に実行され、返した文字列がその場所のコードになります。テンプレートの解析は実行時に残らず、`{{# … }}` の中には `foreach` も `if` も D の文のまま書けます。`render!(…)` の `!` に渡した `customer` は値ではなく変数そのものなので、名前を取り出して別名を付けられます。

テンプレートの `item.count` を `item.cnt` と打ち間違えると、作られたコードの型検査で止まります。

```text
page.d-mixin-32(41): Error: no property `cnt` for `item` of type `page.Item`
```

行番号は作られたコードを数えたものなので、テンプレートの行とは合いません。バッククォートを含む HTML は、上の `toCode` では扱えません。

## ライブラリと組み合わせる

### vibe.d でインターフェースを API にする

> メソッドの名前と引数から URL を決めさせ、サーバーと呼び出し側を同じ宣言から作る。

```sh
sudo apt install libssl-dev zlib1g-dev   # Linux の場合
dub init -n notes && cd notes
dub add vibe-d
```

`source/app.d` を次の内容に置き換えて、`dub run` で起動します。vibe.d は 0.10 の書き方です。

```d
import std.algorithm : filter;
import std.array : array;
import vibe.vibe;

struct Note { int id; string title; bool done; }

@safe interface NoteApi
{
    Note[] getNotes(bool done = false);          // GET  /notes?done=…
    @path("/notes/:id") Note getNote(int _id);   // GET  /notes/:id
    int postNotes(string title);                 // POST /notes
}

class Notes : NoteApi
{
    Note[] notes = [Note(1, "買い物"), Note(2, "掃除", true)];
    Note[] getNotes(bool done) => notes.filter!(n => n.done == done).array;
    Note getNote(int _id)
    {
        foreach (n; notes) if (n.id == _id) return n;
        throw new HTTPStatusException(HTTPStatus.notFound, "ありません");
    }
    int postNotes(string title)
    {
        notes ~= Note(cast(int) notes.length + 1, title);
        return notes[$ - 1].id;
    }
}

void main()
{
    auto router = new URLRouter;
    router.registerRestInterface(new Notes);     // 3 つの URL をここで登録する
    listenHTTP("127.0.0.1:8080", router);
    runApplication();
}
```

```sh
curl "localhost:8080/notes?done=true"   # [{"id":2,"title":"掃除","done":true}]
curl localhost:8080/notes/9             # {"statusMessage":"ありません"}
curl localhost:8080/notes/abc
# {"statusMessage":"Unexpected 'a' when converting from type string to type int"}
curl localhost:8080/notes -H "Content-Type: application/json" -d '{"title":"洗濯"}'   # 3
```

ルートの表も、JSON と構造体の変換も書いていません。`registerRestInterface` がコンパイル中に `NoteApi` のメソッドを調べ、`get` で始まる名前は GET、`post` なら POST に割り当て、引数を型どおりに変換するコードを作ります。`_id` のように `_` で始まる引数には、URL の `:id` が入ります。

同じ `Note` と `NoteApi` を別のプログラムに置くと、通信するクライアントもそこから作れます。

```d
auto api = new RestInterfaceClient!NoteApi("http://127.0.0.1:8080/");
foreach (note; api.getNotes())
    writeln(note.id, " ", note.title);   // 1 買い物 / 3 洗濯
try api.getNote(9);
catch (RestException e)
    writeln(e.status, " ", e.msg);       // 404 ありません
```

サーバー側で `getNote` の引数を変えると、呼び出し側は通信する前にコンパイルエラーで気づきます。ブラウザなど D 以外から多く呼ばれ、URL の形を細かく決めたい API なら、`router.get("/notes/:id", &handler)` と 1 つずつ登録する書き方が合います。

### SQLite を C のヘッダーから直接使う

> 結合用のコードを書かずに C のライブラリを読み込み、SQL から D の関数を呼ぶ。

```sh
sudo apt install libsqlite3-dev
echo '#include <sqlite3.h>' > sqlite.c
```

DMD と LDC は C のソースも読めるので（ImportC）、ヘッダーを 1 行取り込んだ `sqlite.c` が、そのまま `import sqlite;` の相手になります。下の 2 つを `search.d` として保存し、[SQLite](/entries/sqlite/) に「打ち間違いの数」を数える関数を足します。

```d
import sqlite;                                  // sqlite.c を読み込む
import std.algorithm : levenshteinDistance;
import std.stdio;
import std.string : fromStringz, toStringz;
import std.traits : Parameters;

string str(const(ubyte)* p) => (cast(const(char)*) p).fromStringz.idup;

extern (C) void bridge(alias fn)(sqlite3_context* ctx, int n, sqlite3_value** argv)
{
    Parameters!fn args;                         // fn の引数と同じ型の変数を並べる
    foreach (i, ref arg; args)
        static if (is(typeof(arg) == string))
            arg = sqlite3_value_text(argv[i]).str;
        else
            arg = cast(typeof(arg)) sqlite3_value_int64(argv[i]);
    try sqlite3_result_int64(ctx, fn(args));
    catch (Exception e) sqlite3_result_error(ctx, e.msg.toStringz, -1);
}
```

```d
// search.d の続き
int typos(string a, string b) => cast(int) a.levenshteinDistance(b); // 何文字直せば同じか

void main()
{
    sqlite3* db;
    sqlite3_open(":memory:", &db);
    scope (exit) sqlite3_close(db);
    sqlite3_create_function(db, "typos", Parameters!typos.length, SQLITE_UTF8,
        null, &bridge!typos, null, null);
    sqlite3_exec(db, "CREATE TABLE tools(name); INSERT INTO tools VALUES
        ('vite'), ('vitest'), ('webpack'), ('eslint')", null, null, null);

    sqlite3_stmt* st;
    sqlite3_prepare_v2(db, "SELECT name, typos(name, 'vitst') AS d
        FROM tools WHERE d <= 2 ORDER BY d", -1, &st, null);
    while (sqlite3_step(st) == SQLITE_ROW)
        writeln(sqlite3_column_text(st, 0).str, " ", sqlite3_column_int(st, 1));
    sqlite3_finalize(st);
}
// vitest 1
// vite 2
```

```sh
ldc2 -i -L-lsqlite3 -run search.d   # -i は、import したファイルも一緒にコンパイルする指定
```

`sqlite3_open` などの関数、構造体、`SQLITE_ROW` のような定数は、すべてヘッダーの宣言です。Python の ctypes や Java の JNI のように、使う関数を D の側で宣言し直す必要はありません。

`bridge!typos` は、`typos` の引数の型に合わせて作られる C の関数です。`bridge` を書き足さずに、`string` と整数を取る別の関数も登録できます。`extern (C)` を忘れると、呼び出し規約の違う関数として、`sqlite3_create_function` に渡す行がコンパイルエラーになります。

C の関数は D の例外を知りません。`bridge` の中で `catch` してエラーとして返しているのは、例外が SQLite の中を通り抜けないようにするためです。
