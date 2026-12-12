---
intro: Go の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは package main を含む完全なプログラムなので、そのまま main.go に貼って go run で実行できます。
requires: Go 1.23 以降（range over int、slices / maps パッケージのイテレーター関数を使うため）
playground: https://go.dev/play/
resources:
  - { label: A Tour of Go（公式チュートリアル）, url: https://go.dev/tour/ }
  - { label: Effective Go, url: https://go.dev/doc/effective_go }
  - { label: 標準ライブラリリファレンス, url: https://pkg.go.dev/std }
---

### はじめの一歩

`main.go` を作って実行します。実行の入口は `main` パッケージの `main` 関数です。

```go
package main

import "fmt"

func main() {
	fmt.Println("Hello, World!")
	fmt.Printf("こんにちは、%s さん\n", "Gopher")
}
```

```sh
go run main.go     # コンパイルしてすぐ実行
go build main.go   # 実行ファイル main を作る
gofmt -w main.go   # 公式の書式に整形
```

ブロックは `{}` で囲み、文末の `;` は不要です。インデントはタブで、書式は `gofmt` に任せるのが Go の流儀です。

### 変数と基本の型

`:=` で宣言と代入を同時に行うと、型は右辺から推論されます。初期化しなかった変数には「ゼロ値」（`0`、`""`、`false`、`nil`）が入ります。

```go
package main

import "fmt"

func main() {
	var count int = 3   // 型を明示した宣言
	price := 1.5        // float64（:= は関数の中だけで使える）
	title := "Stacklas" // string
	isOK := true        // bool
	var zero int        // ゼロ値 0
	const maxSize = 100 // 定数

	fmt.Printf("%T %T %T %T\n", count, price, title, isOK) // int float64 string bool
	fmt.Println(zero, maxSize)                             // 0 100
	fmt.Println(7/2, 7.0/2, 7%2)                           // 3 3.5 1
	fmt.Println(float64(count) * price)                    // 4.5（型変換は常に明示する）
}
```

使っていない変数や import があるとコンパイルエラーになります。値を捨てたいときは `_` に代入します。

### 文字列とフォーマット

文字列は変更できないバイト列（UTF-8）です。操作は `strings` パッケージ、数値との変換は `strconv` パッケージを使います。

```go
package main

import (
	"fmt"
	"strconv"
	"strings"
)

func main() {
	lang := "golang"
	fmt.Printf("%s は %d 文字\n", strings.ToUpper(lang), len(lang)) // GOLANG は 6 文字
	s := fmt.Sprintf("%.2f|%5d|%v", 3.14159, 42, []int{1, 2})
	fmt.Println(s) // 3.14|   42|[1 2]

	fmt.Println(strings.Split("a,b,c", ","))                                 // [a b c]
	fmt.Println(strings.Join([]string{"x", "y", "z"}, "-"))                  // x-y-z
	fmt.Println(strings.Contains(lang, "lang"), strings.TrimSpace("  hi  ")) // true hi
	fmt.Println(lang[0:2], strings.Replace(lang, "go", "Go", 1))             // go Golang

	n, err := strconv.Atoi("42")
	fmt.Println(n+1, err, strconv.Itoa(7)+"!") // 43 <nil> 7!

	jp := "日本語"
	fmt.Println(len(jp), len([]rune(jp))) // 9 3（len はバイト数）
	for i, r := range jp {
		fmt.Print(i, ":", string(r), " ") // 0:日 3:本 6:語
	}
	fmt.Println()

	raw := `C:\path\to "そのまま"` // バッククォートはエスケープなしの生文字列
	fmt.Println(raw)
}
```

### 条件分岐とループ

ループは `for` だけです。`if` と `switch` には条件の前に短い初期化文を書けます。

```go
package main

import "fmt"

func main() {
	score := 72
	if score >= 80 {
		fmt.Println("A")
	} else if score >= 60 {
		fmt.Println("B")
	} else {
		fmt.Println("C")
	}

	if n := len("gopher"); n > 5 { // n はこの if の中だけで有効
		fmt.Println("長い名前:", n)
	}

	for i := 0; i < 3; i++ { // C 言語風
		fmt.Print(i, " ")
	}
	for i := range 3 { // Go 1.22 以降: 0, 1, 2
		fmt.Print(i, " ")
	}
	fmt.Println()

	n := 0
	for n < 3 { // while の代わり
		n++
	}

	for i, fruit := range []string{"apple", "banana"} {
		fmt.Println(i, fruit)
	}

	switch day := "sat"; day { // case の末尾で自動的に抜ける（break 不要）
	case "sat", "sun":
		fmt.Println("週末")
	default:
		fmt.Println("平日")
	}

	switch { // 条件だけを並べる書き方
	case score >= 60:
		fmt.Println("合格")
	default:
		fmt.Println("不合格")
	}
}
```

### 関数と複数の戻り値

型は名前の後ろに書きます。戻り値を複数返せるのが特徴で、「結果とエラー」の組で返すのが定石です。

```go
package main

import (
	"fmt"
	"strings"
)

func add(a, b int) int {
	return a + b
}

func divmod(a, b int) (int, int) { // 戻り値が 2 つ
	return a / b, a % b
}

func sum(nums ...int) int { // 可変長引数
	total := 0
	for _, n := range nums {
		total += n
	}
	return total
}

func counter() func() int { // 関数を返す（クロージャ）
	c := 0
	return func() int {
		c++
		return c
	}
}

func main() {
	q, r := divmod(17, 5)
	fmt.Println(add(1, 2), q, r) // 3 3 2

	nums := []int{1, 2, 3}
	fmt.Println(sum(4, 5), sum(nums...)) // 9 6

	next := counter()
	next()
	fmt.Println(next()) // 2

	shout := func(s string) string { return strings.ToUpper(s) + "!" } // 無名関数
	fmt.Println(shout("go"))                                           // GO!
}
```

### スライスとマップ

可変長の配列は「スライス」（`[]T`）、キーと値の組は「マップ」（`map[K]V`）です。並べ替えや検索は `slices` / `maps` パッケージが便利です。

```go
package main

import (
	"fmt"
	"maps"
	"slices"
)

func main() {
	nums := []int{3, 1, 2}
	nums = append(nums, 5) // append は新しいスライスを返すので代入し直す
	slices.Sort(nums)
	fmt.Println(nums, len(nums), nums[1:3])                      // [1 2 3 5] 4 [2 3]
	fmt.Println(slices.Contains(nums, 3), slices.Index(nums, 5)) // true 3

	buf := make([]string, 0, 10) // 長さ 0、容量 10 で確保
	buf = append(buf, "a", "b")
	fmt.Println(buf, cap(buf)) // [a b] 10

	ages := map[string]int{"Ann": 20, "Bob": 30}
	ages["Cid"] = 40
	delete(ages, "Bob")
	if age, ok := ages["Dan"]; !ok { // ok でキーの有無を判定
		fmt.Println("Dan は未登録", age) // Dan は未登録 0
	}
	for _, name := range slices.Sorted(maps.Keys(ages)) { // マップの順序は不定なので並べ替える
		fmt.Println(name, ages[name])
	}
}
```

スライスは元の配列を共有しています。`b := a[1:3]` の `b` を書き換えると `a` も変わる点に注意してください。独立したコピーが欲しいときは `slices.Clone` を使います。

### 構造体とメソッド

クラスはなく、構造体（`struct`）にメソッドを定義します。値を書き換えるメソッドはポインタレシーバ（`*T`）にします。

```go
package main

import "fmt"

type Tool struct {
	Name  string
	Stars int
	Tags  []string
}

func NewTool(name string) *Tool { // コンストラクタは New〇〇 という関数で書く慣習
	return &Tool{Name: name}
}

func (t Tool) Popular() bool { // 値レシーバ: 読むだけ
	return t.Stars >= 10_000
}

func (t *Tool) Star(n int) { // ポインタレシーバ: 中身を変更する
	t.Stars += n
}

type Package struct {
	Tool    // 埋め込み: Tool のフィールドとメソッドをそのまま使える
	Version string
}

func main() {
	t := NewTool("hugo")
	t.Star(80_000)
	fmt.Println(t.Name, t.Stars, t.Popular()) // hugo 80000 true
	fmt.Printf("%+v\n", *t)                   // {Name:hugo Stars:80000 Tags:[]}

	p := Package{Tool: Tool{Name: "cobra"}, Version: "1.9"}
	fmt.Println(p.Name, p.Version, p.Popular()) // cobra 1.9 false
}
```

名前の先頭が大文字ならパッケージの外から見える（公開）、小文字なら非公開です。フィールドにもメソッドにも同じルールが適用されます。

### インターフェース

インターフェースは「メソッドの集まり」です。`implements` の宣言は不要で、メソッドがそろっていれば自動的にそのインターフェースを満たします。

```go
package main

import (
	"fmt"
	"math"
)

type Shape interface {
	Area() float64
}

type Rect struct{ W, H float64 }
type Circle struct{ R float64 }

func (r Rect) Area() float64   { return r.W * r.H }
func (c Circle) Area() float64 { return math.Pi * c.R * c.R }

func (r Rect) String() string { // fmt.Stringer を満たすと Println の表示が変わる
	return fmt.Sprintf("Rect(%gx%g)", r.W, r.H)
}

func describe(v any) string { // any はどんな型でも受け取れる
	switch x := v.(type) { // 型スイッチ
	case int:
		return fmt.Sprintf("整数 %d", x)
	case Shape:
		return fmt.Sprintf("図形 面積 %.1f", x.Area())
	default:
		return "その他"
	}
}

func main() {
	shapes := []Shape{Rect{3, 4}, Circle{1}}
	for _, s := range shapes {
		fmt.Printf("%.2f\n", s.Area()) // 12.00 / 3.14
	}
	fmt.Println(Rect{2, 5})                        // Rect(2x5)
	fmt.Println(describe(42), describe(Circle{2})) // 整数 42 図形 面積 12.6

	if r, ok := shapes[0].(Rect); ok { // 型アサーション
		fmt.Println("幅は", r.W) // 幅は 3
	}
}
```

### エラー処理

例外はなく、エラーは戻り値の `error` で返します。呼び出し側は `if err != nil` で必ず確認します。

```go
package main

import (
	"errors"
	"fmt"
	"strconv"
)

var ErrOutOfRange = errors.New("範囲外のポート番号") // 比較用のエラー値

func parsePort(text string) (int, error) {
	port, err := strconv.Atoi(text)
	if err != nil {
		return 0, fmt.Errorf("数値ではありません %q: %w", text, err) // %w で元のエラーを包む
	}
	if port <= 0 || port >= 65536 {
		return 0, fmt.Errorf("%d: %w", port, ErrOutOfRange)
	}
	return port, nil
}

type ConfigError struct { // 独自のエラー型は Error() string を持てばよい
	Key string
}

func (e *ConfigError) Error() string { return "設定がありません: " + e.Key }

func load(key string) error {
	return &ConfigError{Key: key}
}

func main() {
	if _, err := parsePort("http"); err != nil {
		fmt.Println("エラー:", err)
	}

	_, err := parsePort("70000")
	fmt.Println(errors.Is(err, ErrOutOfRange)) // true（包まれていても判定できる）

	var ce *ConfigError
	if err := load("PORT"); errors.As(err, &ce) { // 型でエラーを取り出す
		fmt.Println("足りないキー:", ce.Key) // 足りないキー: PORT
	}
}
```

### defer で後片付け

`defer` を付けた呼び出しは、関数を抜けるときに実行されます。ファイルを閉じる、ロックを外すといった後片付けを、確保した直後に書いておけます。

```go
package main

import (
	"fmt"
	"os"
)

func writeNote(path string) error {
	f, err := os.Create(path)
	if err != nil {
		return err
	}
	defer f.Close() // return のあとで必ず閉じられる

	_, err = f.WriteString("メモ\n")
	return err
}

func main() {
	for i := range 3 {
		defer fmt.Println("defer", i) // 後に登録したものから順に実行: 2, 1, 0
	}

	if err := writeNote(os.TempDir() + "/note.txt"); err != nil {
		fmt.Println(err)
	}

	defer func() {
		if r := recover(); r != nil { // panic を受け止めて処理を続ける
			fmt.Println("回復:", r)
		}
	}()
	panic("想定外の状態") // 通常のエラーには使わず、本当に続行できないときだけ
}
```

### goroutine とチャネル

関数呼び出しの前に `go` を付けると、goroutine（軽量スレッド）として並行に動きます。goroutine 同士のデータの受け渡しにはチャネル（`chan`）を使います。

```go
package main

import (
	"fmt"
	"sync"
	"time"
)

func fetch(name string, results chan<- string) {
	time.Sleep(100 * time.Millisecond) // 時間のかかる処理のつもり
	results <- name + " 完了"            // チャネルに送信
}

func main() {
	names := []string{"A", "B", "C"}
	results := make(chan string, len(names))

	var wg sync.WaitGroup
	for _, n := range names {
		wg.Add(1)
		go func() {
			defer wg.Done()
			fetch(n, results)
		}()
	}
	wg.Wait()      // 全員が終わるのを待つ（約 0.1 秒）
	close(results) // もう送らないので閉じる

	for r := range results { // 閉じられるまで受信
		fmt.Println(r)
	}

	timeout := time.After(50 * time.Millisecond)
	slow := make(chan string)
	select { // 先に準備できたほうを実行
	case v := <-slow:
		fmt.Println(v)
	case <-timeout:
		fmt.Println("タイムアウト")
	}
}
```

複数の goroutine から同じ変数を書き換えるときは `sync.Mutex` で守るか、チャネル経由で受け渡します。`go run -race` でデータ競合を検出できます。

### ジェネリクス

Go 1.18 から型パラメータ（`[T any]`）が使えます。`cmp.Ordered` のような制約で、使える型を絞り込みます。

```go
package main

import (
	"cmp"
	"fmt"
	"strconv"
)

func Map[T, U any](xs []T, f func(T) U) []U {
	out := make([]U, 0, len(xs))
	for _, x := range xs {
		out = append(out, f(x))
	}
	return out
}

func Max[T cmp.Ordered](a, b T) T { // < で比べられる型だけ
	if a > b {
		return a
	}
	return b
}

type Stack[T any] struct {
	items []T
}

func (s *Stack[T]) Push(v T) { s.items = append(s.items, v) }

func (s *Stack[T]) Pop() (T, bool) {
	var zero T
	if len(s.items) == 0 {
		return zero, false
	}
	v := s.items[len(s.items)-1]
	s.items = s.items[:len(s.items)-1]
	return v, true
}

func main() {
	fmt.Println(Map([]int{1, 2, 3}, strconv.Itoa)) // [1 2 3]（string のスライス）
	fmt.Println(Max(3, 7), Max("go", "rust"))      // 7 rust

	var s Stack[string]
	s.Push("a")
	s.Push("b")
	v, _ := s.Pop()
	fmt.Println(v) // b
}
```

### パッケージとモジュール

1 つのディレクトリが 1 つのパッケージです。プロジェクト全体は `go.mod` を持つ「モジュール」として管理します。

```sh
mkdir hello && cd hello
go mod init example.com/hello   # go.mod を作る
mkdir greet                     # greet パッケージ用のディレクトリ
```

```go
// greet/greet.go
package greet

import "strings"

// Hello は大文字で始まるので外から呼べる
func Hello(name string) string {
	return "こんにちは、" + capitalize(name)
}

func capitalize(s string) string { // 小文字なのでパッケージ内専用
	return strings.ToUpper(s[:1]) + s[1:]
}
```

```go
// main.go
package main

import (
	"fmt"

	"example.com/hello/greet" // モジュール名 + ディレクトリ
)

func main() {
	fmt.Println(greet.Hello("gopher")) // こんにちは、Gopher
}
```

外部パッケージは `go get` で追加し、`go mod tidy` で go.mod を整理します。コマンドの一覧はこのページのチートシートを参照してください。

### よく使う標準ライブラリ

```go
package main

import (
	"bufio"
	"encoding/json"
	"fmt"
	"os"
	"strings"
	"time"
)

type User struct {
	Name  string   `json:"name"` // 構造体タグで JSON のキー名を指定
	Age   int      `json:"age"`
	Email string   `json:"email,omitempty"` // 空なら出力しない
	Tags  []string `json:"tags"`
}

func main() {
	b, _ := json.Marshal(User{Name: "Ann", Age: 20, Tags: []string{"go"}})
	fmt.Println(string(b)) // {"name":"Ann","age":20,"tags":["go"]}

	var u User
	if err := json.Unmarshal([]byte(`{"name":"Bob","age":30}`), &u); err == nil {
		fmt.Println(u.Name, u.Age) // Bob 30
	}

	now := time.Now()
	fmt.Println(now.Format("2006-01-02 15:04"), now.Add(7*24*time.Hour).Weekday()) // 書式は 2006-01-02 15:04:05 という日時で表す

	sc := bufio.NewScanner(strings.NewReader("1 行目\n2 行目")) // os.Stdin を渡せば標準入力を 1 行ずつ読める
	for sc.Scan() {
		fmt.Println(sc.Text())
	}

	data, err := os.ReadFile("go.mod") // ファイルを丸ごと読む
	if err != nil {
		fmt.Fprintln(os.Stderr, "読めません:", err)
		return
	}
	fmt.Println(len(data), "バイト")
}
```

HTTP サーバーも `net/http` だけで書けます。

```go
package main

import (
	"fmt"
	"net/http"
)

func main() {
	http.HandleFunc("GET /hello/{name}", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintf(w, "こんにちは、%s さん\n", r.PathValue("name")) // Go 1.22 以降のパターン
	})
	http.ListenAndServe(":8080", nil) // http://localhost:8080/hello/gopher
}
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を表示する関数 `topWords(text string, n int)` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```go
package main

import (
	"cmp"
	"fmt"
	"slices"
	"strings"
	"unicode"
)

type WordCount struct {
	Word  string
	Count int
}

func topWords(text string, n int) []WordCount {
	words := strings.FieldsFunc(strings.ToLower(text), func(r rune) bool {
		return !unicode.IsLetter(r) && r != '\''
	})

	counts := map[string]int{}
	for _, w := range words {
		counts[w]++
	}

	result := make([]WordCount, 0, len(counts))
	for w, c := range counts {
		result = append(result, WordCount{w, c})
	}
	slices.SortFunc(result, func(a, b WordCount) int {
		if c := cmp.Compare(b.Count, a.Count); c != 0 { // 回数の多い順
			return c
		}
		return cmp.Compare(a.Word, b.Word) // 同数なら辞書順
	})
	return result[:min(n, len(result))]
}

func main() {
	fmt.Println(topWords("The cat and the hat. The END and the start", 3))
	// [{the 4} {and 2} {cat 1}]
}
```

</details>
