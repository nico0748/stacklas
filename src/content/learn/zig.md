---
intro: Zig の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは main 関数を含む完全なプログラムなので、main.zig に貼って zig run main.zig で実行できます。Zig は 1.0 前で標準ライブラリの API が版ごとに変わるため、ここでは 0.17 の書き方に合わせています。
requires: Zig 0.17 以降（std.process.Init を受け取る main と、std.Io の新しい入出力 API を使うため）
playground: https://godbolt.org/
resources:
  - { label: 言語リファレンス（0.17）, url: https://ziglang.org/documentation/0.17.0/ }
  - { label: Ziglings（穴埋め式の練習問題）, url: https://ziglings.org/ }
  - { label: 標準ライブラリのドキュメント（0.17）, url: https://ziglang.org/documentation/0.17.0/std/ }
---

### はじめの一歩

`main.zig` を作って実行します。標準出力に書くときは、`main` が受け取る `init.io` からライターを作り、最後に `flush` します。

```zig
const std = @import("std");

pub fn main(init: std.process.Init) !void {
    var buf: [1024]u8 = undefined;
    var stdout = std.Io.File.stdout().writer(init.io, &buf);
    const out = &stdout.interface;

    try out.print("Hello, World!\n", .{});
    try out.print("こんにちは、{s} さん\n", .{"Ziguana"});
    try out.flush(); // バッファに溜めた内容を書き出す
}
```

```sh
zig run main.zig                         # コンパイルしてすぐ実行
zig build-exe main.zig -O ReleaseFast    # 最適化して実行ファイル main を作る
zig fmt main.zig                         # 公式の書式に整形
```

`print` の第 2 引数 `.{ ... }` は埋め込む値の並び（匿名構造体）です。デバッグ用の出力には、ライターを用意しなくても使える `std.debug.print`（標準エラーに出力）が便利で、このページの以降の例でも使います。

### 変数と基本の型

`const` は再代入できない値、`var` は変更できる変数です。Zig は暗黙の型変換をほとんど行わず、変換は `@intCast` などの組み込み関数で明示します。

```zig
const std = @import("std");

pub fn main() void {
    const count: i32 = 3; // 符号付き 32 ビット整数
    var total: u64 = 0;   // 符号なし 64 ビット整数
    total += 10;
    const price = 1.5;    // 型を省くとコンパイル時の数値（comptime_float）
    const ok = true;
    const big = 1_000_000; // _ で桁を区切れる

    std.debug.print("{d} {d} {d} {} {d}\n", .{ count, total, price, ok, big }); // 3 10 1.5 true 1000000
    std.debug.print("{d} {d} {d}\n", .{ @divTrunc(7, 2), 7.0 / 2.0, @mod(7, 2) }); // 3 3.5 1

    const small: u8 = @intCast(count); // 整数の型変換（範囲外なら Debug ビルドでパニック）
    const f: f64 = @floatFromInt(count); // 整数 → 浮動小数点数
    std.debug.print("{d} {d}\n", .{ small, f / 2 }); // 3 1.5

    const max: u8 = 255;
    std.debug.print("{d}\n", .{max +% 1}); // 0（+% は桁あふれを許して折り返す）

    var later: i32 = undefined; // 未初期化（あとで必ず代入する）
    later = 5;
    std.debug.print("{d}\n", .{later}); // 5
}
```

使っていないローカル変数や、変更していない `var` はコンパイルエラーになります。値を捨てたいときは `_ = x;` と書きます。整数の桁あふれは Debug ビルドではパニックとして検出されます。

### 配列・スライス・文字列

配列（`[N]T`）は長さが型の一部です。スライス（`[]T`）はポインタと長さの組で、配列の一部を指します。文字列は UTF-8 のバイト列で、型は `[]const u8` です。

```zig
const std = @import("std");

pub fn main() void {
    const nums = [_]i32{ 3, 1, 4, 1, 5 }; // [_] で長さを推論
    const part: []const i32 = nums[1..3];  // スライス（1 番目から 3 番目の手前まで）
    std.debug.print("{d} {any} {d}\n", .{ nums.len, part, nums[4] }); // 5 { 1, 4 } 5

    const lang = "zig";
    std.debug.print("{s} は {d} バイト\n", .{ lang, lang.len }); // zig は 3 バイト
    std.debug.print("{}\n", .{std.mem.eql(u8, lang, "zig")}); // true（== ではなく mem.eql で比べる）
    std.debug.print("{?d}\n", .{std.mem.indexOf(u8, "hello world", "wor")}); // 6

    var it = std.mem.splitScalar(u8, "a,b,c", ','); // 区切り文字で分割
    while (it.next()) |field| {
        std.debug.print("[{s}]", .{field}); // [a][b][c]
    }
    std.debug.print("\n", .{});

    const joined = "con" ++ "cat"; // ++ はコンパイル時の連結
    std.debug.print("{s} {d}\n", .{ joined, "日本語".len }); // concat 9（バイト数）

    var buf: [32]u8 = undefined;
    const msg = std.fmt.bufPrint(&buf, "{s}-{d:0>3}", .{ "id", 7 }) catch unreachable; // バッファに書式化
    std.debug.print("{s}\n", .{msg}); // id-007
}
```

配列やスライスの範囲外アクセスは、Debug / ReleaseSafe ビルドでは実行時に検出されてパニックになります。

### 条件分岐とループ

`if`・`while`・`for`・`switch` はどれも式として値を返せます。`for` は配列・スライス・範囲（`0..n`）をたどります。

```zig
const std = @import("std");

pub fn main() void {
    const score = 72;
    const grade = if (score >= 80) "A" else if (score >= 60) "B" else "C"; // if は式
    std.debug.print("{s}\n", .{grade}); // B

    for (0..3) |i| { // 0, 1, 2
        std.debug.print("{d} ", .{i});
    }
    std.debug.print("\n", .{});

    const fruits = [_][]const u8{ "apple", "banana" };
    for (fruits, 0..) |fruit, i| { // 要素とインデックスを同時に
        std.debug.print("{d}:{s} ", .{ i, fruit }); // 0:apple 1:banana
    }
    std.debug.print("\n", .{});

    var n: u32 = 0;
    while (n < 10) : (n += 3) {} // : の後ろは毎回の更新処理
    std.debug.print("{d}\n", .{n}); // 12

    const day: u8 = 6;
    const kind = switch (day) { // すべての値を網羅しないとコンパイルエラー
        0, 6 => "週末",
        1...5 => "平日", // 範囲
        else => "不明",
    };
    std.debug.print("{s}\n", .{kind}); // 週末

    const found = outer: for (fruits) |f| { // ラベル付きブロックから値を返す
        if (f[0] == 'b') break :outer f;
    } else "なし";
    std.debug.print("{s}\n", .{found}); // banana
}
```

### 関数

引数の後ろに戻り値の型を書きます。引数は変更できない値として渡されるので、呼び出し元を書き換えたいときはポインタ（`*T`）を渡します。

```zig
const std = @import("std");

fn add(a: i32, b: i32) i32 {
    return a + b;
}

fn divmod(a: u32, b: u32) struct { q: u32, r: u32 } { // 複数の値は構造体で返す
    return .{ .q = a / b, .r = a % b };
}

fn twice(x: *i32) void { // ポインタで受け取って書き換える
    x.* *= 2; // .* でポインタの先を参照
}

fn sum(nums: []const i32) i32 {
    var total: i32 = 0;
    for (nums) |n| total += n;
    return total;
}

pub fn main() void {
    const res = divmod(17, 5);
    std.debug.print("{d} {d} {d}\n", .{ add(1, 2), res.q, res.r }); // 3 3 2

    var v: i32 = 5;
    twice(&v);
    std.debug.print("{d}\n", .{v}); // 10

    std.debug.print("{d}\n", .{sum(&.{ 4, 5, 6 })}); // 15
}
```

`pub` を付けた関数だけがほかのファイルから見えます。関数の中に関数は書けませんが、構造体の中に関数を置いて名前空間のように使えます。

### 構造体・列挙型・共用体

`struct` はフィールドと関数（メソッド）をまとめます。`enum` は列挙型、`union(enum)` は「どれか 1 つの値を持つ」タグ付き共用体で、`switch` で中身を取り出します。

```zig
const std = @import("std");

const Tool = struct {
    name: []const u8,
    stars: u32 = 0, // 既定値

    fn popular(self: Tool) bool { // 第 1 引数が自分自身ならメソッドとして呼べる
        return self.stars >= 10_000;
    }

    fn star(self: *Tool, n: u32) void { // 書き換えるときはポインタで受ける
        self.stars += n;
    }
};

const Color = enum { red, green, blue };

const Shape = union(enum) {
    rect: struct { w: f64, h: f64 },
    circle: f64, // 半径

    fn area(self: Shape) f64 {
        return switch (self) {
            .rect => |r| r.w * r.h,
            .circle => |radius| std.math.pi * radius * radius,
        };
    }
};

pub fn main() void {
    var hugo = Tool{ .name = "hugo" };
    hugo.star(80_000);
    std.debug.print("{s} {d} {}\n", .{ hugo.name, hugo.stars, hugo.popular() }); // hugo 80000 true

    const c: Color = .green; // 型が分かっていれば .green と書ける
    std.debug.print("{s} {d}\n", .{ @tagName(c), @intFromEnum(c) }); // green 1

    const shapes = [_]Shape{ .{ .rect = .{ .w = 3, .h = 4 } }, .{ .circle = 1 } };
    for (shapes) |s| {
        std.debug.print("{d:.2}\n", .{s.area()}); // 12.00 / 3.14
    }
}
```

### オプショナル型

値が無いかもしれないときは `?T` を使います。`null` を直接読むことはできず、`orelse` や `if` で取り出してから使います。

```zig
const std = @import("std");

fn findUser(id: u32) ?[]const u8 {
    return if (id == 1) "Alice" else null;
}

pub fn main() void {
    const name = findUser(2) orelse "ゲスト"; // null なら既定値
    std.debug.print("{s}\n", .{name}); // ゲスト

    if (findUser(1)) |user| { // null でなければ中身を user として受け取る
        std.debug.print("見つかった: {s}\n", .{user}); // 見つかった: Alice
    }

    const maybe: ?i32 = 42;
    std.debug.print("{d}\n", .{maybe.?}); // 42（.? は null ならパニック）

    var node: ?*const i32 = null; // ポインタもオプショナルにしない限り null にならない
    std.debug.print("{}\n", .{node == null}); // true
    node = &maybe.?;
}
```

ふつうのポインタ（`*T`）は null になれないので、「null かもしれない」ことが型で分かります。

### エラー処理

エラーは値で、戻り値の型を `!T`（エラーか T）にして返します。呼び出し側は `try` で上に伝えるか、`catch` でその場で処理します。

```zig
const std = @import("std");

const PortError = error{OutOfRange};

fn parsePort(text: []const u8) !u16 { // 起こりうるエラーは推論される
    const port = try std.fmt.parseInt(u32, text, 10); // 失敗ならそのエラーを返す
    if (port == 0 or port > 65535) return PortError.OutOfRange;
    return @intCast(port);
}

pub fn main() void {
    const port = parsePort("8080") catch 0;
    std.debug.print("port={d}\n", .{port}); // port=8080

    if (parsePort("http")) |p| {
        std.debug.print("{d}\n", .{p});
    } else |err| {
        std.debug.print("エラー: {s}\n", .{@errorName(err)}); // エラー: InvalidCharacter
    }

    if (parsePort("70000")) |_| {} else |err| switch (err) { // エラーの種類で分岐
        error.OutOfRange => std.debug.print("範囲外\n", .{}), // 範囲外
        else => std.debug.print("その他: {s}\n", .{@errorName(err)}),
    }
}
```

エラーを無視することはできず、`try` か `catch` のどちらかで必ず扱う必要があります。`main` の戻り値を `!void` にすると、`main` から返ったエラーはメッセージとスタックトレース付きで表示されます。

### アロケーターと defer

Zig にはガベージコレクションも隠れたメモリ確保もありません。ヒープを使う関数はアロケーターを引数で受け取り、確保したら `defer` で解放を予約します。

```zig
const std = @import("std");

fn repeat(gpa: std.mem.Allocator, s: []const u8, n: usize) ![]u8 {
    const out = try gpa.alloc(u8, s.len * n);
    errdefer gpa.free(out); // この後でエラーが返ったときだけ解放する
    for (0..n) |i| @memcpy(out[i * s.len ..][0..s.len], s);
    return out; // 解放の責任は呼び出し元へ
}

pub fn main(init: std.process.Init) !void {
    const gpa = init.gpa; // Debug ビルドではリークを検出してくれる

    const text = try repeat(gpa, "ab", 3);
    defer gpa.free(text); // スコープを抜けるときに実行される
    std.debug.print("{s}\n", .{text}); // ababab

    var list: std.ArrayList(i32) = .empty; // 可変長配列
    defer list.deinit(gpa);
    for (1..6) |i| try list.append(gpa, @intCast(i * i));
    std.debug.print("{any} {d}\n", .{ list.items, list.items.len }); // { 1, 4, 9, 16, 25 } 5

    var arena = std.heap.ArenaAllocator.init(gpa); // まとめて一度に解放するアロケーター
    defer arena.deinit();
    const a = arena.allocator();
    _ = try a.alloc(u8, 100);
    _ = try a.alloc(u8, 200); // 個別に free しなくてよい
}
```

`defer` は後に書いたものから順に実行されます。標準ライブラリのコンテナも `append(gpa, ...)` のように毎回アロケーターを受け取るので、どこでメモリを確保しているかがコードから読み取れます。

### comptime とジェネリクス

`comptime` を付けた引数や式はコンパイル時に評価されます。型も値として扱えるので、「型を受け取って型を返す関数」でジェネリクスを書きます。

```zig
const std = @import("std");

fn max(comptime T: type, a: T, b: T) T {
    return if (a > b) a else b;
}

fn Stack(comptime T: type) type { // 型を返す関数 = ジェネリックな型
    return struct {
        items: std.ArrayList(T) = .empty,

        const Self = @This();

        fn push(self: *Self, gpa: std.mem.Allocator, v: T) !void {
            try self.items.append(gpa, v);
        }

        fn pop(self: *Self) ?T {
            return self.items.pop();
        }
    };
}

fn fib(n: u32) u32 {
    return if (n < 2) n else fib(n - 1) + fib(n - 2);
}

pub fn main(init: std.process.Init) !void {
    std.debug.print("{d} {d}\n", .{ max(i32, 3, 7), max(f64, 1.5, 0.5) }); // 7 1.5

    var s: Stack([]const u8) = .{};
    defer s.items.deinit(init.gpa);
    try s.push(init.gpa, "a");
    try s.push(init.gpa, "b");
    std.debug.print("{s}\n", .{s.pop().?}); // b

    const f10 = comptime fib(10); // コンパイル時に計算して定数にする
    std.debug.print("{d}\n", .{f10}); // 55

    inline for (.{ u8, i32, f64 }) |T| { // 型の並びをコンパイル時に展開
        std.debug.print("{s}={d} ", .{ @typeName(T), @sizeOf(T) }); // u8=1 i32=4 f64=8
    }
    std.debug.print("\n", .{});
}
```

マクロやテンプレート専用の言語はなく、ふつうの Zig のコードがそのままコンパイル時に実行されるのが特徴です。

### テスト

`test` ブロックをソースに直接書き、`zig test` で実行します。`std.testing.allocator` を使うと、テスト中のメモリリークも検出されます。

```zig
const std = @import("std");

fn add(a: i32, b: i32) i32 {
    return a + b;
}

test "add は 2 つの数を足す" {
    try std.testing.expectEqual(@as(i32, 5), add(2, 3));
}

test "ArrayList にリークがない" {
    const gpa = std.testing.allocator;
    var list: std.ArrayList(u8) = .empty;
    defer list.deinit(gpa); // これを消すとテストがリークで失敗する
    try list.appendSlice(gpa, "zig");
    try std.testing.expectEqualStrings("zig", list.items);
}
```

```sh
zig test main.zig   # All 2 tests passed.
```

### C との連携

Zig のコンパイラには C / C++ コンパイラ（Clang）とクロスコンパイル用の libc が同梱されています。C の関数は `extern` で宣言すれば、そのまま呼び出せます。

```zig
const std = @import("std");

extern "c" fn strlen(s: [*:0]const u8) usize; // C の関数の宣言
extern "c" fn abs(x: c_int) c_int;

pub fn main() void {
    const s: [*:0]const u8 = "hello"; // 末尾が 0 のポインタ（C の文字列）
    std.debug.print("{d} {d}\n", .{ strlen(s), abs(-42) }); // 5 42
}
```

```sh
zig run main.zig -lc                                    # libc をリンクして実行
zig cc -o app main.c                                    # C コンパイラとして使う
zig cc -target aarch64-linux-musl -o app-arm64 main.c   # 別の OS・CPU 向けにクロスコンパイル
```

C のヘッダーを Zig から使うときは、ビルドシステムの translate-c で Zig の宣言に変換します（以前の `@cImport` は 0.17 で廃止されました）。

### ビルドシステムとパッケージ

`zig init` でプロジェクトを作ると、ビルド手順を Zig で書く `build.zig` と、依存パッケージを書く `build.zig.zon` が用意されます。

```sh
mkdir hello && cd hello
zig init                       # build.zig / build.zig.zon / src を作る
zig build run                  # ビルドして実行
zig build test                 # テストを実行
zig build -Doptimize=ReleaseSafe
zig fetch --save git+https://github.com/<owner>/<repo>   # 依存を build.zig.zon に追加
```

```zig
// build.zig（実行ファイルを 1 つ作る最小の例）
const std = @import("std");

pub fn build(b: *std.Build) void {
    const exe = b.addExecutable(.{
        .name = "hello",
        .root_module = b.createModule(.{
            .root_source_file = b.path("src/main.zig"),
            .target = b.standardTargetOptions(.{}),
            .optimize = b.standardOptimizeOption(.{}),
        }),
    });
    b.installArtifact(exe); // zig-out/bin/hello に出力

    const run = b.addRunArtifact(exe);
    b.step("run", "アプリを実行").dependOn(&run.step);
}
```

ほかのファイルは `@import("util.zig")` で読み込み、`pub` を付けた宣言だけが外から見えます。

### よく使う標準ライブラリ

```zig
const std = @import("std");

pub fn main(init: std.process.Init) !void {
    const io = init.io;
    const gpa = init.gpa;

    var nums = [_]i32{ 5, 2, 9, 1 };
    std.mem.sort(i32, &nums, {}, std.sort.asc(i32)); // 並べ替え
    std.debug.print("{any}\n", .{nums}); // { 1, 2, 5, 9 }

    var upper: [5]u8 = undefined;
    std.debug.print("{s}\n", .{std.ascii.upperString(&upper, "hello")}); // HELLO

    const n = try std.fmt.parseInt(i64, "-42", 10); // 文字列 → 数値
    const s = try std.fmt.allocPrint(gpa, "{d}!", .{n * 2}); // 書式化して新しい文字列を確保
    defer gpa.free(s);
    std.debug.print("{s}\n", .{s}); // -84!

    const cwd = std.Io.Dir.cwd(); // ファイル操作は Io を通して行う
    try cwd.writeFile(io, .{ .sub_path = "note.txt", .data = "1 行目\n2 行目\n" });
    const data = try cwd.readFileAlloc(io, "note.txt", gpa, .limited(1024 * 1024));
    defer gpa.free(data);
    var lines = std.mem.tokenizeScalar(u8, data, '\n');
    while (lines.next()) |line| std.debug.print("[{s}]\n", .{line}); // [1 行目] / [2 行目]

    var map: std.StringHashMap(u32) = .init(gpa); // 文字列キーのハッシュマップ
    defer map.deinit();
    try map.put("zig", 1);
    std.debug.print("{?d} {?d}\n", .{ map.get("zig"), map.get("go") }); // 1 null
}
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を表示するプログラムを書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```zig
const std = @import("std");

const WordCount = struct {
    word: []const u8,
    count: u32,

    fn lessThan(_: void, a: WordCount, b: WordCount) bool {
        if (a.count != b.count) return a.count > b.count; // 回数の多い順
        return std.mem.lessThan(u8, a.word, b.word); // 同数なら辞書順
    }
};

pub fn main(init: std.process.Init) !void {
    const gpa = init.gpa;
    const text = "The cat and the hat. The END and the start";

    const lower = try std.ascii.allocLowerString(gpa, text);
    defer gpa.free(lower);

    var counts: std.StringHashMap(u32) = .init(gpa);
    defer counts.deinit();
    var words = std.mem.tokenizeAny(u8, lower, " .,!?");
    while (words.next()) |w| {
        const entry = try counts.getOrPut(w);
        entry.value_ptr.* = if (entry.found_existing) entry.value_ptr.* + 1 else 1;
    }

    var result: std.ArrayList(WordCount) = .empty;
    defer result.deinit(gpa);
    var it = counts.iterator();
    while (it.next()) |e| try result.append(gpa, .{ .word = e.key_ptr.*, .count = e.value_ptr.* });
    std.mem.sort(WordCount, result.items, {}, WordCount.lessThan);

    for (result.items[0..@min(3, result.items.len)]) |wc| {
        std.debug.print("{s} {d}\n", .{ wc.word, wc.count });
    }
    // the 4
    // and 2
    // cat 1
}
```

</details>
