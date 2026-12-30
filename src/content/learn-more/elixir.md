---
can:
  - { text: 品物や部屋ごとにプロセスを立て、10 万個を 1 台で同時に動かせる, see: 品物ごとにプロセスを立てる競売 }
  - { text: JavaScript を書かずに、見ている全員の画面をその場で更新できる, see: Phoenix LiveView で全員の画面を更新する }
  - { text: 一部の処理が落ちたり遅れたりしても、残りの結果で応答を返せる, see: 落ちた処理だけを切り離す }
  - { text: 同時に来た 1000 件の問い合わせを、外部への 1 回の通信で済ませられる, see: 同じ問い合わせを 1 回にまとめるキャッシュ }
  - { text: 検査や表の書き方など、自分の仕事に合わせた構文を言語に足せる, see: defmacro で式を書いたまま受け取る }
checked: Elixir 1.20.5（Erlang/OTP 29）で実行。Phoenix 1.8.19、LiveView 1.2.18、Ecto 3.15、PostgreSQL 16、Req 0.7.5。ライブラリは GitHub のリリースタグから取得し、Hex からの導入コマンド（Mix.install など）は未実行
---

## この言語ならではの書き方

### バイナリの中身をパターンで読む

> 画像や通信データの並びを、そのまま関数の引数に書いて値を取り出す。

```elixir
defmodule ImageInfo do
  def read(<<0x89, "PNG\r\n", 0x1A, "\n", _len::32, "IHDR", w::32, h::32, _::binary>>), do: {:png, w, h}
  def read(<<"GIF8", _, "a", w::little-16, h::little-16, _::binary>>), do: {:gif, w, h}
  def read(_), do: :unknown
end

png = <<0x89, "PNG\r\n", 0x1A, "\n", 13::32, "IHDR", 640::32, 480::32, 8, 6, 0, 0, 0>>
IO.inspect(ImageInfo.read(png))                                       # {:png, 640, 480}
IO.inspect(ImageInfo.read(<<"GIF89a", 200::little-16, 100::little-16>>))  # {:gif, 200, 100}
IO.inspect(ImageInfo.read("<svg>"))                                   # :unknown

<<len, name::binary-size(len), rest::binary>> = <<5, "alice", 1, 2>>
IO.inspect({name, rest})                                              # {"alice", <<1, 2>>}
```

`<<>>` の中には、先頭から順に「何がどの大きさで並ぶか」を書きます。`w::32` は 32 ビットの整数、`little` は下の桁から並ぶ形式で、大きさを書かない数値は 1 バイトです。固定の文字と合わなければ次の節へ進むので、形式の見分けと読み出しが 1 行で済みます。`binary-size(len)` のように、直前に読んだ値を次の長さに使えます。

長さを書かない `binary` は「残り全部」という意味なので、最後にしか置けません。

```elixir
def split(<<name::binary, 0, rest::binary>>), do: {name, rest}
# error: a binary field without size is only allowed at the end of a binary pattern, …
```

区切りの位置が分からないときは、`:binary.split(data, <<0>>)` か `String.split` を使います。

### 入れ子のデータを 1 行で直す

> 書き換えられないマップの奥の値だけを変えた、新しいマップを作る。

```elixir
cart = %{
  user: %{name: "Ann", address: %{city: "東京"}},
  items: [%{name: "本", price: 1200, qty: 1}, %{name: "ペン", price: 300, qty: 4}]
}

moved = put_in(cart.user.address.city, "大阪")
IO.inspect({moved.user.address.city, cart.user.address.city})   # {"大阪", "東京"}

taxed = update_in(cart, [:items, Access.all(), :price], &round(&1 * 1.1))
IO.inspect(get_in(taxed, [:items, Access.all(), :price]))       # [1320, 330]

bulk? = fn item -> item.qty >= 3 end
sale = update_in(cart, [:items, Access.filter(bulk?), :price], &(&1 - 50))
IO.inspect(Enum.map(sale.items, & &1.price))                    # [1200, 250]

{book, rest} = pop_in(cart, [:items, Access.at(0)])
IO.inspect({book.name, length(rest.items)})                     # {"本", 1}
```

`put_in(cart.user.address.city, …)` は代入に見えますが、`put_in` は書かれた道筋を読み取るマクロで、通り道のマップだけを作り直して返します。道筋をリストで渡す形では、`Access.all()` が全要素、`Access.filter` が条件に合う要素、`Access.at` が何番目かを表します。道筋を変数に入れて使い回せるのはこちらだけです。

構造体は `[:key]` の書き方に対応していません。

```elixir
uri = URI.parse("https://example.com/top")
IO.puts(put_in(uri.host, "example.org"))   # https://example.org/top
put_in(uri[:host], "example.org")
# ** (UndefinedFunctionError) function URI.get_and_update/3 is undefined
#    (URI does not implement the Access behaviour
```

リストの道筋の途中に構造体があるときは、`Access.key(:host)` と書きます。

### for で絞り込みと集計をまとめる

> 形の合わない行を飛ばしながら、取り出した値を 1 つのマップに集計する。

```elixir
lines = ["GET /api 200 12", "壊れた行", "GET /top 500 90", "POST /api 200 30"]

slowest =
  for line <- lines, [_, path, _, ms] <- [String.split(line)], reduce: %{} do
    acc -> Map.update(acc, path, String.to_integer(ms), &max(&1, String.to_integer(ms)))
  end

IO.inspect(slowest)   # %{"/api" => 30, "/top" => 90}

pixels = <<255, 0, 0, 0, 128, 255>>
IO.inspect(for <<r, g, b <- pixels>>, do: "rgb(#{r},#{g},#{b})")
# ["rgb(255,0,0)", "rgb(0,128,255)"]

IO.inspect(for w <- ~w(ant Bee bat Ape), uniq: true, do: w |> String.first() |> String.upcase())
# ["A", "B"]
```

`<-` の左はパターンで、合わない要素は飛ばされます。`<- [式]` と 1 要素のリストにすると、途中の計算結果にもパターンを当てられます。`reduce: %{}` を付けると、本体は `acc ->` の節になり、最後の `acc` が全体の値になります。`<<r, g, b <- pixels>>` は、バイナリを 3 バイトずつ読みます。

飛ばされたことは、どこにも表示されません。

```elixir
results = [{:ok, 1}, {:error, :timeout}, {:ok, 3}]
IO.inspect(for {:ok, v} <- results, do: v)   # [1, 3]（失敗が消える）
Enum.map(results, fn {:ok, v} -> v end)
# ** (FunctionClauseError) no function clause matching in anonymous fn/1 …
```

失敗を見逃したくない処理では `Enum.map` を使い、合わない要素で止めます。

### シジルで自分用のリテラルを作る

> テストに使う表などを、読みやすい見た目のままコードに埋め込む。

```elixir
defmodule TableSigil do
  def sigil_TABLE(text, modifiers) do
    [head | rows] = for line <- String.split(text, "\n", trim: true), do: cells(line)
    keys = if ?a in modifiers, do: Enum.map(head, &String.to_atom/1), else: head
    for row <- rows, do: keys |> Enum.zip(row) |> Map.new()
  end

  defp cells(line), do: line |> String.split("|") |> Enum.map(&String.trim/1)
end

defmodule Demo do
  import TableSigil

  def users do
    ~TABLE"""
    name | role
    Ann  | admin
    Bob  | #{staff}
    """a
  end
end

IO.inspect(Demo.users())
# [%{name: "Ann", role: "admin"}, %{name: "Bob", role: "\#{staff}"}]
```

`~r/…/` や `~w(…)` のような `~` で始まる書き方はシジルと呼ばれ、`sigil_名前` という関数の呼び出しに変わります。自作の名前は、小文字 1 文字か、大文字の並びにします。大文字の名前では `#{}` やエスケープが働かず、書いた文字がそのまま渡ります。閉じる記号の後ろの `a` は、2 つ目の引数に届くオプションです。

`~D[2026-02-30]` のような標準のシジルの一部はマクロで、値をコンパイル時に調べます。

```elixir
IO.puts("開始")
IO.inspect(~D[2026-02-30])
# ** (ArgumentError) cannot parse "2026-02-30" as Date for Calendar.ISO, reason: :invalid_date
#    （「開始」は表示されない）
```

Phoenix の `~H`（HTML）や `~p`（URL）も同じ仕組みで、タグの閉じ忘れや存在しない URL をコンパイル時に知らせます。

### 落ちた処理だけを切り離す

> 1 画面に要る情報を並べて集め、失敗や遅れのない分だけで返す。

```elixir
{:ok, _} = Task.Supervisor.start_link(name: Jobs)

parts = [
  profile: fn -> "Ann" end,
  orders: fn -> Process.sleep(60_000) end,
  points: fn -> raise "DB に接続できません" end
]

tasks = for {_, fun} <- parts, do: Task.Supervisor.async_nolink(Jobs, fun)
results = Task.yield_many(tasks, timeout: 100, on_timeout: :kill_task)

page =
  for {{name, _}, {_task, result}} <- Enum.zip(parts, results), into: %{} do
    case result do
      {:ok, value} -> {name, value}
      {:exit, {error, _stack}} -> {name, "エラー: #{Exception.message(error)}"}
      nil -> {name, "時間切れ"}
    end
  end

IO.inspect(page)
# %{profile: "Ann", orders: "時間切れ", points: "エラー: DB に接続できません"}
```

3 つの処理は別々のプロセスで動き、変数もメモリも共有しません。例外が起きてもそのプロセスが終わるだけで、呼んだ側には `{:exit, 理由}` という値が届きます。時間切れの処理は外から止められるので、`orders` の中に中断のためのコードは要りません。`raise` の内容はエラーログにも出ます。

`Task.async` は、呼んだ側と運命を共にする書き方です。

```elixir
Task.async(fn -> raise "DB に接続できません" end)
Process.sleep(100)
IO.puts("ここには来ない")
# ** (EXIT from #PID<0.95.0>) an exception was raised:
```

結果が 1 つでも欠けたら意味がない計算には `Task.async`、欠けても続けたい処理には `async_nolink` を使います。

### 式を 3 つ組のデータとして読む

> 利用者が書いた条件式を、決めた演算だけに限って安全に評価する。

```elixir
IO.inspect(quote do: total(1, 2))   # {:total, [], [1, 2]}
IO.puts(if(3 > 2, [{:do, "大"}, {:else, "小"}]))   # 大

defmodule Rule do
  def check(text, vars) do
    text |> Code.string_to_quoted!(existing_atoms_only: true) |> eval(vars)
  end

  defp eval({op, _, [a, b]}, vars) when op in [:+, :*, :>, :<, :and, :or],
    do: apply(:erlang, op, [eval(a, vars), eval(b, vars)])

  defp eval({name, _, nil}, vars), do: Map.fetch!(vars, name)
  defp eval(value, _) when is_number(value), do: value
  defp eval(other, _), do: raise(ArgumentError, "使えない式: #{Macro.to_string(other)}")
end

order = %{price: 1200, qty: 3, vip: false}
IO.inspect(Rule.check("price * qty > 3000 or vip", order))   # true
Rule.check("exit(1) > price", order)
# ** (ArgumentError) 使えない式: exit(1)
```

Elixir のコードは、読み込まれると `{名前, 付加情報, 引数のリスト}` という 3 つ組の入れ子になります。2 行目のように、`do … end` も最後の引数に渡すキーワードリストの別の書き方です。`Code.string_to_quoted!` は文字列を 3 つ組にするだけで実行はしないため、`eval` が知っている形のほかは動きません。

`existing_atoms_only: true` は、初めて見る名前でアトムを作らせない指定です。アトムは一度作ると消えず、数の上限（既定で 1,048,576 個）に達すると VM ごと止まります。外から来た文字列に `String.to_atom` を使わないのも、同じ理由です。

## 一歩進んだ記法

### defmacro で式を書いたまま受け取る

> 失敗したときに、元の式と左右の値を表示する検査を作る。

```elixir
defmodule Check do
  defmacro check({op, _, [left, right]} = expr) when op in [:==, :>, :<, :>=, :<=] do
    code = Macro.to_string(expr)

    quote do
      l = unquote(left)
      r = unquote(right)
      mark = if apply(Kernel, unquote(op), [l, r]), do: "OK", else: "NG"
      IO.puts("#{mark} #{unquote(code)}（左 #{inspect(l)}、右 #{inspect(r)}）")
    end
  end
end

defmodule Demo do
  import Check

  def run do
    l = "外側の l"
    cart = [1200, 300]
    check Enum.sum(cart) > 1000   # OK Enum.sum(cart) > 1000（左 1500、右 1000）
    check length(cart) == 3       # NG length(cart) == 3（左 2、右 3）
    IO.puts(l)                    # 外側の l
  end
end

Demo.run()
```

関数には計算した結果が渡りますが、マクロには式そのものが 3 つ組のデータで渡ります。マクロはコンパイル中に動き、`quote` で組み立てたコードを返して、呼び出しの場所に置き換えます。`unquote` は、その中に手元の値や式を埋め込む記号です。マクロの中の `l` は、呼んだ側の `l` とは別の変数として扱われます。

`unquote(left)` を 2 か所に書くと、`left` の式が 2 回実行されます。上のように、先に変数へ入れます。標準の `dbg` もマクロで、パイプの途中の値をすべて表示します。

```elixir
" Elixir,Erlang " |> String.trim() |> String.split(",") |> dbg()
# " Elixir,Erlang " #=> " Elixir,Erlang "
# |> String.trim() #=> "Elixir,Erlang"
# |> String.split(",") #=> ["Elixir", "Erlang"]
```

式の見た目や実行の順番に手を加えないなら、マクロではなく関数で書きます。

### 表のデータから関数を作る

> CSV の 1 行ごとに関数の節を作り、実行時の読み込みと検索をなくす。

```elixir
File.write!("status.csv", "200,ok\n404,not_found\n503,unavailable\n")

defmodule Status do
  @external_resource "status.csv"

  for line <- File.stream!("status.csv") do
    [code, name] = line |> String.trim() |> String.split(",")
    code = String.to_integer(code)

    def name(unquote(code)), do: unquote(name)
    def unquote(:"#{name}?")(code), do: code == unquote(code)
  end

  def name(_), do: "unknown"
end

File.rm!("status.csv")
IO.inspect({Status.name(404), Status.name(999)})   # {"not_found", "unknown"}
IO.inspect(Status.unavailable?(503))               # true
```

`defmodule` の中は、コンパイル中に上から実行されるコードです。`for` が回るたびに `def` が 1 回動くので、`name(200)`、`name(404)`、`name(503)` の 3 つの節ができます。ファイルを消したあとも動くのは、中身が関数に変わっているからです。`@external_resource` は、CSV が変わったら Mix にコンパイルし直させる印です。標準の `String.upcase` なども、Unicode の表からこの方法で作られています。

コンパイル中に動くことは、設定の読み込みでつまずく原因にもなります。

```elixir
System.put_env("API_TOKEN", "ビルド時の値")

defmodule Settings do
  @token System.get_env("API_TOKEN")
  def fixed, do: @token
  def current, do: System.get_env("API_TOKEN")
end

System.put_env("API_TOKEN", "起動時の値")
IO.inspect({Settings.fixed(), Settings.current()})   # {"ビルド時の値", "起動時の値"}
```

`@token` の値は、コンパイルした時点で決まります。環境変数は関数の中か `config/runtime.exs` で読みます。

### use が書き込むコードを自作する

> 部品ごとに要る決まり文句を 1 行にまとめ、書き忘れを警告で知らせる。

```elixir
defmodule Step do
  @callback run(map) :: map

  defmacro __using__(opts) do
    quote do
      @behaviour Step
      def name, do: unquote(opts[:name]) || inspect(__MODULE__)
      defoverridable name: 0
    end
  end
end

defmodule Tax do
  use Step, name: "消費税を足す"
  @impl true
  def run(order), do: Map.update!(order, :yen, &round(&1 * 1.1))
end

defmodule Shipping do
  use Step
  @impl true
  def run(order), do: Map.update!(order, :yen, &(&1 + 500))
end

Enum.reduce([Tax, Shipping], %{yen: 1000}, fn step, order ->
  order |> step.run() |> IO.inspect(label: step.name())
end)
# 消費税を足す: %{yen: 1100}
# Shipping: %{yen: 1600}
```

`use Step, name: "…"` は、`require Step` と `Step.__using__(name: "…")` の呼び出しに変わり、返ってきたコードがその場所に入ります。`use GenServer` も、この方法で既定のコールバックを書き込んでいます。`defoverridable` を付けた関数は、使う側で書き直せます。モジュール名はただのアトムなので、`[Tax, Shipping]` のようにリストに入れ、`step.run()` と呼べます。

`@callback` は、そのモジュールに必要な関数の宣言です。`run` を書き忘れると、コンパイル時に警告が出ます。

```elixir
defmodule Broken do
  use Step
end
# warning: function run/1 required by behaviour Step is not implemented (in module Broken)
```

`use` は、書いた行からは見えない関数を増やします。関数を短い名前で呼びたいだけなら `import`、モジュール名を縮めたいだけなら `alias` にします。

### 自作の型を Enum と inspect に対応させる

> 「2 週間ごとの日付」のような型を作り、`Enum` の関数へそのまま渡す。

```elixir
defmodule Every do
  defstruct [:from, :days]
  def new(from, days), do: %__MODULE__{from: from, days: days}

  defimpl Enumerable do
    def reduce(every, acc, fun) do
      every.from |> Stream.iterate(&Date.add(&1, every.days)) |> Enumerable.reduce(acc, fun)
    end

    def count(_), do: {:error, __MODULE__}
    def member?(_, _), do: {:error, __MODULE__}
    def slice(_), do: {:error, __MODULE__}
  end
end

payday = Every.new(~D[2026-01-05], 14)
IO.inspect(Enum.take(payday, 3))                    # [~D[2026-01-05], ~D[2026-01-19], ~D[2026-02-02]]
IO.inspect(Enum.find(payday, &(&1.month == 3)))     # ~D[2026-03-02]
IO.inspect(Enum.zip(["第1回", "第2回"], payday))
# [{"第1回", ~D[2026-01-05]}, {"第2回", ~D[2026-01-19]}]
```

`Enum` の関数は、値の型が `Enumerable` プロトコルを実装していれば動きます。必要なのは畳み込みの `reduce` で、終わりのない並びは `Stream` に任せられます。残りの 3 つは速い近道があるときだけ書くもので、`{:error, __MODULE__}` を返すと `reduce` で代わりに計算します。上の型に `Enum.count(payday)` を呼ぶと、並びに終わりがないため戻ってきません。

表示や JSON への変換は、`@derive` で項目を選ぶだけで対応できます。

```elixir
defmodule Account do
  @derive {Inspect, except: [:token]}
  @derive {JSON.Encoder, only: [:name]}
  defstruct [:name, :token]
end

ann = struct!(Account, name: "Ann", token: "s3cret")
IO.inspect(ann)               # #Account<name: "Ann", ...>
IO.puts(JSON.encode!(ann))    # {"name":"Ann"}
```

構造体をそのまま表示すると、ログにトークンが残ります。秘密の項目を持つ型には、最初から `Inspect` の除外を付けておきます。

### 注釈なしで型の間違いを見つける

> 型を書いていないコードの矛盾を、コンパイル時の警告で教えてもらう。

推論の範囲は版ごとに広がっています。次は Elixir 1.20 での結果です。

```elixir
defmodule Shop do
  def find("pen"), do: {:ok, %{name: "ペン", price: 300}}
  def find(_), do: :error

  def label(%{name: name, price: price}) when is_integer(price), do: "#{name}: #{price} 円"

  def show(id) do
    case find(id) do
      {:ok, item} -> label(item)
      {:error, reason} -> "見つかりません: #{reason}"
    end
  end

  def sample, do: label(%{name: "本", price: "1200"})
end

IO.puts(Shop.show("pen"))   # ペン: 300 円
```

警告は 2 つ出ます（位置の表示は省いています）。

```text
warning: the following clause will never match:
    {:error, reason} ->
because it attempts to match on the result of:
    find(id)
which has type:
    dynamic(:error or {:ok, %{name: binary(), price: integer()}})

warning: incompatible types given to label/1:
    label(%{name: "本", price: "1200"})
given types:
    -%{name: binary(), price: binary()}-
but expected one of:
    %{..., name: term(), price: integer()}
```

`find` の戻り値と `label` の受け取れる形は、パターンとガードから読み取られています。`:error or {:ok, …}` のように、型は値の集まりの「または」で表されます。`find` が返すのは `{:error, 理由}` ではなく `:error` なので、`show("book")` は実行すると `CaseClauseError` で落ちます。`show("pen")` しか試さないテストは通ってしまいますが、1 つ目の警告が先に知らせます。

警告だけではプログラムは止まりません。CI では `mix compile --warnings-as-errors` で失敗にします。JSON やデータベースから来た値は中の形が分からないため、この検査では矛盾が見つからないことがあります。入り口でパターンマッチや Ecto の changeset に通します。

## 小さな実装例

### 品物ごとにプロセスを立てる競売

> 品物 1 つの状態と締め切りを 1 つのプロセスに持たせ、10 万件を同時に開く。

入札を受け付け、締め切りになると落札者を表示するプログラムです。`auction.exs` として保存し、`elixir auction.exs` で実行します。

```elixir
defmodule Auction do
  use GenServer, restart: :temporary

  def open(item, ms), do: DynamicSupervisor.start_child(Auctions, {__MODULE__, {item, ms}})
  def bid(item, who, yen), do: GenServer.call(via(item), {:bid, who, yen})
  def start_link({item, _} = arg), do: GenServer.start_link(__MODULE__, arg, name: via(item))
  defp via(item), do: {:via, Registry, {Items, item}}

  @impl true
  def init({item, ms}) do
    Process.send_after(self(), :close, ms)            # 締め切りに自分へ届くメッセージ
    {:ok, %{item: item, who: nil, yen: 0}}
  end

  @impl true
  def handle_call({:bid, who, yen}, _from, state) when yen > state.yen,
    do: {:reply, :ok, %{state | who: who, yen: yen}}

  def handle_call({:bid, _, _}, _from, state), do: {:reply, {:error, {:too_low, state.yen}}, state}

  @impl true
  def handle_info(:close, state) do
    if state.who, do: IO.puts("落札 #{state.item}: #{state.who} #{state.yen} 円")
    {:stop, :normal, state}
  end
end

children = [{Registry, keys: :unique, name: Items}, {DynamicSupervisor, name: Auctions}]
{:ok, _} = Supervisor.start_link(children, strategy: :one_for_one)

{:ok, _} = Auction.open("時計", 1000)
IO.inspect(Auction.bid("時計", "Ann", 5000))
IO.inspect(Auction.bid("時計", "Bob", 4000))

offer = fn n -> Auction.bid("時計", "客#{n}", 5000 + n) end
1..1000 |> Task.async_stream(offer, max_concurrency: 1000) |> Stream.run()
Process.sleep(1100)

for n <- 1..100_000, do: Auction.open("商品#{n}", 60_000)
IO.puts("#{DynamicSupervisor.count_children(Auctions).active} 件を開催中")
IO.inspect(Auction.bid("商品99999", "Ann", 100))
```

```text
:ok
{:error, {:too_low, 5000}}
落札 時計: 客1000 6000 円
100000 件を開催中
:ok
```

1000 人が同時に入札しても、「時計」のプロセスはメッセージを 1 通ずつ処理するので、金額の比較と更新の間に割り込まれません。品物ごとに別のプロセスなので、1 つが混み合っても、ほかの品物は待たされません。`Registry` は品物の名前からプロセスを探す電話帳で、プロセスが終わると自動で消えます。

締め切りの確認に、全品物を見て回る定期処理は要りません。状態はメモリにしかないため、残したい結果は `:close` の中でデータベースに書きます。

### 全コアでアクセスログを集計する

> 日ごとに分かれたログを、ファイルごとに別のプロセスで数えて合わせる。

`logs` フォルダーのログを読み、パスごとの件数、5xx の数、95% の応答が収まる時間を出すプログラムです。`logs.exs` として保存し、`elixir logs.exs` で実行します。

```elixir
defmodule LogReport do
  def run(files) do
    files
    |> Task.async_stream(&count/1, ordered: false, timeout: :infinity)
    |> Enum.reduce(%{}, fn {:ok, part}, total -> Map.merge(total, part, fn _, a, b -> a + b end) end)
  end

  defp count(file) do
    file
    |> File.stream!([:compressed])                    # gzip でも、そのままでも読める
    |> Enum.reduce(%{}, fn line, acc ->
      with [_ip, _method, path, status, rest] <- String.split(line, " "),
           {ms, _} <- Integer.parse(rest) do
        Map.update(acc, {path, String.starts_with?(status, "5"), ms}, 1, &(&1 + 1))
      else
        _ -> acc                                      # 形の違う行は飛ばす
      end
    end)
  end

  def print(counts) do
    for {path, rows} <- Enum.group_by(counts, fn {{path, _, _}, _} -> path end) do
      all = Enum.sum_by(rows, &elem(&1, 1))
      errors = Enum.sum(for {{_, true, _}, n} <- rows, do: n)
      by_ms = Enum.sort(for {{_, _, ms}, n} <- rows, do: {ms, n})
      IO.puts("#{String.pad_trailing(path, 12)} #{all} 件  5xx #{errors}  95% が #{p95(by_ms, all)} ms 以内")
    end
  end

  defp p95(by_ms, all) do
    Enum.reduce_while(by_ms, 0, fn {ms, n}, seen ->
      if seen + n >= all * 0.95, do: {:halt, ms}, else: {:cont, seen + n}
    end)
  end
end

Path.wildcard("logs/*") |> LogReport.run() |> LogReport.print()
```

ログは、1 行が次の形です。1 日 20 万行、8 日分を読んだ結果を下に示します。1 日分だけは gzip で圧縮したままです。

```text
10.0.0.17 GET /api/orders 200 412
```

```text
/            400378 件  5xx 0  95% が 78 ms 以内
/api/orders  400237 件  5xx 8120  95% が 586 ms 以内
/api/users   400107 件  5xx 0  95% が 235 ms 以内
/login       399278 件  5xx 0  95% が 157 ms 以内
```

`Task.async_stream` は、ファイルごとにプロセスを立て、コアの数だけ同時に動かします。書き方は `Enum.map(files, &count/1)` に近く、スレッドもロックも出てきません。`ordered: false` は、終わったファイルから順に結果を受け取る指定です。4 コアの機械で調べると、1 つずつ処理したときは 1 コアだけが働き、この書き方では 4 コアとも働いていました。1 つの大きなファイルは分けられないので、1 本だけのログでは差が出ません。

プロセスの間で値を渡すと、多くの場合は中身がコピーされます。行を親のプロセスへ送らず、集計した小さなマップだけを返しているのはそのためです。`File.stream!` は 1 行ずつ読むので、ファイル全体をメモリに載せません。

`timeout: :infinity` を外すと、1 ファイルに 5 秒を超えてかかったところで、`** (EXIT) time out` となって全体が止まります。

### 同じ問い合わせを 1 回にまとめるキャッシュ

> 同じ値を同時に求められたら、最初の 1 件だけ取りに行き、全員に配る。

外部の API の結果を覚えておき、取得中に来た同じ問い合わせは待たせておくプログラムです。`cache.exs` として保存し、`elixir cache.exs` で実行します。

```elixir
defmodule OnceCache do
  use GenServer

  def start_link(_), do: GenServer.start_link(__MODULE__, nil, name: __MODULE__)
  def fetch(key, fun), do: cached(key) || GenServer.call(__MODULE__, {:fetch, key, fun}, 10_000)

  defp cached(key) do
    case :ets.lookup(__MODULE__, key) do
      [{_, value}] -> {:ok, value}
      [] -> nil
    end
  end

  @impl true
  def init(_) do
    :ets.new(__MODULE__, [:named_table, read_concurrency: true])
    {:ok, %{}}
  end

  @impl true
  def handle_call({:fetch, key, fun}, from, running) do
    cond do
      hit = cached(key) -> {:reply, hit, running}
      running[key] -> {:noreply, update_in(running[key].waiting, &[from | &1])}
      true ->
        task = Task.Supervisor.async_nolink(Jobs, fun)
        {:noreply, Map.put(running, key, %{ref: task.ref, waiting: [from]})}
    end
  end

  @impl true
  def handle_info({ref, value}, running) do                       # 取得できた
    Process.demonitor(ref, [:flush])
    finish(ref, {:ok, value}, running)
  end

  def handle_info({:DOWN, ref, _, _, reason}, running), do: finish(ref, {:error, reason}, running)

  defp finish(ref, result, running) do
    {key, job} = Enum.find(running, fn {_, job} -> job.ref == ref end)
    with {:ok, value} <- result, do: :ets.insert(__MODULE__, {key, value})
    Enum.each(job.waiting, &GenServer.reply(&1, result))
    {:noreply, Map.delete(running, key)}
  end
end

children = [{Task.Supervisor, name: Jobs}, OnceCache]
{:ok, _} = Supervisor.start_link(children, strategy: :one_for_one)

rate = fn -> IO.puts("外部 API に問い合わせ"); Process.sleep(200); 157.2 end
ask = fn _ -> OnceCache.fetch("USD/JPY", rate) end
answers = Task.async_stream(1..1000, ask, max_concurrency: 1000)
IO.inspect(Enum.frequencies(answers))
IO.inspect(OnceCache.fetch("EUR/JPY", fn -> exit(:timeout) end))
```

```text
外部 API に問い合わせ
%{{:ok, {:ok, 157.2}} => 1000}
{:error, :timeout}
```

`handle_call` は、`{:noreply, …}` を返せば返事を後回しにできます。待っている相手は `from` に入っているので、結果が出てから `GenServer.reply` で全員に返します。取得は別のプロセスで動くため、その 200 ミリ秒の間も、`OnceCache` はほかのキーの問い合わせに答えられます。

値は ETS に置きます。ETS はプロセスの外にあるメモリ上の表で、2 回目からはどのプロセスも `OnceCache` を通さずに直接読めます。取得が落ちたときは `:DOWN` が届き、失敗を返すだけで何も覚えないので、次の問い合わせで取り直します（落ちた記録はエラーログにも出ます）。古くなった値を消す処理は入れていません。

## ライブラリと組み合わせる

### Phoenix LiveView で全員の画面を更新する

> 投票の状態をサーバーに置き、変わった部分だけを全員のブラウザへ送る。

Phoenix 1.8 と LiveView 1.2 の書き方です。

```sh
mix archive.install hex phx_new
mix phx.new vote --no-ecto
```

`lib/vote_web/live/poll_live.ex` を作ります。

```elixir
defmodule VoteWeb.PollLive do
  use VoteWeb, :live_view

  def mount(_params, _session, socket) do
    if connected?(socket), do: Phoenix.PubSub.subscribe(Vote.PubSub, "poll")
    {:ok, assign(socket, votes: votes(), mine: nil)}
  end

  def handle_event("vote", %{"name" => name}, socket) do
    :ets.update_counter(:votes, name, 1)
    Phoenix.PubSub.broadcast(Vote.PubSub, "poll", :changed)
    {:noreply, assign(socket, mine: name)}
  end

  def handle_info(:changed, socket), do: {:noreply, assign(socket, votes: votes())}

  defp votes, do: Enum.sort(:ets.tab2list(:votes))

  def render(assigns) do
    ~H"""
    <h1>次の勉強会は？</h1>
    <p :for={{name, count} <- @votes}>
      <button phx-click="vote" phx-value-name={name} disabled={@mine != nil}>{name}</button>
      <meter max="10" value={count}></meter> {count} 票
    </p>
    <p :if={@mine}>「{@mine}」に投票しました</p>
    """
  end
end
```

`lib/vote_web/router.ex` の `get "/"` の下に `live "/poll", PollLive` を足し、`lib/vote/application.ex` の `start` の先頭で票の表を作ります。`mix phx.server` で起動し、`http://localhost:4000/poll` を 2 つのウィンドウで開きます。

```elixir
:ets.new(:votes, [:named_table, :public])
:ets.insert(:votes, [{"Elixir", 0}, {"Erlang", 0}, {"Gleam", 0}])
```

片方で「Elixir」を押すと、もう片方にも「1 票」が出ます。画面 1 つにつきサーバーのプロセスが 1 つあり、クリックは `handle_event`、ほかのプロセスからの知らせは `handle_info` に届きます。`assign` で値を変えると、画面は作り直しではなく差分で更新されます。押していない側のブラウザに届いた差分は、次の 1 行だけです（送り先などを示す外側は省いています）。

```text
{"0":{"k":{"0":{"3":" value=\"1\"","4":"1"},"kc":3}}}
```

素の書き方なら、票を返す API、WebSocket の接続と再接続、画面を書き換える JavaScript を別々に用意します。`mount` は、最初の HTML を作るときと、WebSocket がつながったあとの 2 回呼ばれます。購読を `connected?` で囲むのはそのためです。

`phx-value-name` の値は、ブラウザの側で書き換えられます。`zzz` に変えて押すと `update_counter` が例外を出しますが、落ちるのはその画面のプロセスだけです。その画面は自動でつなぎ直され、ほかの画面は動き続けます。

`disabled` はブラウザの表示を止めるだけで、再読み込みすればまた投票できます。1 人 1 票にするには、利用者を確かめてサーバー側でも断ります。

### Ecto 3 で検査と検索を組み立てる

> 入力の検査を値として持ち回り、検索条件を 1 つずつ足して SQL にする。

[PostgreSQL](/entries/postgresql/) に `createdb shop` でデータベースを作っておきます。1 つの `.exs` ファイルに続けて書けば動きます。`Mix.install` は、プロジェクトを作らずにライブラリを取り込む関数です。

```elixir
Mix.install([{:ecto_sql, "~> 3.15"}, {:postgrex, "~> 0.23"}])

defmodule Repo do
  use Ecto.Repo, otp_app: :shop, adapter: Ecto.Adapters.Postgres
end

defmodule Book do
  use Ecto.Schema
  import Ecto.Changeset

  schema "books" do
    field :title, :string
    field :price, :integer
    field :tags, {:array, :string}, default: []
  end

  def changeset(book, params) do
    book
    |> cast(params, [:title, :price, :tags])     # 書き換えてよい項目だけを、型を直して取り込む
    |> validate_required([:title])
    |> validate_number(:price, greater_than: 0)
    |> unique_constraint(:title)
  end
end
```

```elixir
defmodule Shop do
  import Ecto.Query

  def add(params), do: %Book{} |> Book.changeset(params) |> Repo.insert()

  def search(filters) do
    Enum.reduce(filters, from(b in Book, order_by: b.price), fn
      {:tag, tag}, query -> from b in query, where: ^tag in b.tags
      {:max, yen}, query -> from b in query, where: b.price <= ^yen
    end)
  end
end

{:ok, _} = Repo.start_link(url: "ecto://postgres:postgres@localhost/shop", pool_size: 1, log: false)
Repo.query!("CREATE TEMP TABLE books (id serial PRIMARY KEY, title text, price int, tags text[])")
Repo.query!("CREATE UNIQUE INDEX books_title_index ON books (title)")

{:ok, _} = Shop.add(%{"title" => "OTP 入門", "price" => "3200", "tags" => ["erlang"]})
{:error, bad} = Shop.add(%{"price" => "-5"})
IO.inspect(Keyword.keys(bad.errors))     # [:price, :title]
{:error, dup} = Shop.add(%{"title" => "OTP 入門", "price" => "100"})
IO.inspect(dup.errors[:title])
# {"has already been taken", [constraint: :unique, constraint_name: "books_title_index"]}

query = Shop.search(max: 4000, tag: "erlang")
IO.puts(Repo.to_sql(:all, query) |> elem(0))
# SELECT b0."id", b0."title", b0."price", b0."tags" FROM "books" AS b0
#   WHERE (b0."price" <= $1) AND ($2 = ANY(b0."tags")) ORDER BY b0."price"（実際は 1 行）
IO.inspect(for book <- Repo.all(query), do: book.title)   # ["OTP 入門"]
```

`from` はマクロで、`b.price <= ^yen` という Elixir の式を SQL に変えます。`Repo` に渡すまでは実行されないため、条件を後から足せます。外の値は `^` で埋め込み、SQL の `$1` になります。`^` を忘れると `unbound variable yen in query` というコンパイルエラーで止まり、値が SQL の文字列に混ざることはありません。

検査の結果も、例外ではなく changeset という値です。題名の重複は、先に検索して確かめるのではなく、データベースの一意制約の違反を `errors` に変えています。同時に 2 件来ても、片方だけが通ります。表は例を短くするために一時表で作りました。プロジェクトでは `mix ecto.gen.migration` で変更の履歴を残します。

### Req で通信の手順を差し替える

> 再試行や JSON の変換が付いた HTTP クライアントに、自分の手順を足す。

```elixir
Mix.install([{:req, "~> 0.7"}, {:plug, "~> 1.21"}])

defmodule Packages do
  def client(opts \\ []) do
    Req.new(base_url: "https://hex.pm/api", receive_timeout: 5_000)
    |> Req.merge(opts)
    |> Req.Request.append_response_steps(only_ok: &only_ok/1)
  end

  defp only_ok({request, %{status: 200} = response}), do: {request, response}
  defp only_ok({request, response}), do: {request, RuntimeError.exception("HTTP #{response.status}")}

  def latest(req, name) do
    with {:ok, res} <- Req.get(req, url: "/packages/:name", path_params: [name: name]),
         do: {:ok, res.body["latest_stable_version"]}
  end
end

~w(phoenix ecto no-such-package-xyz)
|> Task.async_stream(&{&1, Packages.latest(Packages.client(), &1)})
|> Enum.each(fn {:ok, result} -> IO.inspect(result) end)
# {"phoenix", {:ok, "1.8.19"}}
# {"ecto", {:ok, "3.15.0"}}
# {"no-such-package-xyz", {:error, %RuntimeError{message: "HTTP 404"}}}
```

Req のリクエストは 1 つの構造体で、中に「送る前の手順」と「受け取った後の手順」が関数のリストで入っています。JSON の変換も再試行も標準で入っている手順の 1 つで、`only_ok` はその後ろに並びます。Erlang に同梱の `:httpc` は、JSON の変換も再試行も自動ではしません。

`plug:` に関数を渡すと、通信の代わりにその関数が応答を返します。サーバーを立てずに、2 回続けて失敗する場面を試せます。

```elixir
{:ok, count} = Agent.start_link(fn -> 0 end)

flaky = fn conn ->
  case Agent.get_and_update(count, &{&1, &1 + 1}) do
    n when n < 2 -> Plug.Conn.send_resp(conn, 503, "")
    _ -> Req.Test.json(conn, %{latest_stable_version: "9.9.9"})
  end
end

IO.inspect(Packages.latest(Packages.client(plug: flaky, retry_delay: 10), "phoenix"))
# [warning] retry: got response with status 503, will retry in 10ms, 3 attempts left
# [warning] retry: got response with status 503, will retry in 10ms, 2 attempts left
# {:ok, "9.9.9"}
```

自動の再試行は、GET のように繰り返しても安全なリクエストだけに働きます。POST も再試行するには `retry: :transient` を指定しますが、相手が二重の登録を防げるかを先に確かめます。

### ExUnit でメッセージの届き方を確かめる

> 「50 ミリ秒待って 1 回だけ届く」という非同期の動きを、テストに書く。

ExUnit は Elixir に同梱されています。続けて届いた入力を最後の 1 回にまとめる `Debounce` を、`debounce_test.exs` の中で定義してテストします。`elixir debounce_test.exs` で実行します。

```elixir
ExUnit.start()

defmodule Debounce do
  use GenServer
  def start_link({to, ms}), do: GenServer.start_link(__MODULE__, {to, ms, nil})
  def push(pid, value), do: GenServer.cast(pid, {:push, value})

  @impl true
  def init(state), do: {:ok, state}

  @impl true
  def handle_cast({:push, value}, {to, ms, _}), do: {:noreply, {to, ms, value}, ms}

  @impl true
  def handle_info(:timeout, {to, _, value} = state) do
    send(to, {:saved, value})
    {:noreply, state}
  end
end
```

```elixir
defmodule DebounceTest do
  use ExUnit.Case, async: true

  setup do
    %{pid: start_supervised!({Debounce, {self(), 50}})}
  end

  test "続けて届いた入力は、最後の 1 回だけ届く", %{pid: pid} do
    for text <- ["E", "El", "Elixir"], do: Debounce.push(pid, text)
    assert_receive {:saved, "Elixir"}, 500
    refute_receive {:saved, _}, 100
  end

  for text <- ["", "日本語", "a\nb"] do
    test "#{inspect(text)} もそのまま届く", %{pid: pid} do
      Debounce.push(pid, unquote(text))
      assert_receive {:saved, unquote(text)}, 500
    end
  end
end
# Result: 4 passed
```

テスト 1 つも 1 つのプロセスなので、`self()` を渡せば、テストが結果のメッセージを直接受け取れます。`assert_receive` は届いた時点で先へ進むため、決まった時間だけ `Process.sleep` で待つ書き方より速く、機械が遅いときも失敗しにくくなります。`start_supervised!` で起動したプロセスは、テストが終わると止まります。`handle_cast` が返す 3 つ目の `ms` は、その間に次のメッセージが来なければ `:timeout` を届ける指定です。

`test` もマクロなので、`for` の中に書けば入力の数だけテストができます。期待が外れると、届いていた別のメッセージも表示されます。次は、期待する値を `"Elixr"` と書き間違えたときの出力です。

```text
Assertion failed, no matching message after 500ms
Showing 1 of 1 message in the mailbox
code: assert_receive {:saved, "Elixr"}
mailbox:
  pattern: {:saved, "Elixr"}
  value:   {:saved, "Elixir"}
```
