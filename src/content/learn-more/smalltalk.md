---
can:
  - { text: 動いているプログラムを止めずに、オブジェクトの形やメソッドを変えられる, see: 動いているオブジェクトの形を変える }
  - { text: 言語にない制御構文を、普通のメソッドとして自分で足せる, see: 制御構文をメソッドとして足す }
  - { text: 出来事が時間順に起きる現場を、待ち行列のシミュレーションとして動かせる, see: レジの待ち時間をシミュレーションする }
  - { text: 開発環境と同じ部品を使って、クラスを読むための自分用の窓を作れる, see: Spec 2 で小さなクラスブラウザを作る }
  - { text: 動かしたまま URL を増やせる JSON の API サーバーを書ける, see: Teapot で在庫の API を作る }
note: 方言は Pharo 14 です。「Object << #名前」のクラスと「クラス >> 名前 [ … ]」のメソッドはシステムブラウザで保存し、残りは Playground で変数を宣言せずに実行します。
checked: Pharo 11 ですべてのコードを実行（Teapot は GitHub のソースから読み込み、Metacello の行は未実行）。Pharo 14 は入手できず、使っているクラスとメソッドがあることを 14.0 のソースで確認
---

## この言語ならではの書き方

### ブロックの ^ は外のメソッドを終わらせる

> 繰り返しの途中で答えが見つかったら、その場でメソッドごと抜ける。

```smalltalk
Object << #LinkChecker
	package: 'MyApp'

LinkChecker >> firstBrokenIn: urls [
	urls do: [ :url |
		(url beginsWith: 'https://') ifFalse: [ ^ url ] ].
	^ nil
]

LinkChecker >> later [
	^ [ ^ 1 ]
]
```

```smalltalk
LinkChecker new firstBrokenIn: #('https://a.example' 'ftp://b.example').   "'ftp://b.example'"
LinkChecker new later value.                     "BlockCannotReturn という例外"
```

`do:` も `ifFalse:` も、ブロックを受け取る普通のメソッドです。それでも `^ url` は、2 重のブロックと `do:` を飛び越えて `firstBrokenIn:` の答えになります。ブロックの中の `^` は、ブロックではなく、それを書いたメソッドから戻るという意味だからです。JavaScript の `forEach` に渡した関数の `return` は、その関数を終えるだけで、繰り返しは続きます。

ブロックだけの値は `^` を付けず、最後の式で返します。`later` のように `^` 入りのブロックを外へ渡すと、戻る先のメソッドがもう終わっているので例外になります。変数に入れて使い回すブロックには `^` を書きません。

### 制御構文をメソッドとして足す

> 「失敗したら 5 回までやり直す」を、`ifTrue:` や `whileTrue:` と同じ形で書けるようにする。

```smalltalk
BlockClosure >> retry: times [
	1 to: times - 1 do: [ :i |
		[ ^ self value ]
			on: Error
			do: [ :e | Transcript show: i printString , ' 回目: ' , e messageText; cr ] ].
	^ self value
]
```

```smalltalk
n := 0.
[ n := n + 1.
  n < 3 ifTrue: [ Error signal: '503' ].
  'OK ' , n printString ] retry: 5.          "'OK 3'"
"1 回目: 503
2 回目: 503"
```

`BlockClosure` はブロックのクラスです。ここにメソッドを足すと、イメージの中のすべてのブロックが `retry:` を受け取れます。`self value` が受け手のブロックを実行し、成功すれば `^` で `retry:` ごと抜けます。最後の 1 回は `on:do:` で包まないので、それも失敗したら例外が呼び出し側へ届きます。

`ifTrue:` も特別な構文ではなく、`True` クラスと `False` クラスに 1 つずつあるメソッドです。`True >> ifTrue:` の中身は `^ alternativeBlock value` の 1 行です。よく使うので、ふだんはコンパイラが呼び出しごと展開します。

標準のクラスに足すときは、プロトコル（メソッドの分類）を `*MyApp` のように「* とパッケージ名」にします。普通の分類に入れると、メソッドは標準のパッケージの一部になり、自分のリポジトリには保存されません。

### システム全体に質問する

> 「このメソッドを使っている場所はどこか」を、検索ツールではなく式で調べる。

```smalltalk
Object << #Cart
	slots: { #prices };
	package: 'Shop'

Cart >> prices: aCollection [
	prices := aCollection
]

Cart >> total [
	^ prices inject: 0 into: [ :sum :each | sum + each ]
]

Cart >> oldTotal [
	^ prices sum
]

Cart >> receipt [
	^ '合計 {1} 円' format: { self total }
]
```

```smalltalk
Cart selectors sorted.                "#(#oldTotal #prices: #receipt #total)"
(Cart >> #total) sourceCode.          "メソッドのソースが文字列で返る"
#total senders.                       "Cart>>#receipt を含む、total を使うメソッドの一覧"
(Cart selectors sorted
	select: [ :each | each senders isEmpty ]).   "#(#oldTotal #prices: #receipt)"
```

クラスもメソッドもイメージの中にあるオブジェクトなので、コレクションと同じ `select:` で調べられます。最後の式は、どこからも送られていないメッセージを探しています。`oldTotal` のような消し忘れが見つかりますが、`receipt` のように Playground からだけ使う入口も混ざります。

`senders` は同じ名前のメッセージをすべて数え、受け手のクラスは見ません。`#add: senders size` は、Pharo 11 では 2925 でした。`(Set >> #add:) sourceCode` のように、標準ライブラリの中身も同じ書き方で読めます。

### 動いているオブジェクトの形を変える

> 作り直さずに、いま使っているオブジェクトへ変数とメソッドを足す。

システムブラウザでクラスを保存し、Playground でオブジェクトを 1 つ作ります。

```smalltalk
Object << #Track
	slots: { #title };
	package: 'Music'

Track >> title: aString [
	title := aString
]
```

```smalltalk
track := Track new title: 'Intro'; yourself.
```

Playground を開いたまま、クラスの定義を書き換えてメソッドを足します。`| track |` と宣言してしまうと、`track` はその 1 回の実行で消え、次の `track play` が `nil` への送信になります。

```smalltalk
Object << #Track
	slots: { #title . #plays };
	package: 'Music'

Track >> play [
	plays := (plays ifNil: [ 0 ]) + 1.
	^ title , ' ' , plays printString , ' 回目'
]
```

```smalltalk
track play.      "'Intro 1 回目'"
track play.      "'Intro 2 回目'"
```

クラスを保存すると、すでにあるインスタンスも新しい形に置き換わります。足した変数は `nil` で始まり、`title` の値は残ります。`initialize` は動き直さないので、`play` では `ifNil:` で最初の値を補っています。

存在しないメッセージを送ると、デバッガーが開きます。「Create」でその場にメソッドを作り、「Proceed」で止まった所から続けられるので、テストを先に動かし、足りないメソッドをデバッガーの中で書いていく進め方ができます。

オブジェクトは、イメージ（オブジェクトをまるごと保存したファイル）を保存すれば残ります。次の 2 つ目のコマンドは、1 つ目が入れた値を読みます。

```sh
./pharo Pharo.image eval --save "Smalltalk at: #Visits put: 1"
./pharo Pharo.image eval "Smalltalk at: #Visits"     # 1
```

イメージには、試しに作ったものも壊れた状態もそのまま入ります。コードは Iceberg で Git に置き、イメージは作り直せるものとして扱います。

## 一歩進んだ記法

### 例外が起きた場所に値を返して続ける

> 読めない行をどう埋めるかを呼び出し側が決め、残りの行をそのまま読み進める。

```smalltalk
parse := [ :text |
	text asInteger ifNil: [ Warning signal: text , ' は数値ではない' ] ].

[ #('120' 'なし' '80') collect: parse ]
	on: Warning
	do: [ :w | w resume: 0 ].           "#(120 0 80)"

[ #('120' 'なし' '80') collect: parse ]
	on: Warning
	do: [ :w | w return: #() ].         "#()"

[ Error signal: '続けられない' ]
	on: Error
	do: [ :e | e resume: 0 ].           "IllegalResumeAttempt という例外"
```

多くの言語の `catch` は、例外が起きた場所の実行状態を捨ててから動きます。Smalltalk の `do:` のブロックは、捨てる前に、例外を起こしたメソッドの上に積まれて動きます。`resume: 0` は `Warning signal:` という式の値を 0 にして、`collect:` の途中から続けます。`return:` を使うと、ほかの言語と同じく `[ … ] on:do:` 全体の値になり、そこで打ち切ります。

処理されない例外でデバッガーが開いたときに、変数を見てメソッドを直し、続きを実行できるのも、呼び出しの途中の状態が残っているためです。

再開できるのは `Warning` や `Exception` を継承した例外で、`Error` の子孫は既定ではできません。続けてもよい問題は `Warning` を継承した例外にして、呼び出し側に選ばせます。

### 初めて使われたときに本物と入れ替わる

> 重い読み込みを後回しにし、使う側のコードは最初から本物があるつもりで書く。

```smalltalk
ProtoObject << #Later
	slots: { #block };
	package: 'MyApp'

Later class >> with: aBlock [
	^ self new setBlock: aBlock
]

Later >> setBlock: aBlock [
	block := aBlock
]

Later >> doesNotUnderstand: aMessage [
	| real |
	real := block value.
	self becomeForward: real.
	^ aMessage sendTo: real
]
```

```smalltalk
config := Later with: [
	Transcript show: '読み込み'; cr.
	Dictionary new at: #port put: 8080; yourself ].
users := { config . config }.
config at: #port.            "8080（ここで初めて「読み込み」と出る）"
config at: #port.            "8080（2 回目は出ない）"
users first class.           "Dictionary"
```

受け手にないメッセージが届くと、セレクターと引数を入れたオブジェクトを渡して `doesNotUnderstand:` が呼ばれます。`Later` はここで本物を作り、同じメッセージを送り直します。`becomeForward:` は、イメージの中で自分を指しているすべての参照を、本物へ付け替えます。配列 `users` の中身も `Dictionary` に変わり、2 回目からは中継がありません。

親を `Object` にすると、`printString` や `copy` のように `Object` が持つメッセージは `doesNotUnderstand:` に届きません。ほとんど何も持たない `ProtoObject` を親にするのはこのためです。それでも `class` と `isNil` は `ProtoObject` にあるので、本物になる前の `config class` は `Later` を返します。`config` に入れる式を Print it で実行すると、表示のための `printString` が届き、そこで読み込みが走ります。小さな整数や文字は参照ではなく値そのものなので、`[ 42 ]` のようなブロックでは `becomeForward:` が `PrimitiveFailed` になります。

### クラスもメッセージを受け取る

> 出力形式のクラスを 1 つ保存するだけで、登録の手続きなしに選択肢が増える。

```smalltalk
Object << #Exporter
	package: 'MyApp'

Exporter class >> for: extension [
	^ (self allSubclasses detect: [ :each | each ext = extension ]) new
]

Exporter class >> ext [
	^ nil
]

Exporter << #CsvExporter
	package: 'MyApp'

CsvExporter class >> ext [
	^ 'csv'
]

CsvExporter >> row: cells [
	^ ',' join: cells
]
```

```smalltalk
(Exporter for: 'csv') row: #('id' 'name').    "'id,name'"
CsvExporter class.                            "CsvExporter class"
CsvExporter class superclass.                 "Exporter class"
CsvExporter class class.                      "Metaclass"
```

`Exporter for: 'csv'` は、`Exporter` というオブジェクトへの普通のメッセージ送信です。クラスのクラス（メタクラス）は `Exporter class` と書き、クラス側のメソッドはそこに入ります。メタクラスにも継承があるので、`CsvExporter` は `for:` も受け取れ、`self` は送られた相手のクラスになります。`new` もクラス側のメソッドなので、上書きできます。

`allSubclasses` は、いまイメージにある子孫を返します。`TsvExporter` と、その `ext` を保存した時点から `Exporter for: 'tsv'` が使えます。`Exporter class >> ext` の `^ nil` は、`ext` を書き忘れた子のためのものです。これがないと、書き忘れが 1 つあるだけで、`'csv'` を探すときにも `MessageNotUnderstood` になります。

## 小さな実装例

### レジの待ち時間をシミュレーションする

> 「3 分後にこれをする」をブロックのまま予定表に入れ、仮の時計を進める。

客が来る時刻と会計にかかる分数から、レジの台数ごとの待ち時間を出すプログラムです。クラスとメソッドをシステムブラウザで保存します。

```smalltalk
Object << #Simulation
	slots: { #now . #events };
	package: 'Shop'

Simulation >> initialize [
	super initialize.
	now := 0.
	events := SortedCollection sortBlock: [ :a :b | a key <= b key ]
]

Simulation >> now [
	^ now
]

Simulation >> at: time do: aBlock [
	events add: time -> aBlock
]

Simulation >> run [
	[ events isEmpty ] whileFalse: [
		| next |
		next := events removeFirst.
		now := next key.
		next value value ]
]

Object << #Checkout
	slots: { #sim . #free . #line . #waits };
	package: 'Shop'

Checkout >> sim: aSimulation counters: count [
	sim := aSimulation.
	free := count.
	line := OrderedCollection new.
	waits := OrderedCollection new
]

Checkout >> arrive: minutes [
	line add: sim now -> minutes.
	self serve
]

Checkout >> serve [
	| customer |
	(free = 0 or: [ line isEmpty ]) ifTrue: [ ^ self ].
	customer := line removeFirst.
	free := free - 1.
	waits add: sim now - customer key.
	sim at: sim now + customer value do: [ free := free + 1. self serve ]
]

Checkout >> report [
	^ '平均 {1} 分、最長 {2} 分' format: {
		waits average printShowingDecimalPlaces: 1 . waits max }
]
```

Playground で、同じ 7 人の客をレジ 1〜3 台で試します。配列には、来た時刻と会計の分数が交互に並んでいます。

```smalltalk
#(1 2 3) do: [ :count |
	| sim shop |
	sim := Simulation new.
	shop := Checkout new sim: sim counters: count; yourself.
	#(0 4 1 3 2 6 5 2 6 1 9 5 10 4) pairsDo: [ :time :minutes |
		sim at: time do: [ shop arrive: minutes ] ].
	sim run.
	Transcript show: 'レジ ' , count printString , ' 台: ' , shop report; cr ].
```

```text
レジ 1 台: 平均 6.1 分、最長 11 分
レジ 2 台: 平均 0.4 分、最長 2 分
レジ 3 台: 平均 0.0 分、最長 0 分
```

`time -> aBlock` は、時刻とブロックの組（`Association`）です。ブロックは書いた場所の変数を覚えたまま予定表で待つので、会計が終わったときに「レジを 1 台空けて、次の人を呼ぶ」という続きをその場に書けます。本物の時計は使わないので、1 日分でもすぐ終わります。`next value value` は、組からブロックを取り出す `value` と、そのブロックを実行する `value` です。

### HTML を組み立てる小さな記法

> テンプレート言語を使わず、`html ul: [ … ]` という Smalltalk の式で HTML を書く。

`h1:` や `li:` のようなメッセージを、そのままタグに変えるクラスです。

```smalltalk
Object << #Html
	slots: { #out };
	package: 'Web'

Html class >> render: aBlock [
	^ String streamContents: [ :stream | aBlock value: (self new on: stream) ]
]

Html >> on: aStream [
	out := aStream
]

Html >> doesNotUnderstand: aMessage [
	| tag content |
	aMessage numArgs = 1 ifFalse: [ ^ super doesNotUnderstand: aMessage ].
	tag := aMessage selector allButLast.              "'li:' から : を除く"
	content := aMessage argument.
	out nextPutAll: '<' , tag , '>'.
	content isBlock
		ifTrue: [ content value ]
		ifFalse: [ self text: content asString ].
	out nextPutAll: '</' , tag , '>'
]

Html >> text: aString [
	aString do: [ :char |
		char = $<
			ifTrue: [ out nextPutAll: '&lt;' ]
			ifFalse: [
				char = $&
					ifTrue: [ out nextPutAll: '&amp;' ]
					ifFalse: [ out nextPut: char ] ] ]
]
```

Playground で実行します。

```smalltalk
Html render: [ :html |
	html h1: '在庫'.
	html ul: [
		#('ペン <赤>' 10 'ノート' 0) pairsDo: [ :name :count |
			count > 0 ifTrue: [ html li: name , ' ' , count printString ] ] ] ].
"'<h1>在庫</h1><ul><li>ペン &lt;赤> 10</li></ul>'"
```

`Html` には `h1:` も `li:` もなく、届いたメッセージの名前からタグを作っています。タグの中身をブロックで渡すので、開始タグと終了タグの間で `pairsDo:` や `ifTrue:` を普通に使えます。打ち間違えた `html lii: 'x'` もタグになってしまうのは、この書き方の弱点です。引数のない `html hr` は `super` に回すので、いつもどおり `MessageNotUnderstood` になります。属性の値を組み立てるなら、`"` の置き換えも要ります。

## ライブラリと組み合わせる

### Teapot で在庫の API を作る

> サーバーを止めずに、Playground からデータを足し、URL を増やす。

Teapot は、Pharo に同梱されている HTTP ライブラリ Zinc の上で動く小さな Web フレームワークです。

```smalltalk
Metacello new
	baseline: 'Teapot';
	repository: 'github://zeroflag/Teapot/source';
	load.
```

```smalltalk
stock := Dictionary new.
stock at: 'pen' put: 10.

shop := Teapot configure: {
	#defaultOutput -> #json .
	#port -> 8080 .
	#bindAddress -> #[127 0 0 1] }.
shop
	GET: '/stock' -> [ stock ];
	GET: '/stock/<name>' -> [ :req | stock at: (req at: #name) ];
	PUT: '/stock/<name>/<count:IsInteger>' -> [ :req |
		stock at: (req at: #name) put: (req at: #count) ];
	exception: KeyNotFound -> (TeaResponse notFound body: 'その商品はありません');
	start.
```

```sh
curl localhost:8080/stock/pen               # 10
curl localhost:8080/stock/cap               # "その商品はありません"（404）
curl -X PUT localhost:8080/stock/note/3     # 3
```

`'/stock' -> [ stock ]` は、文字列とブロックの組を作る普通の式です。ブロックの戻り値は、指定した `#json` の形に直されます。辞書にない商品で起きた例外 `KeyNotFound` は、`exception:` の応答に変わります。`<count:IsInteger>` は整数だけに一致し、値も整数になります。

サーバーは Playground と同じイメージの中で動いています。続けて次の 2 行を実行すると、再起動せずに両方が反映されます。

```smalltalk
stock at: 'eraser' put: 5.                  "GET /stock の結果に増える"
shop GET: '/health' -> 'ok'.                "新しい URL も使える"
```

Zinc だけで書くと、ブロックは 1 つで、URL の振り分けも応答の種類も自分で決めます。

```smalltalk
server := ZnServer on: 8081.
server bindingAddress: #[127 0 0 1].
server onRequestRespond: [ :request |
	request uri path = 'stock'
		ifTrue: [ ZnResponse ok: (ZnEntity text: stock printString) ]
		ifFalse: [ ZnResponse notFound: request uri ] ].
server start.
```

`#bindAddress` や `bindingAddress:` を省くと、ほかのマシンからの接続も受け付けます。この例には認証がないので、手元だけで動かします。終わったら `shop stop` と `server stop` で止めます。`#debugMode -> true` を足すと、処理中のエラーで 500 を返す代わりに、リクエストを待たせたままデバッガーが開きます。

### Spec 2 で小さなクラスブラウザを作る

> クラスを選ぶとメソッドが並び、選んだメソッドのソースが出る窓を 1 クラスで作る。

Spec 2 は、Pharo に同梱されている画面のフレームワークです。

```smalltalk
SpPresenter << #MiniBrowser
	slots: { #classes . #methods . #source };
	package: 'MyTools'

MiniBrowser >> initializePresenters [
	classes := self newList.
	methods := self newList.
	source := self newCode.
	classes
		display: [ :each | each name ];
		items: (Collection allSubclasses sorted: [ :a :b | a name < b name ])
]

MiniBrowser >> connectPresenters [
	classes whenSelectedItemChangedDo: [ :class |
		class ifNotNil: [
			methods items: class selectors sorted.
			source beForBehavior: class ] ].
	methods whenSelectedItemChangedDo: [ :selector |
		source text: (selector
			ifNil: [ '' ]
			ifNotNil: [ (classes selectedItem >> selector) sourceCode ]) ]
]

MiniBrowser >> defaultLayout [
	^ SpBoxLayout newTopToBottom
		add: (SpBoxLayout newLeftToRight
			add: classes;
			add: methods;
			yourself);
		add: source;
		yourself
]
```

```smalltalk
MiniBrowser new open.
```

部品を作る、部品どうしをつなぐ、並べる、の 3 つをメソッドに分けて書くと、`SpPresenter` が順に呼びます。描画の土台である Morphic を直接使う場合は、選択の状態や再描画も自分で扱います。Spec では「選択が変わったら」というブロックを渡すだけです。`MiniBrowser new` だけなら窓は開かないので、部品に `selectItem:` を送って動作をテストできます。

一覧に渡しているのは、別に用意したデータではなく、いま動いているクラスとメソッドです。Pharo のブラウザやデバッガーも Smalltalk で書かれたクラスなので、開いて読み、書き換えられます。選択が外れると、ブロックには `nil` が届きます。`methods` の項目を入れ替えたときにも起きるので、`nil` ならソースの欄を空にしています。
