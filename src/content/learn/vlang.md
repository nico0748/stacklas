---
intro: V の基本文法を、手を動かしながら上から順に読めるようにまとめています。V は Go に似たシンプルな構文で、C に変換してから高速にコンパイルする静的型付け言語です。変数は既定で変更不可、エラーは Option / Result 型で扱い、例外はありません。各コードは fn main を含む完全なプログラムなので、main.v に貼って v run で実行できます。
requires: V 0.5 以降（ラムダ式 |x| と spawn を使うため。V は 1.0 前で文法が変わることがあるため、v up で最新にしてから試してください）
playground: https://play.vlang.io/
resources:
  - { label: V Documentation（公式）, url: https://docs.vlang.io/ }
  - { label: 標準ライブラリ（vlib）リファレンス, url: https://modules.vlang.io/ }
  - { label: V のサンプルコード集（examples）, url: https://github.com/vlang/v/tree/master/examples }
---

### はじめの一歩

V は公式リポジトリから取得してビルドするのが基本です（数秒で終わります）。`v run` でコンパイルしてすぐ実行します。

```sh
git clone --depth=1 https://github.com/vlang/v
cd v && make          # Windows は make.bat
./v symlink           # v コマンドを PATH に通す
v run main.v          # コンパイルしてすぐ実行
v main.v              # 実行ファイル main を作る
v fmt -w main.v       # 公式の書式に整形
```

```v
fn main() {
	name := 'V'
	println('Hello, World!')
	println('こんにちは、${name} さん')
}
```

文字列は `'...'`（シングルクォート）で書くのが標準で、`${式}` で値を埋め込みます。ブロックは `{}` で囲み、文末の `;` は不要です。1 ファイルだけの小さなプログラムなら `fn main()` を省略してトップレベルに処理を書くこともできます。

### 変数と基本の型

変数は `:=` で宣言し、型は右辺から推論されます。変数は既定で変更できず、書き換えるものには `mut` を付けます。宣言済みの変数への代入は `=` です。

```v
const max_users = 100 // 定数（関数の外に書く）

fn main() {
	count := 3 // int
	price := 1.5 // f64
	title := 'Stacklas' // string
	ok := true // bool
	initial := `S` // rune（1 文字はバッククォート）
	big := i64(10_000_000_000) // 型変換は 型(値)

	mut total := 0 // mut を付けた変数だけ書き換えられる
	total += count

	println(f64(count) * price) // 4.5
	println(7 / 2) // 3（整数どうしの割り算）
	println(7 % 2) // 1
	println(typeof(price).name) // f64
	println('${title} ${ok} ${initial} ${big} ${total} ${max_users}')
	// Stacklas true S 10000000000 3 100
}
```

未使用の変数は警告になり、`v -prod` でのビルドではエラーになります。外側のスコープと同じ名前の変数を内側で宣言し直す（シャドーイング）こともできません。

### 文字列の操作

文字列は UTF-8 で、変更不可です。`.len` はバイト数を返す点に注意します。

```v
fn main() {
	lang := 'vlang'
	println('${lang.to_upper()} は ${lang.len} バイト') // VLANG は 5 バイト

	pi := 3.14159
	println('[${pi:.2f}] [${42:5d}]') // [3.14] [   42]

	s := '  a,b,c  '
	println(s.trim_space().split(',')) // ['a', 'b', 'c']
	println(['x', 'y', 'z'].join('-')) // x-y-z
	println(lang.contains('lang')) // true
	println(lang.replace('v', 'V')) // Vlang
	println(lang[0..2]) // vl（スライス）
	println('42'.int() + 1) // 43
	println('日本語'.len) // 9（バイト数）
	println('日本語'.runes().len) // 3（文字数）
}
```

`println` は引数を 1 つだけ受け取ります。複数の値を出すときは文字列の埋め込みでまとめます。

### 条件分岐とループ

`if` と `match` は値を返す式として使えます。ループは `for` だけで、範囲・配列・条件・無限ループのすべてを書きます。

```v
fn main() {
	score := 72
	grade := if score >= 80 {
		'A'
	} else if score >= 60 {
		'B'
	} else {
		'C'
	}
	println(grade) // B

	platform := 'linux'
	kind := match platform {
		'linux', 'macos' { 'Unix 系' }
		'windows' { 'Windows' }
		else { 'その他' }
	}
	println(kind) // Unix 系

	for i in 0 .. 3 { // 0, 1, 2（終端は含まない）
		print('${i} ')
	}
	println('')

	fruits := ['apple', 'banana']
	for i, fruit in fruits {
		println('${i}: ${fruit}') // 0: apple / 1: banana
	}

	mut n := 0
	for n < 3 { // while の代わり
		n++
	}
	println(n) // 3
}
```

### 関数

関数は `fn` で定義し、引数の型は名前の後ろに書きます。複数の値を返せます。既定値付きの引数や関数のオーバーロードはありません。

```v
fn greet(name string, greeting string) string {
	return '${greeting}、${name}'
}

fn divmod(a int, b int) (int, int) {
	return a / b, a % b
}

fn add_one(mut nums []int) { // 引数も既定では変更不可
	for i in 0 .. nums.len {
		nums[i]++
	}
}

fn total(nums ...int) int { // 可変長引数
	mut s := 0
	for x in nums {
		s += x
	}
	return s
}

fn main() {
	println(greet('Nico', 'こんにちは')) // こんにちは、Nico
	q, r := divmod(17, 5)
	println('${q} ${r}') // 3 2

	mut nums := [1, 2, 3]
	add_one(mut nums) // 呼び出し側にも mut を書く
	println(nums) // [2, 3, 4]
	println(total(1, 2, 3)) // 6

	square := fn (x int) int {
		return x * x
	}
	println(square(4)) // 16
}
```

### 配列とマップ

配列への追加は `<<` です。`filter` / `map` などのメソッドでは、要素を `it` で参照できます。マップは追加した順序を保ちます。

```v
fn main() {
	mut nums := [3, 1, 2]
	nums << 5
	nums.sort()
	println(nums) // [1, 2, 3, 5]
	println(nums.filter(it % 2 == 1)) // [1, 3, 5]
	println(nums.map(it * 10)) // [10, 20, 30, 50]
	println(nums.map(|x| x + 1)) // [2, 3, 4, 6]（ラムダ式）
	println(2 in nums) // true

	mut words := ['kiwi', 'apple', 'fig']
	words.sort(a.len < b.len) // 並べ替えの条件を a と b で書く
	println(words) // ['fig', 'kiwi', 'apple']

	mut prices := {
		'apple': 120
		'kiwi':  80
	}
	prices['banana'] = 100
	println(prices['grape']) // 0（キーがなければゼロ値）
	p := prices['grape'] or { -1 }
	println(p) // -1
	for name, price in prices {
		println('${name}: ${price}') // apple, kiwi, banana の順
	}
}
```

範囲外の添字で配列を読むと実行時にパニックになります。安全に読みたいときは `nums[10] or { 0 }` のように `or` で既定値を書きます。

### 構造体とメソッド

`struct` でデータをまとめ、レシーバー付きの `fn (p Point) ...` でメソッドを定義します。フィールドも既定では変更不可で、書き換えるフィールドは `mut:` の下に置きます。

```v
import math

struct Point {
mut:
	x f64
	y f64
}

fn (p Point) norm() f64 {
	return math.sqrt(p.x * p.x + p.y * p.y)
}

fn (mut p Point) scale(k f64) { // self を書き換えるメソッドは mut レシーバー
	p.x *= k
	p.y *= k
}

fn (p Point) str() string { // println で使われる表示
	return 'Point(${p.x}, ${p.y})'
}

struct Config {
	host string = 'localhost' // フィールドの既定値
	port int    = 8080
}

fn main() {
	mut p := Point{
		x: 3
		y: 4
	}
	println(p.norm()) // 5.0
	p.scale(2)
	println(p) // Point(6.0, 8.0)

	c := Config{
		port: 3000
	}
	println('${c.host}:${c.port}') // localhost:3000
}
```

他のモジュールから使わせるフィールドは `pub:`（読み取りのみ）や `pub mut:`（書き換えも可）の下に置きます。

### インターフェースと sum 型

インターフェースは、必要なメソッドを持つ型なら宣言なしで満たせます（Go と同じ暗黙の実装）。決まった型のどれか 1 つを表すには sum 型を使い、`match` で型ごとに分岐します。

```v
import math

interface Shape {
	area() f64
	name() string
}

struct Circle {
	r f64
}

struct Rect {
	w f64
	h f64
}

fn (c Circle) area() f64 {
	return math.pi * c.r * c.r
}

fn (c Circle) name() string {
	return '円'
}

fn (r Rect) area() f64 {
	return r.w * r.h
}

fn (r Rect) name() string {
	return '長方形'
}

type Token = int | string // sum 型

fn describe(t Token) string {
	return match t {
		int { '数値 ${t}' } // この中では t は int として扱える
		string { '文字列 ${t}' }
	}
}

fn main() {
	shapes := [Shape(Circle{1}), Rect{2, 3}]
	for s in shapes {
		println('${s.name()}: ${s.area():.2f}') // 円: 3.14 / 長方形: 6.00
	}
	println(describe(42)) // 数値 42
	println(describe('v')) // 文字列 v
}
```

### Option / Result とエラー処理

V には例外がありません。「値がないかもしれない」は `?T`（Option）、「失敗するかもしれない」は `!T`（Result）を返し、呼び出し側は `or { ... }` で必ず処理します。呼び出しの後ろに `!` を付けると、エラーをそのまま呼び出し元に返します。

```v
import strconv

fn parse_port(text string) !int {
	port := strconv.atoi(text)! // 失敗したらエラーをそのまま返す
	if port <= 0 || port >= 65536 {
		return error('範囲外のポート番号: ${port}')
	}
	return port
}

fn find_index(items []string, target string) ?int {
	for i, item in items {
		if item == target {
			return i
		}
	}
	return none
}

fn main() {
	p := parse_port('8080') or { 0 }
	println(p) // 8080

	q := parse_port('70000') or {
		println('エラー: ${err.msg()}') // エラー: 範囲外のポート番号: 70000
		-1
	}
	println(q) // -1

	if i := find_index(['a', 'b'], 'b') { // 値があるときだけ実行
		println('見つかった: ${i}') // 見つかった: 1
	}
	println(find_index(['a'], 'z') or { -1 }) // -1
}
```

`or` ブロックでは `return`・`continue`・`panic(err)` で処理を打ち切るか、最後の式で代わりの値を返します。

### ジェネリクス

関数名の後ろに `[T]` を付けると、型パラメーター付きの関数になります。呼び出し時の型はふつう推論されます。

```v
fn max_of[T](items []T) T {
	mut best := items[0]
	for x in items {
		if x > best {
			best = x
		}
	}
	return best
}

struct Stack[T] {
mut:
	items []T
}

fn (mut s Stack[T]) push(x T) {
	s.items << x
}

fn main() {
	println(max_of([3, 9, 4])) // 9
	println(max_of(['kiwi', 'apple', 'pear'])) // pear

	mut st := Stack[string]{}
	st.push('a')
	st.push('b')
	println(st.items) // ['a', 'b']
}
```

### 並行処理（spawn とチャネル）

`spawn` で関数を別スレッドで実行し、戻り値はハンドルの `wait()` で受け取ります。スレッド間の受け渡しにはチャネルを使います。

```v
import time

fn square(x int) int {
	time.sleep(100 * time.millisecond)
	return x * x
}

fn main() {
	mut threads := []thread int{}
	for i in 1 .. 4 {
		threads << spawn square(i)
	}
	println(threads.wait()) // [1, 4, 9]（約 0.1 秒で 3 つとも終わる）

	ch := chan string{cap: 1}
	spawn fn (c chan string) {
		c <- 'ワーカーから' // チャネルに送る
	}(ch)
	println(<-ch) // ワーカーから
}
```

複数のスレッドから同じデータを書き換えるときは `shared` 変数と `lock` ブロックで排他制御します。

### モジュールとテスト

ディレクトリ 1 つが 1 つのモジュールです。他のモジュールから使う関数には `pub` を付けます。`_test.v` で終わるファイルに `test_` で始まる関数を書くと、`v test` でテストとして実行されます。

```v
// mathutil/mathutil.v
module mathutil

pub fn square(x int) int {
	return x * x
}
```

```v
// mathutil/mathutil_test.v
module mathutil

fn test_square() {
	assert square(3) == 9
	assert square(-2) == 4
}
```

```v
// main.v（プロジェクトのルートに v.mod を置く）
module main

import mathutil

fn main() {
	println(mathutil.square(7)) // 49
}
```

```sh
v init            # v.mod などを作ってプロジェクトにする
v run .           # ディレクトリ内の .v ファイルをまとめて実行
v test .          # *_test.v をすべて実行
```

### よく使う標準ライブラリ

`os`・`json2`・`time`・`math` などは追加のインストールなしで使えます。JSON は構造体の定義から自動で変換されます（以前の `json` モジュールは削除され、`json2` に置き換わりました）。

```v
import json2
import os
import time

struct Tool {
	name  string
	stars int
}

fn main() {
	tools := [Tool{'v', 37000}, Tool{'vlang-ui', 2300}]
	text := json2.encode(tools)
	println(text) // [{"name":"v","stars":37000},{"name":"vlang-ui","stars":2300}]

	os.write_file('tools.json', text) or { panic(err) }
	data := os.read_file('tools.json') or { panic(err) }
	decoded := json2.decode[[]Tool](data) or { panic(err) }
	println(decoded[0].name) // v

	println(os.args) // コマンドライン引数
	println(time.now().year)
}
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を表示してみましょう。大文字・小文字は区別せず、同数の場合はアルファベット順にします。

<details>
<summary>解答例</summary>

```v
struct WordCount {
	word  string
	count int
}

fn top_words(text string, n int) []WordCount {
	mut counts := map[string]int{}
	for raw in text.to_lower().split(' ') {
		w := raw.trim('.,!?')
		if w != '' {
			counts[w]++
		}
	}
	mut list := []WordCount{}
	for w, c in counts {
		list << WordCount{w, c}
	}
	list.sort_with_compare(fn (a &WordCount, b &WordCount) int {
		if a.count != b.count {
			return b.count - a.count // 回数の多い順
		}
		if a.word < b.word {
			return -1
		}
		if a.word > b.word {
			return 1
		}
		return 0
	})
	return list[..n]
}

fn main() {
	for wc in top_words('The cat and the hat. The END and the start', 3) {
		println('${wc.word} ${wc.count}') // the 4 / and 2 / cat 1
	}
}
```

</details>
