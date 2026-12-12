---
intro: Odin の基本文法を、手を動かしながら上から順に読めるようにまとめています。Odin では 1 つのディレクトリが 1 つのパッケージなので、空のディレクトリに main.odin を作って各コードを貼り、odin run . で実行できます。
requires: Odin dev-2026-12（この版で動作を確認。Odin は毎月 dev-YYYY-MM という名前でリリースされ、標準ライブラリに破壊的な変更が入ることもある）
resources:
  - { label: Overview（公式の言語ガイド）, url: https://odin-lang.org/docs/overview/ }
  - { label: パッケージドキュメント, url: https://pkg.odin-lang.org/ }
  - { label: 公式デモ（examples/demo）, url: https://github.com/odin-lang/Odin/blob/master/examples/demo/demo.odin }
---

### はじめの一歩

ディレクトリを作り、`main.odin` を置いて実行します。ファイルの先頭でパッケージ名を宣言し、実行の入口は `main` プロシージャです。

```odin
package main

import "core:fmt"

main :: proc() {
	fmt.println("Hellope!")
	fmt.printfln("こんにちは、%s さん", "Odin")
}
```

```sh
mkdir hello && cd hello   # main.odin をここに置く
odin run .                # ディレクトリ単位でビルドして実行
odin build . -o:speed     # 最適化して実行ファイルを作る
odin check . -vet         # 型チェックと、未使用の変数などの検査だけ行う
```

`odin run .` の `.` は「このディレクトリのパッケージ」という意味です。文末の `;` は不要で、ブロックは `{}` で囲みます。

### 変数と定数

`:=` で宣言と代入を同時に行い、型は右辺から推論されます。`::` は定数（プロシージャや型の定義にも使う）です。初期化しない変数は 0 で埋められます。

```odin
package main

import "core:fmt"

MAX_SIZE :: 100 // 定数

main :: proc() {
	count := 3          // int
	price: f64 = 1.5    // 型を明示
	title := "Stacklas" // string
	ok := true          // bool
	initial := 'O'      // rune（Unicode のコードポイント）
	big := 1_000_000    // _ で桁を区切れる

	fmt.println(count, price, title, ok, initial) // 3 1.5 Stacklas true O
	fmt.println(big, MAX_SIZE)                    // 1000000 100
	fmt.println(7 / 2, 7.0 / 2, 7 % 2)            // 3 3.5 1

	zero: int // 初期化しないとゼロ値（0、""、false、nil）
	fmt.println(zero)                       // 0
	fmt.println(f64(count) / 2)             // 1.5（型変換は 型(値)）
	fmt.println(cast(int)price, typeid_of(type_of(price))) // 1 f64

	a, b := 1, 2
	a, b = b, a // 入れ替え
	fmt.println(a, b) // 2 1
}
```

暗黙の型変換はなく、`int` と `f64` を混ぜて計算するときは必ず変換します。

### 文字列

`string` は UTF-8 のバイト列への読み取り専用の参照です。操作は `core:strings`、数値との変換は `core:strconv` を使います。新しい文字列を作る関数はメモリを確保するので、使い終わったら `delete` します。

```odin
package main

import "core:fmt"
import "core:strconv"
import "core:strings"
import "core:unicode/utf8"

main :: proc() {
	lang := "odin"
	upper := strings.to_upper(lang) // 新しい文字列を確保する
	defer delete(upper)
	fmt.println(upper, "は", len(lang), "文字") // ODIN は 4 文字

	s := fmt.tprintf("%.2f|%5d|%v", 3.14159, 42, []int{1, 2}) // 一時アロケーターに書式化
	fmt.println(s) // 3.14|   42|[1, 2]

	parts := strings.split("a,b,c", ",")
	defer delete(parts)
	fmt.println(parts, len(parts)) // ["a", "b", "c"] 3

	fmt.println(strings.contains(lang, "di"), strings.has_prefix(lang, "od")) // true true
	fmt.println(strings.trim_space("  hi  "), lang[1:3])                      // hi di

	joined := strings.concatenate({"con", "cat"})
	defer delete(joined)
	fmt.println(joined) // concat

	n, ok := strconv.parse_int("42")
	fmt.println(n + 1, ok) // 43 true

	jp := "日本語"
	fmt.println(len(jp), utf8.rune_count_in_string(jp)) // 9 3（len はバイト数）
	for r, i in jp {
		fmt.print(i, ":", r, " ", sep = "") // 0:日 3:本 6:語
	}
	fmt.println()
}
```

`fmt.tprintf` は「一時アロケーター」（後述）に文字列を作るので、個別に解放しなくてかまいません。

### 条件分岐とループ

ループは `for` だけです。`switch` は `break` を書かなくても次の `case` に流れ込みません。`if` と `switch` には初期化文を書けます。

```odin
package main

import "core:fmt"

main :: proc() {
	score := 72
	if score >= 80 {
		fmt.println("A")
	} else if score >= 60 {
		fmt.println("B") // B
	} else {
		fmt.println("C")
	}

	for i in 0 ..< 3 { // 0, 1, 2（..= なら終わりを含む）
		fmt.print(i, "")
	}
	fmt.println()

	fruits := []string{"apple", "banana"}
	for fruit, i in fruits { // 要素とインデックス（順番に注意）
		fmt.println(i, fruit)
	}

	n := 0
	for n < 10 { // while の代わり
		n += 3
	}
	fmt.println(n) // 12

	switch day := 6; day {
	case 0, 6:
		fmt.println("週末") // 週末
	case 1 ..= 5:
		fmt.println("平日")
	case:
		fmt.println("不明") // case: が default
	}

	outer: for x in 0 ..< 3 {
		for y in 0 ..< 3 {
			if x + y == 3 {
				fmt.println("見つかった:", x, y) // 見つかった: 1 2
				break outer // ラベルで外側のループを抜ける
			}
		}
	}
}
```

### プロシージャ

関数はプロシージャ（`proc`）と呼び、定数として `::` で定義します。複数の値を返せ、引数には既定値や名前付きの指定が使えます。

```odin
package main

import "core:fmt"

add :: proc(a, b: int) -> int {
	return a + b
}

divmod :: proc(a, b: int) -> (q, r: int) { // 名前付きの戻り値
	q = a / b
	r = a % b
	return
}

greet :: proc(name: string, greeting := "こんにちは") -> string {
	return fmt.tprintf("%s、%s", greeting, name)
}

twice :: proc(x: ^int) { // ポインタで受け取って書き換える
	x^ *= 2
}

to_text_int :: proc(x: int) -> string { return fmt.tprint("int:", x) }
to_text_str :: proc(s: string) -> string { return fmt.tprint("string:", s) }
to_text :: proc{to_text_int, to_text_str} // プロシージャグループ（オーバーロード）

main :: proc() {
	q, r := divmod(17, 5)
	fmt.println(add(1, 2), q, r) // 3 3 2

	fmt.println(greet("Alice"))                         // こんにちは、Alice
	fmt.println(greet(greeting = "やあ", name = "Bob")) // やあ、Bob（名前付き引数）

	v := 5
	twice(&v)
	fmt.println(v) // 10

	fmt.println(to_text(42), to_text("hi")) // int: 42 string: hi

	square := proc(x: int) -> int { return x * x } // 無名プロシージャ
	fmt.println(square(4))                         // 16
}
```

引数は変更できない値として渡されます。呼び出し元の変数を書き換えたいときは `&v` でポインタを渡し、`x^` で参照先を読み書きします。

### 配列・スライス・動的配列・マップ

固定長の配列は `[N]T`、その一部を指すのがスライス `[]T`、伸び縮みするのが動的配列 `[dynamic]T` です。マップは `map[K]V` で、確保したものは `delete` で解放します。

```odin
package main

import "core:fmt"
import "core:slice"

main :: proc() {
	fixed := [5]int{3, 1, 4, 1, 5}
	part := fixed[1:3] // スライス（元の配列を共有）
	fmt.println(len(fixed), part, fixed[4]) // 5 [1, 4] 5

	v := [3]f32{1, 2, 3}
	fmt.println(v * 2, v + {10, 20, 30}, v.x, v.zy) // [2, 4, 6] [11, 22, 33] 1 [3, 2]

	nums: [dynamic]int
	defer delete(nums)
	append(&nums, 3, 1, 2)
	append(&nums, 5)
	slice.sort(nums[:])
	fmt.println(nums, len(nums), slice.contains(nums[:], 3)) // [1, 2, 3, 5] 4 true

	ages := make(map[string]int)
	defer delete(ages)
	ages["Ann"] = 20
	ages["Bob"] = 30
	delete_key(&ages, "Bob")
	if age, ok := ages["Ann"]; ok { // comma-ok で有無を判定
		fmt.println("Ann は", age, "歳") // Ann は 20 歳
	}
	fmt.println("Dan" in ages, ages["Dan"]) // false 0
}
```

`[3]f32` のような小さな配列はそのまま足し算・掛け算でき、`.x` `.zy` のように成分を取り出せます。ゲームやグラフィックスのベクトル計算が書きやすくなっています。

### 構造体・列挙型・ユニオン

`struct` でデータをまとめます。クラスやメソッドはなく、構造体を受け取るプロシージャを書きます。`union` は「どれか 1 つの型の値」を持ち、`switch` で中身を取り出します。

```odin
package main

import "core:fmt"
import "core:math"

Tool :: struct {
	name:  string,
	stars: int,
}

popular :: proc(t: Tool) -> bool { return t.stars >= 10_000 }
star :: proc(t: ^Tool, n: int) { t.stars += n } // ^Tool でも t.stars と書ける

Color :: enum { Red, Green, Blue }

Rect :: struct { w, h: f64 }
Circle :: struct { r: f64 }
Shape :: union { Rect, Circle }

area :: proc(s: Shape) -> f64 {
	switch v in s {
	case Rect:   return v.w * v.h
	case Circle: return math.PI * v.r * v.r
	}
	return 0
}

main :: proc() {
	hugo := Tool{name = "hugo"}
	star(&hugo, 80_000)
	fmt.println(hugo.name, hugo.stars, popular(hugo)) // hugo 80000 true
	fmt.println(hugo)                                 // Tool{name = "hugo", stars = 80000}

	c := Color.Green
	names := [Color]string{.Red = "赤", .Green = "緑", .Blue = "青"} // 列挙型で引く配列
	fmt.println(c, int(c), names[c]) // Green 1 緑

	flags: bit_set[Color] = {.Red, .Blue} // 列挙値の集合
	fmt.println(.Blue in flags, card(flags)) // true 2

	shapes := []Shape{Rect{3, 4}, Circle{1}}
	for s in shapes {
		fmt.printfln("%.2f", area(s)) // 12.00 / 3.14
	}
}
```

### エラー処理

例外はありません。失敗は最後の戻り値（`bool` やエラー型の列挙値）で返し、呼び出し側で確認します。`or_return` と `or_else` を使うと、その確認を短く書けます。

```odin
package main

import "core:fmt"
import "core:strconv"

Port_Error :: enum {
	None,
	Not_A_Number,
	Out_Of_Range,
}

parse_port :: proc(text: string) -> (port: int, err: Port_Error) {
	n, ok := strconv.parse_int(text)
	if !ok {
		return 0, .Not_A_Number
	}
	if n <= 0 || n > 65535 {
		return 0, .Out_Of_Range
	}
	return n, .None
}

connect :: proc(text: string) -> (err: Port_Error) {
	port := parse_port(text) or_return // エラーなら、そのエラーを返して抜ける
	fmt.println("接続:", port)
	return .None
}

find_user :: proc(id: int) -> (name: string, ok: bool) {
	if id == 1 {
		return "Alice", true
	}
	return "", false
}

main :: proc() {
	if port, err := parse_port("8080"); err == .None {
		fmt.println("port =", port) // port = 8080
	}
	fmt.println(connect("http"))  // Not_A_Number
	fmt.println(connect("443"))   // 接続: 443 → None

	name := find_user(2) or_else "ゲスト" // 失敗なら既定値
	fmt.println(name)                     // ゲスト

	maybe: Maybe(int) = 42 // 値があるかもしれない型
	if v, ok := maybe.?; ok {
		fmt.println(v) // 42
	}
}
```

### defer とアロケーター

Odin にはガベージコレクションがありません。メモリを確保する処理は暗黙の `context` に入ったアロケーターを使い、解放は `defer` で予約します。短命なデータは一時アロケーターに置いて、まとめて解放できます。

```odin
package main

import "core:fmt"
import "core:mem"

make_squares :: proc(n: int, allocator := context.allocator) -> []int {
	out := make([]int, n, allocator) // 呼び出し側が選んだアロケーターで確保
	for i in 0 ..< n {
		out[i] = i * i
	}
	return out
}

main :: proc() {
	track: mem.Tracking_Allocator // 解放し忘れを検出するアロケーター
	mem.tracking_allocator_init(&track, context.allocator)
	context.allocator = mem.tracking_allocator(&track)
	defer {
		for _, leak in track.allocation_map {
			fmt.println("リーク:", leak.size, "バイト", leak.location)
		}
		mem.tracking_allocator_destroy(&track)
	}

	squares := make_squares(5)
	defer delete(squares) // スコープを抜けるときに実行
	fmt.println(squares)  // [0, 1, 4, 9, 16]

	for i in 0 ..< 3 {
		label := fmt.tprintf("item-%d", i) // 一時アロケーターに確保
		fmt.print(label, "")
	}
	fmt.println() // item-0 item-1 item-2
	free_all(context.temp_allocator) // 一時アロケーターをまとめて解放

	{
		fmt.println("開く")
		defer fmt.println("閉じる") // 後に書いた defer から順に実行
		fmt.println("処理中")
	} // 開く → 処理中 → 閉じる
}
```

開発中だけ追跡アロケーターを使いたいときは `when ODIN_DEBUG { ... }` で囲みます。ゲームのように 1 フレームごとの処理がある場合は、フレームの終わりに `free_all(context.temp_allocator)` を呼ぶのが定番の使い方です。

### パラメトリック多相

引数の型の前に `$` を付けると、その型をコンパイル時の引数として受け取るジェネリックなプロシージャになります。構造体も型を引数に取れます。

```odin
package main

import "core:fmt"

max_of :: proc(a, b: $T) -> T {
	return a if a > b else b
}

Stack :: struct($T: typeid) {
	items: [dynamic]T,
}

stack_push :: proc(s: ^Stack($T), v: T) {
	append(&s.items, v)
}

stack_pop :: proc(s: ^Stack($T)) -> T {
	return pop(&s.items) // 組み込みの pop（動的配列の末尾を取り出す）
}

sum :: proc(nums: []$T) -> (total: T) {
	for n in nums {
		total += n
	}
	return
}

main :: proc() {
	fmt.println(max_of(3, 7), max_of(1.5, 0.5)) // 7 1.5

	s: Stack(string)
	defer delete(s.items)
	stack_push(&s, "a")
	stack_push(&s, "b")
	fmt.println(stack_pop(&s)) // b

	fmt.println(sum([]f64{1.5, 2.5}), sum([]int{1, 2, 3})) // 4 6
}
```

### パッケージとコレクション

ディレクトリが 1 つのパッケージで、同じディレクトリのファイルは互いの宣言をそのまま使えます。`core:` は標準ライブラリ、`vendor:` は同梱されたサードパーティのライブラリ（Raylib・SDL など）です。

```odin
// greet/greet.odin
package greet

import "core:fmt"

hello :: proc(name: string) -> string {
	return fmt.tprintf("%s、%s", secret_prefix(), name) // 同じパッケージ内なら private でも呼べる
}

@(private)
secret_prefix :: proc() -> string {
	return "こんにちは"
}
```

```odin
// main.odin
package main

import "core:fmt"
import "greet" // 相対パスでディレクトリを指定

main :: proc() {
	fmt.println(greet.hello("Alice")) // こんにちは、Alice
}
```

```sh
odin run .                               # main.odin のあるディレクトリで実行
odin build . -collection:libs=../libs    # import "libs:foo" で参照できる場所を追加
```

Odin には公式のパッケージマネージャーがありません。依存ライブラリはリポジトリにコピーするか Git のサブモジュールで管理し、`-collection` で場所を指定するのが一般的です。

### C との連携

`foreign import` で C のライブラリを読み込み、`foreign` ブロックの中に関数の宣言を書きます。よく使う C 標準ライブラリには `core:c/libc` パッケージも用意されています。

```odin
package main

import "core:c"
import "core:fmt"

foreign import libc "system:c" // システムの C ライブラリ

foreign libc {
	strlen :: proc(s: cstring) -> c.size_t ---
	abs :: proc(x: c.int) -> c.int ---
}

main :: proc() {
	fmt.println(strlen("hello"), abs(-42)) // 5 42
}
```

`---` は「本体はほかにある」という意味です。`vendor:` には Raylib・SDL・OpenGL・Vulkan などのバインディングが同梱されているので、追加の準備なしにゲームやグラフィックスのコードを書き始められます。

### よく使う標準ライブラリ

```odin
package main

import "core:fmt"
import "core:os"
import "core:slice"
import "core:strings"
import "core:time"

main :: proc() {
	nums := []int{5, 2, 9, 1}
	slice.sort(nums)
	fmt.println(nums, slice.max(nums)) // [1, 2, 5, 9] 9

	b := strings.builder_make() // 文字列を少しずつ組み立てる
	defer strings.builder_destroy(&b)
	for i in 1 ..= 3 {
		fmt.sbprintf(&b, "%d;", i)
	}
	fmt.println(strings.to_string(b)) // 1;2;3;

	if err := os.write_entire_file("note.txt", "1 行目\n2 行目\n"); err != nil {
		fmt.eprintln("書けません:", err)
		return
	}
	data, err := os.read_entire_file("note.txt", context.allocator)
	if err != nil {
		fmt.eprintln("読めません:", err)
		return
	}
	defer delete(data)
	text := string(data)
	for line in strings.split_lines_iterator(&text) { // 1 行ずつ取り出す
		fmt.printfln("[%s]", line) // [1 行目] / [2 行目]
	}

	start := time.now()
	time.sleep(50 * time.Millisecond)
	fmt.println(time.since(start) >= 50 * time.Millisecond) // true
}
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を表示するプログラムを書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```odin
package main

import "core:fmt"
import "core:slice"
import "core:strings"

Word_Count :: struct {
	word:  string,
	count: int,
}

main :: proc() {
	text := "The cat and the hat. The END and the start"
	lower := strings.to_lower(text)
	defer delete(lower)

	counts := make(map[string]int)
	defer delete(counts)
	rest := lower
	for word in strings.split_multi_iterate(&rest, {" ", ".", ","}) {
		if len(word) > 0 {
			counts[word] += 1
		}
	}

	result: [dynamic]Word_Count
	defer delete(result)
	for word, count in counts {
		append(&result, Word_Count{word, count})
	}
	slice.sort_by(result[:], proc(a, b: Word_Count) -> bool {
		if a.count != b.count {
			return a.count > b.count // 回数の多い順
		}
		return a.word < b.word // 同数なら辞書順
	})

	for wc in result[:min(3, len(result))] {
		fmt.println(wc.word, wc.count)
	}
	// the 4
	// and 2
	// cat 1
}
```

</details>
