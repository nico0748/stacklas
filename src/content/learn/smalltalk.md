---
intro: Smalltalk の基本文法を、現在もっとも活発に開発されている実装 Pharo を使って上から順に読めるようにまとめています。Smalltalk は「すべてがオブジェクトで、処理はすべてメッセージ送信」という考え方を徹底した言語で、if やループも構文ではなくメッセージです。コードは Pharo の Playground に貼り、範囲を選んで Do it（Ctrl+D）や Print it（Ctrl+P）で実行できます。
requires: Pharo 12 以降（クラス定義に fluid 形式の Object << #Name を使うため。動作確認の対象は Pharo 14）
resources:
  - { label: Pharo MOOC（無料のオンライン講座）, url: https://mooc.pharo.org/ }
  - { label: Pharo by Example ほか公式書籍, url: https://books.pharo.org/ }
  - { label: Pharo ドキュメント, url: https://pharo.org/documentation }
---

### はじめの一歩

Pharo は公式サイトから Pharo Launcher を入れ、そこから最新の「イメージ」（オブジェクトをまるごと保存したファイル）を作って起動します。開発は Pharo 自身の画面の中で行い、Playground（Ctrl+O, W）でコードを試します。

```smalltalk
Transcript show: 'Hello, World!'; cr.
Transcript open.
3 + 4.
'pharo' asUppercase.
```

1 行目を選んで Do it（Ctrl+D）すると Transcript（出力用のウィンドウ）に文字が表示されます。`3 + 4.` を選んで Print it（Ctrl+P）すると、その場に `7` と結果が挿入されます。文の区切りはピリオド `.`、コメントは `"..."`（ダブルクォート）、文字列は `'...'`（シングルクォート）です。Pharo 内蔵のチュートリアルは `ProfStef go.` で始められます。

コマンドラインからも実行できます。

```sh
./pharo Pharo.image eval "3 + 4"     # 7
./pharo Pharo.image st --quit script.st   # ファイルのコードを実行して終了
```

### メッセージ送信の基本

Smalltalk の式は「受け手 メッセージ」の形です。メッセージには 3 種類あり、優先順位は単項 → 二項 → キーワードの順です。同じ種類どうしは左から順に評価されるため、算術演算子にも優先順位がない点に注意します。

```smalltalk
'hello' size.               "5（単項メッセージ: 引数なし）"
3 + 4.                      "7（二項メッセージ: 記号 1 つと引数 1 つ）"
10 between: 1 and: 20.      "true（キーワードメッセージ: between:and: に引数 2 つ）"

3 + 4 * 2.                  "14（左から順に (3 + 4) * 2）"
3 + (4 * 2).                "11（括弧で順序を指定）"
2 raisedTo: 3 + 1.          "16（二項の 3 + 1 が先）"
#(3 1 2) asSortedCollection first.   "1（単項は左から順に）"
```

キーワードメッセージのセレクター（メッセージ名）は、`between:and:` のように引数ごとのキーワードをつなげたものです。

### 変数と基本のオブジェクト

一時変数は `| 名前 |` で宣言し、`:=` で代入します。型宣言はなく、数値・文字・真偽値も含めてすべてがオブジェクトです。

```smalltalk
| count price name |
count := 3.
price := 1.5.
name := 'Pharo'.

count class.                "SmallInteger"
(2 raisedTo: 100) class.    "LargePositiveInteger（桁数の上限なし）"
7 / 2.                      "(7/2)（整数の割り算は分数になる）"
(7 / 2) asFloat.            "3.5"
7 // 2.                     "3（商）"
7 \\ 2.                     "1（余り）"
(1/3) + (1/6).              "(1/2)"
$a class.                   "Character（文字は $ を付ける）"
#apple class.               "ByteSymbol（シンボルは # を付ける）"
nil isNil.                  "true"
42 printString.             "'42'（文字列に変換）"
'42' asNumber + 1.          "43"
```

`true`・`false`・`nil`・`self`・`super` は予約語で、`nil` は「値がない」ことを表すオブジェクトです。

### 文字列の操作

文字列の連結は `,`（カンマ）メッセージです。`format:` で値を埋め込めます。

```smalltalk
| lang |
lang := 'pharo'.
lang asUppercase.                         "'PHARO'"
lang size.                                "5"
lang , '!'.                               "'pharo!'"
lang reversed.                            "'orahp'"
lang first.                               "$p"
lang includesSubstring: 'har'.            "true"
lang beginsWith: 'ph'.                    "true"
lang copyReplaceAll: 'ph' with: 'F'.      "'Faro'"
'a,b,c' substrings: ','.                  "#('a' 'b' 'c')"
', ' join: #('x' 'y' 'z').                "'x, y, z'"
'  hi  ' trimBoth.                        "'hi'"
'{1} は {2} 歳' format: {'Alice'. 31}.     "'Alice は 31 歳'"
```

`#apple` のようなシンボルは、同じ綴りなら必ず同一のオブジェクトになる文字列で、メッセージ名や辞書のキーに使われます。

### ブロック（クロージャ）

`[ ... ]` はブロックと呼ばれる無名関数のオブジェクトです。引数は `:x` のように書き、`value` / `value:` メッセージで実行します。最後の式の値が戻り値になります。

```smalltalk
| square add counter n |
square := [ :x | x * x ].
square value: 4.                  "16"

add := [ :a :b | a + b ].
add value: 1 value: 2.            "3"

n := 0.
counter := [ n := n + 1 ].        "外側の変数 n を捕まえる（クロージャ）"
counter value; value.
n.                                "2"
```

次に説明する条件分岐やループも、ブロックを引数に取るメッセージとして実現されています。

### 条件分岐

`ifTrue:ifFalse:` は真偽値オブジェクトに送るメッセージで、`true` は 1 つ目のブロックを、`false` は 2 つ目のブロックを実行します。

```smalltalk
| score grade email |
score := 72.
grade := score >= 80
	ifTrue: [ 'A' ]
	ifFalse: [ score >= 60 ifTrue: [ 'B' ] ifFalse: [ 'C' ] ].
grade.                                     "'B'"

(score > 50 and: [ score < 90 ]) ifTrue: [ Transcript show: '中間'; cr ].

email := nil.
email ifNil: [ '未登録' ] ifNotNil: [ :v | v ].   "'未登録'"
```

`and:` / `or:` は引数をブロックで渡すことで、必要なときだけ評価する短絡評価になります。

### ループ

繰り返しも数値・ブロック・コレクションへのメッセージで書きます。

```smalltalk
| n |
1 to: 3 do: [ :i | Transcript show: i printString; show: ' ' ].   "1 2 3"
Transcript cr.

3 timesRepeat: [ Transcript show: 'やあ ' ].

n := 0.
[ n < 3 ] whileTrue: [ n := n + 1 ].
n.                                                                 "3"

#('apple' 'banana') withIndexDo: [ :fruit :i |
	Transcript show: i printString , ': ' , fruit; cr ].           "1: apple / 2: banana"
```

`ifTrue:` や `to:do:` はコンパイラが最適化するので、メッセージで書いても速度は落ちません。

### コレクション

`#( ... )` はリテラル配列（中身は定数のみ）、`{ ... }` は式を評価して作る配列です。`collect:`（変換）・`select:`（絞り込み）・`inject:into:`（畳み込み）などのメッセージでデータを処理します。

```smalltalk
| nums list prices |
nums := #(3 1 4 1 5).
nums size.                                     "5"
nums first.                                    "3（添字は 1 から）"
nums sorted.                                   "#(1 1 3 4 5)"
nums collect: [ :x | x * 10 ].                 "#(30 10 40 10 50)"
nums select: [ :x | x > 2 ].                   "#(3 4 5)"
nums detect: [ :x | x > 3 ] ifNone: [ nil ].   "4"
nums inject: 0 into: [ :sum :x | sum + x ].    "14"
nums asSet size.                               "4（重複を除く）"
{ 1 + 1. 'two'. #three }.                      "#(2 'two' #three)（式を評価してから配列にする）"
(1 to: 5) asArray.                             "#(1 2 3 4 5)"

list := OrderedCollection new.                 "可変長のリスト"
list add: 10; add: 20.
list removeFirst.                              "10"

prices := Dictionary new.
prices at: #apple put: 120; at: #kiwi put: 80.
prices at: #apple.                             "120"
prices at: #grape ifAbsent: [ 0 ].             "0"
prices keysAndValuesDo: [ :k :v |
	Transcript show: k , ': ' , v printString; cr ].
```

### カスケードと yourself

`;`（カスケード）は、直前と同じ受け手に続けてメッセージを送る書き方です。カスケード全体の値は最後のメッセージの戻り値になるため、受け手そのものが欲しいときは最後に `yourself` を送ります。

```smalltalk
| list |
list := OrderedCollection new
	add: 1;
	add: 2;
	add: 3;
	yourself.
list.                                  "an OrderedCollection(1 2 3)"

(OrderedCollection new add: 1; add: 2).   "2（yourself がないと最後の add: の戻り値）"
```

### クラスとメソッド

クラスはシステムブラウザ（Ctrl+O, B）で定義します。Pharo 12 以降は次の fluid 形式でクラスを定義し、保存（Accept）すると作られます。

```smalltalk
Object << #Counter
	slots: { #count };
	package: 'MyApp'
```

メソッドはブラウザでクラスを選んで本体を書き、保存します。ここでは Pharo のソースファイル形式（Tonel）に合わせて「クラス名 >> セレクター [ 本体 ]」の形で示します。`^` は値を返す記号で、インスタンス変数（slot）は外から直接は触れません。

```smalltalk
Counter >> initialize [
	super initialize.
	count := 0
]

Counter >> count [
	^ count
]

Counter >> increment [
	count := count + 1
]

Counter >> incrementBy: n [
	count := count + n
]

Counter >> printOn: aStream [
	aStream nextPutAll: 'Counter('; print: count; nextPutAll: ')'
]

Counter class >> startingAt: n [
	"クラス側のメソッド（インスタンスの作り方を用意する）"
	^ self new incrementBy: n; yourself
]
```

```smalltalk
| c |
c := Counter new.                "new は自動で initialize を呼ぶ"
c increment; incrementBy: 5.
c count.                         "6"
c printString.                   "'Counter(6)'"
(Counter startingAt: 10) count.  "10"
```

### 継承とポリモーフィズム

`親クラス << #子クラス` で継承します。同じメッセージに対して、受け手のクラスごとに異なるメソッドが実行されます。

```smalltalk
Object << #Shape
	package: 'MyApp'

Shape << #Circle
	slots: { #radius };
	package: 'MyApp'

Shape << #Rect
	slots: { #width . #height };
	package: 'MyApp'
```

```smalltalk
Shape >> area [
	^ self subclassResponsibility        "サブクラスで必ず実装する"
]

Shape >> describe [
	^ self class name , ' の面積: ' , self area printString
]

Circle class >> radius: r [
	^ self new setRadius: r
]

Circle >> setRadius: r [
	radius := r
]

Circle >> area [
	^ radius squared * Float pi
]

Rect class >> width: w height: h [
	^ self new setWidth: w height: h
]

Rect >> setWidth: w height: h [
	width := w.
	height := h
]

Rect >> area [
	^ width * height
]
```

```smalltalk
(Rect width: 2 height: 3) describe.     "#'Rect の面積: 6'（クラス名がシンボルなので、結果もシンボル）"
(Circle radius: 1) area.                "3.141592653589793"
(Rect width: 2 height: 3) isKindOf: Shape.   "true"
3 respondsTo: #printString.             "true"
```

### 例外処理

例外は `signal:` で発生させ、ブロックに `on:do:` を送って受け止めます。ハンドラーブロックの値が `on:do:` 全体の値になります。`ensure:` のブロックは必ず実行されます。

```smalltalk
| parsePort result |
parsePort := [ :text |
	| port |
	port := text asInteger.
	port ifNil: [ Error signal: '数値ではありません: ' , text ].
	(port between: 1 and: 65535)
		ifFalse: [ Error signal: '範囲外のポート番号: ' , port printString ].
	port ].

result := [ parsePort value: 'http' ]
	on: Error
	do: [ :e |
		Transcript show: 'エラー: ' , e messageText; cr.   "エラー: 数値ではありません: http"
		-1 ].
result.                                                   "-1"

[ parsePort value: '8080' ] ensure: [ Transcript show: 'チェック終了'; cr ].
```

独自の例外は `Error << #ValidationError package: 'MyApp'` のように `Error` を継承して作り、`on: ValidationError do:` で区別して受け止めます。ハンドラーの中では `e return: 値`、`e retry`、`e pass`（外側へ渡す）なども使えます。

### テストとパッケージ管理

テストは `TestCase` を継承したクラスに `test` で始まるメソッドを書き、ブラウザのアイコンや Test Runner から実行します。

```smalltalk
TestCase << #CounterTest
	package: 'MyApp-Tests'
```

```smalltalk
CounterTest >> testIncrement [
	| c |
	c := Counter new.
	c increment; increment.
	self assert: c count equals: 2
]
```

コードはパッケージ単位で Iceberg（Pharo 内蔵の Git クライアント）から Git リポジトリに保存します。他のプロジェクトのライブラリは Metacello で読み込みます。

```smalltalk
Metacello new
	repository: 'github://svenvc/NeoJSON/repository';
	baseline: 'NeoJSON';
	load.
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を Transcript に表示してみましょう。大文字・小文字は区別せず、同数の場合はアルファベット順にします。

<details>
<summary>解答例</summary>

```smalltalk
| text counts ranked |
text := 'The cat and the hat. The END and the start'.
counts := Dictionary new.
(text asLowercase substrings: ' .,') do: [ :w |
	counts at: w put: (counts at: w ifAbsent: [ 0 ]) + 1 ].

ranked := counts associations asSortedCollection: [ :a :b |
	a value > b value or: [ a value = b value and: [ a key <= b key ] ] ].

(ranked asArray first: 3) do: [ :each |
	Transcript show: each key , ' ' , each value printString; cr ].
"the 4 / and 2 / cat 1"
```

</details>
