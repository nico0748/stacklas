---
can:
  - { text: たまったファイルの整理や照合を、標準ライブラリだけの短いコマンドにできる, see: 中身が同じファイルを探すコマンド }
  - { text: 文章を学習して分類する仕組みを、数式に近い形で組み立てられる, see: 問い合わせ文を分類する学習プログラム }
  - { text: Python のコード自体を読み取って、危ない書き方を見つける検査を作れる, see: 危険な呼び出しを見つける検査ツール }
  - { text: 型ヒントを書いた関数を、入力検査と説明書の付いた Web API にできる, see: FastAPI で型ヒントから API を作る }
  - { text: 大量の表や数値を、ループを書かずにまとめて計算できる, see: Polars で表の集計を式で書く }
checked: Python 3.14.11 で実行。mypy 2.5、FastAPI 0.168、Polars 2.2、NumPy 2.5、pytest 9.2
---

## この言語ならではの書き方

### デコレーターで関数を包む

> 再試行、記録、キャッシュのような処理を、関数の中身に触れずに `@` の 1 行で足す。

```python
import functools

def retry(times):
    def decorate(fn):
        @functools.wraps(fn)                  # 元の関数の名前や説明を引き継ぐ
        def wrapper(*args, **kwargs):
            for left in range(times - 1, -1, -1):
                try:
                    return fn(*args, **kwargs)
                except ConnectionError as e:
                    print(f"{fn.__name__}: {e}（残り {left} 回）")
                    if left == 0:
                        raise
        return wrapper
    return decorate

replies = iter(["503", "503", "ok"])          # 2 回失敗してから成功する通信の代わり

@retry(times=3)
def fetch(url):
    if (reply := next(replies)) != "ok":
        raise ConnectionError(reply)
    return f"{url} を取得"

print(fetch("/api/tools"))
# fetch: 503（残り 2 回）
# fetch: 503（残り 1 回）
# /api/tools を取得
```

`@retry(times=3)` は、関数を定義したあとに `fetch = retry(times=3)(fetch)` と書くのと同じです。関数を受け取って別の関数を返すものなら、何でも `@` の後ろに置けます。`@retry` のように丸かっこを付けずに使う形なら、関数の入れ子は 1 段減ります。

`decorate(fn)` が動くのは、`fetch` を呼んだときではなく、`def` の行を読み込んだときの 1 回だけです。このため、包まずに一覧へ登録して元の関数をそのまま返す、という使い方もできます。[Flask](/entries/flask/) の `@app.route("/")` はこの形です。

`functools.wraps` を忘れると、`fetch.__name__` は `wrapper` になり、ログや `help()` から元の名前が消えます。結果を覚えておくだけなら、標準の `@functools.cache` を使います。

### 演算子や構文に応える特殊メソッド

> 自作のクラスを、`for`、`in`、`>=`、`&` などの書き方にそのまま対応させる。

```python
class Pages:
    def __init__(self, items, size):
        self.items, self.size = items, size
    def __len__(self):
        return -(-len(self.items) // self.size)        # 切り上げの割り算
    def __getitem__(self, i):
        if not 0 <= i < len(self):
            raise IndexError(i)
        return self.items[i * self.size:(i + 1) * self.size]

pages = Pages(["uv", "ruff", "mypy", "pytest", "rich"], 2)
print(len(pages), pages[1])          # 3 ['mypy', 'pytest']
print(["rich"] in pages)             # True
for page in reversed(pages):
    print(page, end=" ")             # ['rich'] ['mypy', 'pytest'] ['uv', 'ruff']
```

`len(x)` は `x.__len__()` を、`x[1]` は `x.__getitem__(1)` を呼びます。何かを継承する必要はなく、決まった名前のメソッドがあれば構文の側が使います。`for` と `in` は、専用のメソッドがなければ `__getitem__` を 0 から順に試します。

比較演算子は `True` / `False` 以外も返せます。次は、比較から MongoDB 形式の検索条件を作る例です。

```python
class Cond(dict):
    def __and__(self, other):
        return Cond({"$and": [self, other]})

class Field:
    def __init__(self, name):
        self.name = name
    def __ge__(self, value):
        return Cond({self.name: {"$gte": value}})
    def __eq__(self, value):
        return Cond({self.name: value})

age, plan = Field("age"), Field("plan")
print((age >= 20) & (plan == "pro"))   # {'$and': [{'age': {'$gte': 20}}, {'plan': 'pro'}]}
print(age >= 20 and plan == "pro")     # {'plan': 'pro'}
```

`and` と `or` には特殊メソッドがありません。左が真とみなされれば右をそのまま返すので、最後の行では `age` の条件が黙って消えます。`&` は `>=` より先に結び付くため、比較のほうに丸かっこが要ります。[pandas](/entries/pandas/) や [SQLAlchemy](/entries/sqlalchemy/) の条件を `&` と丸かっこで書くのも、同じ理由です。

### 自作の with で後始末を約束する

> 途中で例外が出ても必ず元に戻る処理を、`with` で使える形にする。

```python
from contextlib import contextmanager
from pathlib import Path
from uuid import uuid4

@contextmanager
def atomic_write(path):
    tmp = Path(f"{path}.{uuid4().hex}.tmp")   # 呼び出しごとに別の作業ファイル
    try:
        with tmp.open("w", encoding="utf-8") as f:
            yield f                       # ここで with の中身が動く
        tmp.replace(path)                 # 最後まで書けたときだけ差し替える
    finally:
        tmp.unlink(missing_ok=True)

with atomic_write("config.ini") as f:
    f.write("port=8000\n")

try:
    with atomic_write("config.ini") as f:
        f.write("port=")
        raise RuntimeError("書き込みの途中で停止")
except RuntimeError as e:
    print(e)                              # 書き込みの途中で停止

print(Path("config.ini").read_text().strip())   # port=8000
print(list(Path(".").glob("*.tmp")))            # []
```

`yield` より前が入るときの処理、後ろが抜けるときの処理です。`with` の中で起きた例外は `yield` の行で発生し直すので、`tmp.replace` は飛ばされ、`finally` は実行されます。`try` / `finally` を書かないと、失敗したときに作業用の `.tmp` ファイルが残ります。

クラスで作るなら `__enter__` と `__exit__` の 2 つのメソッドを書きます。状態を持って何度も使うものはクラス、1 回きりの前後処理は `@contextmanager` が向いています。よくあるものは標準にもあり、`contextlib.chdir`（作業フォルダーを一時的に移す）や `tempfile.TemporaryDirectory` がそのまま使えます。

### yield で処理を 1 件ずつ流す

> 大きなファイルや終わりのない入力を、全部は読み込まずに段階を分けて処理する。

```python
from itertools import count, islice

def read_log():                       # 終わりのないログの代わり
    for n in count(1):
        print("読む", n, end=" / ")
        yield f"{n} {'ERROR' if n % 2 == 0 else 'INFO'}"

def only_errors(lines):
    for line in lines:
        if line.endswith("ERROR"):
            yield line

errors = only_errors(read_log())
print("まだ何も読んでいない")
print(list(islice(errors, 2)))
# まだ何も読んでいない
# 読む 1 / 読む 2 / 読む 3 / 読む 4 / ['2 ERROR', '4 ERROR']
```

`yield` を含む関数は、呼んでも本体が動かず、ジェネレーターを返します。値を 1 つ求められるたびに次の `yield` まで進むので、段をつないでも途中のリストはできません。ファイルも `for line in f` で 1 行ずつ渡せるため、メモリより大きいログでも同じ形で処理できます。

`yield from` は、別のジェネレーターの値をそのまま流します。木の形のデータを、呼ぶ側からは 1 本の並びに見せられます。

```python
def names(node):
    yield node["name"]
    for child in node.get("children", []):
        yield from names(child)

app = {"name": "app", "children": [{"name": "main.py"}]}
tree = {"name": "src", "children": [app, {"name": "tests"}]}
found = names(tree)
print("main.py" in found, list(found))   # True ['tests']
print(list(names(tree)))                 # ['src', 'app', 'main.py', 'tests']
```

`found` は `in` で `main.py` まで読み進めたので、残りは `tests` だけです。2 回以上使う結果は `list()` にしておきます。

### 代入は値に名札を付けるだけ

> 片方を変えたらもう片方も変わった、という現象がなぜ起きるかを見分ける。

```python
a = [1, 2]
b = a                         # コピーではなく、同じリストに 2 つ目の名札
b += [3]                      # 同じリストに書き足す
print(a, a is b)              # [1, 2, 3] True
b = b + [4]                   # 新しいリストを作り、b の名札だけを移す
print(a, b)                   # [1, 2, 3] [1, 2, 3, 4]

grid = [[0] * 3] * 2          # 同じ行を 2 回並べている
grid[0][0] = 9
print(grid)                   # [[9, 0, 0], [9, 0, 0]]
grid = [[0] * 3 for _ in range(2)]
grid[0][0] = 9
print(grid)                   # [[9, 0, 0], [0, 0, 0]]

buttons = [lambda: n for n in range(3)]
print([press() for press in buttons])           # [2, 2, 2]
buttons = [lambda n=n: n for n in range(3)]
print([press() for press in buttons])           # [0, 1, 2]
```

変数は値を入れる箱ではなく、値を指す名前です。関数の引数も同じで、渡したリストを関数の中で `append` すると、呼んだ側のリストが変わります。文字列や数値は中身を変えられないので、`+=` は必ず新しい値を作り、この問題は起きません。

`lambda` が覚えるのは、そのときの値ではなく `n` という名前です。呼ぶころには `n` が 2 になっているため、全部が 2 を返します。既定値は定義したときに 1 度だけ計算されるので、`n=n` と書くとその時点の値が残ります。

中身ごと分けたいときは `copy.deepcopy(x)`、外側だけでよければ `x.copy()` を使います。

### for の else と式の中の代入

> 「見つからなかったとき」と「調べた結果をすぐ使う」を、目印の変数なしで書く。

```python
import re

def find_port(lines):
    for line in lines:
        if m := re.fullmatch(r"port\s*=\s*(\d+)", line):   # 代入しながら調べる
            port = int(m[1])
            break
    else:                                                  # break しなかったとき
        port = 8000
    if not 1 <= port < 65536:                              # 比較はつなげて書ける
        raise ValueError(port)
    return port

print(find_port(["host = localhost", "port = 3000"]))      # 3000
print(find_port(["host = localhost"]))                     # 8000

raw = ["12", "x", "7"]
print([n for s in raw if (n := int(s) if s.isdigit() else 0) > 5])   # [12, 7]

print(1 in [1, 2] == True, (1 in [1, 2]) == True)          # False True
```

`for` の `else` は、`break` せずに終わったときに動きます。要素が 0 個で 1 度も回らなかったときも同じです。ほかの言語なら `found = False` のような目印を置く場面です。`:=` は値を変数に入れたうえで、その値を式の結果にします。内包表記の条件で計算した値を、取り出す側でも使えます。

`1 <= port < 65536` は `1 <= port and port < 65536` と同じ意味です。`in` と `==` も比較演算子なので、最後の行の左は `(1 in [1, 2]) and ([1, 2] == True)` とつながり、`False` になります。`True` との比較は書かず、`if 1 in [1, 2]:` とします。

## 一歩進んだ記法

### match で入れ子のデータをほどく

> API から届いた JSON の形ごとに、必要な値を取り出しながら処理を分ける。

```python
from http import HTTPStatus

def summarize(event):
    match event:
        case {"type": "push", "branch": "main" | "release" as branch,
              "commits": [_, *_] as commits}:
            return f"{branch} に {len(commits)} 件"
        case {"type": "issue", "user": {"name": str(name)}, "labels": labels} if "bug" in labels:
            return f"{name} が不具合を報告"
        case {"type": "deploy", "status": HTTPStatus.OK}:
            return "公開しました"
        case {"type": str(kind), **rest}:
            return f"未対応: {kind} {sorted(rest)}"
        case _:
            raise ValueError(event)

push = {"type": "push", "branch": "main", "commits": ["a1", "b2"], "id": 7}
print(summarize(push))                               # main に 2 件
issue = {"type": "issue", "user": {"name": "Ann"}, "labels": ["bug", "ui"]}
print(summarize(issue))                              # Ann が不具合を報告
print(summarize({"type": "deploy", "status": 200}))  # 公開しました
empty = {"type": "push", "branch": "main", "commits": []}
print(summarize(empty))                              # 未対応: push ['branch', 'commits']
```

`case` に書くのは値ではなく形です。辞書は書いたキーだけを調べ、余分な `id` があっても一致します。`str(name)` は「文字列なら `name` に入れる」、`as` は一致した部分に名前を付ける、`if` は形が合ったあとの条件です。`@dataclass` のクラスも `case Point(x=0, y=y):` と書いてほどけます。

ただの名前は「何でも一致して、その名前に入る」という意味です。定数と比べるつもりで書くと、すべてに一致します。

```python
NOT_FOUND = 404

def label(status):
    match status:
        case NOT_FOUND:                  # 比較ではなく、NOT_FOUND への代入
            return "見つからない"

print(label(200))                        # 見つからない
```

定数と比べるときは、`HTTPStatus.NOT_FOUND` のように `.` の付いた名前か、`404` と書きます。1 つの値を 2、3 通りに分けるだけなら `if` / `elif` で足ります。

### 属性の読み書きを引き受けるディスクリプタ

> 値の範囲や型の検査を部品にして、いくつもの属性で使い回す。

```python
class Between:
    def __init__(self, low, high):
        self.low, self.high = low, high
    def __set_name__(self, owner, name):       # クラスを作るときに属性名が届く
        self.name = name
    def __get__(self, obj, owner=None):
        return self if obj is None else obj.__dict__[self.name]
    def __set__(self, obj, value):
        if not self.low <= value <= self.high:
            raise ValueError(f"{self.name} は {self.low}〜{self.high}: {value}")
        obj.__dict__[self.name] = value

class Server:
    port = Between(1, 65535)
    workers = Between(1, 32)
    def __init__(self, port, workers):
        self.port, self.workers = port, workers

server = Server(8000, 4)
server.workers += 1
print(server.workers)                          # 5
try:
    server.port = 70000
except ValueError as e:
    print(e)                                   # port は 1〜65535: 70000
```

`server.port` を読むと、Python はまずクラスの側を見ます。そこに `__get__` や `__set__` を持つオブジェクト（ディスクリプタ）があれば、読み書きをそちらに任せます。検査する属性が 1 つなら `@property` で足り、同じ検査が何度も出てきたらディスクリプタにします。

値を `obj` ではなく `self.value` に置くと、`Between` はクラスに 1 つしかないので、すべての `Server` が同じポート番号になります。

メソッドの `self` が自動で入るのも同じ仕組みです。クラスに書いた関数も `__get__` を持っていて、インスタンスから読んだときに `self` を詰めた形へ変わります。

```python
print(str.upper)                               # <method 'upper' of 'str' objects>
print(list(map(str.upper, ["uv", "ruff"])))    # ['UV', 'RUFF']
shout = "uv".upper                             # 読み出した時点で "uv" と結び付く
print(shout())                                 # UV
```

### Protocol と型引数で形を指定する

> 継承させずに「`price` を読めるもの」とだけ約束し、mypy に確かめさせる。

`[T: …]` という型引数の書き方は Python 3.12 以降のものです。

```python
from collections.abc import Iterable
from dataclasses import dataclass
from typing import Protocol

class Priced(Protocol):
    @property
    def price(self) -> int: ...

def cheapest[T: Priced](items: Iterable[T]) -> T:
    return min(items, key=lambda item: item.price)

@dataclass(frozen=True)
class Book:
    title: str
    price: int

book = cheapest([Book("入門", 2800), Book("詳解", 4200)])
print(book.title)                 # 入門（戻り値は Priced ではなく Book）
cheapest(["入門", "詳解"])        # AttributeError: 'str' object has no attribute 'price'
```

```sh
mypy shop.py
```

```text
shop.py:19: error: Value of type variable "T" of "cheapest" cannot be "str"  [type-var]
Found 1 error in 1 file (checked 1 source file)
```

`Book` は `Priced` を継承していませんが、読める `price` があるので合格します。ほかのライブラリのクラスのように、親を足せないものにも型を付けられます。共通の実装も持たせたいときは、継承する抽象クラス（`abc.ABC`）を使います。

型ヒントは実行時に調べられないため、最後の行は動かすと関数の中で止まります。mypy を使えば、動かす前に見つかります。

`Protocol` の側を `price: int` と書くと、読み書き両方ができる属性という意味になります。すると、書き換えられない `frozen=True` の `Book` は約束を満たさず、正しいはずの `cheapest([Book(…), …])` まで `cannot be "Book"` というエラーになります。読むだけなら、上のように `@property` にします。

### TaskGroup で並行処理をまとめる

> 1 つ失敗したら残りも止める、時間を区切る、を書き忘れのない形にする。

`TaskGroup` と `except*` は Python 3.11 以降で使えます。

```python
import asyncio

async def fetch(name, delay, error=None):
    try:
        await asyncio.sleep(delay)            # 通信の代わり
        if error:
            raise error
        return f"{name} 完了"
    except asyncio.CancelledError:
        print(name, "を取り消し")
        raise                                 # 取り消しは握りつぶさない

async def main():
    async with asyncio.timeout(1):            # 全体で 1 秒まで
        async with asyncio.TaskGroup() as tg:
            tasks = [tg.create_task(fetch(n, 0.01)) for n in ("A", "B")]
    print([t.result() for t in tasks])        # ['A 完了', 'B 完了']

    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(fetch("C", 0.01, ValueError("壊れた応答")))
            tg.create_task(fetch("D", 5))
    except* ValueError as group:              # D を取り消し
        print(group.exceptions)               # (ValueError('壊れた応答'),)

asyncio.run(main())
```

`async with` のブロックは、中で始めた処理がすべて終わるまで抜けません。`asyncio.gather` は 1 つが失敗しても残りを動かしたままにしますが、`TaskGroup` は残りを取り消してから例外を出します。失敗が同時に何件も起きうるので、例外は `ExceptionGroup` にまとめられます。`except*` は、その中から型の合うものだけを取り出します。普通の `except ValueError` では受け取れません。

`async def` の中で `time.sleep` や `requests.get` のような待つ関数を呼ぶと、ほかの処理も全部止まります。

```python
import asyncio, time

async def main():
    start = time.perf_counter()
    await asyncio.gather(*(asyncio.to_thread(time.sleep, 0.2) for _ in range(3)))
    print(f"{time.perf_counter() - start:.1f} 秒")      # 0.2 秒（直接呼ぶと 0.6 秒）

asyncio.run(main())
```

`asyncio.to_thread` は、その関数を別のスレッドで動かして `await` できる形にします。

### t 文字列で埋め込む値を別扱いする

> f 文字列と同じ見た目のまま、値だけをエスケープして HTML や SQL を作る。

Python 3.14 以降の書き方です。

```python
from html import escape
from string.templatelib import Interpolation, Template

def html(template: Template) -> str:
    if not isinstance(template, Template):
        raise TypeError("t 文字列を渡してください")
    return "".join(
        escape(str(part.value)) if isinstance(part, Interpolation) else part
        for part in template
    )

def sql(template: Template) -> tuple[str, list]:
    return "?".join(template.strings), list(template.values)

name = "<script>alert(1)</script>"
print(html(t"<li>{name}</li>"))
# <li>&lt;script&gt;alert(1)&lt;/script&gt;</li>
print(sql(t"SELECT * FROM users WHERE name = {name} AND age > {20}"))
# ('SELECT * FROM users WHERE name = ? AND age > ?', ['<script>alert(1)</script>', 20])

try:
    html(f"<li>{name}</li>")
except TypeError as e:
    print(e)                       # t 文字列を渡してください
```

`f"..."` はその場で 1 本の文字列になりますが、`t"..."` は `Template` というオブジェクトになります。自分が書いた部分（`strings`）と、`{}` に入れた値（`values`）が分かれたまま残るので、受け取った関数が値の扱いを決められます。`Interpolation` には、値のほかに元の式の文字列（`expression`）や書式の指定（`format_spec`）も入っています。

この `html` のエスケープが効くのは、タグの中身と、引用符で囲んだ属性の値です。`href` の URL や `<script>` の中身は、別の検査が要ります。

`f` と `t` は 1 文字違いで、`f` を付けると値は混ざったあとです。上の `html` のように、`Template` 以外を断っておくと打ち間違いに気づけます。表示するだけの文字列には f 文字列を使います。

## 小さな実装例

### 中身が同じファイルを探すコマンド

> ダウンロードや写真の重複を、パス操作からハッシュ計算まで標準ライブラリだけで見つける。

フォルダーの中から、名前が違っても中身が同じファイルの組を一覧にするコマンドです。`hashlib.file_digest` を使うので Python 3.11 以降で動きます。`dupes.py` として保存します。

```python
import argparse
import hashlib
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

def digest(path: Path) -> str:
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def group(keys, paths) -> list[list[Path]]:
    groups = defaultdict(list)
    for key, path in zip(keys, paths, strict=True):
        groups[key].append(path)
    return [found for found in groups.values() if len(found) > 1]

def find_duplicates(root: Path, pattern: str) -> list[list[Path]]:
    files = sorted(p for p in root.rglob(pattern)
                   if p.is_file() and not p.is_symlink())   # リンクは数えない
    same_size = group((p.stat().st_size for p in files), files)    # 大きさが違えば中身も違う
    suspects = [p for paths in same_size for p in paths]
    with ThreadPoolExecutor() as pool:
        return group(pool.map(digest, suspects), suspects)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="中身が同じファイルを探す")
    parser.add_argument("root", type=Path)
    parser.add_argument("--pattern", default="*", help="例: '*.jpg'")
    args = parser.parse_args()

    wasted = 0
    for first, *copies in find_duplicates(args.root, args.pattern):
        size = first.stat().st_size
        wasted += size * len(copies)
        print(f"{size:>9,} B  {first.relative_to(args.root)}")
        for path in copies:
            print(f"{'同じ':>9}  {path.relative_to(args.root)}")
    print(f"{wasted:,} バイト減らせます")
```

写真とメモの入ったフォルダーを調べた結果です。

```sh
python3 dupes.py photos
```

```text
  120,000 B  2026/sea.jpg
       同じ  backup/sea (1).jpg
       同じ  backup/umi.jpg
       12 B  memo.txt
       同じ  notes/memo.txt
240,012 バイト減らせます
```

`type=Path` のように、引数の変換には文字列を受け取る関数やクラスをそのまま渡せます。`python3 dupes.py --help` の表示も、この定義から作られます。

標準の Python は、1 つのプロセスの中では Python のコードを同時に 1 本のスレッドでしか動かしません（GIL という仕組み）。それでもここでスレッドが効くのは、ファイルの読み込みと `hashlib` の計算が C で書かれていて、その間は GIL を手放すからです。Python のループが重い処理では、`ProcessPoolExecutor` に替えて別のプロセスに分けます。

### 危険な呼び出しを見つける検査ツール

> Python のコードを木の形で読み込み、文字列の検索では拾えない書き方まで調べる。

`eval` や `shell=True` のように、外から来た文字列を実行しかねない呼び出しを報告するコマンドです。`danger.py` として保存します。

```python
import ast
import sys
from pathlib import Path

def check(node: ast.AST) -> str | None:
    match node:
        case ast.Call(func=ast.Name(id="eval" | "exec"), args=[ast.Constant(), *_]):
            return None                       # 決まった文字列だけなら見逃す
        case ast.Call(func=ast.Name(id="eval" | "exec" as name)):
            return f"{name} に組み立てた文字列を渡しています"
        case ast.Call(func=ast.Attribute(value=ast.Name(id="pickle"), attr="load" | "loads")):
            return "pickle は読み込むだけでコードを実行できます"
        case ast.Call(keywords=keywords):
            for kw in keywords:
                match kw:
                    case ast.keyword(arg="shell", value=ast.Constant(value=True)):
                        return "shell=True はシェルの記号も解釈します"
    return None

def scan(path: Path) -> int:
    source = path.read_text(encoding="utf-8")
    lines, found = source.splitlines(), 0
    for node in ast.walk(ast.parse(source, filename=str(path))):
        if message := check(node):
            print(f"{path}:{node.lineno}: {message}\n    {lines[node.lineno - 1].strip()}")
            found += 1
    return found

if __name__ == "__main__":
    total = sum(scan(p) for root in sys.argv[1:] for p in sorted(Path(root).rglob("*.py")))
    print(f"{total} 件")
    sys.exit(1 if total else 0)
```

次の `app/tools.py` を調べます。

```python
import pickle, subprocess

# eval(text) は使わない
def run(text, name):
    print("shell=True の例")
    subprocess.run(
        f"convert {name}",
        shell=True,
    )
    return eval("1 + 1"), eval(text), pickle.loads(text)
```

```sh
python3 danger.py app
```

```text
app/tools.py:6: shell=True はシェルの記号も解釈します
    subprocess.run(
app/tools.py:10: eval に組み立てた文字列を渡しています
    return eval("1 + 1"), eval(text), pickle.loads(text)
app/tools.py:10: pickle は読み込むだけでコードを実行できます
    return eval("1 + 1"), eval(text), pickle.loads(text)
3 件
```

`ast.parse` は、コードを実行せずに構文の木へ変えます。コメントや文字列の中の `eval` は呼び出しではないので拾わず、複数行に分かれた `shell=True` は拾えます。木の節はただのオブジェクトなので、`match` で「`shell` という名前の引数が `True` の呼び出し」という形をそのまま書けます。`import pickle as p` のような別名には対応していないため、仕事のコードには [Ruff](/entries/ruff/) の `S` ルールを使います。

### 問い合わせ文を分類する学習プログラム

> 例文の数を数えるだけで、新しい文がどの種類に近いかを確率で答える。

過去の問い合わせと担当の組から学習し、新しい文の担当を推定するプログラムです。ナイーブベイズという、単語の出方から確率を求める方法を使います。`triage.py` として保存します。

```python
from collections import Counter, defaultdict
from math import exp, log

EXAMPLES = [
    ("請求", "先月の請求書を再発行してください"),
    ("請求", "クレジットカードの支払いが二重になっています"),
    ("請求", "領収書の宛名を変更したい"),
    ("障害", "ログインするとエラー画面になります"),
    ("障害", "昨日から画面が真っ白で動きません"),
    ("障害", "アプリが起動直後に落ちます"),
    ("要望", "ダークモードに対応してほしいです"),
    ("要望", "一覧を並べ替える機能がほしい"),
]

def features(text: str) -> list[str]:
    return [a + b for a, b in zip(text, text[1:])]          # 2 文字ずつに区切る

class NaiveBayes:
    def __init__(self, examples):
        self.docs = Counter(label for label, _ in examples)
        self.words = defaultdict(Counter)
        for label, text in examples:
            self.words[label].update(features(text))
        self.vocab = len(set().union(*self.words.values()))

    def score(self, label: str, text: str) -> float:
        seen = self.words[label]
        base = seen.total() + self.vocab
        return log(self.docs[label]) + sum(log((seen[w] + 1) / base) for w in features(text))

    def predict(self, text: str) -> dict[str, float]:
        scores = {label: self.score(label, text) for label in self.docs}
        top = max(scores.values())
        weights = {label: exp(s - top) for label, s in scores.items()}
        return {label: w / sum(weights.values()) for label, w in weights.items()}

model = NaiveBayes(EXAMPLES)
for text in ["カードの請求が二重です", "画面が固まって動きません", "支払いの領収書がほしい"]:
    result = model.predict(text)
    best = max(result, key=result.get)
    print(f"{best} {result[best]:.0%}  {text}")
```

```sh
python3 triage.py
```

```text
請求 92%  カードの請求が二重です
障害 96%  画面が固まって動きません
要望 72%  支払いの領収書がほしい
```

`Counter` は、ないキーを読むと 0 を返す辞書です。初めて見る文字の組も `seen[w] + 1` と書くだけで扱え、`total()`（Python 3.10 以降）で合計も出ます。`zip(text, text[1:])` は、1 つずらした自分自身と組にして隣り合う 2 文字を取り出す書き方です。`score` の式は、教科書の「確率の対数を足す」という定義とほぼ同じ形になります。

3 つめは「請求」が正解ですが、外れました。要望の例文にある「がほしい」に引かれたためで、8 件の例文ではこうした偏りがそのまま出ます。例文を増やすときは、同じ計算に精度の測り方まで付いた [scikit-learn](/entries/scikit-learn/) の `MultinomialNB` を使います。

## ライブラリと組み合わせる

### FastAPI で型ヒントから API を作る

> 引数の型を書くだけで、入力の変換と検査、エラーの返答、説明書のページまで付く。

```sh
pip install "fastapi[standard]"
```

`main.py` として保存します。

```python
from typing import Annotated
from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, Field

app = FastAPI()

class Tool(BaseModel):
    name: str = Field(min_length=1)
    stars: int = Field(default=0, ge=0)
    tags: list[str] = []

tools: dict[int, Tool] = {1: Tool(name="ruff", stars=30000, tags=["lint"])}

@app.get("/tools")
def list_tools(tag: str | None = None, limit: Annotated[int, Query(le=100)] = 20) -> list[Tool]:
    return [t for t in tools.values() if tag is None or tag in t.tags][:limit]

@app.get("/tools/{tool_id}")
def get_tool(tool_id: int) -> Tool:
    if tool_id not in tools:
        raise HTTPException(404, "見つかりません")
    return tools[tool_id]

@app.post("/tools", status_code=201)
def create_tool(tool: Tool) -> dict[str, int]:
    tools[len(tools) + 1] = tool
    return {"id": len(tools)}
```

```sh
fastapi dev main.py
curl "localhost:8000/tools?tag=lint"   # [{"name":"ruff","stars":30000,"tags":["lint"]}]
curl localhost:8000/tools -H "Content-Type: application/json" \
  -d '{"name":"uv","stars":"900"}'     # {"id":2}
curl -s localhost:8000/tools/abc | python3 -m json.tool
```

```json
{
    "detail": [
        {
            "type": "int_parsing",
            "loc": [
                "path",
                "tool_id"
            ],
            "msg": "Input should be a valid integer, unable to parse string as an integer",
            "input": "abc"
        }
    ]
}
```

どの関数にも、文字列から数値への変換や検査のコードはありません。`http://localhost:8000/docs` を開くと、同じ型ヒントから作られた説明書が表示され、その場で呼び出しを試せます。[FastAPI](/entries/fastapi/) が URL、`?` の後ろ、本文のどこから値を取るかも、引数の名前と型で決まります。

型ヒントは実行を縛りませんが、消えずに関数へ残っていて、プログラムから読めます。次は、その仕組みだけを取り出したものです。

```python
import inspect

def call(fn, raw):
    params = inspect.signature(fn).parameters
    return fn(**{name: params[name].annotation(value) for name, value in raw.items()})

def resize(width: int, ratio: float):
    return width * ratio

print(call(resize, {"width": "800", "ratio": "0.5"}))   # 400.0
```

`async def` で書いた関数の中で `time.sleep` のような待つ処理を呼ぶと、サーバー全体の返事が止まります。`await` できるライブラリを使わないなら、上のように普通の `def` で書きます。FastAPI は `def` の関数を別のスレッドで動かします。

### Polars で表の集計を式で書く

> CSV の絞り込み、列の計算、グループごとの集計を、1 行ずつのループなしで書く。

```sh
pip install polars
```

次の `sales.csv` を使います。

```text
store,item,price,qty
東京,本,1200,3
大阪,本,1200,1
東京,ペン,300,10
大阪,ノート,450,4
東京,ノート,450,0
```

```python
import polars as pl

yen = pl.col("price") * pl.col("qty")       # まだ計算しない「式」

report = (
    pl.scan_csv("sales.csv")
    .filter(pl.col("qty") > 0)
    .group_by("store")
    .agg(
        yen.sum().alias("total"),
        pl.col("item").sort_by(yen).last().alias("best"),
    )
    .with_columns((pl.col("total") / pl.col("total").sum() * 100).round(1).alias("share"))
    .sort("total", descending=True)
    .collect()                              # ここで初めて読み込んで計算する
)
print(report)
```

```text
shape: (2, 4)
┌───────┬───────┬────────┬───────┐
│ store ┆ total ┆ best   ┆ share │
│ ---   ┆ ---   ┆ ---    ┆ ---   │
│ str   ┆ i64   ┆ str    ┆ f64   │
╞═══════╪═══════╪════════╪═══════╡
│ 東京  ┆ 6600  ┆ 本     ┆ 68.8  │
│ 大阪  ┆ 3000  ┆ ノート ┆ 31.2  │
└───────┴───────┴────────┴───────┘
```

標準ライブラリだけで同じ `total` を出すと、行ごとの変換と足し込みを自分で書くことになります。

```python
import csv
from collections import Counter

totals = Counter()
with open("sales.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        totals[row["store"]] += int(row["price"]) * int(row["qty"])
print(totals)   # Counter({'東京': 6600, '大阪': 3000})
```

`pl.col("price") * pl.col("qty")` は掛け算の結果ではなく、「この 2 列を掛ける」という手順を表すオブジェクトです。Python では `*` や `>` の意味をクラスが決められるため、普通の計算と同じ見た目で手順を組み立てられます。[Polars](/entries/polars/) は手順を全部受け取ってから、使う列だけを読むように並べ替え、複数の CPU で実行します。

`and` は意味を変えられない演算子なので、条件をつなぐと止まります。`&` と丸かっこを使うか、`filter` に条件を並べます。

```python
import polars as pl

try:
    pl.col("qty") > 0 and pl.col("price") > 500
except TypeError as e:
    print(str(e).splitlines()[0])   # the truth value of an Expr is ambiguous
ok = (pl.col("qty") > 0) & (pl.col("price") > 500)
print(pl.read_csv("sales.csv").filter(ok).height)   # 2
```

すでに [pandas](/entries/pandas/) を受け取る作図や機械学習のライブラリへ渡すときは、`report.to_pandas()` で変換できます（pandas と pyarrow が必要です）。

### NumPy で似ている文章を探す

> 数万件のベクトルとの近さを、ループを書かずに 1 つの式で計算する。

```sh
pip install numpy
```

文章を数値の並び（ベクトル）に変えておくと、向きの近さで意味の近い文章を探せます。ここでは、変換済みの小さなベクトルを使います。

```python
import numpy as np

titles = np.array(["Python の型", "週末のカレー", "TypeScript の型", "カレーのスパイス"])
docs = np.array([[0.9, 0.1, 0.0], [0.0, 0.2, 0.9], [0.8, 0.3, 0.1], [0.1, 0.1, 0.8]])
query = np.array([1.0, 0.2, 0.0])

def unit(v):
    return v / np.linalg.norm(v, axis=-1, keepdims=True)   # 長さを 1 にそろえる

scores = unit(docs) @ unit(query)         # @ は行列の積。4 件分をまとめて計算
print(scores.round(2))                    # [1.   0.04 0.98 0.14]
print(titles[scores > 0.5])               # ['Python の型' 'TypeScript の型']
print(titles[np.argsort(-scores)[:2]])    # 点の高い順に 2 件。結果は上と同じ
```

`docs` は 4 行 3 列、長さの配列は 4 行 1 列ですが、割り算では 1 列のほうが 3 列分に広げて使われます（ブロードキャスト）。`scores > 0.5` は 4 つの真偽値の配列になり、それを `[]` に渡すと真の要素だけが残ります。

リストで書くと、同じ計算が二重のループになります。件数を増やして比べます。

```python
from timeit import repeat
import numpy as np

docs = np.random.default_rng(0).random((20_000, 256))
query = docs[0]
rows, q = docs.tolist(), query.tolist()

def with_list():
    return [sum(a * b for a, b in zip(row, q)) for row in rows]

def with_numpy():
    return docs @ query

print(np.allclose(with_list(), with_numpy()))      # True
for fn in (with_list, with_numpy):
    print(fn.__name__, f"{min(repeat(fn, number=1, repeat=5)) * 1000:.1f} ms")
# with_list 204.9 ms
# with_numpy 2.2 ms
```

時間は機械の性能や混み具合で大きく変わります。この環境で何度か測った差は、どの回も 10 倍以上でした。[NumPy](/entries/numpy/) の配列は同じ型の数値を隙間なく並べて持ち、計算は C で書かれたループが受け持ちます。配列を Python の `for` で 1 つずつ回すと、この速さは出ません。

リストのスライスはコピーですが、NumPy のスライスは元の配列の一部をそのまま見ています。

```python
import numpy as np

week = np.array([3, 5, 8, 13])
head = week[:2]
head[0] = 99
print(week)              # [99  5  8 13]
```

元を残したいときは `week[:2].copy()` とします。

### pytest で条件を並べてテストする

> 普通の `assert` を書くだけで、失敗したときに途中の値まで表示される。

```sh
pip install pytest
```

設定ファイルを読む `settings.py` と、そのテストです。

```python
# settings.py
import os
from pathlib import Path

def load(path: Path) -> dict[str, str]:
    values = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.strip() and not line.startswith("#"):
            key, _, value = line.partition("=")
            values[key.strip()] = os.environ.get(key.strip(), value.strip())
    return values
```

```python
# test_settings.py
import pytest
from settings import load

@pytest.fixture
def env_file(tmp_path):                  # tmp_path は pytest が用意する一時フォルダー
    path = tmp_path / ".env"
    path.write_text("# 本番用\nPORT = 8000\nURL=https://a.example/?q=1\n", encoding="utf-8")
    return path

@pytest.mark.parametrize("key, expected", [
    ("PORT", "8000"),
    ("URL", "https://a.example/?q=1"),   # 値の中の = は残る
])
def test_reads_value(env_file, key, expected):
    assert load(env_file)[key] == expected

def test_environment_wins(env_file, monkeypatch):
    monkeypatch.setenv("PORT", "3000")   # テストが終わると元に戻る
    assert load(env_file)["PORT"] == "3000"
```

```sh
pytest -q      # 3 passed in 0.01s
```

テスト関数の引数 `env_file` は、呼ぶ側が渡すのではなく、[pytest](/entries/pytest/) が引数の名前を見て同じ名前の関数（フィクスチャ）を実行し、結果を入れます。`tmp_path` や `monkeypatch` も同じ仕組みです。名前を打ち間違えると `fixture 'env_fil' not found` と出ます。

`settings.py` の最後の `value.strip()` を `value` に変えて動かすと、失敗の表示はこうなります。

```text
>       assert load(env_file)[key] == expected
E       AssertionError: assert ' 8000' == '8000'
E         
E         - 8000
E         +  8000
E         ? +
```

標準の `unittest` では `self.assertEqual(a, b)` のように、比べ方ごとのメソッドを使います。素の `assert` は失敗しても値を表示しませんが、pytest はテストを読み込むときに構文の木を書き換え、途中の値を残すようにしています。書き換えの対象はテストのファイルとプラグインに限られ、`settings.py` の中の `assert` はこの表示になりません。
