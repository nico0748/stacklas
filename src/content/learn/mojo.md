---
intro: Mojo の基本文法を、手を動かしながら上から順に読めるようにまとめています。Mojo は Python に似た書き味で、静的型・所有権・コンパイル時メタプログラミングによって CPU / GPU 向けの高速なコードを書ける言語です。2026 年に 1.0 となり、関数は def に統一されました（古い資料にある fn は使えません）。コードは hello.mojo のようなファイルに貼って mojo run で実行できます。
requires: Mojo 1.0 以降（def への統一、t-string、match 文を使うため。動作確認は Mojo 1.2）
resources:
  - { label: Mojo Manual（公式）, url: https://mojolang.org/docs/manual/ }
  - { label: Mojo のインストール, url: https://mojolang.org/install/ }
  - { label: 標準ライブラリ リファレンス, url: https://mojolang.org/docs/std/ }
---

### はじめの一歩

Mojo は Linux と macOS で動きます。Python のパッケージとして配布されているので、uv（または pixi）でプロジェクトに追加します。

```sh
uv init hello && cd hello
uv add mojo
uv run mojo --version
uv run mojo run hello.mojo        # コンパイルしてすぐ実行
uv run mojo build hello.mojo -o hello   # 実行ファイルを作る
```

プログラムの入口は `main` 関数です。インデントでブロックを表し、文末の `;` は不要です。

```mojo
def main():
    var name = "Mojo"
    print("Hello, World!")
    print("こんにちは、", name, " さん", sep="")
```

`mojo` だけを実行すると対話モード（REPL）が起動します。書式は `mojo format hello.mojo` で整えられます。

### 変数と基本の型

変数は `var` で宣言します。型は右辺から推論され、`: 型` で明示もできます。Python と違って型は途中で変えられず、`Int` から `Float64` のような暗黙の変換もしません。

```mojo
comptime MAX_USERS = 100        # コンパイル時定数

def main():
    var count = 3               # Int（64 ビット整数）
    var price: Float64 = 1.5    # 浮動小数点数
    var title = "Mojo"          # 文字列
    var ok = True               # Bool
    print(count, price, title, ok)          # 3 1.5 Mojo True
    print(Float64(count) * price)           # 4.5（型変換は明示する）
    print(7 // 2, 7 % 2, 2**10, 7 / 2)      # 3 1 1024 3.5
    print(MAX_USERS)                        # 100
```

`Int8`〜`Int64`、`UInt8`〜`UInt64`、`Float16` / `Float32` / `Float64` などのサイズ付きの型もあります。

### 文字列の操作

`String` は UTF-8 の文字列です。`t"..."`（t-string）で値を埋め込めます。長さの意味が曖昧になるため `len(s)` は使えず、バイト数は `byte_length()` で数えます。

```mojo
def main():
    var lang = "Mojo"
    var count = 3
    print(t"{lang} は {count} 回目")          # Mojo は 3 回目

    var s = String("mojo")
    print(s.upper(), s.byte_length())        # MOJO 4
    print(s + "!", s.replace("o", "0"))      # mojo! m0j0
    print(s.startswith("mo"), "oj" in s)     # True True
    print("a,b,c".split(","))                # [a, b, c]
```

### 条件分岐とループ

`if` / `elif` / `else`、`for`、`while` は Python と同じ書き方です。値で分岐する `match` 文も使えます。

```mojo
def status(code: Int) -> String:
    match code:
        case 200:
            return "OK"
        case 301 | 302:
            return "Redirect"
        case c if c >= 500:
            return "Server error"
        case _:
            return "Other"


def main():
    var score = 72
    if score >= 80:
        print("A")
    elif score >= 60:
        print("B")                           # B
    else:
        print("C")

    var label = "合格" if score >= 60 else "不合格"
    print(label)                             # 合格

    for i in range(3):
        print(i, end=" ")                    # 0 1 2
    print()

    var n = 0
    while n < 3:
        n += 1
    print(status(302), status(503), status(404))   # Redirect Server error Other
```

### 関数と引数

関数は `def` で定義し、引数と戻り値に型を書きます。既定値とキーワード指定も Python と同じです。エラーを投げる可能性がある関数には `raises` を付けます（付けていない関数はエラーを投げられません）。

```mojo
def greet(name: String, greeting: String = "こんにちは") -> String:
    return greeting + "、" + name


def total(*values: Int) -> Int:              # 可変長引数
    var sum = 0
    for v in values:
        sum += v
    return sum


def add_one(mut x: Int):                     # mut: 呼び出し元の変数を書き換える
    x += 1


def main():
    print(greet("Nico"))                     # こんにちは、Nico
    print(greet("Nico", greeting="やあ"))    # やあ、Nico
    print(total(1, 2, 3))                    # 6

    var n = 1
    add_one(n)
    print(n)                                 # 2
```

引数は既定で「読み取り専用の参照」として渡されるので、関数の中で書き換えるとコンパイルエラーになります。書き換えたいときは `mut`、値の所有権ごと受け取りたいときは `var` を付けます。

### List と Dict

`List[T]` は可変長の配列、`Dict[K, V]` は辞書です。要素の型はコンパイル時に決まります。

```mojo
def main():
    var nums: List[Int] = [3, 1, 2]
    nums.append(5)
    sort(nums)
    print(nums, len(nums), nums[0])          # [1, 2, 3, 5] 4 1

    var prices: Dict[String, Int] = {"apple": 120, "kiwi": 80}
    prices["banana"] = 100
    for item in prices.items():
        print(item.key, item.value)          # apple 120 / kiwi 80 / banana 100
    print(prices.get("grape", 0))            # 0（キーがなければ既定値）
```

### 構造体とメソッド

Mojo にはクラスがなく、`struct` でデータとメソッドをまとめます。構造体はコンパイル時に配置が決まる値型で、`@fieldwise_init` を付けるとフィールドを順に受け取る初期化メソッドが自動で作られます。

```mojo
from std.math import sqrt


@fieldwise_init
struct Point(Copyable, Writable):
    var x: Float64
    var y: Float64

    def norm(self) -> Float64:
        return sqrt(self.x * self.x + self.y * self.y)

    def scale(mut self, k: Float64):         # self を書き換えるメソッドは mut self
        self.x *= k
        self.y *= k

    def write_to(self, mut writer: Some[Writer]):   # print したときの表示
        writer.write("Point(", self.x, ", ", self.y, ")")


def main():
    var p = Point(3, 4)
    print(p.norm())                          # 5.0
    p.scale(2)
    print(p)                                 # Point(6.0, 8.0)
```

`struct Point(Copyable, Writable)` の括弧の中は、この構造体が満たすトレイト（後述）です。`Copyable` があると `.copy()` で複製でき、`Writable` があると `print()` に渡せます。

### トレイトとジェネリクス

トレイトは「このメソッドを持つ」という約束です。`[T: トレイト]` のように型パラメーターを付けると、そのトレイトを満たすどの型でも受け取れる関数になり、型ごとに最適化されたコードがコンパイル時に生成されます。

```mojo
trait Shape:
    def area(self) -> Float64:
        ...

    def name(self) -> String:
        ...


@fieldwise_init
struct Circle(Shape):
    var r: Float64

    def area(self) -> Float64:
        return 3.14159 * self.r * self.r

    def name(self) -> String:
        return "円"


@fieldwise_init
struct Rect(Shape):
    var w: Float64
    var h: Float64

    def area(self) -> Float64:
        return self.w * self.h

    def name(self) -> String:
        return "長方形"


def describe[T: Shape](shape: T):
    print(shape.name(), "の面積:", shape.area())


def main():
    describe(Circle(1.0))                    # 円 の面積: 3.14159
    describe(Rect(2, 3))                     # 長方形 の面積: 6.0
```

### 所有権とコピー

Mojo は値の所有者を追跡し、使われなくなった時点で自動的に解放します（ガベージコレクションはありません）。`List` のような大きな値は暗黙にはコピーされず、`.copy()` で明示的に複製するか、`^` で所有権を移します。

```mojo
def consume(var items: List[Int]) -> Int:    # var: 所有権を受け取る
    items.append(100)
    return len(items)


def main():
    var a: List[Int] = [1, 2]
    var b = a.copy()                         # 明示的なコピー
    b.append(3)
    print(len(a), len(b))                    # 2 3

    print(consume(a^))                       # 3（a の所有権を渡す）
    # ここから先で a を使うとコンパイルエラーになる
```

`Int` や `Float64` のような小さな値型は、代入や引数渡しで自動的にコピーされます。

### エラー処理

エラーは `raise Error("...")` で投げ、`try` / `except` / `finally` で受け止めます。`raises` の付いた関数を呼ぶ側も、`raises` を付けるか `try` で処理する必要があります。

```mojo
def parse_port(text: String) raises -> Int:
    var port = Int(text)                     # 数値でなければ Int() がエラーを投げる
    if port <= 0 or port >= 65536:
        raise Error("範囲外のポート番号: ", port)
    return port


def main():
    for text in ["8080", "70000"]:
        try:
            print(parse_port(text))          # 8080
        except e:
            print("エラー:", e)              # エラー: 範囲外のポート番号: 70000
        finally:
            print("チェック終了:", text)
```

`main()` 自体に `raises` を付けて `def main() raises:` とすれば、処理されなかったエラーでプログラムを終了させることもできます。

### Optional

「値がないかもしれない」ことは `Optional[T]` で表します。`if` で中身があるかを確かめてから `.value()` で取り出すか、`.or_else(既定値)` を使います。

```mojo
def find(items: List[String], target: String) -> Optional[Int]:
    for i in range(len(items)):
        if items[i] == target:
            return i
    return None


def main():
    var fruits: List[String] = ["apple", "kiwi"]
    var idx = find(fruits, "kiwi")
    if idx:
        print("見つかった:", idx.value())    # 見つかった: 1
    print(find(fruits, "grape").or_else(-1)) # -1
```

### コンパイル時パラメーター

角括弧 `[...]` の中の引数（パラメーター）はコンパイル時に決まる値です。`comptime for` はループをコンパイル時に展開します。ジェネリクスや、サイズを固定した高速なコードの生成に使われます。

```mojo
def repeat[count: Int](msg: String):
    comptime for i in range(count):          # コンパイル時に count 回分のコードに展開
        print(i, msg)


def main():
    repeat[2]("hi")                          # 0 hi / 1 hi
```

### SIMD でまとめて計算

`SIMD[型, 幅]` は CPU のベクトル命令で複数の値を一度に計算する型です。`Float64` なども実は幅 1 の SIMD 型の別名です。

```mojo
def main():
    var v = SIMD[DType.float32, 4](1, 2, 3, 4)
    print(v * 2)                             # [2.0, 4.0, 6.0, 8.0]
    print((v * v).reduce_add())              # 30.0（二乗和）
```

GPU 向けのカーネルも同じ Mojo で書けます（`max` パッケージの `max.gpu`）。対応する GPU がある環境では、Modular の MAX フレームワークと組み合わせて推論処理の高速化に使われています。

### Python との連携

`Python.import_module()` で Python のモジュールをそのまま読み込み、Python のオブジェクトとして操作できます。NumPy などの既存資産を使いながら、重い部分だけを Mojo で書く使い方ができます。

```mojo
from std.python import Python


def main() raises:
    var json = Python.import_module("json")
    var obj = json.loads('{"lang": "mojo", "year": 2026}')
    print(obj["lang"], obj["year"] + 1)      # mojo 2027
```

逆に、Mojo で書いた関数を Python から呼べる拡張モジュールとして公開することもできます。

### モジュールとパッケージ

同じディレクトリの `.mojo` ファイルは、ファイル名をモジュール名として `from ... import ...` で読み込めます。

```mojo
# mathutils.mojo
def square(x: Int) -> Int:
    return x * x
```

```mojo
# main.mojo
from mathutils import square


def main():
    print(square(7))                         # 49
```

標準ライブラリは `std` パッケージ配下にあり、`from std.math import sqrt` のように読み込みます。ディレクトリに `__init__.mojo` を置くとパッケージになり、`mojo precompile` で事前コンパイル済みの `.mojopkg` にすると読み込みが速くなります（同じバージョンのコンパイラでのみ使えます）。

### 練習問題

文字列のリストを受け取り、各単語の出現回数を数えて `Dict[String, Int]` で返す関数 `count_words(words)` を書き、`["mojo", "python", "mojo"]` の結果を表示してみましょう。

<details>
<summary>解答例</summary>

```mojo
def count_words(words: List[String]) -> Dict[String, Int]:
    var counts = Dict[String, Int]()
    for w in words:
        counts[w] = counts.get(w, 0) + 1
    return counts^


def main():
    var words: List[String] = ["mojo", "python", "mojo"]
    var counts = count_words(words)
    for item in counts.items():
        print(item.key, item.value)          # mojo 2 / python 1
```

</details>
