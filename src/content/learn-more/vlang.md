---
can:
  - { text: 並列に動くコマンドを、依存のない 2 MB ほどの実行ファイル 1 個にして配れる, see: 大きいフォルダーを並列に探すコマンド }
  - { text: ウィンドウを開き、マウスで触れるシミュレーションやゲームを作れる, see: マウスで砂を降らせるウィンドウ }
  - { text: HTML の変数名の間違いまでビルドで見つかる Web アプリを、標準の部品だけで作れる, see: veb でメモの Web アプリを作る }
  - { text: SQL を文字列で書かずに、列名を検査されたデータベース操作を書ける, see: 組み込みの sql 文で SQLite を使う }
  - { text: C のライブラリを、使う関数の宣言を書くだけで呼び出せる, see: C の関数を宣言して QR コードを出す }
checked: V 0.5.3（x86_64 の Linux）で実行し、2026 年 12 月 25 日時点の master でもビルドを確認。SQLite 3.45.1、libqrencode 4.1.1。ウィンドウの例は仮想画面で動かした。Windows と macOS では動かしていない
note: 1.0 前の V は、版によって書き方が変わります。ここのコードは 0.5.3 で動くものです。
---

## この言語ならではの書き方

### 名前付き引数の代わりになる構造体

> 既定値付きの引数がない V で、`width: 10` のように必要な項目だけを渡す。

```v
@[params]
struct BarOptions {
	width int    = 20
	fill  string = '#'
	label ?string // 渡されなければ none
}

fn bar(rate f64, opt BarOptions) string {
	done := int(rate * opt.width)
	line := opt.fill.repeat(done) + '.'.repeat(opt.width - done)
	text := '${line} ${rate * 100:3.0f}%'
	return if label := opt.label { '${label} ${text}' } else { text }
}

fn main() {
	println(bar(0.35)) // #######.............  35%
	println(bar(0.35, width: 10, label: 'build')) // build ###.......  35%

	wide := BarOptions{
		width: 30
		fill:  '='
	}
	println(bar(0.5, BarOptions{ ...wide, label: 'test' }))
	// test ===============...............  50%
}
```

`@[params]` を付けた構造体が最後の引数にあると、呼ぶ側は `BarOptions{…}` を省いてフィールドだけを書けます。1 つも渡さなくてもかまいません。`...wide` は、ほかの値を写したうえで一部だけ変える書き方です。

標準ライブラリもこの形です。`os.walk_ext(dir, '.v', hidden: true)` の `hidden` は、`WalkParams` という構造体のフィールドです。フィールドを足しても、すでにある呼び出しは書き直さずに済みます。

省略されると困る値は、上の `rate` のように普通の引数にします。フィールドに `@[required]` を付けても、`bar(0.35, fill: '=')` の形の呼び出しでは検査されず、`width` は 0 になります。

### 動かしたまま関数を差し替える

> 状態を保ったまま、計算式や表示だけを直して試す。

`live.v` として保存し、`v -live run live.v` で起動します。

```v
module main

import time

@[live]
fn price(n int) string {
	return '${n} 個で ${n * 100} 円'
}

fn main() {
	for n := 1; true; n++ {
		println(price(n))
		time.sleep(500 * time.millisecond)
	}
}
```

動いている間に `n * 100` を `n * 90` へ書き換えて保存すると、途中から新しい式になります。

```text
14 個で 1400 円
15 個で 1500 円
16 個で 1440 円
17 個で 1530 円
```

`n` が 1 に戻らないのは、プログラムを再起動していないからです。`-live` を付けると、V はファイルを見張るスレッドを足し、`@[live]` の関数だけを共有ライブラリとして作り直して読み込みます。書きかけで保存して文法エラーになっても、エラーを表示して前の関数のまま動き続けます。

差し替わるのは `@[live]` を付けた関数の中身だけです。`main` のループや構造体の定義を変えたときは、起動し直します。0.5.3 の公式文書には「今の標準のコンパイラでは `@[live]` が効かない」という注意がありますが、Linux では上のとおり動きました。文書が勧めるのは、保存のたびに最初から実行し直す `v watch run main.v` です。0.5.3 で上のような無限ループに使うと、前の実行が終わらずに残り、2 つ同時に表示されました。

### エラーの型を見て続きを決める

> 壊れている行の番号をエラーに持たせ、受け取った側で種類ごとに扱いを変える。

```v
import os

struct BadLine {
	Error // msg() と code() を持つ標準の構造体を取り込む
	line int
}

fn (e BadLine) msg() string {
	return '${e.line} 行目に = がありません'
}

fn load(path string) !map[string]string {
	mut conf := map[string]string{}
	for i, line in os.read_lines(path)! {
		key, value := line.split_once('=') or { return BadLine{ line: i + 1 } }
		conf[key] = value
	}
	return conf
}

fn main() {
	os.write_file('app.conf', 'mode=prod\nport 80\n')!
	if conf := load('app.conf') {
		println(conf)
	} else {
		match err {
			BadLine { println('${err.line} 行目を直してください: ${err.msg()}') }
			else { println('読めません: ${err}') }
		}
	}
	// 2 行目を直してください: 2 行目に = がありません

	conf := load('none.conf') or { map[string]string{} }
	println(conf.len) // 0
}
```

`!T` の失敗側は `IError` というインターフェースです。`msg()` と `code()` を持つ型なら何でも返せるので、`Error` を埋め込んで、行番号のような値を足します。`match err` で型を分けると、その枝の中の `err` は `BadLine` として扱われ、`err.line` を読めます。この中で `${err}` と書くと構造体の中身がそのまま出るので、文がほしいときは `err.msg()` と書きます。

`if conf := load(…)` は、成功したときだけ中身を `conf` に入れ、失敗は `else` の `err` に入れます。`or { … }` は失敗を理由によらず同じ値で埋めるので、最後の行のように何が起きてもかまわない場所に向きます。

### 共有する変数は lock の中だけ

> ロックを取り忘れた読み書きを、実行する前にコンパイルエラーで止める。

```v
struct Stats {
mut:
	hits map[string]int
}

fn (shared s Stats) add(path string) {
	lock s {
		s.hits[path]++
	}
}

fn main() {
	shared stats := Stats{}
	mut jobs := []thread{}
	for i in 0 .. 4 {
		jobs << spawn fn [shared stats, i] () {
			for _ in 0 .. 1000 {
				stats.add('/api/${i % 2}')
			}
		}()
	}
	jobs.wait()

	total := rlock stats {
		stats.hits['/api/0'] + stats.hits['/api/1']
	}
	println(total) // 4000
}
```

`shared` で宣言した変数には、見えないロックが 1 つ付きます。書くときは `lock`、読むだけなら同時に何本でも入れる `rlock` で囲みます。どちらも式なので、囲んだ中の最後の値を取り出せます。囲まずに `stats.hits['/api/0']` と書くと、コンパイルが止まります。

```text
error: `stats` is `shared` and needs explicit lock for `v.ast.SelectorExpr`
```

`fn [shared stats, i] ()` の `[ ]` は、関数の中で使う外側の変数の一覧です。`shared` でない変数は、`mut` を付けてもコピーが渡されます。次のコードはエラーも警告もなく、0 のままです。

```v
fn main() {
	mut done := 0
	mut jobs := []thread{}
	for _ in 0 .. 4 {
		jobs << spawn fn [mut done] () {
			done++
		}()
	}
	jobs.wait()
	println(done) // 0
}
```

別のスレッドから数を返すだけなら、`shared` を使わずに戻り値を `jobs.wait()` で集めます。

## 一歩進んだ記法

### 属性を読んで構造体を表にする

> 構造体に見出しを書いておき、どの型の配列でも Markdown の表に変える。

```v
enum Align {
	left
	right
}

@[attribute: 'field']
struct Column { // 印の名前と、受け取る値の型を決める
	title string
	align Align
}

struct Tool {
	name  string @[Column('名前', .left)]
	stars int    @[Column('スター', .right)]
	free  bool   @[Column('無料', .left)]
	memo  string // 印がないので表に出ない
}
```

```v
// table.v の続き
fn to_markdown[T](rows []T) string {
	mut head, mut rule := '|', '|'
	mut body := []string{len: rows.len, init: '|'}
	$for field in T.fields {
		$for attr in field.attributes {
			$if attr is Column {
				head += ' ${attr.title} |'
				rule += if attr.align == .right { ' ---: |' } else { ' --- |' }
				for i, row in rows {
					value := row.$(field.name)
					$if field.typ is bool {
						body[i] += if value { ' ○ |' } else { ' - |' }
					} $else {
						body[i] += ' ${value} |'
					}
				}
			}
		}
	}
	return '${head}\n${rule}\n${body.join('\n')}'
}

fn main() {
	tools := [Tool{'vite', 82000, true, ''}, Tool{'vercel', 15000, false, ''}]
	println(to_markdown(tools))
}
// | 名前 | スター | 無料 |
// | --- | ---: | --- |
// | vite | 82000 | ○ |
// | vercel | 15000 | - |
```

`$` の付いた `$for` と `$if` は、コンパイル中に展開されます。`$for field in T.fields` はフィールドの数だけ中身を写し、`row.$(field.name)` は 1 回目なら `row.name` になります。選ばれなかった `$if` の枝は捨てられるので、`bool` 用の `if value` が `string` の列でエラーになることはありません。

`@[attribute: 'field']` を付けた構造体は、自作の属性の定義です。`Column('名前', .left)` の値の数と型は、この定義と照らし合わせて検査されます。古くからある `field.attrs` でも読めますが、属性が文字列のまま返るので、自分で切り分けることになります。

0.5.3 の `v fmt -w` は、`@[Column('名前', .left)]` を `@[Column: '名前'; Column_1: .left]` に書き換え、コンパイルできなくしてしまいます。リリース後の master では直っています。

### 権限の組み合わせを enum で持つ

> 「読める・書ける・実行できる」の組を、整数 1 つに収めて比べる。

```v
@[flag]
enum Perm {
	read
	write
	exec
}

fn main() {
	mut perm := Perm.read | .write
	perm.set(.exec)
	perm.clear(.write)
	println(perm) // Perm{.read | .exec}

	println(perm.has(.write | .exec)) // true（どれか 1 つでもあるか）
	println(perm.all(.write | .exec)) // false（すべてあるか）

	saved := int(perm)
	println(saved) // 5
	println(Perm.from(saved)!) // Perm{.read | .exec}
	Perm.from(8) or { println(err) } // invalid value
}
```

`@[flag]` を付けると、値が 0、1、2 ではなく 1、2、4 と割り当てられ、`|` で組にできます。`set`、`clear`、`has` などのメソッドも付きます。型が分かっている場所では `Perm.exec` を `.exec` と略せます。

名前の似た `has` は「どれか 1 つ」、`all` は「すべて」です。書き込みと実行の両方が要る処理を `has(.write | .exec)` で守ると、上の例のように実行だけの人も通ります。

データベースやファイルには `int(perm)` で保存し、読むときは `Perm.from` を通します。定義にないビットが立っていればエラーになります。保存したあとに途中へ項目を挟むと数がずれるので、増やすときは末尾に足します。

### C の関数を宣言して QR コードを出す

> C のライブラリから使う分だけを V に書き写し、普通の関数のように包む。

```sh
sudo apt install libqrencode-dev
```

```v
#flag -lqrencode
#include <qrencode.h>

@[typedef]
struct C.QRcode { // 使うメンバーだけを書く
	width i32
	data  &u8 = unsafe { nil }
}

fn C.QRcode_encodeString(text &char, version i32, level i32, mode i32, case i32) &C.QRcode
fn C.QRcode_free(qr &C.QRcode)

fn qr_lines(text string) ![]string {
	qr := C.QRcode_encodeString(&char(text.str), 0, C.QR_ECLEVEL_M, C.QR_MODE_8, 1)
	if isnil(qr) {
		return error('QR コードにできません（${text.len} バイト）')
	}
	defer {
		C.QRcode_free(qr) // 関数を抜けるときに返す
	}
	size := int(qr.width)
	mut lines := []string{}
	for y in -2 .. size + 2 {
		mut line := ''
		for x in -2 .. size + 2 {
			inside := x in 0 .. size && y in 0 .. size
			dark := inside && unsafe { qr.data[y * size + x] } & 1 == 1
			line += if dark { '  ' } else { '██' } // 黒い背景の端末向け
		}
		lines << line
	}
	return lines
}
```

```v
// qr.v の続き
fn main() {
	for line in qr_lines('https://vlang.io')! {
		println(line)
	}
	qr_lines('x'.repeat(5000)) or { println(err) } // QR コードにできません（5000 バイト）
}
```

`v run qr.v` で、スマートフォンのカメラで読める QR コードが端末に出ます。V は C のソースに変換されるので、`#include` はそのソースへ写され、`C.` の付いた呼び出しは C の関数呼び出しそのものになります。

V はヘッダーの中身を読みません。引数の型を宣言で書き間違えても、V の検査は通ります。64 ビットの環境では、0.5.3 から V の `int` が 64 ビットになりました。C の `int` には `i32` を書きます。`QR_ECLEVEL_M` のような定数は、`C.` を付ければ宣言なしで使えます。

C から受け取ったポインタの添字は範囲を検査されないため、`unsafe` で囲みます。危ない部分を `qr_lines` に閉じ込め、外には `![]string` という V の形だけを見せます。

## 小さな実装例

### 大きいフォルダーを並列に探すコマンド

> フォルダーごとにスレッドを分けて容量を測り、1 個の実行ファイルにして配る。

指定した場所の直下にあるフォルダーを、中身の合計が大きい順に並べるコマンドです。`big.v` として保存します。

```v
import flag
import os

@[name: 'big']
@[version: '1.0']
struct Options {
	top  int = 5 @[short: n; xdoc: '表示する件数']
	ext  string  @[xdoc: 'この拡張子だけを数える']
	help bool    @[short: h; xdoc: 'この説明を出す']
}

struct Usage {
	dir   string
	files int
	bytes u64
}

fn measure(dir string, ext string) Usage {
	mut files, mut bytes := 0, u64(0)
	for path in os.walk_ext(dir, ext, hidden: true) {
		files++
		bytes += os.file_size(path)
	}
	return Usage{dir, files, bytes}
}
```

```v
// big.v の続き
fn main() {
	opt, rest := flag.to_struct[Options](os.args, skip: 1)!
	if opt.help {
		println(flag.to_doc[Options]()!)
		return
	}
	root := rest[0] or { '.' }
	mut jobs := []thread Usage{}
	for name in os.ls(root)! {
		dir := os.join_path(root, name)
		if os.is_dir(dir) {
			jobs << spawn measure(dir, opt.ext)
		}
	}
	mut found := jobs.wait()
	found.sort(a.bytes > b.bytes)
	for u in found#[..opt.top] {
		println('${f64(u.bytes) / 1e6:8.1f} MB ${u.files:6} 個  ${os.base(u.dir)}')
	}
}
```

V 0.5.3 の配布物を調べた結果です。

```sh
v -prod -cflags -static -o big big.v
./big -n 3 v
```

```text
    96.7 MB  16178 個  vlib
    30.0 MB    662 個  thirdparty
     7.3 MB    594 個  cmd
```

`Options` の宣言から、`-n 3` や `--ext .v` の読み取りと `--help` の文章が作られます。`flag` は構造体の属性をコンパイル中に読むので、フィールドを足せばオプションが増えます。

`spawn` の戻り値を入れた `[]thread Usage` は、`wait()` で全部の結果を配列にして返します。測る間は何も共有しないので、ロックは要りません。フォルダーの数だけ OS のスレッドを作るため、直下に何千個もある場所では数を絞ります。

`found#[..opt.top]` は、範囲が長さを超えても止まらないスライスです。`#` を付けないと、フォルダーが 5 個より少ない場所で `V panic` になります。

`-prod` は最適化を有効にし、`-cflags -static` は C のライブラリまで中に含めます。できたファイルは 2.3 MB で、`ldd big` は `not a dynamic executable` と答えます。同じ CPU の Linux なら、V も C コンパイラもない環境へ写して動かせます。

### マウスで砂を降らせるウィンドウ

> 標準の描画モジュール `gg` で、触って動かせるシミュレーションを作る。

マウスを押した場所から砂が降り、積もって崩れるプログラムです。`sand.v` として保存します。Linux では、先に描画用の開発パッケージを入れます。

```sh
sudo apt install libxi-dev libxcursor-dev libxrandr-dev libgl-dev libegl-dev libasound2-dev
v run sand.v
```

```v
import gg
import rand

const cell = 8
const cols = 80
const rows = 60

struct App {
mut:
	ctx  &gg.Context = unsafe { nil }
	sand [][]u8      = [][]u8{len: rows, init: []u8{len: cols}} // 0 は空、ほかは砂の色
	tick u8
}

fn (mut app App) fall() {
	for y := rows - 2; y >= 0; y-- { // 下の段から順に落とす
		for x in 0 .. cols {
			side := if rand.u8() < 128 { 1 } else { -1 }
			for to in [x, x + side, x - side] { // 真下、だめなら斜め下
				if app.sand[y][x] > 0 && to in 0 .. cols && app.sand[y + 1][to] == 0 {
					app.sand[y + 1][to] = app.sand[y][x]
					app.sand[y][x] = 0
				}
			}
		}
	}
}
```

```v
// sand.v の続き
fn frame(mut app App) { // 1 秒に 60 回ほど呼ばれる
	app.tick++
	if app.ctx.mouse_buttons.has(.left) {
		x, y := int(app.ctx.mouse_pos_x) / cell, int(app.ctx.mouse_pos_y) / cell
		if x in 0 .. cols && y in 0 .. rows {
			app.sand[y][x] = 1 + app.tick / 2
		}
	}
	app.fall()
	app.ctx.begin()
	for y, line in app.sand {
		for x, hue in line {
			if hue > 0 {
				color := gg.rgb(255, 128 + hue / 2, 255 - hue)
				app.ctx.draw_rect_filled(x * cell, y * cell, cell - 1, cell - 1, color)
			}
		}
	}
	app.ctx.end()
}

fn main() {
	mut app := &App{}
	app.ctx = gg.new_context(
		width:        cols * cell
		height:       rows * cell
		window_title: '砂'
		user_data:    app
		frame_fn:     frame
	)
	app.ctx.run()
}
```

押したまま左右に動かすと、色の変わる層になった山ができ、斜面を砂が滑り落ちます。GUI のライブラリは入れていません。`gg` は V に付いてくる 2D 描画のモジュールで、OpenGL などを使ってウィンドウを開きます。

`gg.new_context` に関数 `frame` と自分の状態 `app` を渡しておくと、画面を描き直すたびに `frame(mut app)` が呼ばれます。変更できる値は `mut` を付けた引数だけなので、`frame` が状態を書き換えることは宣言を見れば分かります。

`fall` を下の段から回しているのは、上から回すと、落とした砂を次の段でまた動かし、1 回で底まで落ちてしまうからです。

## ライブラリと組み合わせる

### veb でメモの Web アプリを作る

> メソッドに URL を書いて画面と API を並べ、HTML の変数名までビルドで検査する。

veb は V に付いてくる Web フレームワークです。`main.v` と `templates/index.html` を作り、`v run main.v` で起動します。

```v
module main

import veb

pub struct Context {
	veb.Context
}

pub struct App {
mut:
	notes shared []string
}

@['/'; get]
pub fn (app &App) index(mut ctx Context) veb.Result {
	title := 'メモ'
	notes := rlock app.notes {
		app.notes.clone()
	}
	return $veb.html() // templates/index.html を使う
}

@['/api/notes/:id'; get]
pub fn (app &App) show(mut ctx Context, id int) veb.Result {
	note := rlock app.notes {
		app.notes[id - 1] or { return ctx.not_found() }
	}
	return ctx.json({
		'text': note
	})
}
```

```v
// main.v の続き
@['/notes'; post]
pub fn (mut app App) create(mut ctx Context) veb.Result {
	text := ctx.form['text'] or { '' }
	if text == '' {
		return ctx.request_error('text がありません')
	}
	lock app.notes {
		app.notes << text
	}
	return ctx.redirect('/', typ: .see_other)
}

fn main() {
	mut app := &App{}
	veb.run_at[App, Context](mut app, host: '127.0.0.1', port: 8080, family: .ip)!
}
```

```html
<!doctype html>
<html lang="ja">
<meta charset="utf-8">
<h1>@title（@notes.len 件）</h1>
<ul>
	@for note in notes
	<li>@note</li>
	@end
</ul>
<form method="post" action="/notes">
	<input name="text"><button>追加</button>
</form>
</html>
```

```sh
curl localhost:8080/notes -d 'text=<b>牛乳</b>'
curl localhost:8080/api/notes/1     # {"text":"<b>牛乳</b>"}
curl localhost:8080/api/notes/abc   # invalid integer value "abc" for parameter "id"
curl -s localhost:8080 | grep '<li>'   # <li>&lt;b&gt;牛乳&lt;/b&gt;</li>
```

標準の `net.http` でサーバーを書くと、URL の振り分けは 1 つの関数の中の `match` になります。veb は、メソッドに付けた `@['/notes'; post]` をコンパイル中に集めて表を作り、`:id` を引数の `int` に変換してから渡します。

テンプレートも V のコードに変換され、実行ファイルに入ります。関数の中の変数を `@note` のように書け、値は HTML としてエスケープされます。`@note` を `@nota` と書き間違えると、ページを開く前にビルドが止まります。

```text
templates/index.html:7:8: error: undefined ident: `nota` (veb action: index)
```

リクエストは複数のスレッドで処理されるため、書き換えるデータは `shared` にします。`v -d veb_livereload watch run .` で起動すると、保存のたびに作り直され、開いているページも入力中の文字を残したまま更新されます。

### 組み込みの sql 文で SQLite を使う

> 構造体から表を作り、検索の条件を文字列ではなく V の式で書く。

`db.sqlite` と `sql` の構文は V に付いてきます。別に要るのは C の SQLite だけです。

```sh
sudo apt install libsqlite3-dev
```

```v
import db.sqlite

@[table: 'notes']
struct Note {
	id    int @[primary; sql: serial]
	title string
	stars int
	tag   ?string // NULL を許す列
}

fn main() {
	mut db := sqlite.connect(':memory:')!
	sql db {
		create table Note
	}!
	notes := [Note{ title: '買い物', tag: 'home' }, Note{ title: "it's done", stars: 5 }]
	for note in notes {
		sql db {
			insert note into Note
		}!
	}

	min := 1
	picked := sql db {
		select from Note where stars > min || tag == 'home' order by stars desc limit 10
	}!
	for note in picked {
		println('${note.id} ${note.title} ${note.stars} ${note.tag or { '-' }}')
	}
	// 2 it's done 5 -
	// 1 買い物 0 home
	sql db {
		update Note set stars = stars + 3 where tag == 'home'
	}!
	println(sql db { select count from Note where stars > min }!) // 2
}
```

`sql db { … }` は文字列ではなく V の構文です。`Note` は構造体の名前、`min` は外側の変数で、値は `?` に結び付けて渡されるため、`it's done` の引用符も問題になりません。`select` の結果は `[]Note` で、`NULL` は `none` になります。

列名はコンパイル中に構造体と照らし合わされます。`stars` を `star` と書くと、次のように止まります。

```text
error: ORM: left side of the `>` expression must be one of the `Note`'s fields.
Did you mean `stars`?
```

型までは見てくれません。`stars > 'a'` はコンパイルを通り、意味のない結果を返します。

`db.exec('select …')!` を使うと、[SQLite](/entries/sqlite/) の SQL をそのまま送れます。返るのは文字列の並びで、列の数や型は自分で合わせます。合計なら `select sum(stars) from Note` も `sql` の中に書けますが、この構文は開発途上（公式の表示は alpha）です。書けない集計や結合は `exec` に回します。接続先は、`import db.pg` や `db.mysql` に替えられます。
