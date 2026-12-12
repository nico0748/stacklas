---
intro: Python の基本文法を、手を動かしながら上から順に読めるようにまとめています。コードはそのまま python ファイルに貼って実行できます。
requires: Python 3.10 以降（match 文と X | Y 形式の型ヒントを使うため）
playground: https://www.online-python.com/
resources:
  - { label: 公式チュートリアル（日本語）, url: https://docs.python.org/ja/3/tutorial/ }
  - { label: 標準ライブラリリファレンス, url: https://docs.python.org/ja/3/library/ }
---

### はじめの一歩

`hello.py` を作って実行します。対話モード（REPL）は `python3` だけで起動し、式を打つとすぐ結果が出ます。

```python
print("Hello, World!")
name = input("名前は? ")
print(f"こんにちは、{name} さん")
```

```sh
python3 hello.py
```

インデント（字下げ）がブロックの区切りです。`{}` は使わず、スペース 4 つで揃えます。

### 変数と基本の型

型宣言は不要で、代入した値で型が決まります。`type()` で確認できます。

```python
count = 3            # int（整数。桁数の上限なし）
price = 1.5          # float（浮動小数点数）
title = "Stacklas"   # str（文字列）
is_ok = True         # bool（True / False）
nothing = None       # 値がないことを表す

print(type(count))   # <class 'int'>
print(7 / 2, 7 // 2, 7 % 2, 2 ** 10)  # 3.5 3 1 1024
print(int("42") + 1, str(42) + "!")   # 43 42!
```

### 文字列の操作

f-string（`f"..."`）で値を埋め込むのが基本です。文字列は変更できない（イミュータブル）ので、メソッドは新しい文字列を返します。

```python
lang = "python"
print(f"{lang.upper()} は {len(lang)} 文字")   # PYTHON は 6 文字
print(f"{3.14159:.2f}", f"{42:>5}", f"{1234567:,}")  # 3.14    42 1,234,567

s = "  a,b,c  "
print(s.strip().split(","))       # ['a', 'b', 'c']
print("-".join(["x", "y", "z"]))  # x-y-z
print("py" in "python", lang.startswith("py"), lang.replace("py", "Py"))
print(lang[0], lang[-1], lang[1:4])  # p n yth （スライス）
```

### 条件分岐とループ

```python
score = 72
if score >= 80:
    grade = "A"
elif score >= 60:
    grade = "B"
else:
    grade = "C"

label = "合格" if score >= 60 else "不合格"   # 条件式（三項演算子）

for i in range(3):                 # 0, 1, 2
    print(i)

for i, fruit in enumerate(["apple", "banana"]):
    print(i, fruit)

for name, age in zip(["Ann", "Bob"], [20, 30]):
    print(name, age)

n = 0
while n < 3:
    n += 1
```

Python 3.10 からは `match` 文で構造に応じた分岐が書けます。

```python
def describe(cmd):
    match cmd.split():
        case ["go", direction]:
            return f"{direction} へ移動"
        case ["quit" | "exit"]:
            return "終了"
        case _:
            return "不明なコマンド"

print(describe("go north"))  # north へ移動
```

### 関数

引数にはデフォルト値とキーワード指定が使えます。`*args` は可変長の位置引数、`**kwargs` は可変長のキーワード引数です。

```python
def greet(name, greeting="こんにちは"):
    return f"{greeting}、{name}"

print(greet("Nico"))                    # こんにちは、Nico
print(greet("Nico", greeting="やあ"))   # やあ、Nico

def total(*nums, **options):
    s = sum(nums)
    return round(s, options.get("digits", 0))

print(total(1.25, 2.5, digits=1))       # 3.8

square = lambda x: x * x                # 無名関数
print(sorted(["bb", "a", "ccc"], key=len))  # ['a', 'bb', 'ccc']
```

デフォルト値にリストや辞書を直接書くと、呼び出しをまたいで共有されてしまいます。`None` を既定にして関数の中で作るのが定石です。

### リスト・辞書・集合・タプル

```python
nums = [3, 1, 2]              # list: 順序あり・変更可
nums.append(5)
nums.sort()                   # その場で並べ替え → [1, 2, 3, 5]
print(nums[-1], len(nums), sum(nums))

user = {"name": "Ann", "age": 20}   # dict: キーと値
user["email"] = "ann@example.com"
print(user.get("phone", "未登録"))  # キーがなければ既定値
for key, value in user.items():
    print(key, value)

tags = {"web", "cli", "web"}  # set: 重複なし → {'web', 'cli'}
print(tags & {"cli", "ai"})   # 積集合 {'cli'}

point = (10, 20)              # tuple: 変更不可
x, y = point                  # アンパック（分割代入）
first, *rest = [1, 2, 3, 4]   # first=1, rest=[2, 3, 4]
```

### 内包表記

ループで新しいリストや辞書を作る処理を 1 行で書けます。

```python
squares = [n * n for n in range(10) if n % 2 == 0]   # [0, 4, 16, 36, 64]
lengths = {w: len(w) for w in ["go", "rust", "python"]}
unique_initials = {w[0] for w in ["apple", "avocado", "banana"]}
total = sum(n * n for n in range(1_000_000))         # ジェネレーター式（メモリを使わない）
```

### クラスとデータクラス

```python
class Counter:
    def __init__(self, start=0):
        self.value = start          # インスタンス変数

    def increment(self, step=1):
        self.value += step
        return self

    def __repr__(self):             # print したときの表示
        return f"Counter({self.value})"

c = Counter().increment().increment(5)
print(c)  # Counter(6)
```

値をまとめるだけのクラスは `dataclass` を使うと `__init__` や比較を自動で作ってくれます。

```python
from dataclasses import dataclass, field

@dataclass
class Tool:
    name: str
    stars: int = 0
    tags: list[str] = field(default_factory=list)

    @property
    def popular(self) -> bool:
        return self.stars >= 10_000

t = Tool("ruff", 30_000, ["python", "lint"])
print(t, t.popular)   # Tool(name='ruff', stars=30000, tags=['python', 'lint']) True
```

継承は `class Child(Parent):` と書き、親のメソッドは `super().method()` で呼びます。

### 例外処理

```python
def parse_port(text):
    try:
        port = int(text)
    except ValueError:
        raise ValueError(f"数値ではありません: {text!r}") from None
    if not 0 < port < 65536:
        raise ValueError(f"範囲外のポート番号: {port}")
    return port

try:
    parse_port("http")
except ValueError as e:
    print("エラー:", e)
else:
    print("成功したときだけ実行")
finally:
    print("必ず実行")
```

独自の例外は `class MyError(Exception): pass` で作れます。

### ファイルと JSON

`with` 文を使うとブロックを抜けるときに自動でファイルが閉じられます。パスの操作は `pathlib` が便利です。

```python
import json
from pathlib import Path

path = Path("data") / "tools.json"
path.parent.mkdir(exist_ok=True)

path.write_text(json.dumps({"tools": ["uv", "ruff"]}, ensure_ascii=False, indent=2), encoding="utf-8")
data = json.loads(path.read_text(encoding="utf-8"))
print(data["tools"])

with open(path, encoding="utf-8") as f:   # 1 行ずつ読む
    for line in f:
        print(line.rstrip())

for p in Path(".").glob("*.py"):         # ファイル一覧
    print(p.name, p.stat().st_size)
```

### モジュールとパッケージ

別ファイルの関数は `import` で使います。直接実行されたときだけ動かしたい処理は `if __name__ == "__main__":` の中に書きます。

```python
# utils.py
def slugify(text: str) -> str:
    return "-".join(text.lower().split())

if __name__ == "__main__":
    print(slugify("Hello Stacklas"))   # python3 utils.py のときだけ実行
```

```python
# main.py
from utils import slugify
import datetime as dt

print(slugify("My Tool"), dt.date.today())
```

外部ライブラリは仮想環境を作ってから `pip install`（または `uv add`）で入れます。手順はこのページのチートシートを参照してください。

### 型ヒント

型ヒントは実行時には強制されませんが、エディタの補完や mypy / pyright による検査に使われます。

```python
from typing import TypedDict

def mean(values: list[float]) -> float | None:
    return sum(values) / len(values) if values else None

class User(TypedDict):
    name: str
    age: int

def find(users: list[User], name: str) -> User | None:
    return next((u for u in users if u["name"] == name), None)
```

### よく使う標準ライブラリ

```python
from collections import Counter, defaultdict
from itertools import groupby, chain
from datetime import datetime, timedelta
import re

words = "a b a c b a".split()
print(Counter(words).most_common(2))     # [('a', 3), ('b', 2)]

groups = defaultdict(list)
for w in ["apple", "avocado", "banana"]:
    groups[w[0]].append(w)               # キーがなくても自動で [] を用意

print(list(chain([1, 2], [3])))          # [1, 2, 3]
print(datetime.now() + timedelta(days=7))
print(re.findall(r"\d+", "v1.2.30"))     # ['1', '2', '30']
```

### 非同期処理（asyncio）

I/O 待ちが多い処理（HTTP リクエストなど）を並行に進めるときに使います。`async def` で定義し、`await` で待ちます。

```python
import asyncio

async def fetch(name: str, delay: float) -> str:
    await asyncio.sleep(delay)      # ここで他のタスクに処理を譲る
    return f"{name} 完了"

async def main():
    results = await asyncio.gather(fetch("A", 1), fetch("B", 1), fetch("C", 1))
    print(results)                  # 約 1 秒で 3 つとも終わる

asyncio.run(main())
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を表示する関数 `top_words(text)` を書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```python
from collections import Counter
import re

def top_words(text: str, n: int = 3) -> list[tuple[str, int]]:
    words = re.findall(r"[a-z']+", text.lower())
    return Counter(words).most_common(n)

print(top_words("The cat and the hat. The END and the start"))
# [('the', 4), ('and', 2), ('cat', 1)]
```

</details>
