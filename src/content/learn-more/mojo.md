---
can:
  - { text: 100 MB のログを、CPU のベクトル命令を使って 1 秒もかけずに数えられる, see: 64 バイトずつ行と語を数える }
  - { text: Python に残した処理のうち、遅いループだけを .mojo ファイルに移して呼び出せる, see: NumPy の配列を Mojo で書き換える }
  - { text: 文章を数の並びに直し、似ているものを全コアで探す検索の土台を作れる, see: 似ている文を全コアで探す }
  - { text: AI モデルの計算に自分で考えた関数を足し、CPU 用と GPU 用を 1 つのコードで書ける, see: MAX の計算に自作の関数を足す }
  - { text: 確定か取り消しを忘れた処理を、実行する前にコンパイルエラーで見つけられる, see: 閉じ忘れをコンパイルエラーにする }
checked: Mojo 1.3.0（x86_64 の Linux、AVX-512 のある CPU）で実行。MAX 26.8、NumPy 2.5、Python 3.13。GPU では動かしていない
note: Mojo 1.3 のコードです。1.0 以降も、標準ライブラリの名前は版ごとに変わっています。各コードはファイルに保存し、uv run mojo run ファイル名 で動かします。
---

## この言語ならではの書き方

### 1 つの関数を SIMD の幅ごとに使う

> 数値 1 個のために書いた式を、そのまま 16 個まとめて計算する式としても使う。

```mojo
# 画面の明るさ（sRGB）を、足し算できる明るさに直す
def to_linear[w: SIMDLength](x: SIMD[.float32, w]) -> SIMD[.float32, w]:
    return x.le(0.04045).select(x / 12.92, ((x + 0.055) / 1.055) ** 2.4)


def main():
    print(to_linear(Float32(0.5)))                     # 0.21404114
    print(to_linear(SIMD[.float32, 4](0, 0.04, 0.5, 1)))
    # [0.0, 0.0030959751, 0.21404114, 1.0]

    var pixels = List[Float32](length=1_000_003, fill=0.5)
    Span(pixels).apply(to_linear)                      # 全要素を書き換える
    print(pixels[0], pixels[1_000_002])                # 0.21404114 0.21404114

    var dark = Span(pixels).count(
        lambda [w: SIMDLength](x: SIMD[.float32, w]) -> SIMD[.bool, w]: x.lt(0.3)
    )
    print(dark)                                        # 1000003
```

`Float32` は「幅 1 の SIMD」の別名なので、幅を `w` として受け取る関数は 1 個の数にも使えます。`apply` は `to_linear` を CPU に合う幅で呼び、割り切れずに残った 3 個は小さい幅で呼びます。端数のために、別のループを書かずに済みます。

まとめて計算するときは、要素によって条件の答えが違うので、`if` では枝分かれできません。`x.le(0.04045)` は要素ごとの真偽を返し、`select` が要素ごとにどちらかの値を選びます。両方の値を計算してから選ぶため、片方だけが重い式では損をします。

`if` を使っても、書き方によってはコンパイルが通ります。

```mojo
def double_large[w: SIMDLength](x: SIMD[.float32, w]) -> SIMD[.float32, w]:
    if x.le(0.5):               # 1 つでも真なら、全体が真とみなされる
        return x
    return x * 2


def main():
    print(double_large(SIMD[.float32, 4](0.1, 0.2, 0.7, 0.8)))
    # [0.1, 0.2, 0.7, 0.8]（0.7 と 0.8 も 2 倍になっていない）
```

`x <= 0.5` と書いておけば、幅が 2 以上のときに ``did you mean to use `SIMD.le(...)`?`` というエラーで気づけます。

### 最後に使った行で破棄される値

> ブロックの終わりを待たずに片付くので、大きなデータがメモリに残る時間が短い。

```mojo
@fieldwise_init
struct TempFile:
    var name: String

    def __deinit__(deinit self):        # 破棄されるときに呼ばれる
        print("  削除:", self.name)


def main():
    var a = TempFile("a.txt")
    var b = TempFile("b.txt")
    print("a を使う:", a.name)
    print("b を使う:", b.name)
    print("main の終わり")
# a を使う: a.txt
#   削除: a.txt
# b を使う: b.txt
#   削除: b.txt
# main の終わり
```

C++ や Rust では、`a` と `b` はブロックの終わりまで生きています。Mojo のコンパイラは、値ごとに最後に使う行を調べ、その直後に `__deinit__` を呼びます。

このため、「変数を置いておけば、ブロックの終わりで何かが起きる」という書き方は成り立ちません。

```mojo
@fieldwise_init
struct Timer:
    var name: String

    def __deinit__(deinit self):
        print("終了:", self.name)


def main():
    var t = Timer("集計")               # このあと使わないので、すぐ破棄される
    print("重い処理")
# 終了: 集計
# 重い処理
```

コンパイラは `assignment to 't' was never used` と警告します。範囲を決めて何かをするときは、`__enter__` と `__exit__` を書いて `with` で囲みます。

### ref で中身を直接指す

> 関数が見つけた要素を、写しでも番号でもなく、書き換えられる本物として返す。

```mojo
def longest(ref names: List[String]) -> ref[names[0]] String:
    var at = 0
    for i in range(len(names)):
        if names[i].byte_length() > names[at].byte_length():
            at = i
    return names[at]


def main():
    var names: List[String] = ["ann", "charlie", "bob"]

    ref top = longest(names)       # names の中の要素に、別の名前を付ける
    top += "!"
    var copy = longest(names)      # var で受けると写しになる
    copy += "?"
    print(names, copy)             # [ann, charlie!, bob] charlie!?

    for ref name in names:         # ref がないと、代入はコンパイルエラー
        name = name.upper()
    var tail = names[1:]           # 範囲の取り出しも、写しではなく窓
    tail[0] = "X"
    print(names)                   # [ANN, X, BOB]
```

戻り値の型の `ref[names[0]] String` は、「`names` の要素と同じ場所を指す `String`」という意味です。角括弧の中は借り元（origin）で、コンパイラが寿命を追うために使います。`names` が書き換えられる変数なら、返った `top` も書き換えられます。

指したまま元のリストを伸ばすと、要素が別の場所へ引っ越すことがあります。`longest` のあとに `names.append("dave")` を挟むと、`top += "!"` は次のように止まります。

```text
error: use of invalidated interior reference 'names["element"]'
note: origin was invalidated here
    names.append("dave")
```

同じ値を、書き換える引数と読む引数の両方に渡すことも禁じられています。`def join(mut a: List[Int], b: List[Int])` を `join(a, a)` と呼ぶと、`aliasing values passed mutably to 'a' argument` というエラーになります。読みながら伸ばして壊れることがありません。

### 外の変数の持ち方を {} に書く

> 関数の中の関数が、外の変数を読むだけか、書き換えるか、写しを持つかを決める。

```mojo
def each(items: List[Int], action: Some[def(Int) -> None]):
    for x in items:
        action(x)


def main():
    var orders: List[Int] = [120, 80, 300]
    var total = 0
    var rate = 10

    def add(yen: Int) {mut total, imm rate}:   # total は書き換え、rate は読むだけ
        total += yen + yen * rate // 100

    each(orders, add)
    print(total)                               # 550

    def quote(yen: Int) {var rate} -> Int:     # 今の rate を写して持つ
        return yen + yen * rate // 100

    rate = 50
    add(100)                                   # 新しい 50 が使われる
    print(total, quote(100))                   # 700 110
```

Python の入れ子の関数は、外の変数を自動で読み、書き換えるときだけ `nonlocal` を書きます。Mojo では、名前と持ち方を `{}` に並べます。`{mut total, imm rate}` を消すと、`Could not infer capture convention of the captured value total` というエラーになります。

`imm` は外の変数を指したままなので、あとからの変更が見えます。`var` は作った時点の値を写すので、変わりません。`{imm}` のように名前を省くと、使っている変数すべてに同じ持ち方が当てはまります。

`each` の引数の型 `Some[def(Int) -> None]` は、「`Int` を受け取る関数なら何でも」という意味です。1 つの式で済む関数は、`lambda (x: Int): x * 2` と書きます。

## 一歩進んだ記法

### 閉じ忘れをコンパイルエラーにする

> 「確定か取り消しを必ず呼ぶ」という約束を型に持たせ、忘れた道筋を見つけてもらう。

```mojo
struct Upload(not Deinitable else "commit か cancel を呼んでください"):
    var name: String
    var sizes: List[Int]

    def __init__(out self, name: String):
        self.name = name
        self.sizes = []

    def commit(deinit self) raises -> Int:     # deinit self: 呼ぶと値がなくなる
        if len(self.sizes) == 0:
            raise Error(self.name, " は空です")
        var total = 0
        for size in self.sizes:
            total += size
        return total

    def cancel(deinit self):
        print("取り消し:", self.name)


def send(name: String, sizes: List[Int]) raises:
    var up = Upload(name)
    for size in sizes:
        if size > 100:
            up^.cancel()
            return
        up.sizes.append(size)
    print(name, up^.commit(), "バイト")


def main() raises:
    send("a.zip", [40, 60])        # a.zip 100 バイト
    send("b.zip", [40, 600])       # 取り消し: b.zip
```

普通の値は、使い終わると自動で破棄されます。`not Deinitable` と宣言した型は自動では破棄されず、`deinit self` を受け取るメソッドを呼ぶまで残ります。`return` の前の `up^.cancel()` を消すと、`else` に書いた文と一緒に止まります。

```text
error: 'up' abandoned without being explicitly destroyed: commit か cancel を呼んでください
```

2 回呼ぶ間違いも見つかります。`up^` で手放したあとの `up` を使うと、`use of uninitialized value 'up'` になります。

`with` や `__deinit__` との違いは、終わらせ方を選べることと、`commit` が失敗を `raises` で返せることです。`__deinit__` は `raises` にできません。ファイルを閉じるだけのように終わり方が 1 つなら、`with` のほうが短く済みます。

### where の条件を証明して呼ぶ

> 「空でない小数の配列だけ」という条件を、呼ぶ側のコードの中で確かめさせる。

```mojo
def mean[dtype: DType, n: Int](xs: Array[Scalar[dtype], n]) -> Scalar[dtype] where (
    dtype.is_floating_point() and n > 0
) else "空でない、小数の配列を渡してください":
    var sum = Scalar[dtype](0)
    for x in xs:
        sum += x
    return sum / Scalar[dtype](n)


def report[dtype: DType, n: Int](xs: Array[Scalar[dtype], n]):
    comptime if dtype.is_floating_point() and n > 0:
        print(dtype, n, mean(xs))
    else:
        print(dtype, n, "計算できません")


def main():
    report([2.0, 4.0, 9.0])            # float64 3 5.0
    report([2, 4, 9])                  # int 3 計算できません
    report(Array[Float32, 0](fill=0))  # float32 0 計算できません
```

`[]` の中の `dtype` と `n` は、コンパイル時に決まります。`mean([1, 2])` のように条件に合わない呼び出しは、`else` に書いた文と一緒にエラーになります。

つまずきやすいのは、`report` のように `dtype` が何か分からないまま `mean` を呼ぶときです。`comptime if` を外すと、`main` で小数しか渡していなくても、次のエラーで止まります。

```text
error: invalid call to 'mean': lacking evidence to prove correctness
note: provide evidence for the constraint here to aid in candidate selection
```

C++ のテンプレートは、使われた型を当てはめてから中身を調べます。Mojo は当てはめる前に、「この場所では条件が必ず成り立つ」と言えるかを調べます。`comptime if` の内側では、その条件が成り立つと分かるので呼べます。標準ライブラリの `sin` や `exp` にも「小数だけ」という `where` があり、同じ理由で止まることがあります。

ほかの型では使わない関数なら、先頭に `comptime assert dtype.is_floating_point()` と書いても証明になります。実行時の値で決まる条件は `where` に書けないので、`raises` で知らせます。

### 構造体のフィールドを数え上げる

> 構造体ごとに変換のコードを書かず、どの構造体でも JSON にする関数を 1 つ作る。

```mojo
from std.reflection import reflect


def to_json[T: AnyType](value: T) -> String:
    comptime info = reflect[T]
    var out = String("{")
    comptime for i in range(info.field_count()):
        comptime name = info.field_names()[i]
        comptime Field = info.field_types()[i]
        comptime assert conforms_to(Field, Writable), "文字にできない型があります"

        var text = String(info.field_ref[i](value))
        comptime if Field == String:
            text = '"' + text.replace('"', '\\"') + '"'
        elif Field == Bool:
            text = text.lower()
        out += (", " if i > 0 else "") + String(t'"{name}": {text}')
    return out + "}"


@fieldwise_init
struct Tool:
    var name: String
    var stars: Int
    var archived: Bool


@fieldwise_init
struct Point:
    var x: Float64
    var y: Float64


def main():
    print(to_json(Tool("mojo", 27000, False)))
    # {"name": "mojo", "stars": 27000, "archived": false}
    print(to_json(Point(3, 4.5)))       # {"x": 3.0, "y": 4.5}
```

Python なら `vars(obj)` を実行時に調べるところです。Mojo の `reflect[T]` はコンパイル時に構造体の中身を教え、`comptime for` がフィールドの数だけコードを並べます。`Tool` 用と `Point` 用の `to_json` が別々に作られ、実行時に名前や型を調べる処理は残りません。

周ごとに `Field` の型が変わるので、`for` ではなく `comptime for` が要ります。`comptime if` も、選ばれなかった側のコードを残しません。

`comptime assert` は、文字にできない型のフィールドがあればコンパイルを止めます。この例は、入れ子の構造体と、改行や `\` の入った文字列に対応していません。公式の方針では、安定と明記していない標準ライブラリの API は、今後変わることがあります。版を上げたら、リフレクションのコードは動かし直してください。

## 小さな実装例

### 64 バイトずつ行と語を数える

> 1 文字ずつ見る代わりに、CPU が一度に比べられる分をまとめて調べる。

ファイルの行、語、バイトの数を出す、`wc` の代わりのコマンドです。`count.mojo` として保存します。

```mojo
from std.algorithm import vectorize
from std.sys import argv, simd_width_of


def is_newline[w: SIMDLength](c: SIMD[.uint8, w]) -> SIMD[.bool, w]:
    return c.eq(10)


def is_space[w: SIMDLength](c: SIMD[.uint8, w]) -> SIMD[.bool, w]:
    return c.eq(32) | (c.ge(9) & c.le(13))


def main() raises:
    var path = String(argv()[1])
    var data: List[Byte]
    with open(path, "r") as f:
        data = f.read_bytes()

    var lines = Span(data).count(is_newline)
    var words = 0 if len(data) == 0 or is_space(data[0]) else 1

    def starts[w: Int](i: Int) {mut words, imm data}:   # 空白の次に文字がある場所
        var p = data.unsafe_ptr().unsafe_offset(i)
        var here = is_space(p.unsafe_load[width=w]())
        var next = is_space(p.unsafe_offset(1).unsafe_load[width=w]())
        words += (here & ~next).reduce_bit_count()

    comptime lanes = simd_width_of[DType.uint8]()       # この CPU では 64
    vectorize[lanes](max(len(data) - 1, 0), starts)
    print(lines, words, len(data), path)
```

```sh
yes "the quick brown fox" | head -n 5000000 > big.txt    # 100 MB
uv run mojo build count.mojo -o count
time ./count big.txt
time wc big.txt
```

```text
5000000 20000000 100000000 big.txt
```

`wc` と同じ数になり、試した 1 台の環境では、このコマンドが 0.15〜0.3 秒、GNU の `wc` が 1.2〜2.3 秒でした。

`starts` は 64 バイトの窓と、1 バイトずらした窓を比べます。「空白、かつ次が空白でない」場所の真偽が 64 個並ぶので、`reduce_bit_count` で真の数を数えます。`vectorize` は幅 64 で進み、残りを幅 1 で呼びます。幅は CPU によって変わり、`simd_width_of` がコンパイル時に答えます。

`unsafe_load` は、リストの終わりを越えても調べずに読みます。ここでは 1 つ先を読むため、回数を 1 減らしています。区切りとみなすのは半角の空白だけで、全角スペースは文字として扱います。

### 似ている文を全コアで探す

> 文を 512 個の数に直して向きを比べ、近いものから順に出す。

行ごとの文章から、質問に近いものを 3 つ出すプログラムです。AI の検索では、この数の並びを言語モデルに作らせます。ここでは、並んだ 3 バイトの組を数えて代わりにします。`parallelize` は `max` パッケージに入っています。

```sh
uv add mojo max
```

文を数に直す部分を `vec.mojo` に書きます。

```mojo
from std.math import sqrt
from std.sys import simd_width_of

comptime DIM = 512
comptime W = simd_width_of[DType.float32]()


def dot(a: ImmSpan[Float32, _], b: ImmSpan[Float32, _]) -> Float32:
    var sum = SIMD[.float32, W](0)
    for i in range(0, DIM, W):
        var x = a.unsafe_ptr().unsafe_offset(i).unsafe_load[width=W]()
        var y = b.unsafe_ptr().unsafe_offset(i).unsafe_load[width=W]()
        sum = x.fma(y, sum)                       # x * y + sum を 1 命令で
    return sum.reduce_add()


def embed(text: String) -> Array[Float32, DIM]:
    var v = Array[Float32, DIM](fill=0)
    var b = text.as_bytes()
    for i in range(len(b) - 2):
        v[(Int(b[i]) * 961 + Int(b[i + 1]) * 31 + Int(b[i + 2])) % DIM] += 1
    var length = max(sqrt(dot(v, v)), 1)
    Span(v).apply(lambda [w: SIMDLength](x: SIMD[.float32, w]) {imm} -> (
        SIMD[.float32, w]): x / length)           # 長い文が有利にならないようにする
    return v^
```

同じ場所の `similar.mojo` が、全部の行に点数を付けて並べます。

```mojo
from std.pathlib import Path
from std.sys import argv
from max.algorithm import parallelize
from vec import dot, embed


def main() raises:
    var text = Path(String(argv()[1])).read_text()
    var lines = [String(s) for s in text.strip().split("\n")]
    var query = embed(String(argv()[2]))
    var scores = List[Float32](length=len(lines), fill=0)

    def score(i: Int) {mut scores, imm lines, imm query}:
        scores[i] = dot(embed(lines[i]), query)

    parallelize(score, len(lines))                # score(0), score(1), … を手分けする
    for _ in range(min(3, len(lines))):
        var best = 0
        for i in range(len(lines)):
            if scores[i] > scores[best]:
                best = i
        print(round(scores[best], 2), lines[best])
        scores[best] = -1
```

```sh
uv run mojo build similar.mojo -o similar
./similar tools.txt "ブラウザのテストを自動で動かす"
```

次の `tools.txt` を渡したときの結果です。

```text
Playwright: ブラウザを自動で操作して、E2E テストを書く
Sharp: 画像の縮小や切り抜き、形式の変換をする
Vitest: Vite の設定をそのまま使って、単体テストを動かす
PostgreSQL: 表の形でデータを保存し、SQL で取り出す
FFmpeg: 動画と音声の形式を変換する
```

```text
0.62 Playwright: ブラウザを自動で操作して、E2E テストを書く
0.43 Vitest: Vite の設定をそのまま使って、単体テストを動かす
0.2 PostgreSQL: 表の形でデータを保存し、SQL で取り出す
```

`comptime W` は CPU に合う幅なので、`dot` は AVX-512 なら 16 個ずつ掛けて足します。`parallelize` は関数を番号ごとに呼び、CPU のコアに分けます。試しに 15 万行（約 50 MB）を採点すると、4 コアの 1 台で 30〜40 ミリ秒、`for` で 1 行ずつ `score` を呼ぶと 70〜80 ミリ秒でした。

`score` は `scores` を `mut` で持ち、いくつものスレッドから同時に書き込みます。番号ごとに書く場所が違うので問題は起きませんが、それをコンパイラが確かめるわけではありません。`total += 1` のように同じ変数へ足すと、数が合わなくなります。

## ライブラリと組み合わせる

### NumPy の配列を Mojo で書き換える

> 前の結果を次に使う計算のように、NumPy の 1 行では書けないループを速くする。

`mojo` パッケージには、Python から `.mojo` ファイルを `import` する仕組みが入っています。

```sh
uv add mojo numpy
```

揺れの大きい数列をなめらかにする関数です。`smooth.mojo` として保存します。

```mojo
from std.os import abort
from std.python import PythonObject
from std.python.bindings import PythonModuleBuilder
from std.python.numpy import from_numpy_array


def smooth(xs: PythonObject, rate: PythonObject) raises:
    var k = Float64(py=rate)
    var array = xs                                # 写るのは参照だけ。中身は同じ配列
    var view = from_numpy_array[.float64](array)  # 配列のメモリを直接見る Span
    for i in range(1, len(view)):
        view[i] = k * view[i] + (1 - k) * view[i - 1]


@export
def PyInit_smooth() abi(.c) -> PythonObject:      # Python が import のときに呼ぶ
    try:
        var module = PythonModuleBuilder("smooth")
        module.def_function[smooth]("smooth")
        return module.finalize()
    except e:
        abort(t"smooth を読み込めません: {e}")
```

同じ場所の `main.py` から呼び、`uv run python main.py` で動かします。

```python
import time

import mojo.importer  # これより下で、.mojo を import できる
import numpy as np
from smooth import smooth


def smooth_py(xs, k):
    for i in range(1, len(xs)):
        xs[i] = k * xs[i] + (1 - k) * xs[i - 1]


small = np.array([10.0, 20.0, 30.0, 10.0])
smooth(small, 0.5)
print(small)  # [10.   15.   22.5  16.25]

noise = np.random.default_rng(1).normal(size=2_000_000)
for f in (smooth_py, smooth):
    xs = noise.copy()
    start = time.perf_counter()
    f(xs, 0.1)
    print(f.__name__, f"{time.perf_counter() - start:.3f} 秒")
# smooth_py 0.517 秒（時間は一例）
# smooth 0.005 秒
```

`view[i]` が `view[i - 1]` の新しい値を使うので、[NumPy](/entries/numpy/) の配列同士の式では表せません。素の [Python](/entries/python/) では、1 要素ごとに `PyObject` を作るループになります。Mojo の側は配列のメモリをそのまま読み書きし、写しを作りません。

Python から来た引数は、すべて `PythonObject` です。これを使う計算は 1 回ごとに Python を呼ぶので、`Float64(py=rate)` のように、ループに入る前に Mojo の型へ直します。1 要素ずつ Mojo を呼ぶより、配列ごと渡してループを丸ごと任せます。

`from_numpy_array` は 1 次元で、すき間なく並び、型が一致する配列だけを受け取ります。整数の `np.arange(5)` を渡すと、次の例外になります。

```text
from_numpy_array: dtype mismatch: array is 'int64' but 'float64' was requested
```

最初の `import` のときにコンパイルされ、結果は `__mojocache__` に残ります。ソースを変えるまで、次からは使い回されます。

### MAX の計算に自作の関数を足す

> 用意されていない活性化関数を Mojo で書き、行列の計算の間に挟む。

MAX は、AI モデルの計算を CPU や GPU に合わせてコンパイルするフレームワークです。

```sh
uv add max numpy
mkdir kernels && touch kernels/__init__.mojo
```

`kernels/snake.mojo` に、音声のモデルで使われる活性化関数 snake（x + sin²x）を書きます。

```mojo
import extensibility
from extensibility import ElementwiseUnaryOp
from std.math import sin


@extensibility.register("snake")
struct Snake(ElementwiseUnaryOp):
    @staticmethod
    def elementwise[
        dtype: DType, width: SIMDLength
    ](x: SIMD[dtype, width]) -> SIMD[dtype, width]:
        comptime assert dtype.is_floating_point()  # sin は小数だけを受け取る
        var s = sin(x)
        return x + s * s
```

`kernels` と同じ場所の `main.py` から、登録した名前で呼びます。

```python
import numpy as np
from max import functional as F
from max.driver import CPU, Accelerator, accelerator_count
from max.tensor import Tensor

device = Accelerator() if accelerator_count() else CPU()


def snake(x):
    return F.custom("snake", device=device, values=[x], out_types=[x.type],
                    custom_extensions="kernels")[0]


weights = Tensor.from_dlpack(np.eye(3, dtype=np.float32) * 2).to(device)
x = Tensor.from_dlpack(np.array([[0.0, 0.5, 1.0]], dtype=np.float32)).to(device)
y = snake(x @ weights) + 1

print(y.to(CPU()).to_numpy())  # [[1.        2.7080734 3.8268218]]
```

書くのは 1 要素分の式だけです。`width` 個ずつの読み書き、コアへの割り振り、GPU での起動は MAX が受け持ちます。公式の説明では、`elementwise` で書いた演算は、コンパイラが前後の計算と 1 つにまとめられます。1 つになれば、途中の結果をメモリへ書き出さずに済みます。隣の要素を見る計算には使えず、その場合は `execute` というメソッドにテンソルを受け取って書きます。

MAX の計算に組み込まず GPU を直接動かすときは、`max.gpu.host` の `DeviceContext` でメモリの確保と起動を自分で書きます。古い資料にある `std.gpu.host` は、今は `max.gpu.host` です。

`comptime assert` の行を消すと、`invalid call to 'sin': lacking evidence to prove correctness` で止まります。`dtype` が小数だという証拠が、関数の中に要るためです。最初の実行にはコンパイルの時間がかかり（試した環境では数十秒から数分）、2 回目からは数秒で終わります。
