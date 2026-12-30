---
can:
  - { text: 1 万個の処理を同時に待たせ、合図 1 つでまとめて終わらせられる, see: close で全員に一斉に知らせる }
  - { text: "1,000 並列のアクセスを、コールバックなしの上から下へ読めるコードで書ける", see: "1,000 並列で応答時間を測る" }
  - { text: 止まったサーバーを避けるプロキシを、標準ライブラリだけで作れる, see: 止まった先を避けるロードバランサー }
  - { text: 画面まで含めた 1 つの実行ファイルを、手元から Linux・Windows・macOS 向けに作れる, see: 画面ごと 1 ファイルになる受信箱 }
  - { text: SQL の列名の間違いを、プログラムを動かす前に見つけられる, see: sqlc と pgx で SQL から関数を作る }
checked: Go 1.27.5（Linux）で実行。chi 5.5、sqlc 1.32、pgx 5.13（PostgreSQL 16）、Cobra 1.10、x/sync 0.25。Windows・macOS 向けはビルドまで確認
note: 節ごとに package main を含む 1 つのプログラムです。Go 1.25 以降の機能には、使える版を書き添えています。
---

## この言語ならではの書き方

### 宣言しただけで使えるゼロ値

> 初期化の関数を呼ばなくても、宣言したその場から動く型を作る。

```go
package main

import (
	"bytes"
	"fmt"
	"sync"
)

type Counter struct {
	mu   sync.Mutex
	hits map[string]int
}

func (c *Counter) Add(key string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.hits == nil { // 最初の 1 回だけマップを作る
		c.hits = map[string]int{}
	}
	c.hits[key]++
}

func main() {
	var c Counter // NewCounter() は要らない
	c.Add("/")
	c.Add("/")
	fmt.Println(c.hits) // map[/:2]

	var buf bytes.Buffer // 空のバッファー
	fmt.Fprintf(&buf, "id=%03d", 7)
	fmt.Println(buf.String()) // id=007

	var tags []string                          // nil のスライスにも追加できる
	fmt.Println(len(tags), append(tags, "go")) // 0 [go]

	var ages map[string]int  // nil のマップは読めるが、書けない
	fmt.Println(ages["Ann"]) // 0
	ages["Ann"] = 20         // panic: assignment to entry in nil map
}
```

Go にはコンストラクターがなく、宣言した変数は必ずゼロ値で始まります。そこで標準ライブラリの型は、ゼロ値のままで意味を持つように作られています。`sync.Mutex` のゼロ値は「開いた鍵」、`bytes.Buffer` のゼロ値は「空のバッファー」です。`Counter` のように、こうした型を並べた構造体もそのまま動きます。

例外がマップで、`nil` のマップに書き込むと最後の行のように止まります。必須の値や外部との接続があり、ゼロ値では意味をなさない型にだけ `NewCounter` のような関数を用意します。

`sync.Mutex` を含む値はコピーすると鍵も 2 つに分かれるので、`*Counter` で受け渡します。値で渡すと、`go vet` が `passes lock by value` と知らせます。

### 関数の型にメソッドを付ける

> ただの関数を、インターフェースを求める相手にそのまま渡せる形にする。

```go
package main

import (
	"errors"
	"fmt"
)

type Notifier interface{ Notify(msg string) error }

type NotifyFunc func(msg string) error // 関数の型に名前を付け…

func (f NotifyFunc) Notify(msg string) error { return f(msg) } // メソッドを足す

func Retry(n Notifier, times int) Notifier {
	return NotifyFunc(func(msg string) (err error) { // 関数がそのまま Notifier になる
		for i := range times {
			if err = n.Notify(msg); err == nil {
				return nil
			}
			fmt.Printf("%d 回目: %v\n", i+1, err)
		}
		return err
	})
}

type Mailer struct{ calls int }

func (m *Mailer) Send(msg string) error {
	if m.calls++; m.calls < 3 {
		return errors.New("接続できません")
	}
	fmt.Println("送信:", msg)
	return nil
}

func main() {
	m := &Mailer{}
	n := Retry(NotifyFunc(m.Send), 5) // メソッドも m と結び付いた関数として渡せる
	fmt.Println(n.Notify("ビルド完了"), m.calls)
	// 1 回目: 接続できません
	// 2 回目: 接続できません
	// 送信: ビルド完了
	// <nil> 3
}
```

メソッドは構造体だけでなく、`type` で名前を付けた型なら何にでも付けられます。関数の型に付けると、関数の値が「自分自身を呼ぶメソッド」を持ち、インターフェースを満たします。標準ライブラリの `http.HandlerFunc` がこの形で、`http.HandlerFunc(f)` は `f` の呼び出しではなく型の変換です。

`m.Send` のように `()` を付けずに書くと、`m` を覚えた関数が得られます。`Retry` は `Notifier` を受け取って `Notifier` を返すので、記録や時間切れの処理も同じ形で外側に重ねられます。

メソッドが 1 つのインターフェース向けの書き方です。受け取る側が構造体を渡される予定もないなら、引数の型を `func(string) error` にするほうが短く済みます。

### io.Reader と io.Writer をつなぐ

> 圧縮もハッシュ計算も通信も、同じ 2 つの形でつなぎ、流しながら処理する。

```go
package main

import (
	"bytes"
	"compress/gzip"
	"crypto/sha256"
	"fmt"
	"io"
	"strings"
)

type meter struct {
	io.Reader // 埋め込んだ Reader の Read を、下で上書きする
	total     int
}

func (m *meter) Read(p []byte) (int, error) {
	n, err := m.Reader.Read(p)
	m.total += n
	return n, err
}

func main() {
	src := &meter{Reader: strings.NewReader(strings.Repeat("GET / 200\n", 100_000))}
	hash := sha256.New()
	var packed bytes.Buffer
	zw := gzip.NewWriter(&packed)

	io.Copy(io.MultiWriter(hash, zw), src) // 1 回読むだけで、ハッシュと圧縮の両方へ流す
	zw.Close()
	fmt.Printf("%d → %d バイト, sha256 %x\n", src.total, packed.Len(), hash.Sum(nil)[:4])
	// 1000000 → 2039 バイト, sha256 a134ffa6

	zr, _ := gzip.NewReader(&packed)
	head, _ := io.ReadAll(io.LimitReader(zr, 9)) // 展開しながら、先頭 9 バイトだけ
	fmt.Printf("%q\n", head)                     // "GET / 200"
}
```

`io.Reader` は `Read(p []byte) (int, error)`、`io.Writer` は `Write(p []byte) (int, error)` だけのインターフェースです。ファイル、通信の本文、圧縮、暗号化がどれもこの形なので、間に好きな部品を挟めます。`io.Copy` は 32 KB ほどの小さなバッファーで少しずつ運ぶため、入力が 10 GB のファイルでも使うメモリはほぼ変わりません。

`meter` は `io.Reader` を構造体に埋め込み、`Read` だけを自分のものに替えています。進み具合の表示や速度の制限も、この形で足せます。

`zw.Close()` を忘れると、バッファーに残った分と末尾の情報が書かれません。読む側で `unexpected EOF` になります。全体が小さいと分かっていれば、`os.ReadFile` や `io.ReadAll` で `[]byte` にするほうが扱いやすくなります。

### iota で連番とビットの旗を作る

> 列挙型の代わりに、型の付いた定数の並びを短く書く。

```go
package main

import "fmt"

type Level int

const (
	Debug Level = iota // 0
	Info               // 1（式を省くと、上の行と同じ式になる）
	Warn               // 2
)

func (l Level) String() string { return [...]string{"DEBUG", "INFO", "WARN"}[l] }

type Perm uint8

const (
	Read  Perm = 1 << iota // 1
	Write                  // 2
	Exec                   // 4
)

const (
	_  = 1 << (10 * iota)
	KB // 1024
	MB // 1048576
)

func main() {
	fmt.Println(Info, Warn > Info, MB/KB) // INFO true 1024
	fmt.Printf("%v %d\n", Warn, Warn)     // WARN 2

	p := Read | Write
	fmt.Println(p&Write != 0, p&Exec != 0) // true false
	p &^= Write                            // &^ は「このビットを消す」
	fmt.Println(p == Read)                 // true

	var l Level = 9 // コンパイルは通る
	fmt.Println(l)
	// %!v(PANIC=String method: runtime error: index out of range [9] with length 3)
}
```

Go に `enum` はなく、`int` などから作った型と定数の並びで代用します。`iota` は `const ( … )` の中で 1 行ごとに 1 増える値です。右辺を省いた行には上の行の式がそのまま使われるので、`1 << iota` は 1、2、4 と並びます。`String` メソッドを付けると、ログには番号ではなく名前が出ます。

`Level` は `int` とは別の型ですが、`9` のような定数は代入できてしまいます。`switch` で書き漏らした値もコンパイラは指摘しません。外から来た数を `Level(n)` に変換するときは、範囲を自分で確かめます。

連番は、途中に 1 行足すとその後ろの値がすべてずれます。ファイルやデータベースに保存する値には `iota` を使わず、`Info Level = 1` のように番号を書きます。

### defer から戻り値を書き換える

> 閉じるときの失敗も、途中の `panic` も、`error` として呼び出し元へ返す。

```go
package main

import (
	"errors"
	"fmt"
	"io"
)

type upload struct{} // 閉じるときに初めて失敗が分かる書き込み先

func (upload) Write(p []byte) (int, error) { return len(p), nil }
func (upload) Close() error                { return errors.New("容量不足") }

func save(w io.WriteCloser, text string) (err error) { // 戻り値に名前を付ける
	defer func() { err = errors.Join(err, w.Close()) }()
	_, err = io.WriteString(w, text)
	return err
}

func safely(job func()) (err error) {
	defer func() {
		if r := recover(); r != nil {
			err = fmt.Errorf("中断しました: %v", r)
		}
	}()
	job()
	return nil
}

func main() {
	fmt.Println(save(upload{}, "売上データ"))           // 容量不足
	fmt.Println(safely(func() { panic("設定がない") })) // 中断しました: 設定がない
	n := 1
	defer fmt.Println("引数:", n) // n はこの行を通ったときの値
	defer func() { fmt.Println("関数の中:", n) }()
	n = 2
	// 関数の中: 2
	// 引数: 1
}
```

戻り値に `err` と名前を付けると、`return err` は「`err` に値を入れてから `defer` を実行し、その時点の `err` を返す」動きになります。書き込みでは、ディスク不足のような失敗が `Close` で初めて分かることがあります。`defer w.Close()` とだけ書くと、この失敗は捨てられます。`errors.Join` は `nil` を除いてエラーをまとめ、全部 `nil` なら `nil` を返します。

`recover` が `panic` を受け止められるのは、`defer` した関数の中だけです。`net/http` のサーバーも、1 件のリクエストの `panic` で全体が落ちないように同じ方法を使っています。

`defer` した呼び出しの引数は、その行を通ったときに計算されます。最後の値を使いたいときは、`func() { … }()` で包みます。

### close で全員に一斉に知らせる

> 待っている goroutine が何個あっても、1 回の `close` でまとめて起こす。

```go
package main

import (
	"fmt"
	"sync"
	"time"
)

func main() {
	stop := make(chan struct{}) // 値は送らず、閉じることだけに使う
	var wg sync.WaitGroup
	for range 10_000 {
		wg.Go(func() { // Go 1.25 以降。Add と Done をまとめて行う
			select {
			case <-stop:
			case <-time.After(time.Minute):
			}
		})
	}
	start := time.Now()
	close(stop)
	wg.Wait()
	fmt.Println(time.Since(start) < time.Second) // true
	v, ok := <-stop                              // 閉じたあとは、何度でもすぐに受け取れる
	fmt.Println(v, ok)                           // {} false
}
```

チャネルに送った値を受け取れるのは 1 つの goroutine だけですが、閉じたことは受信側の全員に伝わります。goroutine は数 KB のメモリから始まる軽い処理の単位なので、1 万個を待たせても 1 秒かからずに終わります。

`select` の中で変数に `nil` を入れると、その `case` を外せます。次の例は 2 本のチャネルを、両方が閉じるまで読みます。

```go
package main

import "fmt"

func send(values ...string) <-chan string {
	ch := make(chan string)
	go func() {
		defer close(ch) // 閉じるのは送る側
		for _, v := range values {
			ch <- v
		}
	}()
	return ch
}

func main() {
	logs, alerts := send("起動", "接続", "停止"), send("温度")
	count := 0
	for logs != nil || alerts != nil {
		select {
		case _, ok := <-logs:
			if !ok {
				logs = nil // 以後、この case は選ばれない
				continue
			}
			count++
		case _, ok := <-alerts:
			if !ok {
				alerts = nil
				continue
			}
			count++
		}
	}
	fmt.Println(count, "件") // 4 件
}
```

閉じたチャネルからの受信はいつでも成功するので、`logs = nil` を書かないと、ゼロ値を受け取り続けて空回りします。`nil` のチャネルは永久に待つだけなので、`select` では選ばれません。

閉じるのは送る側だけにします。閉じたあとに送ると `panic: send on closed channel`、2 回閉じると `panic: close of closed channel` です。

## 一歩進んだ記法

### nil なのに nil と等しくないエラー

> 失敗していないのに `err != nil` が成り立つ、インターフェースの罠を見抜く。

```go
package main

import (
	"errors"
	"fmt"
)

type FieldError struct{ Field string }

func (e *FieldError) Error() string { return e.Field + " が空です" }

func validate(name string) error {
	var found *FieldError
	if name == "" {
		found = &FieldError{"name"}
	}
	return found // 問題がなくても、*FieldError 型の nil を返してしまう
}

func main() {
	err := validate("Ann")
	fmt.Println(err == nil)         // false
	fmt.Printf("%T %v\n", err, err) // *main.FieldError <nil>

	var i, j any = 1, int64(1)
	fmt.Println(i == j) // false

	if fe, ok := errors.AsType[*FieldError](validate("")); ok { // Go 1.26 以降
		fmt.Println(fe.Field) // name
	}
}
```

インターフェースの変数は、中身の「型」と「値」の 2 つを持ちます。`== nil` が成り立つのは両方とも空のときだけです。`validate` は `error` を返すとき、型の欄に `*FieldError` を書き込むので、値が `nil` でも `nil` とは等しくなりません。直すには、変数を `var found error` にするか、問題がないときに `return nil` と書きます。`any` に入れた `1` と `int64(1)` が等しくないのも、型の欄が違うからです。

中身が `nil` のポインタでも型の欄を残すのは、そのポインタのメソッドを呼べるからです。

```go
package main

import "fmt"

type Dir struct {
	Size   int
	Parent *Dir
}

func (d *Dir) Depth() int {
	if d == nil { // レシーバが nil でも、メソッドは呼べる
		return 0
	}
	return d.Parent.Depth() + 1
}

func main() {
	root := &Dir{}
	fmt.Println((&Dir{Parent: &Dir{Parent: root}}).Depth(), root.Parent.Depth()) // 3 0
}
```

Go では、`nil` のポインタに対するメソッド呼び出し自体は失敗しません。`d.Size` のように中身を読んだときに初めて `panic` になるので、木やリストの端を `if d == nil` の 1 か所で受け止められます。

### append が元の配列に書き込むとき

> 切り出したスライスに足しただけで、別のスライスの中身が変わる理由を知る。

```go
package main

import "fmt"

func main() {
	args := []string{"go", "test", "-v", "./..."}
	base := args[:2]
	fmt.Println(len(base), cap(base)) // 2 4

	race := append(base, "-race")
	fmt.Println(race) // [go test -race]
	fmt.Println(args) // [go test -race ./...]（-v が消えた）

	args = []string{"go", "test", "-v", "./..."}
	base = args[:2:2] // 3 つ目の数で、容量も 2 までに区切る
	race = append(base, "-race")
	fmt.Println(args, cap(base)) // [go test -v ./...] 2
	fmt.Println(race)            // [go test -race]
}
```

スライスは「配列のどこを、何個（`len`）、何個まで伸ばせるか（`cap`）」を持つ小さな値です。`args[:2]` は長さが 2 でも、後ろの `-v` の場所まで伸ばせます。`append` は容量が残っていれば新しい配列を作らず、その場所に書き込みます。容量が足りないときだけ別の配列へ移るので、共有したままになるかどうかは容量しだいです。

`args[:2:2]` は `[開始:終了:容量の終わり]` という書き方で、容量を区切ります。次の `append` は必ず別の配列に写すので、元は変わりません。

受け取ったスライスの一部を返す関数や、1 つの土台から複数の引数リストを作る処理で使います。すぐに全体を写してよいなら `slices.Clone`、長さはそのままで容量だけ切り詰めるなら `slices.Clip` があります。

### for range に渡せる関数を書く

> 木構造のような自作のデータを、呼ぶ側では普通の `for` で回せるようにする。

```go
package main

import (
	"fmt"
	"iter"
	"strings"
)

type Node struct {
	Name     string
	Children []*Node
}

func (n *Node) All() iter.Seq2[int, *Node] { // Go 1.23 以降
	return func(yield func(int, *Node) bool) { n.walk(0, yield) }
}

func (n *Node) walk(depth int, yield func(int, *Node) bool) bool {
	if !yield(depth, n) { // false は、呼ぶ側が break した合図
		return false
	}
	for _, c := range n.Children {
		if !c.walk(depth+1, yield) {
			return false
		}
	}
	return true
}

func main() {
	root := &Node{"src", []*Node{{"cmd", []*Node{{"main.go", nil}}}, {"web", nil}, {"go.mod", nil}}}
	for depth, n := range root.All() {
		if n.Name == "web" {
			break
		}
		fmt.Println(strings.Repeat("  ", depth) + n.Name)
	}
	// src
	//   cmd
	//     main.go
}
```

`iter.Seq2[K, V]` は `func(yield func(K, V) bool)` という関数の型に付いた名前です。`for range` にこの関数を渡すと、コンパイラはループの本体を `yield` という関数に変えて渡します。`yield` を 1 回呼ぶことが、ループを 1 周することに当たります。再帰で木をたどりながら値を渡せるので、いったん全部をスライスに集める必要がありません。

`yield` の戻り値を見ずに呼び続けると、`break` したときに `panic: runtime error: range function continued iteration after function for loop body returned false` で止まります。`defer` で閉じる処理を `All` の中に書いておけば、`break` で抜けたときにも実行されます。

値が 1 つなら `iter.Seq[V]` です。`slices.Collect` や `slices.Sorted` にもそのまま渡せます。要素が少なく、すでにスライスになっているものは、スライスを返すほうが単純です。

### context で取り消しを末端まで届ける

> 要らなくなった処理を、何段も奥の呼び出しまでまとめて止める。

```go
package main

import (
	"context"
	"errors"
	"fmt"
	"sync"
	"time"
)

func query(ctx context.Context, host string, d time.Duration) (string, error) {
	select {
	case <-time.After(d): // 本来は db.QueryContext(ctx, …) のように ctx を渡していく
		return host, nil
	case <-ctx.Done():
		fmt.Printf("%s: %v（%v）\n", host, ctx.Err(), context.Cause(ctx))
		return "", ctx.Err()
	}
}

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), time.Second)
	defer cancel() // 早く終わったときも、タイマーを片付ける
	ctx, abort := context.WithCancelCause(ctx)

	first := make(chan string, 2)
	var wg sync.WaitGroup
	for host, d := range map[string]time.Duration{"東京": 20 * time.Millisecond, "大阪": time.Hour} {
		wg.Go(func() {
			if v, err := query(ctx, host, d); err == nil {
				first <- v
			}
		})
	}
	fmt.Println("採用:", <-first)
	abort(errors.New("先に答えが出た"))
	wg.Wait()
	// 採用: 東京
	// 大阪: context canceled（先に答えが出た）
}
```

goroutine を外から強制的に止める方法はありません。止まってほしいという合図を `context.Context` に載せ、第 1 引数で下の関数へ渡していき、受け取った側が `ctx.Done()` を見て自分で終わります。`net/http`、`database/sql`、`os/exec` は `ctx` を扱うので、リクエストの `r.Context()` を渡しておけば、利用者がページを閉じたときに、実行中の SQL にまで取り消しが届きます（SQL を途中で止められるかは、ドライバーによります）。

`ctx` は中身を書き換えられず、親から子を作って条件を重ねます。上の例の `ctx` は、1 秒の期限か `abort` のどちらか早いほうで終わります。`ctx.Err()` は `context.Canceled` か `context.DeadlineExceeded` のどちらかで、詳しい理由は `context.Cause` で取り出します。

`first` に容量を付けたのは、2 件ともほぼ同時に終わったときに、受け取られない側が送信で止まらないようにするためです。`cancel` を捨てると、`go vet` が `the cancel function returned by context.WithTimeout should be called, not discarded` と知らせます。

### ~ の付く制約とジェネリックなメソッド

> `int` を元にした自作の型でも、型の名前とメソッドを失わずに共通の処理へ渡す。

```go
package main

import "fmt"

type Yen int

func (y Yen) String() string { return fmt.Sprintf("%d円", int(y)) }

type Number interface{ ~int | ~float64 } // ~int は「int と、int を元に作った型」

func Sum[T Number](xs ...T) (total T) {
	for _, x := range xs {
		total += x
	}
	return total
}

type List[T any] []T

func (l List[T]) Map[U any](f func(T) U) List[U] { // Go 1.27 以降
	out := make(List[U], 0, len(l))
	for _, x := range l {
		out = append(out, f(x))
	}
	return out
}

func main() {
	fmt.Println(Sum(Yen(120), 80), Sum(1.5, 2)) // 200円 3.5

	items := List[string]{"茶", "菓子"}
	prices := items.Map(func(s string) Yen { return Yen(len(s) * 40) })
	fmt.Println(prices, Sum(prices...)) // [120円 240円] 360円
	fmt.Printf("%T\n", prices)          // main.List[main.Yen]
}
```

制約のインターフェースには、メソッドの代わりに型を `|` で並べられます。`~` がないと `int` そのものしか通らず、`Yen does not satisfy Number (possibly missing ~ for int in Number)` というエラーになります。`Sum` は受け取った型のまま返すので、合計にも `円` が付きます。

標準の `slices` パッケージにある `func Clone[S ~[]E, E any](s S) S` も同じ記法です。「`E` のスライスを元にした型 `S`」を受け取り、`[]E` ではなく `S` を返します。

メソッド自身が `[U any]` を持てるのは Go 1.27 からです。1.26 までは、`Map(items, f)` のような関数で書きます。インターフェースには書けず、`interface method must have no type parameters` というエラーになります。中でメソッドを呼ぶだけの処理なら、型引数を使わず普通のインターフェースで受け取ります。

## 小さな実装例

### 1,000 並列で応答時間を測る

> 待つ処理を 1,000 個並べ、サーバーがどれだけの速さで返せるかを調べる。

URL へ大量のリクエストを送り、1 秒あたりの件数と応答時間の分布を出すコマンドです。`main.go` として保存し、自分が管理するサーバーにだけ使います。

```go
package main

import (
	"flag"
	"fmt"
	"io"
	"net/http"
	"slices"
	"sync"
	"time"
)

type result struct {
	status int // 0 は、応答を受け取れなかったとき
	took   time.Duration
}

func main() {
	total := flag.Int("n", 10_000, "リクエストの総数")
	workers := flag.Int("c", 1_000, "同時に送る数")
	flag.Parse()
	*total, *workers = max(*total, 1), max(*workers, 1) // 0 以下は 1 にする（停止や panic を防ぐ）
	client := &http.Client{
		Timeout:   10 * time.Second,
		Transport: &http.Transport{MaxIdleConnsPerHost: *workers}, // 接続を使い回す
	}
	jobs, results := make(chan struct{}), make(chan result)
	var wg sync.WaitGroup
	for range *workers {
		wg.Go(func() {
			for range jobs {
				start, status := time.Now(), 0
				if res, err := client.Get(flag.Arg(0)); err == nil {
					io.Copy(io.Discard, res.Body)
					res.Body.Close()
					status = res.StatusCode
				}
				results <- result{status, time.Since(start)}
			}
		})
	}
	go func() {
		for range *total {
			jobs <- struct{}{}
		}
		close(jobs)
		wg.Wait()
		close(results)
	}()
	start, codes, times := time.Now(), map[int]int{}, []time.Duration{}
	for r := range results { // 集計するのはこの 1 か所だけ
		codes[r.status]++
		times = append(times, r.took)
	}
	fmt.Printf("%.0f 件/秒, 状態 %v\n", float64(len(times))/time.Since(start).Seconds(), codes)
	slices.Sort(times)
	for _, p := range []int{50, 95, 99} {
		fmt.Printf("%d%% が %v 以内\n", p, times[len(times)*p/100].Round(time.Millisecond))
	}
}
```

50 ミリ秒待ってから返すサーバーを手元で動かして測った結果です。数字は実行のたびに変わります。

```sh
go run main.go -n 200 -c 1 http://localhost:8080/
go run main.go http://localhost:8080/
```

```text
20 件/秒, 状態 map[200:200]
50% が 51ms 以内
95% が 53ms 以内
99% が 55ms 以内

10026 件/秒, 状態 map[200:10000]
50% が 73ms 以内
95% が 153ms 以内
99% が 200ms 以内
```

`client.Get` は応答が来るまで戻らない、普通の関数です。待っている間は Go のランタイムが OS のスレッドを別の goroutine に回すので、`await` のような印を付けずに並べられます。仕事は `jobs` で配り、結果は `results` に集め、`map` やスライスに触るのは `main` だけにしています。

`MaxIdleConnsPerHost` の既定値は 2 です。書かないと、使い終わった接続のほとんどが閉じられ、毎回つなぎ直します。

### 止まった先を避けるロードバランサー

> 複数のサーバーへ順番に振り分け、つながらない先は飛ばして次へ回す。

受け取ったリクエストを、引数に並べたサーバーへ順に渡すプロキシです。`main.go` として保存します。外部のパッケージは使いません。

```go
package main

import (
	"context"
	"log"
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"
	"os/signal"
	"sync/atomic"
	"time"
)

type balancer struct {
	targets []*url.URL
	next    atomic.Uint64
}

func (b *balancer) RoundTrip(req *http.Request) (res *http.Response, err error) {
	first := b.next.Add(1) // この 1 件の開始位置。再試行では、ここから順に次を選ぶ
	for i := range b.targets {
		t := b.targets[(first+uint64(i))%uint64(len(b.targets))]
		out := req.Clone(req.Context()) // 受け取った req は書き換えない約束
		out.URL.Scheme, out.URL.Host = t.Scheme, t.Host
		if res, err = http.DefaultTransport.RoundTrip(out); err == nil {
			log.Println(t.Host, req.Method, req.URL.Path, res.StatusCode)
			return res, nil
		}
		log.Println(t.Host, "へつながらない")
		if req.Method != http.MethodGet { // 二重に実行されると困るものは、送り直さない
			break
		}
	}
	return nil, err
}

func main() {
	b := &balancer{}
	for _, arg := range os.Args[1:] {
		u, err := url.Parse(arg)
		if err != nil {
			log.Fatal(err)
		}
		b.targets = append(b.targets, u)
	}
	proxy := &httputil.ReverseProxy{Rewrite: (*httputil.ProxyRequest).SetXForwarded, Transport: b}
	srv := &http.Server{Addr: "127.0.0.1:8000", Handler: proxy}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
	defer stop()
	go func() {
		if err := srv.ListenAndServe(); err != http.ErrServerClosed {
			log.Fatal(err)
		}
	}()
	<-ctx.Done() // Ctrl+C を待つ
	grace, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	log.Println("終了:", srv.Shutdown(grace)) // 新しい接続を断り、処理中の応答を待つ
}
```

3 台のうち `9002` 番を止めておき、`curl localhost:8000/a` を 3 回実行したときの記録です。

```sh
go run main.go http://127.0.0.1:9001 http://127.0.0.1:9002 http://127.0.0.1:9003
```

```text
2026/12/25 01:52:46 127.0.0.1:9002 へつながらない
2026/12/25 01:52:46 127.0.0.1:9003 GET /a 200
2026/12/25 01:52:46 127.0.0.1:9003 GET /a 200
2026/12/25 01:52:46 127.0.0.1:9001 GET /a 200
```

`httputil.ReverseProxy` は、本文の受け渡しやヘッダーの書き換えを受け持つ標準の部品です。実際に送る部分は `http.RoundTripper` という、メソッドが 1 つのインターフェースに分かれています。`RoundTrip` を持つ `balancer` を差し込むだけで、送り先の決め方を替えられます。

リクエストは 1 件ごとに別の goroutine で処理されるので、`next` を普通の整数にすると数え間違いが起きます。`atomic.Uint64` は、足して読むまでを割り込まれずに行います。`Shutdown` は処理中のリクエストが終わるのを待つので、3 秒かかる応答の途中で Ctrl+C を押しても、その応答は最後まで届きます。

### 画面ごと 1 ファイルになる受信箱

> HTML を実行ファイルに埋め込み、ほかの OS で動くものも手元で作る。

Webhook（ほかのサービスから届く通知）の中身を、ブラウザで確かめるための開発用サーバーです。`go mod init example.com/hook` を実行したフォルダーに、2 つのファイルを置きます。

```html
<!doctype html>
<meta charset="utf-8">
<meta http-equiv="refresh" content="3">
<title>受信 {{len .}} 件</title>
<style>pre { background: #f1f5f9; padding: 8px; }</style>
{{range .}}
  <h2>{{.At.Format "15:04:05"}} {{.Method}} {{.Path}}</h2>
  <pre>{{.Body}}</pre>
{{else}}
  <p>まだ届いていません。</p>
{{end}}
```

```go
package main

import (
	_ "embed"
	"html/template"
	"io"
	"log"
	"net/http"
	"sync"
	"time"
)

//go:embed index.html
var page string // ビルドのときに、ファイルの中身がここへ入る

var tmpl = template.Must(template.New("page").Parse(page))

type Hook struct {
	At                 time.Time
	Method, Path, Body string
}

type Inbox struct {
	mu    sync.Mutex
	hooks []Hook
}

func (in *Inbox) receive(w http.ResponseWriter, r *http.Request) {
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<20)) // 1 MB まで
	if err != nil {
		http.Error(w, err.Error(), http.StatusRequestEntityTooLarge)
		return
	}
	in.mu.Lock()
	defer in.mu.Unlock()
	in.hooks = append([]Hook{{time.Now(), r.Method, r.URL.Path, string(body)}}, in.hooks...)
	in.hooks = in.hooks[:min(len(in.hooks), 20)] // 新しい 20 件だけ残す
}

func (in *Inbox) show(w http.ResponseWriter, r *http.Request) {
	in.mu.Lock()
	defer in.mu.Unlock()
	if err := tmpl.Execute(w, in.hooks); err != nil {
		log.Println(err)
	}
}

func main() {
	var in Inbox
	http.HandleFunc("GET /{$}", in.show)
	http.HandleFunc("/hook/", in.receive)
	log.Println("http://localhost:9000")
	log.Fatal(http.ListenAndServe("127.0.0.1:9000", nil))
}
```

```sh
go run .
curl localhost:9000/hook/pay -d '{"id":1,"note":"<b>"}'   # http://localhost:9000 の画面に出る

CGO_ENABLED=0 GOOS=linux GOARCH=arm64 go build -o dist/hook-linux .
CGO_ENABLED=0 GOOS=windows GOARCH=arm64 go build -o dist/hook-windows.exe .
CGO_ENABLED=0 GOOS=darwin GOARCH=arm64 go build -o dist/hook-darwin .
file dist/hook-linux   # ELF 64-bit LSB executable, ARM aarch64, … statically linked, …
```

`//go:embed` は、直後の変数にファイルの中身を入れるコンパイラへの指示です。できあがる約 12 MB のファイル 1 つを置けば動き、HTML も Go の本体も配布先には要りません。フォルダーごと埋め込むときは、変数の型を `embed.FS` にします。

`html/template` は、値を埋め込む場所に合わせてエスケープします。上の `<b>` は `&lt;b&gt;` になり、届いた文字列が画面で HTML として動くことはありません。名前の似た `text/template` はエスケープをしないので、Web ページには使いません。

`//go:embed` の `//` の後ろに空白を入れると、ただのコメントになります。エラーは出ず、`page` は空文字列のままです。

## ライブラリと組み合わせる

### chi 5 で経路ごとに処理を重ねる

> 認証や記録を行う関数を、URL のまとまりごとに選んで付ける。

```sh
go get github.com/go-chi/chi/v5
```

```go
package main

import (
	"fmt"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
)

func requireToken(next http.Handler) http.Handler { // ミドルウェアは、包んで返すだけの関数
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Authorization") != "Bearer secret" { // 実際は環境変数などから読む
			http.Error(w, "権限がありません", http.StatusUnauthorized)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func show(w http.ResponseWriter, r *http.Request)   { fmt.Fprintln(w, "メモ", r.PathValue("id")) }
func remove(w http.ResponseWriter, r *http.Request) { fmt.Fprintln(w, "削除", r.PathValue("id")) }

func main() {
	r := chi.NewRouter()
	r.Use(middleware.Logger, middleware.Recoverer) // すべての経路に効く
	r.Route("/notes/{id}", func(r chi.Router) {
		r.Get("/", show)
		r.With(requireToken).Delete("/", remove) // この 1 つだけに足す
	})
	r.Handle("/files/*", http.StripPrefix("/files/", http.FileServer(http.Dir("static"))))
	http.ListenAndServe("127.0.0.1:8080", r)
}
```

```sh
curl localhost:8080/notes/7                # メモ 7
curl -X DELETE localhost:8080/notes/7      # 権限がありません
curl -X DELETE localhost:8080/notes/7 -H "Authorization: Bearer secret"   # 削除 7
```

標準の `net/http` でも、URL の振り分けまでは書けます。違いが出るのは処理を重ねる部分です。`main` の中は次のようになり、経路ごとに手で包みます。

```go
mux := http.NewServeMux()
mux.HandleFunc("GET /notes/{id}", show)
mux.Handle("DELETE /notes/{id}", requireToken(http.HandlerFunc(remove)))
http.ListenAndServe("127.0.0.1:8080", middleware.Logger(middleware.Recoverer(mux)))
```

[chi](/entries/chi/) は `http.Handler` だけでできているので、`show` や `requireToken` は標準のものと同じ形です。`http.FileServer` のような標準の部品もそのまま置け、あとで chi をやめても関数は書き直しません。上の `middleware.Logger` も、chi の部品を標準のルーターに付けた例です。[Gin](/entries/gin/) は代わりに `func(c *gin.Context)` という独自の形を使い、JSON の読み取りや入力の検査を `c` のメソッドにまとめています。

`r.Use` は、経路を登録する前に書きます。あとに書くと、起動時に `panic: chi: all middlewares must be defined before routes on a mux` で止まります。

### sqlc と pgx で SQL から関数を作る

> SQL を書くと、引数と戻り値に型の付いた Go の関数ができる。

```sh
go install github.com/sqlc-dev/sqlc/cmd/sqlc@latest
go mod init example.com/tools
```

テーブルの定義、使う SQL、sqlc の設定の 3 つを書きます。

```sql
-- schema.sql
CREATE TABLE tools (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  text NOT NULL UNIQUE,
  stars integer NOT NULL DEFAULT 0,
  note  text
);
```

```sql
-- query.sql
-- name: AddTool :one
INSERT INTO tools (name, stars) VALUES ($1, $2) RETURNING *;

-- name: PopularTools :many
SELECT name, stars FROM tools
WHERE stars >= @min_stars ORDER BY stars DESC;
```

```yaml
# sqlc.yaml
version: "2"
sql:
  - engine: postgresql
    schema: schema.sql
    queries: query.sql
    gen:
      go: { package: db, out: db, sql_package: pgx/v5 }
```

`sqlc generate` を実行すると `db` フォルダーに `AddTool` と `PopularTools` ができるので、`main.go` から呼びます。

```go
package main

import (
	"context"
	"fmt"
	"log"
	"os"

	"github.com/jackc/pgx/v5"

	"example.com/tools/db" // sqlc が作ったパッケージ
)

func main() {
	ctx := context.Background()
	conn, err := pgx.Connect(ctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatal(err)
	}
	defer conn.Close(ctx)
	q := db.New(conn)

	tool, err := q.AddTool(ctx, db.AddToolParams{Name: "hugo", Stars: 80_000})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(tool.ID, tool.Name, tool.Note.Valid) // 1 hugo false

	popular, err := q.PopularTools(ctx, 10_000)
	if err != nil {
		log.Fatal(err)
	}
	for _, t := range popular {
		fmt.Printf("%s %d\n", t.Name, t.Stars) // hugo 80000
	}
}
```

```sh
sqlc generate && go mod tidy
psql "$DATABASE_URL" -f schema.sql
go run .
```

sqlc は、実行時に働くライブラリではなく、Go のコードを書き出すコマンドです。標準の `database/sql` では、`rows.Next()` で回しながら `rows.Scan(&t.Name, &t.Stars)` と列の順に変数を並べます。数や順番を間違えても、動かすまで分かりません。sqlc はその部分を `schema.sql` と照らし合わせて作るので、`SELECT` の `stars` を `star` と書くと `query.sql:6:14: column "star" does not exist` と、生成の段階で止まります。

`note` のように `NULL` になりうる列は `pgtype.Text` 型になり、`Valid` で有無を確かめます。検索条件の数が実行時に変わる SQL は生成に向かないので、そこだけ [PostgreSQL](/entries/postgresql/) 用ドライバーの pgx を直接使います。

### Cobra でサブコマンドを作る

> `git commit` のような入れ子のコマンドを、ヘルプとシェル補完付きで組み立てる。

```sh
go get github.com/spf13/cobra
```

```go
package main

import (
	"fmt"
	"os"
	"strings"

	"github.com/spf13/cobra"
)

func main() {
	root := &cobra.Command{Use: "memo", Short: "1 行メモを残す", SilenceUsage: true}
	file := root.PersistentFlags().StringP("file", "f", "memo.txt", "保存先のファイル")

	add := &cobra.Command{
		Use:     "add <本文>",
		Short:   "メモを足す",
		Example: `  memo add "牛乳を買う" --tag 家事 --tag 急ぎ`,
		Args:    cobra.ExactArgs(1),
	}
	tags := add.Flags().StringSliceP("tag", "t", nil, "付けるタグ")
	add.RunE = func(cmd *cobra.Command, args []string) error { // 返したエラーは Cobra が表示する
		f, err := os.OpenFile(*file, os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o644)
		if err != nil {
			return err
		}
		defer f.Close()
		_, err = fmt.Fprintln(f, args[0], strings.Join(*tags, ","))
		return err
	}

	root.AddCommand(add)
	if root.Execute() != nil {
		os.Exit(1)
	}
}
```

```sh
go build -o memo .
./memo add "牛乳を買う" --tag 家事 -t 急ぎ   # memo.txt に「牛乳を買う 家事,急ぎ」が足される
./memo add x --tga y                         # Error: unknown flag: --tga
./memo ad x                                  # Error: unknown command "ad" for "memo"（続けて add を勧める）
```

```text
$ ./memo add --help
メモを足す

Usage:
  memo add <本文> [flags]

Examples:
  memo add "牛乳を買う" --tag 家事 --tag 急ぎ

Flags:
  -h, --help          help for add
  -t, --tag strings   付けるタグ

Global Flags:
  -f, --file string   保存先のファイル (default "memo.txt")
```

コマンドは `cobra.Command` という構造体の値で、`AddCommand` で木のようにつなぎます。標準の `flag` にはサブコマンドがなく、最初の引数より後ろに書いた `--tag` も読みません。Cobra はどちらも扱い、`memo completion zsh` のような補完用のコマンドも自動で足します。[Kubernetes](/entries/kubernetes/) の `kubectl` や [Hugo](/entries/hugo/) が Cobra で作られています。

`StringSliceP` は `--tag a,b` を 2 つのタグに分けます。カンマを含む値を受け取るなら `StringArrayP` にします。オプションが数個でサブコマンドもないなら、`flag` で足ります。

### errgroup で失敗したら全体を止める

> 並行に進めた処理のうち 1 つが失敗したら、残りを取り消して `error` を 1 つ返す。

```sh
go get golang.org/x/sync
```

```go
package main

import (
	"context"
	"fmt"
	"time"

	"golang.org/x/sync/errgroup"
)

func resize(ctx context.Context, name string) (string, error) {
	if name == "broken.png" {
		return "", fmt.Errorf("%s: 画像ではありません", name)
	}
	select {
	case <-time.After(50 * time.Millisecond): // 縮小にかかる時間の代わり
		return "small-" + name, nil
	case <-ctx.Done(): // ほかの 1 件が失敗した
		return "", ctx.Err()
	}
}

func resizeAll(ctx context.Context, names []string) ([]string, error) {
	g, ctx := errgroup.WithContext(ctx)
	g.SetLimit(2) // 同時に 2 件まで
	out := make([]string, len(names))
	for i, name := range names {
		g.Go(func() (err error) {
			out[i], err = resize(ctx, name) // 書く場所が別々なので、ロックは要らない
			return err
		})
	}
	return out, g.Wait() // 最初に起きたエラーを返す
}

func main() {
	fmt.Println(resizeAll(context.Background(), []string{"a.png", "b.png", "c.png"}))
	// [small-a.png small-b.png small-c.png] <nil>
	start := time.Now()
	_, err := resizeAll(context.Background(), []string{"a.png", "broken.png", "c.png", "d.png"})
	fmt.Println(err, time.Since(start) < 50*time.Millisecond)
	// broken.png: 画像ではありません true
}
```

標準の `sync.WaitGroup` は待つだけで、エラーは運びません。同じことを書くには、エラー用のチャネル、同時に動く数を抑えるチャネル、最初の失敗で `cancel` を呼ぶ処理を足します。errgroup は Go の開発チームが標準ライブラリの外で配っているパッケージで、この 3 つを `Go`、`SetLimit`、`WithContext` にまとめています。

結果を `out[i]` に書くと、終わった順に関係なく、渡した順に並びます。`append(out, …)` にすると、同じ変数を同時に書き換えるデータ競合になります。

取り消しが届くのは、`WithContext` が返した `ctx` を渡した処理だけです。この `ctx` は `Wait` が戻った時点で、成功していても取り消されます。続きの処理には、元の `ctx` を使います。
