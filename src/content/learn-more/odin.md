---
can:
  - { text: ゲームを動かしたまま処理だけを作り直し、続きの状態から新しいコードで動かせる, see: 動かしたままゲームの処理を入れ替える }
  - { text: 図形や文字の描画、マウスの入力を、追加のインストールなしで書き始められる, see: raylib で弾をよけるゲームを作る }
  - { text: ばらばらの素材画像を 1 枚にまとめ、その位置表を Odin のコードとして書き出せる, see: 素材画像を 1 枚のアトラスに詰める }
  - { text: PNG や GIF の先頭のバイト列に型を重ねて、大きさや色数を読み取れる, see: バイト列に型を重ねてヘッダーを読む }
  - { text: 大量の要素の一部だけを使う計算を、書き方をほとんど変えずに速くできる, see: '構造体の配列を #soa で並べ替える' }
checked: Odin dev-2026-12（x86_64 の Linux）で実行。同梱の raylib 6.2 と Lua 5.4.9。raylib は仮想画面で動かした。macOS と Windows では動かしていない
note: どのコードも、空のディレクトリに main.odin として置き、odin run . で動かします。別のファイル名を使う例には、その名前を書いています。
---

## この言語ならではの書き方

### 構造体の配列を #soa で並べ替える

> 書き方は「構造体の配列」のまま、メモリの上ではフィールドごとの配列に分けて置く。

```odin
package main

import "core:fmt"

Enemy :: struct {
	name: string,
	pos:  [2]f32,
	hp:   f32,
}

poison :: proc(enemies: #soa[]Enemy, damage: f32) {
	for &e in enemies { e.hp -= damage } // 普通の配列と同じ書き方
}

main :: proc() {
	enemies: #soa[dynamic]Enemy
	defer delete(enemies)
	append(&enemies, Enemy{"slime", {0, 0}, 10})
	append(&enemies, Enemy{"bat", {5, 1}, 30})
	append(&enemies, Enemy{"ogre", {9, 4}, 25})

	poison(enemies[:], 5)
	fmt.println(enemies[1].name, enemies[1].hp) // bat 25

	hp := enemies.hp[:len(enemies)]             // hp だけの []f32
	fmt.println(hp)                             // [5, 25, 20]
	fmt.println(&enemies[1].hp == &hp[1])       // true（同じ場所を指す）

	unordered_remove(&enemies, 0)               // 全フィールドの末尾を、空いた場所へ移す
	fmt.println(enemies.name[:len(enemies)])    // ["ogre", "bat"]
}
```

`[dynamic]Enemy` では 1 体分の `name`、`pos`、`hp` が隣り合い、`#soa[dynamic]Enemy` では全員の `hp` が隣り合います。`enemies[1].hp` と書いても `enemies.hp[1]` と書いても、同じ値です。

CPU は隣のデータもまとめて読み込みます。全員の `hp` だけを足すなら、`hp` が詰まっているほうが、使わないデータを読まずに済みます。

```odin
package main

import "core:fmt"
import "core:time"

Unit :: struct { hp: f32, transform: matrix[4, 4]f32, name: string }
N :: 1_000_000

total :: proc(units: $A) -> (sum: f32) {
	for u in units { sum += u.hp }
	return
}

main :: proc() {
	aos := make([]Unit, N)
	soa := make(#soa[]Unit, N)
	defer { delete(aos); delete(soa) }
	for i in 0 ..< N { aos[i].hp = 1; soa[i].hp = 1 }

	t0 := time.tick_now()
	a := total(aos)
	t1 := time.tick_now()
	b := total(soa)
	fmt.println(a, b, time.tick_diff(t0, t1), time.tick_since(t1))
}
// 1e+06 1e+06 5.822106ms 1.20287ms（odin run . -o:speed の一例。時間は毎回変わる）
```

1 件ずつ全フィールドを読み書きする処理では、この差は出ません。`&enemies[0]` の型は `^Enemy` ではなく専用のポインタなので、`^Enemy` を受け取る既存のプロシージャには渡せません。

### 引数に出てこない context を差し替える

> 呼び出し先を 1 行も変えずに、ログの出し先や乱数の種をその場だけ切り替える。

```odin
package main

import "core:fmt"
import "core:log"
import "core:math/rand"
import "core:thread"

load_level :: proc(name: string) -> int {
	log.infof("%s を読み込みます", name) // logger は引数にない
	if name == "boss" { log.warn("敵の配置がありません") }
	return rand.int_max(100)
}

main :: proc() {
	context.logger = log.create_console_logger(opt = {.Level})
	load_level("forest")                       // [INFO ] --- forest を読み込みます
	{
		context.logger.lowest_level = .Warning // このブロックの終わりまで
		load_level("cave")                     // （何も出ない）
		load_level("boss")                     // [WARN ] --- 敵の配置がありません
	}
	load_level("castle")                       // [INFO ] --- castle を読み込みます

	for _ in 0 ..< 2 {
		state := rand.create_u64(42)           // 種を固定する
		context.random_generator = rand.default_random_generator(&state)
		context.logger = log.nil_logger()
		fmt.println(load_level("a"), load_level("b")) // 2 回とも 94 40
	}

	thread.destroy(thread.create_and_start(proc() { load_level("t1") }))
	// （何も出ない）
	thread.destroy(thread.create_and_start(proc() { load_level("t2") }, context))
	// [INFO ] --- t2 を読み込みます
}
```

Odin のプロシージャは、`context` へのポインタを見えない引数として受け取ります。`context` に代入すると、そのブロック用の写しが作られ、そこから先の呼び出しに渡ります。ブロックを抜ければ元に戻るので、戻す処理は書きません。

`log`、`rand`、`make` はどれも `context` を見て動きます。他人のライブラリの中のログや乱数も、呼ぶ側から差し替えられます。自分の関数が必要とする値まで `context.user_ptr` に入れると、何に依存しているのかが宣言から読めなくなるので、普通の引数で渡します。

新しいスレッドには `context` が引き継がれません。`t1` のログはエラーもなく消えています。引き継ぐには、`t2` のように最後の引数で渡します。

### using で構造体に別の構造体を混ぜる

> 継承のない言語で、共通のフィールドと「どの種類でも受け取る処理」を作る。

```odin
package main

import "core:fmt"

Entity :: struct {
	name: string,
	pos:  [2]f32,
	kind: union { ^Player, ^Door }, // 自分を含んでいる側を指す
}
Player :: struct { using entity: Entity, gold: int }
Door   :: struct { using entity: Entity, locked: bool }

spawn :: proc($T: typeid, name: string, pos: [2]f32) -> ^T {
	e := new(T)
	e.name, e.pos, e.kind = name, pos, e // e.entity.name と書かなくてよい
	return e
}

move :: proc(e: ^Entity, by: [2]f32) { e.pos += by }

touch :: proc(e: ^Entity) {
	switch v in e.kind {
	case ^Player: v.gold += 5;      fmt.println(v.name, "所持金", v.gold)
	case ^Door:   v.locked = false; fmt.println(v.name, "が開いた")
	}
}

main :: proc() {
	hero, door := spawn(Player, "hero", {0, 0}), spawn(Door, "door", {3, 0})
	defer { free(hero); free(door) }

	move(hero, {1, 2})      // ^Player を ^Entity の引数へ、変換なしで渡せる
	fmt.println(hero.pos)   // [1, 2]
	for e in ([]^Entity{hero, door}) { touch(e) }
	// hero 所持金 5
	// door が開いた

	twin := hero^           // 中身を写すと、kind は hero を指したまま
	touch(&twin)            // hero 所持金 10
	fmt.println(hero.gold, twin.gold) // 10 5
}
```

`using` を付けたフィールドの中身は、外側の構造体のフィールドのように読み書きできます。`^Player` は `^Entity` を求める場所にそのまま渡せます。隠れた情報は加わらず、メモリの上では `Entity` のうしろに `gold` が並ぶだけです。

`^Entity` だけを見ても、元が `Player` か `Door` かは分かりません。組み込みの `container_of(e, Player, "entity")` は外側の構造体のポインタを計算しますが、本当に `Player` かは確かめません。そこでこの例では、`union` の `kind` に自分自身へのポインタを入れています。`union` に種類を足して `switch` に書き忘れると、`Unhandled switch case` というコンパイルエラーになります。

最後の `twin` のように、値を写すと `kind` は元の相手を指し続けます。この形の構造体は `new` で 1 つずつ作り、ポインタで持ち回ります。種類ごとの処理が 1〜2 か所で済むなら、`using` を使わず、基礎編のように `union` の値を直接配列へ入れるほうが短くなります。

### 行列とベクトルを演算子で掛ける

> 回転と移動を 1 つの行列にまとめ、画面の座標と行き来させる。

```odin
package main

import "core:fmt"
import "core:math"
import "core:math/linalg"

main :: proc() {
	move := matrix[3, 3]f32{ // 右へ 100、下へ 50
		1, 0, 100,
		0, 1, 50,
		0, 0, 1,
	}
	s, c := math.sincos(math.to_radians(f32(90)))
	turn := matrix[3, 3]f32{
		c, -s, 0,
		s,  c, 0,
		0,  0, 1,
	}
	tip := [3]f32{10, 0, 1}                // 剣の先。3 つ目の 1 は移動を効かせるため

	fmt.println((move * turn * tip).xy)    // [100, 60]（回してから動かす）
	fmt.println((turn * move * tip).xy)    // [-50.000004, 110]（動かしてから回す）

	to_local := linalg.inverse(move * turn)
	fmt.println((to_local * [3]f32{100, 60, 1}).xy) // [10, 0]（画面から元の座標へ）

	fmt.println(move[0, 2], move[2])       // 100 [100, 50, 1]
}
```

`matrix[行, 列]型` は、ライブラリではなく言語の型です。`*` は行列の掛け算になり、右側のものから順に効きます。大きさが合わなければ、コンパイル時に `Mismatched types in binary matrix expression` で止まります。配列同士の `*` は成分ごとの掛け算なので、同じ記号でも働きが違います。

書くときは 1 行ずつですが、メモリには 1 列ずつ並びます。添字を 1 つだけ付けた `move[2]` は 3 行目ではなく 3 列目を返し、行と列で 1 つを選ぶときは `move[0, 2]` と書きます。この並びは [GLSL](/entries/glsl/) の行列と同じなので、OpenGL へ渡すときに転置は要りません。置ける要素は 64 個（8 行 8 列）までで、それより大きな行列は配列で作ります。

## 一歩進んだ記法

### バイト列に型を重ねてヘッダーを読む

> バイトの順番とビットの幅まで型に書き、シフトやマスクなしでファイルの先頭を読む。

```odin
package main

import "core:fmt"
import "core:os"

Png :: struct #packed {     // #packed: フィールドの間に隙間を空けない
	magic:         [8]u8,
	length:        u32be,
	kind:          [4]u8,
	width, height: u32be,   // be は上の桁から並ぶ整数
}
Gif :: struct #packed {
	magic:         [6]u8,
	width, height: u16le,   // le は下の桁から並ぶ整数
	flags: bit_field u8 {   // 1 バイトを、下のビットから順に分ける
		palette_bits: uint | 3,
		sorted:       bool | 1,
		color_depth:  uint | 3,
		has_palette:  bool | 1,
	},
}

view :: proc(data: []byte, $T: typeid) -> (^T, bool) {
	return (^T)(raw_data(data)), len(data) >= size_of(T)
}

main :: proc() {
	for path in os.args[1:] {
		data, _ := os.read_entire_file(path, context.temp_allocator)
		if png, is_png := view(data, Png); is_png && string(png.kind[:]) == "IHDR" {
			fmt.println(path, "PNG", png.width, png.height)
		} else if gif, is_gif := view(data, Gif); is_gif && string(gif.magic[:3]) == "GIF" {
			colors := 1 << (gif.flags.palette_bits + 1) if gif.flags.has_palette else 0
			fmt.println(path, "GIF", gif.width, gif.height, colors)
		}
	}
}
```

```sh
odin run . -- logo.png dot.gif
# logo.png PNG 320 200
# dot.gif GIF 16 8 4
```

`u32be` は 4 バイトの並び順まで決まった整数の型です。読むときも計算するときも、コンパイラが CPU の順番へ直します。`u32be(300)` をバイトで見ると `[0, 0, 1, 44]`、`u32le(300)` は `[44, 1, 0, 0]` です。

`bit_field` は、整数 1 つをビットの幅で区切った型です。C のビットフィールドと違って並び順が決まっているので、ファイルや通信の形式にそのまま重ねられます。真偽値を並べるだけなら、`bit_set` を使います。

`#packed` を忘れてもエラーにはなりません。`struct { kind: u8, size: u32be }` は、`#packed` がないと 5 バイトではなく 8 バイトになり、`size` の位置がずれます。`#assert(size_of(Png) == 24)` のように大きさを書いておくと、ずれた時点でコンパイルが止まります。

### 呼ぶだけで後始末まで予約する

> 開始と終了を対にしたプロシージャを、閉じ忘れようのない形で配る。

```odin
package main

import "core:fmt"

@(deferred_in=tag_end)                 // tag を呼んだ場所の終わりで tag_end を呼ぶ
tag :: proc(name: string) -> bool {
	fmt.printf("<%s>", name)
	return true
}
tag_end :: proc(name: string) {
	fmt.printf("</%s>", name)
}

main :: proc() {
	if tag("ul") {
		for tool in ([]string{"odin", "zig"}) {
			if tag("li") { fmt.print(tool) }
		}
	}
	fmt.println()
	// <ul><li>odin</li><li>zig</li></ul>

	tag("b")                           // if を付けないと…
	fmt.print("ここだけ太字")
	fmt.println("のつもり")
}
// <b>ここだけ太字のつもり
// </b>
```

`defer` は呼ぶ側が毎回書きますが、`@(deferred_in=…)` は作る側が 1 回書けば済みます。`deferred_in` は終了側へ引数を、`deferred_out` は戻り値を、`deferred_in_out` は両方を渡します。`true` を返しておくと、`if` のブロックがそのまま有効な範囲になります。

標準ライブラリの `if sync.guard(&mutex) { … }` も同じ作りで、ブロックを抜けるとロックが外れます。同梱の UI ライブラリ microui の `if mu.window(…) { … }` もこの形です。

`if` を付けずに呼ぶと、終了側は外側のブロックの終わりまで動きません。最後の例では、改行のあとに `</b>` が出ています。また、開始側が `false` を返しても終了側は呼ばれます。開けなかった場合を区別するなら、`deferred_out` で戻り値を受け取って調べます。1 か所でしか使わない後始末なら、普通の `defer` で足ります。

### 型の形と条件を where で絞る

> 「2 の累乗の長さだけ」「数値のスライスだけ」という約束を、コンパイラに守らせる。

```odin
package main

import "base:intrinsics"
import "core:fmt"

Ring :: struct($T: typeid, $N: int) where N > 0 && N & (N - 1) == 0 { // 2 の累乗だけ
	items: [N]T,
	count: int,
}

push :: proc(r: ^Ring($T, $N), item: T) {
	r.items[r.count & (N - 1)] = item // 古いものから上書きする
	r.count += 1
}

average :: proc(xs: $A/[]$T) -> f64 where intrinsics.type_is_numeric(T) {
	total: f64
	for x in xs { total += f64(x) }
	return total / f64(max(len(xs), 1))
}

cheapest :: proc(xs: $A/[]$T, n: int) -> A { return xs[:n] }

Prices :: distinct []int              // []int と同じ中身で、別の型

main :: proc() {
	fps: Ring(f32, 4)
	for v in ([]f32{60, 58, 30, 62, 61}) { push(&fps, v) }
	fmt.println(fps.items, average(fps.items[:])) // [61, 58, 30, 62] 52.75

	p := cheapest(Prices{80, 100, 120}, 2)
	fmt.println(average(p), typeid_of(type_of(p))) // 90 Prices
}
```

`$` の付いた名前は、呼んだときの型や値から決まります。`$A/[]$T` は「`[]T` の形をした型 `A`」という意味です。単に `[]$T` と書くと戻り値は `[]int` になりますが、`A` で受けると `Prices` のまま返せます。

`where` の条件は、使った場所でコンパイル時に調べられます。`Ring(f32, 6)` は次のように止まり、そのときの `N` と `T` も表示されます。

```text
Error: 'where' clause evaluated to false:
	N > 0 && N & (N - 1) == 0
	With the following definitions:
		N : int : 6;
		T :: f32;
```

固定長の配列は `[]$T` に当てはまりません。`average(fps.items)` は `Try slicing the value with 'fps.items[:]'` という提案付きのエラーになります。実行時にしか分からない値は `where` では調べられないので、`assert` を使います。

## 小さな実装例

### 動かしたままゲームの処理を入れ替える

> ジャンプの高さのような値を、ゲームを終了させずに直して確かめる。

ゲームの処理を動的ライブラリ（実行中に読み込める部品）に分け、作り直されるたびに読み込み直すプログラムです。ファイルは 2 つで、1 つ目が `game/game.odin` です。

```odin
package game

import "core:fmt"

State :: struct {
	frame: int,
	x:     f32,
}

@(export)
game_init :: proc() -> rawptr { return new(State) }

@(export)
game_update :: proc(memory: rawptr) {
	s := (^State)(memory)
	s.frame += 1
	s.x += 1 // 動かしたまま、ここを書き換える
	fmt.printfln("%d 回目 x = %v", s.frame, s.x)
}
```

2 つ目が `host/host.odin` です。こちらは起動したまま、状態のメモリを持ち続けます。

```odin
package host

import "core:dynlib"
import "core:fmt"
import "core:os"
import "core:time"

SOURCE :: "game." + dynlib.LIBRARY_FILE_EXTENSION // Linux では game.so

Game :: struct {
	init:   proc() -> rawptr,
	update: proc(memory: rawptr),
	lib:    dynlib.Library,
}

load :: proc(game: ^Game, version: int) -> bool {
	copy := fmt.tprintf("./%d_%s", version, SOURCE) // 使用中のファイルを上書きしないため
	if os.copy_file(copy, SOURCE) != nil { return false }
	next: Game
	_, ok := dynlib.initialize_symbols(&next, copy, "game_", "lib")
	if !ok || next.init == nil || next.update == nil { // ok でも、片方が nil のことがある
		if next.lib != nil { dynlib.unload_library(next.lib) }
		return false
	}
	if game.lib != nil { dynlib.unload_library(game.lib) }
	game^ = next
	return true
}

main :: proc() {
	game: Game
	fmt.assertf(load(&game, 0), "%s を先にビルドします", SOURCE)
	loaded, _ := os.last_write_time_by_name(SOURCE)
	memory := game.init()

	version := 1
	for {
		now, err := os.last_write_time_by_name(SOURCE)
		if err == nil && now != loaded && load(&game, version) {
			version, loaded = version + 1, now
			fmt.println("-- 入れ替えました")
		}
		game.update(memory)
		time.sleep(500 * time.Millisecond)
	}
}
```

動かしている間に `s.x += 1` を `s.x -= 10` へ書き換え、別の端末でもう一度 `game` をビルドします。

```sh
odin build game -build-mode:shared -out:game.so
odin run host
odin build game -build-mode:shared -out:game.so    # 書き換えたあと、別の端末で
```

```text
6 回目 x = 6
7 回目 x = 7
-- 入れ替えました
8 回目 x = -3
9 回目 x = -13
```

回数も `x` も続きから進みます。状態は `host` が持つメモリにあり、入れ替わるのは処理だけだからです。`initialize_symbols` は、構造体のフィールド名に `game_` を付けた名前を探し、見つけた処理をそのフィールドへ入れます。`ok` は 1 つでも見つかれば `true` で、見つからなかったフィールドは `nil` になりえます。そのまま呼ぶと落ちるので、いったん `next` に読み込み、`init` と `update` がそろったときだけ差し替えます。そろわなければ前のものを使い続けます。

`State` のフィールドを足したり並べ替えたりすると、古いメモリを新しい形で読むことになります。その場合は `host` を起動し直します。

### 素材画像を 1 枚のアトラスに詰める

> 画像と一緒に「どこに何があるか」を型付きのコードで書き出し、名前の間違いを防ぐ。

ディレクトリの PNG を 1 枚にまとめる道具です。描画のたびに画像を切り替えずに済むので、ゲームでよく使われます。1 つ目のファイルが `main.odin` です。

```odin
package main

import "core:fmt"
import "core:image/png"
import "core:mem/virtual"
import "core:os"
import "core:slice"
import "core:strings"

WIDTH :: 128
Sprite :: struct { using img: ^png.Image, name: string, x, y: int }

main :: proc() {
	arena: virtual.Arena
	context.allocator = virtual.arena_allocator(&arena)
	defer virtual.arena_destroy(&arena) // 途中の確保を、最後に全部まとめて返す

	sprites: [dynamic]Sprite
	paths, _ := os.glob(fmt.tprintf("%s/*.png", os.args[1]))
	for path in paths {
		img, err := png.load(path, {.alpha_add_if_missing})
		if err != nil { fmt.eprintln(path, err); continue }
		append(&sprites, Sprite{img = img, name = strings.to_ada_case(os.stem(path))})
	}
	slice.reverse_sort_by_key(sprites[:], proc(s: Sprite) -> int { return s.height })

	x, y, row: int
	for &s in sprites { // 高い順に左から並べ、はみ出したら次の段へ
		if x + s.width > WIDTH { x = 0; y += row; row = 0 }
		s.x, s.y = x, y
		x += s.width
		row = max(row, s.height)
	}
	write_png(sprites[:], y + row)
	write_code(sprites[:])
	fmt.println(len(sprites), "枚 →", WIDTH, "x", y + row)
}
```

同じディレクトリの `write.odin` に、書き出しを分けます。

```odin
package main

import "core:fmt"
import "core:image/png"
import "core:os"
import "core:strings"

write_png :: proc(sprites: []Sprite, height: int) {
	atlas := png.Image{width = WIDTH, height = height, channels = 4, depth = 8}
	resize(&atlas.pixels, WIDTH * height * 4)
	for s in sprites {
		for line in 0 ..< s.height {
			to := ((s.y + line) * WIDTH + s.x) * 4
			copy(atlas.pixels[to:], s.pixels[line * s.width * 4:][:s.width * 4])
		}
	}
	err := png.save(fmt.tprintf("%s/atlas.png", os.args[2]), &atlas)
	fmt.assertf(err == nil, "atlas.png: %v", err)
}

write_code :: proc(sprites: []Sprite) {
	b := strings.builder_make()
	fmt.sbprintln(&b, "package game\n\nSprite :: enum {")
	for s in sprites { fmt.sbprintfln(&b, "\t%s,", s.name) }
	fmt.sbprintln(&b, "}\n\nRECTS := [Sprite][4]f32{")
	for s in sprites {
		fmt.sbprintfln(&b, "\t.%s = {{%d, %d, %d, %d}},", s.name, s.x, s.y, s.width, s.height)
	}
	fmt.sbprintln(&b, "}")
	err := os.write_entire_file(fmt.tprintf("%s/atlas.odin", os.args[2]), strings.to_string(b))
	fmt.assertf(err == nil, "atlas.odin: %v", err)
}
```

```sh
odin run . -- icons ../game    # 5 枚 → 128 x 160
```

1 つ目の引数は素材の場所、2 つ目はゲームのコードがある場所です。`../game` に、`atlas.png` と次の `atlas.odin` ができます。

```odin
package game

Sprite :: enum {
	Tree,
	Door,
	Player,
	Bat,
	Coin,
}

RECTS := [Sprite][4]f32{
	.Tree = {0, 0, 80, 96},
	.Door = {80, 0, 40, 72},
	.Player = {0, 96, 48, 64},
	.Bat = {48, 96, 56, 32},
	.Coin = {104, 96, 24, 24},
}
```

ゲームの側では `RECTS[.Player]` と引きます。`RECTS[.Playr]` は、実行する前にコンパイルエラーになります。

このコードは、幅 128 以下で 8 ビットの RGB か RGBA の PNG を想定していて、合わない画像の検査はしていません。PNG の読み書きは `core:image/png` に入っています。コードに `delete` が 1 つもないのは、`make` や `append` だけでなく `png.load` の中の確保も、`context.allocator` を通ってアリーナに集まるからです。書式の中の `{{` は `{` そのものを出します。

## ライブラリと組み合わせる

### raylib で弾をよけるゲームを作る

> 弾が四方から飛んでくる小さなゲームを、ベクトルの式のまま 40 行ほどで書く。

raylib は `vendor:` に同梱されています。Linux では、リンクに `libx11-dev` が要ります。

```odin
package main

import "core:fmt"
import "core:math/linalg"
import "core:math/rand"
import rl "vendor:raylib"

Bullet :: struct { pos, vel: rl.Vector2 }
CENTER :: rl.Vector2{320, 180}

aim :: proc(target: rl.Vector2) -> (b: Bullet) {
	side := rl.Vector2{rand.float32() - 0.5, rand.float32() - 0.5}
	b.pos = CENTER + linalg.normalize(side) * 380
	b.vel = linalg.normalize(target - b.pos) * 160
	return
}

main :: proc() {
	rl.SetConfigFlags({.VSYNC_HINT, .MSAA_4X_HINT})
	rl.InitWindow(640, 360, "dodge")
	defer rl.CloseWindow()
	bullets: [dynamic]Bullet
	defer delete(bullets)
	score, next: f32
	alive := true

	for !rl.WindowShouldClose() {
		dt, me := rl.GetFrameTime() if alive else 0, rl.GetMousePosition()
		score, next = score + dt, next - dt
		if next < 0 { append(&bullets, aim(me)); next = 0.3 }

		rl.BeginDrawing()
		rl.ClearBackground({15, 23, 42, 255})
		for &b in bullets {
			b.pos += b.vel * dt
			if linalg.distance(b.pos, me) < 14 { alive = false }
			rl.DrawCircleV(b.pos, 6, rl.ORANGE)
		}
		rl.DrawCircleV(me, 8, rl.SKYBLUE if alive else rl.RED)
		rl.DrawText(fmt.ctprintf("%.1f s", score), 12, 12, 20, rl.RAYWHITE)
		rl.EndDrawing()
		free_all(context.temp_allocator)
	}
}
```

青い丸がマウスを追い、弾に当たると赤くなって止まります。左上の数字は、よけ続けた秒数です。

`rl.Vector2` は `[2]f32` の別名なので、Odin の配列の計算がそのまま使えます。C の raylib では `b.pos = Vector2Add(b.pos, Vector2Scale(b.vel, dt))` と書くところが、`b.pos += b.vel * dt` で済みます。C でビットの OR をとる設定値も、`{.VSYNC_HINT, .MSAA_4X_HINT}` という `bit_set` になっています。

C の関数は、末尾が 0 の `cstring` を受け取ります。`fmt.tprintf` の `string` を渡すと型のエラーになるので、`c` の付いた `fmt.ctprintf` を使います。毎フレーム作る文字列は、最後の `free_all` でまとめて捨てます。

### Lua に敵の動きを書かせる

> 本体をコンパイルし直さずに、敵の動きだけを別ファイルで調整できるようにする。

[Lua](/entries/lua/) も `vendor:` に同梱されています。版ごとにパッケージが分かれ、この例は 5.4 です。まず `enemy.lua` を置きます。

```lua
speed = 40

function update(e, dt)
  if e.hp < 10 then
    log("逃げる: hp=" .. e.hp)
    return e.x - speed * dt
  end
  return e.x + speed * dt
end
```

```odin
package main

import "base:runtime"
import "core:fmt"
import lua "vendor:lua/5.4"

Enemy :: struct { x: lua.Number, hp: lua.Integer }

script_log :: proc "c" (L: ^lua.State) -> i32 {
	context = runtime.default_context()
	fmt.println("[lua]", lua.L_checkstring(L, 1))
	return 0 // Lua へ返す値の数
}

update :: proc(L: ^lua.State, e: ^Enemy, dt: lua.Number) -> bool {
	lua.getglobal(L, "update") // 関数、引数 1、引数 2 の順に積んでから呼ぶ
	lua.createtable(L, 0, 2)
	lua.pushnumber(L, e.x);   lua.setfield(L, -2, "x")
	lua.pushinteger(L, e.hp); lua.setfield(L, -2, "hp")
	lua.pushnumber(L, dt)
	defer lua.pop(L, 1)        // 結果かエラー文のどちらかが 1 つ残る
	if lua.pcall(L, 2, 1, 0) != 0 { fmt.eprintln(lua.tostring(L, -1)); return false }
	e.x = lua.tonumber(L, -1)
	return true
}

main :: proc() {
	L := lua.L_newstate()
	defer lua.close(L)
	lua.L_openlibs(L)
	lua.register(L, "log", script_log)
	if lua.L_dofile(L, "enemy.lua") != 0 { fmt.eprintln(lua.tostring(L, -1)); return }

	bat := Enemy{x = 100, hp = 20}
	for bat.hp > 0 && update(L, &bat, 0.5) {
		fmt.println(bat)
		bat.hp -= 8
	}
}
```

```text
Enemy{x = 120, hp = 20}
Enemy{x = 140, hp = 12}
[lua] 逃げる: hp=4
Enemy{x = 120, hp = 4}
```

`script_log` は C で書かれた Lua から呼ばれるので、`proc "c"` と書いて C の呼び出し方に合わせます。C は `context` を渡してこないため、`fmt.println` を使う前に自分で用意します。その 1 行を消すと、`'context' has not been defined within this scope, but is required for this procedure call` というエラーになります。

Lua の側の間違いは `pcall` が受け止めます。`if` の行の `e.hp` を `e.hp.max` と書き間違えても、`enemy.lua:4: attempt to index a number value (field 'hp')` と表示して戻るだけで、本体は落ちません。

`lua.Number` は `distinct f64` です。`f64` の変数はそのままでは渡せず、`lua.Number(x)` と変換します。`Enemy` のフィールドを `lua.Number` にしてあるのは、この変換を省くためです。
