---
intro: Elixir の基本文法を、手を動かしながら上から順に読めるようにまとめています。コードはそのまま .exs ファイルに貼って elixir コマンドで実行できます（IEx に 1 行ずつ貼っても動きます）。
requires: Elixir 1.18 以降（最新の安定版は 1.20 系。型推論による警告は新しい版ほど詳しくなる）と、対応する Erlang/OTP
resources:
  - { label: Getting Started（公式ガイド）, url: https://hexdocs.pm/elixir/introduction.html }
  - { label: Elixir 標準ライブラリのドキュメント, url: https://hexdocs.pm/elixir/ }
  - { label: Elixir School（日本語あり）, url: https://elixirschool.com/ja }
  - { label: Phoenix Framework, url: https://www.phoenixframework.org/ }
---

### はじめの一歩

`hello.exs` を作って実行します。`IO.puts` は文字列を表示して改行し、`IO.inspect` は値をデバッグ向けの形で表示します（表示した値をそのまま返すので、式の途中にも挟めます）。

```elixir
IO.puts("Hello, World!")
name = "Alchemist"
IO.puts("こんにちは、#{name} さん")
IO.inspect([1, 2, 3])   # [1, 2, 3]
```

```sh
elixir hello.exs   # スクリプトとして実行
iex                # 対話環境（h String.upcase でドキュメントを表示）
```

文末の `;` は不要です。ブロックは `do ... end` で囲み、インデントはスペース 2 つが慣習です。`.exs` はスクリプト、`.ex` はコンパイルして使うソースファイルの拡張子です。

### 変数と基本の型

データはすべて**不変（イミュータブル）**です。同じ名前に再び代入（再束縛）はできますが、元の値そのものが書き換わることはありません。`:ok` のようにコロンで始まる値は**アトム**で、名前そのものが値になる定数です。

```elixir
count = 3            # 整数（桁数の上限なし）
price = 1.5          # 浮動小数点数
ok? = true           # true / false（実体はアトム :true / :false）
status = :active     # アトム
nothing = nil        # 値がない（これもアトム :nil）

IO.inspect({count, price, ok?, status, nothing})  # {3, 1.5, true, :active, nil}
IO.inspect({div(7, 2), rem(7, 2), 7 / 2})         # {3, 1, 3.5}（/ は常に浮動小数点数）
IO.inspect(2 ** 100)                              # 1267650600228229401496703205376
IO.inspect(is_atom(:ok) and is_integer(count))    # true

count = count + 1    # 再束縛（新しい値に名前を付け直す）
IO.inspect(count)    # 4
```

条件式で偽になるのは `false` と `nil` だけです。`0` や `""` は真として扱われます。

### 文字列と文字リスト

ダブルクォートの文字列は UTF-8 のバイナリで、`#{...}` で式を埋め込めます。文字列の操作は `String` モジュールの関数で行います。

```elixir
lang = "elixir"
IO.puts("#{String.upcase(lang)} は #{String.length(lang)} 文字")  # ELIXIR は 6 文字
IO.inspect(String.split("a,b,c", ","))           # ["a", "b", "c"]
IO.inspect(Enum.join(["x", "y", "z"], "-"))      # "x-y-z"
IO.inspect(String.contains?(lang, "lix"))        # true
IO.inspect(String.replace(lang, "e", "E", global: false))  # "Elixir"
IO.inspect(String.slice(lang, 1..3))             # "lix"
IO.inspect("Hello" <> ", " <> "World")           # "Hello, World"（連結は <>）

jp = "日本語"
IO.inspect({String.length(jp), byte_size(jp)})   # {3, 9}（文字数とバイト数）
IO.inspect(String.to_integer("42") + 1)          # 43
IO.inspect(Integer.to_string(7) <> "!")          # "7!"

IO.inspect(~w(apple banana cherry))              # ["apple", "banana", "cherry"]（~w は単語リスト）
IO.inspect(~c"abc")                              # ~c"abc"（シングルクォート相当の文字リスト）
```

`~c"..."`（文字リスト）は Erlang の関数に文字列を渡すときに使う形式で、普段は `"..."` の文字列を使います。

### パターンマッチ

Elixir の `=` は代入ではなく**マッチ演算子**です。左辺の形に右辺の値を当てはめ、合えば変数に値が入り、合わなければエラー（`MatchError`）になります。

```elixir
{:ok, result} = {:ok, 42}
IO.inspect(result)               # 42

[first, second | rest] = [1, 2, 3, 4]
IO.inspect({first, second, rest})  # {1, 2, [3, 4]}

%{name: name} = %{name: "Ann", age: 20}  # マップは一部のキーだけでマッチできる
IO.inspect(name)                 # "Ann"

{_, y} = {10, 20}                # _ は「何でもよい・使わない」
IO.inspect(y)                    # 20

x = 1
^x = 1                           # ^（ピン）は再束縛せず、今の値と比べる
"user:" <> id = "user:123"       # 文字列の先頭部分でマッチ
IO.inspect(id)                   # "123"

case {:error, :timeout} do
  {:ok, value} -> IO.puts("成功: #{value}")
  {:error, reason} -> IO.puts("失敗: #{reason}")   # 失敗: timeout
end
```

関数の結果を `{:ok, 値}` / `{:error, 理由}` のタプルで返し、パターンマッチで分岐するのが Elixir の基本の書き方です。

### 条件分岐

`case` は値の形で、`cond` は条件の並びで分岐します。`if` は条件が 1 つのときだけ使います。どれも**式**なので、結果を変数に入れられます。

```elixir
score = 72

grade =
  cond do
    score >= 80 -> "A"
    score >= 60 -> "B"
    true -> "C"           # どれにも当てはまらないとき
  end
IO.puts(grade)            # B

label = if score >= 60, do: "合格", else: "不合格"
IO.puts(label)            # 合格

describe = fn
  0 -> "ゼロ"
  n when n < 0 -> "負の数"           # when でガード（追加の条件）
  n when rem(n, 2) == 0 -> "正の偶数"
  _ -> "正の奇数"
end
IO.puts(describe.(-5))     # 負の数
IO.puts(describe.(8))      # 正の偶数

result =
  case Integer.parse("42abc") do
    {n, ""} -> {:ok, n}
    {n, rest} -> {:partial, n, rest}
    :error -> :error
  end
IO.inspect(result)         # {:partial, 42, "abc"}
```

`for` や `while` のようなループ文はありません。繰り返しは `Enum` の関数か再帰で書きます（後の節で扱います）。

### モジュールと関数

関数は `defmodule` の中に `def` で定義します。同じ名前で引数の形が違う節（クローズ）を並べると、上から順にマッチしたものが実行されます。`defp` はモジュール内専用の関数です。

```elixir
defmodule Math do
  def add(a, b), do: a + b               # 1 行で書く形

  def factorial(0), do: 1                # 引数が 0 のとき
  def factorial(n) when n > 0 do         # それ以外の正の数
    n * factorial(n - 1)
  end

  def greet(name, greeting \\ "こんにちは") do   # \\ で既定値
    "#{greeting}、#{name}さん"
  end

  def sum(list), do: do_sum(list, 0)
  defp do_sum([], acc), do: acc          # 末尾再帰で合計
  defp do_sum([h | t], acc), do: do_sum(t, acc + h)
end

IO.inspect(Math.add(1, 2))           # 3
IO.inspect(Math.factorial(10))       # 3628800
IO.puts(Math.greet("Ann"))           # こんにちは、Annさん
IO.puts(Math.greet("Bob", "やあ"))   # やあ、Bobさん
IO.inspect(Math.sum([1, 2, 3, 4]))   # 10

square = fn x -> x * x end           # 無名関数（呼ぶときは .( ) ）
IO.inspect(square.(5))               # 25
double = &(&1 * 2)                   # & を使った短い書き方
IO.inspect(Enum.map([1, 2, 3], double))       # [2, 4, 6]
IO.inspect(Enum.map(["a", "b"], &String.upcase/1))  # ["A", "B"]（名前/引数の数 で関数を参照）
```

関数は「名前/引数の数」（`String.upcase/1` など）で区別され、引数の数が違えば別の関数として扱われます。

### パイプ演算子

`|>` は左の値を右の関数の**第 1 引数**として渡します。データの変換を上から下へ読める順に書けるため、Elixir のコードで最もよく見かける書き方です。

```elixir
result =
  "  Elixir is FUN and elixir is fast  "
  |> String.trim()
  |> String.downcase()
  |> String.split()
  |> Enum.uniq()
  |> Enum.join(" ")

IO.puts(result)   # elixir is fun and fast

1..10
|> Enum.filter(&(rem(&1, 2) == 0))
|> Enum.map(&(&1 * &1))
|> Enum.sum()
|> IO.inspect()   # 220

[3, 1, 2]
|> Enum.sort()
|> then(fn list -> {length(list), list} end)   # 第 1 引数以外に渡したいときは then
|> IO.inspect()   # {3, [1, 2, 3]}
```

### リスト・タプル・マップ

よく使うデータ構造は 4 つです。リスト（`[...]`）は連結リスト、タプル（`{...}`）は固定長の組、マップ（`%{...}`）はキーと値の組、キーワードリスト（`[key: value]`）はオプションの受け渡しに使います。

```elixir
list = [1, 2, 3]
IO.inspect([0 | list])            # [0, 1, 2, 3]（先頭への追加は速い）
IO.inspect(list ++ [4])           # [1, 2, 3, 4]（末尾への追加は全体をコピー）
IO.inspect({hd(list), tl(list), length(list)})  # {1, [2, 3], 3}

point = {10, 20}
IO.inspect(elem(point, 0))        # 10

user = %{name: "Ann", age: 20}
IO.inspect(user.name)             # "Ann"（キーがアトムなら . で取れる）
IO.inspect(user[:email])          # nil（無いキーは nil）
IO.inspect(Map.get(user, :email, "未登録"))     # "未登録"
older = %{user | age: 21}         # 既存のキーを更新した新しいマップ
IO.inspect(older)                 # %{name: "Ann", age: 21}
IO.inspect(Map.put(user, :email, "ann@example.com") |> Map.keys())  # [:name, :age, :email]
IO.inspect(user.age)              # 20（元のマップは変わらない）

scores = %{"alice" => 90, "bob" => 75}   # アトム以外のキーは =>
IO.inspect(scores["bob"])         # 75

opts = [timeout: 5000, retry: true]      # キーワードリスト
IO.inspect(Keyword.get(opts, :timeout))  # 5000
```

マップのキーの表示順は小さなマップではキー順ですが、順序を前提にしたコードは書かないようにします。

### Enum・Stream・内包表記

コレクションの処理は `Enum` モジュールにまとまっています。リスト・マップ・範囲（`1..10`）など、列挙できるものなら何でも渡せます。

```elixir
nums = [5, 3, 8, 1, 4]
IO.inspect(Enum.map(nums, &(&1 * 10)))       # [50, 30, 80, 10, 40]
IO.inspect(Enum.filter(nums, &(&1 > 3)))     # [5, 8, 4]
IO.inspect(Enum.reduce(nums, 0, &+/2))       # 21
IO.inspect(Enum.sort(nums, :desc))           # [8, 5, 4, 3, 1]
IO.inspect(Enum.take(nums, 2))               # [5, 3]
IO.inspect(Enum.chunk_every(nums, 2))        # [[5, 3], [8, 1], [4]]

words = ~w(apple avocado banana cherry)
IO.inspect(Enum.group_by(words, &String.first/1))
# %{"a" => ["apple", "avocado"], "b" => ["banana"], "c" => ["cherry"]}
IO.inspect(Enum.frequencies(~w(a b a c a)))  # %{"a" => 3, "b" => 1, "c" => 1}
IO.inspect(Enum.with_index(~w(x y)))         # [{"x", 0}, {"y", 1}]

pairs = for x <- 1..3, y <- [:a, :b], x != 2, do: {x, y}   # 内包表記（フィルター付き）
IO.inspect(pairs)  # [{1, :a}, {1, :b}, {3, :a}, {3, :b}]
IO.inspect(for {k, v} <- %{"a" => 1, "b" => 2}, into: %{}, do: {k, v * 100})  # %{"a" => 100, "b" => 200}

Stream.iterate(1, &(&1 * 2))   # Stream は必要な分だけ遅延して計算する
|> Stream.filter(&(&1 > 100))
|> Enum.take(3)
|> IO.inspect()                # [128, 256, 512]
```

### 構造体とプロトコル

構造体（`defstruct`）は、決まったキーを持つマップです。型ごとに振る舞いを変えたいときはプロトコルを使います。

```elixir
defmodule User do
  defstruct name: "", age: 0, admin: false

  def adult?(%User{age: age}), do: age >= 18
end

defprotocol Shape do
  def area(shape)
end

defmodule Rect do
  defstruct [:w, :h]
end

defmodule Circle do
  defstruct [:r]
end

defimpl Shape, for: Rect do
  def area(%Rect{w: w, h: h}), do: w * h
end

defimpl Shape, for: Circle do
  def area(%Circle{r: r}), do: Float.round(:math.pi() * r * r, 2)
end

defimpl String.Chars, for: User do   # to_string / 文字列埋め込みのときの表示を決める
  def to_string(user), do: "User(#{user.name})"
end

defmodule Demo do
  def run do
    u = %User{name: "Ann", age: 20}
    IO.inspect(u)                    # %User{name: "Ann", age: 20, admin: false}
    IO.inspect(User.adult?(u))       # true
    IO.inspect(%{u | admin: true}.admin)  # true
    IO.puts("#{u}")                  # User(Ann)

    [%Rect{w: 3, h: 4}, %Circle{r: 1}]
    |> Enum.map(&Shape.area/1)
    |> IO.inspect()                  # [12, 3.14]
  end
end

Demo.run()
```

同じファイルで定義した構造体を、モジュールの外（ファイルのトップレベル）で `%User{}` と書くとコンパイルエラーになります。そのためここでは `Demo` モジュールの中で使っています。

### エラー処理

想定内の失敗は `{:ok, 値}` / `{:error, 理由}` を返し、`with` で成功の流れをつなぎます。例外（`raise`）はバグや続行できない状況に使い、関数名の末尾に `!` を付けた版（`File.read!` など）は失敗時に例外を投げる慣習です。

```elixir
defmodule Signup do
  def parse_age(text) do
    case Integer.parse(text) do
      {age, ""} when age >= 0 -> {:ok, age}
      _ -> {:error, "年齢が数値ではありません: #{text}"}
    end
  end

  def check_adult(age) when age >= 18, do: {:ok, age}
  def check_adult(_), do: {:error, "18 歳未満です"}

  def run(name, age_text) do
    with {:ok, age} <- parse_age(age_text),        # 失敗したらその値をそのまま返す
         {:ok, age} <- check_adult(age) do
      {:ok, %{name: name, age: age}}
    end
  end
end

IO.inspect(Signup.run("Ann", "20"))    # {:ok, %{name: "Ann", age: 20}}
IO.inspect(Signup.run("Bob", "abc"))   # {:error, "年齢が数値ではありません: abc"}
IO.inspect(Signup.run("Cid", "15"))    # {:error, "18 歳未満です"}

try do
  raise ArgumentError, "不正な引数"
rescue
  e in ArgumentError -> IO.puts("捕まえた: " <> Exception.message(e))  # 捕まえた: 不正な引数
after
  IO.puts("後片付け")                 # 例外があってもなくても実行
end

case File.read("no_such_file.txt") do
  {:ok, body} -> IO.puts(body)
  {:error, reason} -> IO.inspect(reason)   # :enoent
end
```

`try/rescue` を多用するより、プロセスを落として Supervisor に再起動させる（後述）ほうが Elixir らしい設計です。

### プロセスとメッセージ

Elixir のコードは BEAM 上の**軽量プロセス**で動きます。プロセスはメモリを共有せず、メッセージを送り合って協調します。1 つのプロセスは数 KB と軽く、数十万個を同時に動かせます。

```elixir
parent = self()

pid =
  spawn(fn ->
    receive do
      {:ping, from} -> send(from, :pong)   # メッセージを受け取って返信
    end
  end)

send(pid, {:ping, parent})

receive do
  :pong -> IO.puts("pong を受信")         # pong を受信
after
  1000 -> IO.puts("タイムアウト")          # 1 秒待っても来なければ
end

tasks =
  for n <- 1..3 do
    Task.async(fn ->                       # Task は結果を返す並行処理
      Process.sleep(100)
      n * n
    end)
  end

IO.inspect(Task.await_many(tasks))        # [1, 4, 9]（約 0.1 秒で 3 つとも終わる）

1..5
|> Task.async_stream(fn n -> n * 10 end, max_concurrency: 2)   # 並列数を制限して map
|> Enum.map(fn {:ok, v} -> v end)
|> IO.inspect()                           # [10, 20, 30, 40, 50]
```

### GenServer と Supervisor

状態を持つサーバープロセスは `GenServer` で書きます。プロセスを `Supervisor` の下で起動しておくと、異常終了したときに自動で再起動されます。これが OTP（Erlang から受け継いだ設計の枠組み）の基本です。

```elixir
defmodule Counter do
  use GenServer

  # クライアント側の API
  def start_link(initial), do: GenServer.start_link(__MODULE__, initial, name: __MODULE__)
  def increment, do: GenServer.cast(__MODULE__, :increment)   # 返事を待たない
  def value, do: GenServer.call(__MODULE__, :value)           # 返事を待つ

  # サーバー側のコールバック
  @impl true
  def init(initial), do: {:ok, initial}

  @impl true
  def handle_cast(:increment, count), do: {:noreply, count + 1}

  @impl true
  def handle_call(:value, _from, count), do: {:reply, count, count}
end

children = [{Counter, 10}]
{:ok, _sup} = Supervisor.start_link(children, strategy: :one_for_one)

Counter.increment()
Counter.increment()
IO.inspect(Counter.value())          # 12

old = Process.whereis(Counter)
Process.exit(old, :kill)             # わざとプロセスを落とす
Process.sleep(50)
IO.inspect(Process.whereis(Counter) != old)   # true（別のプロセスとして再起動された）
IO.inspect(Counter.value())          # 10（初期値から始め直す）
```

単純な状態の保持だけなら `Agent`、キーと値の高速な共有テーブルなら `:ets` も使えます。

### Mix とテスト

実際のアプリは Mix のプロジェクトとして作ります。`lib/` にソース（`.ex`）、`test/` にテスト（`.exs`）を置き、依存は `mix.exs` に書きます。コマンドの一覧はこのページのチートシートを参照してください。

```elixir
# mix.exs（抜粋）
defp deps do
  [
    {:jason, "~> 1.4"},     # JSON ライブラリ（Hex から取得）
    {:req, "~> 0.7"}        # HTTP クライアント
  ]
end
```

```elixir
# test/math_test.exs
defmodule MathTest do
  use ExUnit.Case, async: true   # async: true でほかのテストと並行に実行

  test "factorial" do
    assert Math.factorial(5) == 120
  end

  test "負の数はマッチしない" do
    assert_raise FunctionClauseError, fn -> Math.factorial(-1) end
  end
end
```

関数の上に `@doc` で書いたドキュメント中の `iex>` の例は、`doctest Math` と書くだけでテストとして実行されます。

### よく使う標準ライブラリ

```elixir
IO.inspect(Date.add(~D[2026-12-31], 1))           # ~D[2027-01-01]
IO.inspect(Date.day_of_week(~D[2026-12-12]))      # 6（土曜日）
IO.inspect(DateTime.utc_now() |> DateTime.truncate(:second) |> is_struct(DateTime))  # true

IO.inspect(Regex.scan(~r/\d+/, "a1b22c333"))      # [["1"], ["22"], ["333"]]
IO.inspect(String.match?("user@example.com", ~r/@/))  # true

IO.inspect(URI.parse("https://example.com/path?q=1").host)  # "example.com"
IO.inspect(URI.decode_query("a=1&b=2"))           # %{"a" => "1", "b" => "2"}
IO.inspect(Base.encode64("hello"))                # "aGVsbG8="
IO.inspect(:crypto.hash(:sha256, "abc") |> Base.encode16(case: :lower) |> String.slice(0, 16))
# "ba7816bf8f01cfea"

IO.inspect(JSON.encode!(%{name: "Ann", tags: ["a"]}))  # "{\"name\":\"Ann\",\"tags\":[\"a\"]}"（1.18 以降の JSON）
IO.inspect(JSON.decode!(~s({"ok": true})))        # %{"ok" => true}

path = Path.join(System.tmp_dir!(), "note.txt")
File.write!(path, "1 行目\n2 行目\n")
path |> File.stream!() |> Enum.map(&String.trim/1) |> IO.inspect()  # ["1 行目", "2 行目"]
```

`:crypto` や `:math` のようにコロンで始まるモジュールは Erlang の標準ライブラリで、Elixir からそのまま呼び出せます。

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `WordCount.top(text, n)` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```elixir
defmodule WordCount do
  def top(text, n \\ 3) do
    text
    |> String.downcase()
    |> then(&Regex.scan(~r/[a-z']+/, &1))
    |> List.flatten()
    |> Enum.frequencies()
    |> Enum.sort_by(fn {word, count} -> {-count, word} end)
    |> Enum.take(n)
  end
end

IO.inspect(WordCount.top("The cat and the hat. The END and the start"))
# [{"the", 4}, {"and", 2}, {"cat", 1}]
```

</details>
