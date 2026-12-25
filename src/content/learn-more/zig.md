---
can:
  - { text: 引数の処理や SQL の列の対応づけを、構造体の宣言から組み立てられる, see: 構造体の宣言からコマンドの引数を作る }
  - { text: メモリが足りなくなったときの後始末まで、テストで 1 通りずつ確かめられる, see: 確保の失敗を全部試すテスト }
  - { text: 画像や圧縮のようなバイト列の形式を、ビットの並びまで決めて書き出せる, see: QOI 形式の画像を書き出す }
  - { text: 1 台のパソコンから、Windows・macOS・Linux 用の実行ファイルを作れる, see: 中身が同じファイルを並行に探す }
  - { text: C のライブラリを、つなぎのコードを書かずにそのまま呼び出せる, see: raylib 6.2 で花火を打ち上げる }
checked: Zig 0.17.1（x86_64 の Linux）で実行。raylib 6.2、SQLite 3.45.1、Chromium。raylib は仮想画面で動かし、取得だけは zig fetch に手元のアーカイブを渡した。macOS、Windows、ARM 用の実行ファイルは作成までで、動かしていない
note: 1.0 前の Zig は、版ごとに標準ライブラリの名前が変わります。ここのコードは 0.17.1 のものです。
---

## この言語ならではの書き方

### 間違った値をコンパイルエラーにする

> 色コードの書き間違いを見つけ、三角関数の表を作る仕事を、ビルドのうちに終わらせる。

```zig
const std = @import("std");

const Color = struct { r: u8, g: u8, b: u8 };

fn hex(comptime text: []const u8) Color {
    if (text.len != 7 or text[0] != '#')
        @compileError("色は #rrggbb の形で書きます: " ++ text);
    return comptime .{ .r = byte(text[1..3]), .g = byte(text[3..5]), .b = byte(text[5..7]) };
}

fn byte(comptime two: []const u8) u8 {
    return std.fmt.parseInt(u8, two, 16) catch
        @compileError("16 進数ではありません: " ++ two);
}

const sine: [1024]i8 = blk: { // 1 周を 1024 に分けた sin の表
    @setEvalBranchQuota(10_000);
    var table: [1024]i8 = undefined;
    for (&table, 0..) |*slot, i| {
        const angle = @as(f64, @floatFromInt(i)) * std.math.tau / 1024.0;
        slot.* = @intFromFloat(@round(@sin(angle) * 127));
    }
    break :blk table;
};

pub fn main() void {
    const orange = hex("#ff8800");
    std.debug.print("{d} {d} {d}\n", .{ orange.r, orange.g, orange.b }); // 255 136 0
    std.debug.print("{d} {d} {d}\n", .{ sine[0], sine[256], sine[768] }); // 0 127 -127
    // _ = hex("#ff88");
}
```

`comptime` の付いた引数は、値がビルド時に分かっていなければ渡せません。そのため `hex` は中身をその場で調べ、`@compileError` でビルドを止められます。`hex("#ff88")` と書くと、次のように自分で決めた文が出ます。

```text
color.zig:7:9: error: 色は #rrggbb の形で書きます: #ff88
```

`std.fmt.parseInt` も `@sin` も、実行時に使うものと同じです。普通の関数を、コンパイラがその場で実行します。`sine` は計算済みの 1024 バイトとして実行ファイルに入り、起動時の計算はありません。

ビルド時のループには 1000 回の上限があります。`@setEvalBranchQuota` を消すと、`evaluation exceeded 1000 backwards branches` で止まります。設定ファイルや利用者の入力のように、実行するまで分からない値は `comptime` では受け取れません。

### 同じ関数に別のアロケーターを渡す

> 関数を書き換えずに、スタックの 64 バイトだけで動かしたり、まとめて捨てたりする。

```zig
const std = @import("std");

fn slug(gpa: std.mem.Allocator, words: []const []const u8) ![]u8 {
    const joined = try std.mem.join(gpa, "-", words);
    defer gpa.free(joined);
    return std.ascii.allocLowerString(gpa, joined);
}

pub fn main(init: std.process.Init) !void {
    var buf: [64]u8 = undefined; // スタックの 64 バイトだけを使う。ヒープには触れない
    var fixed: std.heap.FixedBufferAllocator = .init(&buf);
    std.debug.print("{s}\n", .{try slug(fixed.allocator(), &.{ "Hello", "Zig" })}); // hello-zig

    const long = slug(fixed.allocator(), &.{ "This", "Title", "Is", "Too", "Long", "For", "Buf" });
    if (long) |_| unreachable else |err| std.debug.print("{t}\n", .{err}); // OutOfMemory

    var arena: std.heap.ArenaAllocator = .init(init.gpa);
    defer arena.deinit();
    for ([_][]const u8{ "First", "Second", "Third" }) |word| {
        defer _ = arena.reset(.retain_capacity); // 中身を捨て、場所は次の周で使い回す
        const s = try slug(arena.allocator(), &.{ word, "Post" });
        std.debug.print("{s} {d} バイト\n", .{ s, arena.queryCapacity() });
    }
    // first-post 52 バイト
    // second-post 52 バイト
    // third-post 52 バイト
}
```

ヒープを使う関数はアロケーターを引数に取るので、メモリの出どころは呼ぶ側が決めます。`FixedBufferAllocator` は渡された配列の中だけでやりくりし、足りなければ `error.OutOfMemory` を返します。`malloc` を使えないマイコンでも、同じ `slug` が動く形です。

`ArenaAllocator` は `free` を個別に呼ばなくてよく、`reset` で全部まとめて捨てます。表示されたバイト数が変わらないのは、1 周目に確保した場所を使い回しているからです。Web のリクエストやゲームの 1 コマのように、終わりがそろう仕事に合います。

アリーナから出した値は、`reset` や `deinit` のあとには読めません。残したいものは、別のアロケーターへ `dupe` で写します。

### 確保の失敗を全部試すテスト

> 「3 つ目の確保で失敗したら、前の 2 つを戻す」という後始末の漏れを、機械的に見つける。

```zig
const std = @import("std");
const Allocator = std.mem.Allocator;

const User = struct {
    name: []u8,
    tags: [][]u8,

    fn init(gpa: Allocator, name: []const u8, tags: []const []const u8) !User {
        const own_name = try gpa.dupe(u8, name);
        errdefer gpa.free(own_name); // この下で失敗したときだけ動く

        const own_tags = try gpa.alloc([]u8, tags.len);
        errdefer gpa.free(own_tags);

        var done: usize = 0;
        errdefer for (own_tags[0..done]) |t| gpa.free(t); // できた分だけ戻す
        for (own_tags, tags) |*slot, tag| {
            slot.* = try gpa.dupe(u8, tag);
            done += 1;
        }
        return .{ .name = own_name, .tags = own_tags };
    }

    fn deinit(self: User, gpa: Allocator) void {
        for (self.tags) |t| gpa.free(t);
        gpa.free(self.tags);
        gpa.free(self.name);
    }
};

fn createAndDrop(gpa: Allocator) !void {
    const user = try User.init(gpa, "Ann", &.{ "zig", "c", "wasm" });
    user.deinit(gpa);
}

test "どの確保で失敗しても漏れない" {
    try std.testing.checkAllAllocationFailures(std.testing.allocator, createAndDrop, .{});
}
```

```sh
zig test user.zig    # All 1 tests passed.
```

`errdefer` は、その行より後ろでエラーが返ったときだけ動く後始末です。成功して `return` したときは動かず、確保したものは呼び出し元へ渡ります。`for` のような文も書けるので、途中まで作った分だけを戻せます。

`checkAllAllocationFailures` は、1 回目の確保を失敗させる、2 回目を失敗させる、と順に `createAndDrop` を繰り返し、そのたびに漏れを調べます。`errdefer for` の行を消すと、何回目の確保で漏れたかが出ます。

```text
fail_index: 3/5
allocated bytes: 54
freed bytes: 51
...
FAIL (MemoryLeakDetected)
```

めったに起きないメモリ不足を、本番で待たずに 5 通りとも通せます。確保はアロケーターを通すという約束があるので、テスト用のものに差し替えるだけで済みます。

### エラーの集合を組み合わせる

> 起こりうる失敗を型として並べ、増えたときに直す場所をコンパイラに挙げさせる。

```zig
const std = @import("std");

const ParseError = error{ Empty, NotNumber };
const PercentError = ParseError || error{TooLarge}; // 2 つの集合を合わせる

fn percent(text: []const u8) PercentError!u8 {
    if (text.len == 0) return error.Empty;
    const n = std.fmt.parseInt(u32, text, 10) catch return error.NotNumber;
    if (n > 100) return error.TooLarge;
    return @intCast(n);
}

fn message(err: PercentError) []const u8 {
    return switch (err) {
        error.Empty => "空です",
        error.NotNumber => "数字ではありません",
        error.TooLarge => "100 までです",
    };
}

pub fn main() void {
    for ([_][]const u8{ "42", "", "abc", "250" }) |text| {
        const n = percent(text) catch |err| {
            std.debug.print("\"{s}\": {s}\n", .{ text, message(err) });
            continue;
        };
        std.debug.print("\"{s}\": {d}%\n", .{ text, n });
    }
    // "42": 42%
    // "": 空です
    // "abc": 数字ではありません
    // "250": 100 までです
}
```

`error{ … }` は、起こりうるエラーの名前を並べた型です。`||` で 2 つの集合を合わせられます。例外のように呼び出しをさかのぼって飛ぶことはなく、普通の戻り値として返ります。

`message` の `switch` に `else` がないのがこの書き方の要点です。`TooLarge` の隣に `Negative` を足すと、対応していない `switch` がすべてエラーになります。

```text
percent.zig:14:12: error: switch must handle all possibilities
percent.zig:14:12: note: unhandled error value: 'error.Negative'
```

`PercentError!u8` の代わりに `!u8` と書くと、集合は中身から推論されます。アプリの内側では推論に任せ、ほかの人が使うライブラリの入り口では集合を書いて約束にします。エラーには文字列や数値を持たせられません。「何行目で失敗したか」を伝えたいときは、結果を書き込む構造体のポインタを引数に足します。

### 4 種類あるポインタ

> 「何個あるか」「末尾に 0 があるか」を型で区別し、C の文字列との取り違えを防ぐ。

```zig
const std = @import("std");

pub fn main() !void {
    const line = "PATH=/bin:/usr/bin"; // 型は *const [18:0]u8。長さと、末尾の 0 まで型に入る
    const name: []const u8 = line[0..4]; // 先頭の場所と長さ。末尾の 0 は約束されない
    // _ = std.c.getenv(name);

    var buf: [32]u8 = undefined;
    const c_name: [:0]const u8 = try std.fmt.bufPrintSentinel(&buf, "{s}", .{name}, 0); // 0 を付けて写す
    const raw: [*:0]const u8 = c_name.ptr; // C の char *。長さを持たず、0 までが文字列
    std.debug.print("{d} {d}\n", .{ c_name.len, std.mem.span(raw).len }); // 4 4

    var count: u32 = 7;
    const one: *u32 = &count; // ちょうど 1 個を指す
    one.* += 1;
    // _ = one + 1;
    const many: [*]const u8 = line; // 何個あるか分からない。添字は使えるが、範囲は調べない
    std.debug.print("{d} {c}\n", .{ count, many[5] }); // 8 /
}
```

C の `char *` は、1 文字なのか、配列なのか、文字列なのかを型から読み取れません。Zig では指しているものによって型を分けます。

| 型 | 指しているもの | できること |
| --- | --- | --- |
| `*T` | ちょうど 1 個 | `.*` で読み書き。添字も足し算もエラー |
| `[]T` | 先頭と長さ（スライス） | `.len`、`for`、範囲の検査 |
| `[*]T` | 個数の分からない並び | 添字。範囲の検査はない |
| `[*:0]T` | 0 が来るまでの並び | C の文字列とやり取り |

`name` は `line` の途中を指しているだけなので、4 文字の後ろは `=` です。C の関数へ渡そうとすると、動かす前に止まります。

```text
error: expected type '[*:0]const u8', found '[]const u8'
```

`bufPrintSentinel` や `gpa.dupeSentinel(u8, name, 0)` で 0 の付いた写しを作ってから渡します。C から受け取った文字列は、`std.mem.span` で長さを数えてスライスにします。ふだんの Zig のコードで使うのは `[]T` と `*T` で、残りの 2 つは C との境目に出てきます。

### ファイルがそのまま構造体になる

> 1 ファイルを 1 つの型にし、`@import` した名前をそのまま型として使う。

```zig
//! Timer.zig: ファイルそのものが 1 つの構造体になる
total_ms: u64 = 0,
laps: u32 = 0,

const Timer = @This();

pub fn lap(self: *Timer, ms: u64) void {
    self.total_ms += ms;
    self.laps += 1;
}

pub fn average(self: Timer) f64 {
    if (self.laps == 0) return 0;
    return @as(f64, @floatFromInt(self.total_ms)) / @as(f64, @floatFromInt(self.laps));
}
```

```zig
const std = @import("std");
const Timer = @import("Timer.zig");

pub fn main() void {
    var build: Timer = .{};
    build.lap(120);
    build.lap(90);
    std.debug.print("{d} ms、{d} 回\n", .{ build.average(), build.laps }); // 105 ms、2 回
}
```

`Timer.zig` には `struct { … }` がどこにもありません。ファイル全体が構造体の中身とみなされ、先頭のフィールドの宣言も、関数も、その構造体のものになります。`@This()` は「いま書いている、この型」を返す組み込み関数です。標準ライブラリの `std.Io` や `std.mem.Allocator` も、`Io.zig`、`Allocator.zig` というファイルがそのまま型になっています。

フィールドのないファイルは、関数をまとめる名前空間として働きます。`const std = @import("std")` も同じ仕組みで、`import` 専用の構文はなく、型を定数に入れているだけです。

使われていない関数の中身は、型の検査を受けません。`Timer.zig` に次の関数を足しても、誰かが `reset` を呼ぶまでビルドは通ります。

```zig
pub fn reset(self: *Timer) void {
    self.lapz = 0; // 呼ばれて初めて error: no field named 'lapz' in struct 'Timer'
}
```

ライブラリを書くときは、公開する関数をテストから 1 度ずつ呼んでおきます。

## 一歩進んだ記法

### 型の中身をたどる `@typeInfo`

> どんな構造体でも受け取り、変わったフィールドの名前と値を表示する関数を 1 つで済ませる。

```zig
const std = @import("std");

const Server = struct { host: []const u8, port: u16, tls: bool = false, retries: ?u8 = null };

fn printDiff(old: anytype, new: @TypeOf(old)) void {
    const info = @typeInfo(@TypeOf(old)).@"struct";
    inline for (info.field_names, info.field_types) |name, T| {
        const a = @field(old, name);
        const b = @field(new, name);
        const same = if (T == []const u8) std.mem.eql(u8, a, b) else a == b;
        const format = if (T == []const u8) "{s}: {s} → {s}\n" else "{s}: {any} → {any}\n";
        if (!same) std.debug.print(format, .{ name, a, b });
    }
}

pub fn main() void {
    const before: Server = .{ .host = "localhost", .port = 8080 };
    var after = before;
    after.host = "example.com";
    after.port = 443;
    after.retries = 3;
    printDiff(before, after);
    // host: localhost → example.com
    // port: 8080 → 443
    // retries: null → 3
}
```

`@typeInfo` は、型の情報を普通の構造体として返します。0.17 ではフィールドの名前と型が `field_names`、`field_types` の 2 つの配列に分かれています（0.16 までは `fields` という 1 つの配列だったので、古い記事のコードは動きません）。`@field(old, name)` は、文字列の名前でフィールドを読みます。

`inline for` は、ループをビルド時に展開します。1 周ごとに型 `T` が違うので、普通の `for` では書けません。できあがるのは「`host` を比べる、`port` を比べる…」と手で並べたのと同じコードで、実行時に型を調べる処理は残りません。

展開されるのはループの骨組みだけなので、実行時の条件で次の周へ飛ぶことはできません。

```zig
if (!std.mem.eql(u8, name, wanted)) continue; // error: comptime control flow inside runtime block
```

条件を裏返して `if (…) { … }` で囲みます。比べ方を決めていない型（`[]const u16` など）を持つ構造体を渡すと、`operator == not allowed for type '[]const u16'` とビルドで分かります。

### `continue` で移る `switch`

> 字句解析や通信の状態を、状態の変数とループを書かずに移り変わらせる。

```zig
const std = @import("std");

const Token = struct { kind: enum { number, name, symbol }, text: []const u8 };

/// src は末尾に 0 が付いているので、範囲を確かめずに 1 文字先を読める
fn next(src: [:0]const u8, start: usize) Token {
    var i = start;
    const State = enum { start, integer, fraction, name };
    scan: switch (State.start) {
        .start => switch (src[i]) {
            '0'...'9' => continue :scan .integer,
            'a'...'z', '_' => continue :scan .name,
            else => return .{ .kind = .symbol, .text = src[i .. i + 1] },
        },
        .integer => {
            i += 1;
            switch (src[i]) {
                '0'...'9' => continue :scan .integer,
                '.' => continue :scan .fraction,
                else => return .{ .kind = .number, .text = src[start..i] },
            }
        },
        .fraction => {
            i += 1;
            if (std.ascii.isDigit(src[i])) continue :scan .fraction;
            return .{ .kind = .number, .text = src[start..i] };
        },
        .name => {
            i += 1;
            if (std.ascii.isLower(src[i]) or src[i] == '_') continue :scan .name;
            return .{ .kind = .name, .text = src[start..i] };
        },
    }
}

pub fn main() void {
    const src = "total = unit_price * 1.08";
    var pos: usize = 0;
    while (pos < src.len) : (pos += 1) {
        if (src[pos] == ' ') continue;
        const token = next(src, pos);
        std.debug.print("{t}:{s} ", .{ token.kind, token.text });
        pos += token.text.len - 1;
    }
    // name:total symbol:= name:unit_price symbol:* number:1.08
}
```

`switch` に `scan:` とラベルを付けると、`continue :scan .integer` で「値を `.integer` に変えて、もう一度 `switch` に入る」という動きになります（0.14 以降）。`while (true)` と状態の変数で書く形と違い、次の行き先がその場に書かれ、状態の変数を更新し忘れることがありません。`State` に足した状態を扱っていなければ、コンパイルエラーになります。

型の `[:0]const u8` は、末尾の次に 0 があるスライスです。`src[i]` が文字列の終わりに届いても 0 が読めて `else` に入るので、`i < src.len` の確認が要りません。`[]const u8` に変えると、最後の数字を読んだところで範囲外になり、`index out of bounds` でパニックします。

状態が 2 つか 3 つで、文字を 1 つ見て決まるだけなら、`std.mem.tokenizeAny` で切り分けるほうが短くなります。

### `inline else` と `anytype`

> 種類の違う値を 1 つの配列に入れ、同じ名前のメソッドを、継承なしで呼び分ける。

```zig
const std = @import("std");

const Card = struct {
    number: []const u8,
    fn pay(self: *Card, yen: u32) void {
        std.debug.print("カード {s}: {d} 円\n", .{ self.number[self.number.len - 4 ..], yen });
    }
};
const Points = struct {
    left: u32,
    fn pay(self: *Points, yen: u32) void {
        self.left -|= yen; // 0 で止まる引き算
        std.debug.print("ポイント: 残り {d}\n", .{self.left});
    }
};

const Method = union(enum) {
    card: Card,
    points: Points,

    fn pay(self: *Method, yen: u32) void {
        switch (self.*) {
            inline else => |*m| m.pay(yen), // 種類の数だけ、枝が作られる
        }
    }
};

fn payTwice(method: anytype, yen: u32) void { // どんな型でも受け取る
    method.pay(yen);
    method.pay(yen);
}

pub fn main() void {
    var methods = [_]Method{
        .{ .card = .{ .number = "4111111111111234" } },
        .{ .points = .{ .left = 500 } },
    };
    for (&methods) |*m| m.pay(300); // カード 1234: 300 円 / ポイント: 残り 200

    var points: Points = .{ .left = 100 };
    payTwice(&points, 30); // ポイント: 残り 70 / ポイント: 残り 40
}
```

Zig には継承もインターフェースの構文もありません。種類が決まっているなら、タグ付き共用体に入れて `inline else` で受けます。1 行ですが、コンパイラは `card` の枝と `points` の枝を別々に作り、`m` の型も枝ごとに変わります。種類を足したのに `pay` を書き忘れると、ビルドが止まります。

`anytype` の引数は、呼んだ型ごとに関数が作られます。求めるメソッドは宣言に書かれないので、合わない型を渡したときのエラーは、呼んだ行ではなく関数の中を指します。

```text
error: no field or member function named 'pay' in 'pay.main__struct_790'
```

種類を後から増やせるようにしたい場合は、関数ポインタの表とデータのポインタを組にして持ちます。`std.mem.Allocator` と `std.Io` はこの形で、フィールドは `ptr`（`Io` では `userdata`）と `vtable` です。

### 引数で受け取る `Io` と `async`

> 同じ関数を、並行にも 1 つずつにも動かせる。`async` を付けた関数という区別はない。

`std.Io` の `async` は、0.16 で入った書き方です。

```zig
const std = @import("std");
const Io = std.Io;

fn fetch(io: Io, name: []const u8) Io.Cancelable![]const u8 {
    try io.sleep(.fromMilliseconds(100), .awake); // 通信の代わりに待つ
    return name;
}

fn loadPage(io: Io) !void {
    const start = Io.Timestamp.now(io, .awake);
    var user = io.async(fetch, .{ io, "user" });
    defer _ = user.cancel(io) catch {}; // 下の try で抜けても、必ず片付ける
    var cart = io.async(fetch, .{ io, "cart" });
    defer _ = cart.cancel(io) catch {};

    const a = try user.await(io);
    const b = try cart.await(io);
    const ms = start.untilNow(io, .awake).toMilliseconds();
    std.debug.print("{s} {s} 約 {d} ms\n", .{ a, b, @divTrunc(ms, 10) * 10 });
}

pub fn main(init: std.process.Init) !void {
    try loadPage(init.io); // user cart 約 100 ms

    var single: Io.Threaded = .init_single_threaded;
    try loadPage(single.io()); // user cart 約 200 ms
}
```

`fetch` は普通の関数です。並行にするかどうかは、呼ぶ側が `io.async(関数, 引数)` と書くかで決まり、返ってきた値を `await` して結果を受け取ります。どう動かすかは `io` の中身が決めます。`init.io` の既定はスレッドを使い、`init_single_threaded` は `async` の時点で最後まで実行してしまいます。`loadPage` は 1 文字も変わっていません。

取り消しも同じ `io` を通ります。待っている関数には、`error.Canceled` という普通のエラーが届きます。

```zig
const std = @import("std");
const Io = std.Io;

fn slow(io: Io) Io.Cancelable!u32 {
    defer std.debug.print("slow を片付けた\n", .{});
    try io.sleep(.fromSeconds(60), .awake);
    return 42;
}

pub fn main(init: std.process.Init) !void {
    const Event = union(enum) { result: Io.Cancelable!u32, timeout: Io.Cancelable!void };
    var buf: [2]Event = undefined;
    var select: Io.Select(Event) = .init(init.io, &buf);
    defer select.cancelDiscard(); // 残っている方に、取り消しを伝えて待つ
    select.async(.result, slow, .{init.io});
    select.async(.timeout, Io.sleep, .{ init.io, .fromMilliseconds(200), .awake });

    switch (try select.await()) {
        .result => |n| std.debug.print("{d}\n", .{try n}),
        .timeout => std.debug.print("時間切れ\n", .{}),
    }
    // 時間切れ
    // slow を片付けた
}
```

`slow` は 60 秒待つはずが、取り消されて `defer` を実行し、すぐに終わります。`Io.Select` は、先に終わったものから順に受け取る入れ物です。

`io.async` は「並行でもよい」という意味で、並行に動く保証はありません。片方がもう片方を待つような組では、`try io.concurrent(…)` を使います。並行に動かせない `io` なら、固まる代わりに `error.ConcurrencyUnavailable` が返ります。

### `@Vector` で 32 バイトずつ調べる

> 1 バイトずつの繰り返しを、CPU がまとめて処理する命令に置き換えて数倍速くする。

```zig
const std = @import("std");

/// ASCII ではない最初のバイトの位置を返す
fn findNonAscii(text: []const u8) ?usize {
    const len = std.simd.suggestVectorLength(u8) orelse 16; // この CPU で一度に扱えるバイト数
    const Block = @Vector(len, u8);
    const limit: Block = @splat(0x80); // 全部の要素を 0x80 にする

    var i: usize = 0;
    while (i + len <= text.len) : (i += len) {
        const block: Block = text[i..][0..len].*;
        const hit = block >= limit; // len 個の bool が一度に出る
        if (@reduce(.Or, hit)) return i + std.simd.firstTrue(hit).?;
    }
    for (text[i..], i..) |c, pos| if (c >= 0x80) return pos; // 余った端
    return null;
}

fn findOneByOne(text: []const u8) ?usize {
    for (text, 0..) |c, pos| if (c >= 0x80) return pos;
    return null;
}

pub fn main(init: std.process.Init) !void {
    const text = try init.gpa.alloc(u8, 256 * 1024 * 1024);
    defer init.gpa.free(text);
    @memset(text, 'x');
    text[text.len - 5] = 0xE3;

    inline for (.{ findOneByOne, findNonAscii }) |f| {
        const start = std.Io.Timestamp.now(init.io, .awake);
        const pos = f(text);
        std.debug.print("{?d} {d} ms\n", .{ pos, start.untilNow(init.io, .awake).toMilliseconds() });
    }
}
```

```sh
zig run -O ReleaseFast simd.zig
# 268435451 179 ms
# 268435451 31 ms（時間は実行のたびに変わる）
```

`@Vector(32, u8)` は `u8` が 32 個並んだ型で、`+` や `>=` がすべての要素に一度に働きます。比較の結果も `bool` のベクトルになり、`@reduce(.Or, …)` で「どれか 1 つでも真か」にまとめます。CPU ごとの専用の関数を呼び分ける必要はなく、対応する命令がない CPU では、コンパイラが小さい単位に分けます。

最適化なしの Debug ビルドでは逆に遅くなり、この例では 2 倍ほどの時間がかかりました。速さは `-O ReleaseFast` か `ReleaseSafe` で測ります。

`suggestVectorLength` の答えは、ビルドの対象の CPU で決まります。何も指定しないと、いま使っている CPU に合わせた実行ファイルになります。ほかの人に配るときは `-mcpu=x86_64` のように古い CPU に合わせます（このとき幅は 32 から 16 になりました）。改行を数えるだけの処理なら、`std.mem.countScalar` が中で同じことをしています。

## 小さな実装例

### 構造体の宣言からコマンドの引数を作る

> フィールドを 1 行足すだけで、使える引数、型の検査、エラー文が増える。

ファイルの先頭を表示するコマンドです。`--lines=2` のような引数の読み取りは、`Options` の宣言から組み立てます。`head.zig` として保存します。

```zig
const std = @import("std");

const Options = struct { // 使える引数は、ここに並べるだけ
    lines: u32 = 10,
    numbers: bool = false,
    case: enum { keep, upper, lower } = .keep,
};

fn parse(comptime F: type, text: []const u8) !F {
    return switch (@typeInfo(F)) {
        .bool => try parse(enum { false, true }, text) == .true,
        .int => try std.fmt.parseInt(F, text, 10),
        .@"enum" => std.meta.stringToEnum(F, text) orelse error.UnknownChoice,
        else => @compileError("引数にできない型です: " ++ @typeName(F)),
    };
}

fn parseArgs(comptime T: type, args: []const [:0]const u8) !struct { T, []const [:0]const u8 } {
    const info = @typeInfo(T).@"struct";
    var result: T = .{};
    next_arg: for (args, 0..) |arg, i| {
        if (!std.mem.startsWith(u8, arg, "--")) return .{ result, args[i..] };
        const name, const value = std.mem.cutScalar(u8, arg[2..], '=') orelse .{ arg[2..], "true" };
        inline for (info.field_names, info.field_types) |field, F| {
            if (std.mem.eql(u8, name, field)) {
                @field(result, field) = parse(F, value) catch |err| {
                    std.debug.print("--{s} に {s} は使えません\n", .{ field, value });
                    return err;
                };
                continue :next_arg;
            }
        }
        std.debug.print("{s} は知りません。使えるもの:", .{arg});
        inline for (info.field_names) |field| std.debug.print(" --{s}", .{field});
        std.debug.print("\n", .{});
        return error.UnknownOption;
    }
    return .{ result, &.{} };
}

pub fn main(init: std.process.Init) !void {
    const args = try init.minimal.args.toSlice(init.arena.allocator());
    const options, const files = parseArgs(Options, args[1..]) catch std.process.exit(2);
    var buf: [4096]u8 = undefined;
    for (files) |path| {
        const file = try std.Io.Dir.cwd().openFile(init.io, path, .{});
        defer file.close(init.io);
        var reader = file.reader(init.io, &buf);
        for (1..options.lines + 1) |n| {
            const line = try reader.interface.takeDelimiter('\n') orelse break;
            if (options.numbers) std.debug.print("{d}: ", .{n});
            for (line) |*ch| switch (options.case) {
                .keep => {},
                .upper => ch.* = std.ascii.toUpper(ch.*),
                .lower => ch.* = std.ascii.toLower(ch.*),
            };
            std.debug.print("{s}\n", .{line});
        }
    }
}
```

```sh
printf 'first line\nsecond line\nthird line\n' > memo.txt
zig build-exe head.zig
./head --lines=2 --numbers --case=upper memo.txt
# 1: FIRST LINE
# 2: SECOND LINE
./head --lines=many memo.txt
# --lines に many は使えません
./head --line=2 memo.txt
# --line=2 は知りません。使えるもの: --lines --numbers --case
```

`parseArgs` は、`Options` のことを何も知りません。`inline for` でフィールドを 1 つずつ見て、型が `bool` なら真偽値、整数なら数、`enum` なら選択肢として読みます。どの型にも当てはまらないフィールドを足すと、実行する前に `@compileError` の文が出ます。

`.{ result, args[i..] }` のように名前のない組（タプル）を返すと、`const options, const files = …` と分けて受け取れます。`takeDelimiter` は、改行までが `buf` の 4096 バイトに収まらないと `error.StreamTooLong` を返します。

### QOI 形式の画像を書き出す

> 1 画素ずつの圧縮を、ビットの並びを決めた構造体と、折り返す引き算で書く。

夜空と月の絵を作り、QOI という可逆圧縮の画像形式で保存するプログラムです。`qoi.zig` として保存します。

```zig
const std = @import("std");
const Io = std.Io;
const Pixel = packed struct(u32) { r: u8, g: u8, b: u8, a: u8 = 255 };
const Diff = packed struct(u8) { b: u2, g: u2, r: u2, tag: u2 = 0b01 }; // 下の桁から並ぶ

fn encode(out: *Io.Writer, pixels: []const Pixel) !void {
    var seen: [64]Pixel = @splat(@bitCast(@as(u32, 0))); // 最近使った色
    var prev: Pixel = .{ .r = 0, .g = 0, .b = 0 };
    var run: u8 = 0;
    for (pixels) |px| {
        if (px == prev) run += 1;
        if (run == 62 or (run > 0 and px != prev)) { // 同じ色が続いた数
            try out.writeByte(0xC0 | (run - 1));
            run = 0;
        }
        if (px == prev) continue;
        const slot: u6 = @truncate(px.r *% 3 +% px.g *% 5 +% px.b *% 7 +% px.a *% 11);
        const r: i8 = @bitCast(px.r -% prev.r); // 255 → 0 は「+1」になる
        const g: i8 = @bitCast(px.g -% prev.g);
        const b: i8 = @bitCast(px.b -% prev.b);
        if (seen[slot] == px) {
            try out.writeByte(slot);
        } else if (px.a != prev.a) { // 透明度が変わるときは、4 つとも書く
            try out.writeAll(&.{ 0xFF, px.r, px.g, px.b, px.a });
        } else if (@min(r, g, b) >= -2 and @max(r, g, b) <= 1) {
            const diff: Diff = .{ .r = @intCast(r + 2), .g = @intCast(g + 2), .b = @intCast(b + 2) };
            try out.writeByte(@bitCast(diff));
        } else {
            try out.writeAll(&.{ 0xFE, px.r, px.g, px.b });
        }
        seen[slot] = px;
        prev = px;
    }
    if (run > 0) try out.writeByte(0xC0 | (run - 1));
    try out.writeAll(&.{ 0, 0, 0, 0, 0, 0, 0, 1 });
}
const width = 640;
const height = 360;
var sky: [width * height]Pixel = undefined;
pub fn main(init: std.process.Init) !void {
    for (&sky, 0..) |*px, i| {
        const x = @as(i32, @intCast(i % width)) - 460;
        const y = @as(i32, @intCast(i / width)) - 130;
        const dusk: u8 = @intCast(i / width / 2);
        px.* = if (x * x + y * y < 60 * 60) .{ .r = 255, .g = 220, .b = 120 } // 月
            else .{ .r = 40 + dusk, .g = 60, .b = 180 - dusk / 2 }; // 空
    }
    var file = try Io.Dir.cwd().createFile(init.io, "sky.qoi", .{});
    defer file.close(init.io);
    var buf: [4096]u8 = undefined;
    var writer = file.writer(init.io, &buf);
    const out = &writer.interface;
    try out.print("qoif", .{});
    try out.writeInt(u32, width, .big);
    try out.writeInt(u32, height, .big);
    try out.writeAll(&.{ 4, 0 }); // RGBA、sRGB
    try encode(out, &sky);
    try out.flush();
    std.debug.print("{d} → {d} バイト\n", .{ @sizeOf(@TypeOf(sky)), writer.logicalPos() });
}
```

```sh
zig run qoi.zig    # 921600 → 4321 バイト
```

QOI は、前の画素と同じ、最近使った 64 色のどれか、前の画素との差が小さい、の順に短い書き方を試します。`packed struct(u8)` はフィールドをビット単位で詰めた 1 バイトの値で、`@bitCast` で `u8` と行き来します。シフトとマスクを書く代わりに、`u2` の `r` と名前で書けます。幅の合計が 8 ビットにならないと、コンパイルエラーになります。画素も `packed struct(u32)` なので、`px == prev` が 1 回の整数の比較で済みます（普通の `struct` は `==` で比べられません）。

`-%` は、桁あふれを折り返す引き算です。`0 - 255` は `u8` では 1 になり、符号付きに読み替えると「+1」の差として扱えます。ただの `-` にすると、Debug と ReleaseSafe では `integer overflow` で止まります。折り返してよい計算と、あふれたら間違いの計算を、演算子で書き分けます。

できた `sky.qoi` は Python の Pillow などで開けます。読み込んで比べると、全画素が元の絵と一致しました。

### 中身が同じファイルを並行に探す

> フォルダーを丸ごと調べて重複を報告する、依存ファイルのない 1 個の実行ファイルを作る。

フォルダーの中のファイルのハッシュ（中身から計算する指紋）を並行に計算し、中身が同じものを表示するコマンドです。`dup.zig` として保存します。

```zig
const std = @import("std");
const Io = std.Io;
const File = struct {
    path: []const u8,
    size: u64 = 0,
    hash: [32]u8 = undefined,
    failed: ?anyerror = null,
    fn byHash(_: void, a: File, b: File) bool { // 同じ中身のファイルが隣に並ぶ順
        const order = std.mem.order(u8, &a.hash, &b.hash);
        return order == .lt or (order == .eq and std.mem.lessThan(u8, a.path, b.path));
    }
};

fn digest(io: Io, dir: Io.Dir, file: *File) !void {
    const handle = try dir.openFile(io, file.path, .{});
    defer handle.close(io);
    var buf: [64 * 1024]u8 = undefined; // 何 GB のファイルでも、使うのは 64 KB
    var reader = handle.reader(io, &buf);
    var hasher: std.crypto.hash.Blake3 = .init(.{});
    while (reader.interface.peekGreedy(1)) |chunk| { // バッファに今ある分をのぞく
        hasher.update(chunk);
        file.size += chunk.len;
        reader.interface.toss(chunk.len); // 読み終えた分を捨てる
    } else |err| if (err != error.EndOfStream) return err;
    hasher.final(&file.hash);
}

fn work(io: Io, dir: Io.Dir, file: *File) void {
    digest(io, dir, file) catch |err| {
        file.failed = err;
    };
}

pub fn main(init: std.process.Init) !void {
    const io = init.io;
    const arena = init.arena.allocator(); // 終了まで使うものは、全部ここに置く
    const args = try init.minimal.args.toSlice(arena);
    if (args.len != 2) return error.PassOneDirectory;
    const dir = try Io.Dir.cwd().openDir(io, args[1], .{ .iterate = true });
    var files: std.ArrayList(File) = .empty;
    var walker = try dir.walk(arena);
    while (try walker.next(io)) |entry|
        if (entry.kind == .file) try files.append(arena, .{ .path = try arena.dupe(u8, entry.path) });

    var group: Io.Group = .init;
    for (files.items) |*file| group.async(io, work, .{ io, dir, file });
    try group.await(io);
    var good: std.ArrayList(File) = .empty;
    for (files.items) |file| if (file.failed) |err| {
        std.debug.print("{s}: {t}\n", .{ file.path, err });
    } else try good.append(arena, file);
    std.mem.sort(File, good.items, {}, File.byHash);
    var waste: u64 = 0;
    for (good.items, 0..) |file, i| {
        if (i == 0 or !std.mem.eql(u8, &file.hash, &good.items[i - 1].hash)) continue;
        waste += file.size;
        std.debug.print("{s} = {s}\n", .{ good.items[i - 1].path, file.path });
    }
    std.debug.print("{d} 個のファイル、重複は {Bi:.1}\n", .{ files.items.len, waste });
}
```

```sh
zig build-exe -O ReleaseSafe dup.zig
./dup photos
# 2025/cat.jpg = 2026/cat-copy.jpg
# 2026/cat-copy.jpg = top.jpg
# 4 個のファイル、重複は 5.7MiB
```

`Io.Group` は、数の決まっていない仕事をまとめて待つ入れ物です。各仕事は自分の `File` だけに書くので、ロックは要りません。`Group` の仕事は取り消し以外のエラーを返せないため、失敗は `failed` に残し、読めないファイルがあっても残りを続けます。パスの文字列やリストは終了まで使うので、`init.arena` に置いて `free` を省いています。

外部のライブラリも、相手の OS の SDK もなしに、ほかの環境用の実行ファイルを作れます。

```sh
zig build-exe dup.zig -O ReleaseSmall -target x86_64-windows --name dup-win    # 474 KB
zig build-exe dup.zig -O ReleaseSmall -target aarch64-macos --name dup-mac     # 202 KB
zig build-exe dup.zig -O ReleaseSmall -target aarch64-linux --name dup-arm     # 171 KB
```

## ライブラリと組み合わせる

### raylib 6.2 で花火を打ち上げる

> C で書かれたゲーム用ライブラリを、パッケージとして取り込み、そのままの名前で呼ぶ。

raylib は C の 2D / 3D 描画ライブラリです。`zig init` で作ったプロジェクトに加えます。Linux では X11 と OpenGL の開発用パッケージが要ります。

```sh
sudo apt install libgl-dev libx11-dev libxrandr-dev libxinerama-dev libxi-dev libxcursor-dev
zig fetch --save=raylib https://github.com/raysan5/raylib/archive/refs/tags/6.2.tar.gz
```

```zig
const std = @import("std");

pub fn build(b: *std.Build) void {
    const target = b.standardTargetOptions(.{});
    const optimize = b.standardOptimizeOption(.{});
    const raylib = b.dependency("raylib", .{ .target = target, .optimize = optimize });

    const header = b.addTranslateC(.{ // raylib.h を Zig の宣言に変換する
        .root_source_file = raylib.path("src/raylib.h"),
        .target = target,
        .optimize = optimize,
    });
    const exe = b.addExecutable(.{
        .name = "game",
        .root_module = b.createModule(.{
            .root_source_file = b.path("src/main.zig"),
            .target = target,
            .optimize = optimize,
            .imports = &.{.{ .name = "raylib", .module = header.createModule() }},
        }),
    });
    exe.root_module.linkLibrary(raylib.artifact("raylib"));
    b.installArtifact(exe);
    b.step("run", "ゲームを動かす").dependOn(&b.addRunArtifact(exe).step);
}
```

```zig
const std = @import("std");
const rl = @import("raylib");

const Spark = struct { pos: rl.Vector2, vel: rl.Vector2, color: rl.Color, life: f32 };

fn explode(pool: []Spark, at: rl.Vector2) void {
    var made: f32 = 0;
    for (pool) |*spark| {
        if (made == 120) return;
        if (spark.life > 0) continue; // 消えた火花の場所を使い回す
        const angle = made * std.math.tau / 120;
        const speed: f32 = @floatFromInt(rl.GetRandomValue(60, 220));
        spark.* = .{
            .pos = at,
            .vel = .{ .x = @cos(angle) * speed, .y = @sin(angle) * speed },
            .color = rl.ColorFromHSV(made * 3, 0.8, 1),
            .life = 1.5,
        };
        made += 1;
    }
}

pub fn main() void {
    rl.InitWindow(640, 360, "花火");
    defer rl.CloseWindow();
    rl.SetTargetFPS(60);
    var pool: [1000]Spark = @splat(std.mem.zeroes(Spark)); // メモリはこれだけ

    while (!rl.WindowShouldClose()) {
        const dt = rl.GetFrameTime();
        if (rl.IsMouseButtonPressed(rl.MOUSE_BUTTON_LEFT)) explode(&pool, rl.GetMousePosition());

        rl.BeginDrawing();
        defer rl.EndDrawing();
        rl.ClearBackground(rl.BLACK);
        var alive: usize = 0;
        for (&pool) |*spark| {
            if (spark.life <= 0) continue;
            alive += 1;
            spark.life -= dt;
            spark.vel.y += 120 * dt;
            spark.pos.x += spark.vel.x * dt;
            spark.pos.y += spark.vel.y * dt;
            rl.DrawCircleV(spark.pos, 3, rl.Fade(spark.color, spark.life / 1.5));
        }
        var buf: [32]u8 = undefined;
        const text = std.fmt.bufPrintSentinel(&buf, "{d} sparks", .{alive}, 0) catch unreachable;
        rl.DrawText(text, 10, 10, 20, rl.RAYWHITE);
    }
}
```

```sh
zig build run    # クリックした場所に、120 個の火花が広がる
```

`build.zig` は設定ファイルではなく、普通の Zig のプログラムです。raylib は C のソースのまま取り込まれ、Zig に入っている C コンパイラが一緒にビルドします。`addTranslateC` は `raylib.h` を読んで Zig の宣言に直すので、`rl.DrawCircleV` や `rl.BLACK` を C と同じ名前で使えます。0.16 までの `@cImport` は 0.17 で廃止され、この形に変わりました。

後片付けは `defer` で始まりの隣に書きます。`BeginDrawing` と `EndDrawing` が離れないので、途中で `continue` しても閉じ忘れません。

文字列には末尾の 0 が要ります。`bufPrintSentinel` を `bufPrint` に替えると、`expected type '[*c]const u8', found '[]u8'` で止まります。`[*c]T` は「C から来たので、どの種類のポインタか分からない」という型で、自分の関数の引数には使いません。

### SQLite の行を構造体で受け取る

> 構造体のフィールドから `SELECT` の列の並びを作り、読み取りの型も合わせる。

[SQLite](/entries/sqlite/) の C の関数を直接呼びます。

```sh
sudo apt install libsqlite3-dev
```

```zig
const std = @import("std");

pub fn build(b: *std.Build) void {
    const target = b.standardTargetOptions(.{});
    const optimize = b.standardOptimizeOption(.{});
    const header = b.addTranslateC(.{
        .root_source_file = b.path("src/c.h"),
        .target = target,
        .optimize = optimize,
    });
    header.linkSystemLibrary("sqlite3", .{});

    const exe = b.addExecutable(.{
        .name = "books",
        .root_module = b.createModule(.{
            .root_source_file = b.path("src/main.zig"),
            .target = target,
            .optimize = optimize,
            .link_libc = true,
            .imports = &.{.{ .name = "c", .module = header.createModule() }},
        }),
    });
    b.installArtifact(exe);
    b.step("run", "実行する").dependOn(&b.addRunArtifact(exe).step);
}
```

`src/c.h` には、使うヘッダーを 1 行書きます。

```c
#include <sqlite3.h>
```

```zig
const std = @import("std");
const c = @import("c");
const Book = struct { id: i64, title: []const u8, price: i64 };

fn Rows(comptime Row: type) type {
    const info = @typeInfo(Row).@"struct";
    return struct {
        stmt: *c.sqlite3_stmt,

        const columns = blk: { // "id, title, price" をビルド時に作る
            var text: []const u8 = "";
            for (info.field_names) |name| text = text ++ (if (text.len > 0) ", " else "") ++ name;
            break :blk text;
        };

        fn next(self: @This()) !?Row {
            switch (c.sqlite3_step(self.stmt)) {
                c.SQLITE_ROW => {},
                c.SQLITE_DONE => return null,
                else => return error.Sqlite,
            }
            var row: Row = undefined;
            inline for (info.field_names, info.field_types, 0..) |name, T, i| {
                @field(row, name) = switch (T) {
                    i64 => c.sqlite3_column_int64(self.stmt, i),
                    []const u8 => std.mem.span(c.sqlite3_column_text(self.stmt, i) orelse
                        return error.Null),
                    else => @compileError("対応していない型: " ++ @typeName(T)),
                };
            }
            return row;
        }
    };
}

fn select(db: *c.sqlite3, comptime Row: type, comptime rest: [:0]const u8) !Rows(Row) {
    const sql: [:0]const u8 = "SELECT " ++ Rows(Row).columns ++ " " ++ rest;
    var stmt: ?*c.sqlite3_stmt = null;
    if (c.sqlite3_prepare_v2(db, sql, -1, &stmt, null) != c.SQLITE_OK) {
        std.debug.print("{s}\n  {s}\n", .{ c.sqlite3_errmsg(db), sql });
        return error.Sqlite;
    }
    return .{ .stmt = stmt.? };
}

pub fn main() !void {
    var opened: ?*c.sqlite3 = null;
    if (c.sqlite3_open(":memory:", &opened) != c.SQLITE_OK) return error.Sqlite;
    const db = opened.?;
    defer _ = c.sqlite3_close(db);
    _ = c.sqlite3_exec(db,
        \\CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL, price INTEGER NOT NULL);
        \\INSERT INTO books (title, price) VALUES ('Zig 入門', 2800), ('C 言語', 3200), ('SQL', 1900);
    , null, null, null);

    const books = try select(db, Book, "FROM books WHERE price > 2000 ORDER BY price DESC");
    defer _ = c.sqlite3_finalize(books.stmt);
    while (try books.next()) |book|
        std.debug.print("{d} {s} {d} 円\n", .{ book.id, book.title, book.price });
}
```

```sh
zig build run
# 2 C 言語 3200 円
# 1 Zig 入門 2800 円
```

`Rows(Book)` は、`Book` を読むための型をその場で作ります。`columns` は `++` でつないだビルド時の文字列なので、SQL は実行時に組み立てられず、実行ファイルには完成した `SELECT id, title, price FROM …` が入っています。列の番号と変数の対応を手で数える、C の書き方での間違いが起きません。

列名が表に合っているかは、実行するまで分かりません。`Book` の `price` と表示の `book.price` を `cost` に変えると、ビルドは通り、実行時に次のように出ます。

```text
no such column: cost
  SELECT id, title, cost FROM books WHERE price > 2000 ORDER BY price DESC
```

`title` は SQLite が持つメモリを指しているだけです。次の `next` を呼ぶと無効になるので、残すときは `gpa.dupe` で写します。`rest` を `comptime` にしてあるため、利用者の入力をつないだ文字列は渡せません。値は `?` と `sqlite3_bind_int64` などで渡します。

### ブラウザで波紋を動かす WebAssembly

> 562 バイトの部品で、57,600 画素の水面を毎コマ計算して描く。

追加の導入は要りません。Zig のコンパイラが WebAssembly を直接書き出します。`ripple.zig` として保存し、あとに載せる HTML は同じフォルダーに `index.html` として保存します。

```zig
const std = @import("std");

const w = 320;
const h = 180;
const Pixel = packed struct(u32) { r: u8, g: u8, b: u8, a: u8 = 255 };

var now: [w * h]i32 = @splat(0); // 水面の高さ
var before: [w * h]i32 = @splat(0);
var pixels: [w * h]Pixel = undefined;

export fn drop(x: u32, y: u32) void {
    if (x < 2 or y < 2 or x >= w - 2 or y >= h - 2) return;
    for (y - 2..y + 3) |row| @memset(now[row * w + x - 2 ..][0..5], 9000);
}

export fn frame() [*]const Pixel {
    for (w..w * (h - 1)) |i| { // 上下左右の高さから、次の高さを決める
        const next = @divTrunc(now[i - 1] + now[i + 1] + now[i - w] + now[i + w], 2) - before[i];
        before[i] = next - @divTrunc(next, 32);
    }
    std.mem.swap([w * h]i32, &now, &before);
    for (&pixels, now) |*p, level| {
        const light: u8 = @intCast(std.math.clamp(@divTrunc(level, 30) + 120, 0, 255));
        p.* = .{ .r = light / 3, .g = light / 2 + 30, .b = light };
    }
    return &pixels;
}
```

```sh
zig build-exe ripple.zig -target wasm32-freestanding -O ReleaseSmall -fno-entry -rdynamic
python3 -m http.server    # http://localhost:8000 を開く
```

```html
<!doctype html>
<meta charset="utf-8">
<canvas id="c" width="320" height="180" style="width: 640px"></canvas>
<script type="module">
  const { instance } = await WebAssembly.instantiateStreaming(fetch("ripple.wasm"));
  const { memory, drop, frame } = instance.exports;
  const canvas = document.getElementById("c");
  const ctx = canvas.getContext("2d");
  canvas.onpointermove = (e) => drop(e.offsetX / 2, e.offsetY / 2);

  function loop() {
    const pixels = new Uint8ClampedArray(memory.buffer, frame(), 320 * 180 * 4);
    ctx.putImageData(new ImageData(pixels, 320), 0, 0);
    requestAnimationFrame(loop);
  }
  loop();
</script>
```

画面の上でポインターを動かすと、通った場所から波紋が広がります。`export fn` の関数が JavaScript から見え、`-fno-entry` は `main` がないこと、`-rdynamic` は `export` したものを外へ出すことを指定します。

`frame` が返すのは画素の配列の先頭の番地で、JavaScript は `memory.buffer` のその場所をそのまま読みます。57,600 画素を 1 つずつ受け渡すことはありません。`Pixel` が `packed struct(u32)` なので、`r`、`g`、`b`、`a` の並びが canvas の求める 4 バイトの順と一致します。

`freestanding` は OS がないという意味です。メモリの確保もファイルも使わないこのコードには、言語が裏で動かす部品がないので、ここまで小さくなります。`std.debug.print` のように OS が必要なものは使えないので、文字を出したいときは JavaScript の関数を `extern "env" fn` で受け取ります。

### 標準の HTTP と JSON で注文を受ける

> 届いた JSON を構造体に当てはめ、足りない項目や範囲外の数を自動で断る。

`std.http` と `std.json` は Zig に入っています。`api.zig` として保存します。

```zig
const std = @import("std");
const Io = std.Io;

const Order = struct { sku: []const u8, qty: u16 = 1, note: ?[]const u8 = null };

fn handle(request: *std.http.Server.Request, arena: std.mem.Allocator) !void {
    const json: std.http.Header = .{ .name = "content-type", .value = "application/json" };
    if (request.head.method != .POST or !std.mem.eql(u8, request.head.target, "/orders"))
        return request.respond("{}\n", .{ .status = .not_found, .extra_headers = &.{json} });

    var buf: [1024]u8 = undefined;
    const body = try (try request.readerExpectContinue(&buf)).allocRemaining(arena, .limited(64 * 1024));
    const order = std.json.parseFromSliceLeaky(Order, arena, body, .{}) catch |err| {
        const text = try std.fmt.allocPrint(arena, "{{\"error\":\"{t}\"}}\n", .{err});
        return request.respond(text, .{ .status = .bad_request, .extra_headers = &.{json} });
    };
    const reply = .{ .ok = true, .order = order, .total = @as(u32, order.qty) * 1200 };
    const text = try std.fmt.allocPrint(arena, "{f}\n", .{std.json.fmt(reply, .{})});
    try request.respond(text, .{ .extra_headers = &.{json} });
}

fn serve(io: Io, gpa: std.mem.Allocator, stream: Io.net.Stream) void {
    defer stream.close(io);
    var in_buf: [8192]u8 = undefined;
    var out_buf: [4096]u8 = undefined;
    var reader = stream.reader(io, &in_buf);
    var writer = stream.writer(io, &out_buf);
    var server: std.http.Server = .init(&reader.interface, &writer.interface);
    var arena: std.heap.ArenaAllocator = .init(gpa);
    defer arena.deinit();
    while (true) {
        defer _ = arena.reset(.retain_capacity);
        var request = server.receiveHead() catch return;
        handle(&request, arena.allocator()) catch return;
    }
}

pub fn main(init: std.process.Init) !void {
    const io = init.io;
    const address: Io.net.IpAddress = .{ .ip4 = .loopback(8090) };
    var listener = try address.listen(io, .{ .reuse_address = true });
    defer listener.deinit(io);
    var clients: Io.Group = .init;
    defer clients.cancel(io);
    while (true) {
        const stream = try listener.accept(io);
        clients.concurrent(io, serve, .{ io, init.gpa, stream }) catch stream.close(io);
    }
}
```

```sh
zig run api.zig
curl localhost:8090/orders -d '{"sku":"A1","qty":3}'
# {"ok":true,"order":{"sku":"A1","qty":3,"note":null},"total":3600}
curl localhost:8090/orders -d '{"sku":"A1","qty":-3}'          # {"error":"Overflow"}
curl localhost:8090/orders -d '{"qty":2}'                      # {"error":"MissingField"}
curl localhost:8090/orders -d '{"sku":"A1","color":"red"}'     # {"error":"UnknownField"}
```

`Order` の宣言が、そのまま入力の決まりになります。既定値のないフィールドは必須で、`u16` に入らない数はエラーです。知らない項目を許すときは、`parseFromSliceLeaky` の最後の引数を `.{ .ignore_unknown_fields = true }` にします。返す側の `.{ .ok = true, … }` は型の名前のない構造体で、これも `std.json.fmt` が JSON に直します。

メモリは、つないだ相手ごとにアリーナを 1 つ持ち、1 つの応答を返すたびに `reset` します。`Leaky` は「自分では解放しない」という意味で、アリーナと組で使う関数の名前です。URL の振り分けやヘッダーの処理は自分で書くことになるので、画面の多いサイトには向きません。

`@as(u32, order.qty)` を外して `order.qty * 1200` と書くと、掛け算も `u16` で行われます。`"qty":60000` を 1 件送られただけで `panic: integer overflow` となり、サーバー全体が止まります。外から来た数を計算する前に、結果が収まる型へ広げます。
