---
intro: Julia の基本文法を、手を動かしながら上から順に読めるようにまとめています。Julia は Python のように書けて C に近い速度で動く、科学技術計算向けの言語です。中心にあるのは「多重ディスパッチ」と、配列演算をまとめて書けるブロードキャストです。コードは REPL に貼るか、.jl ファイルに保存して julia で実行できます。
requires: Julia 1.10 以降（長期サポート版の 1.10 と最新の 1.13 で同じ書き方）
resources:
  - { label: Julia マニュアル（公式）, url: https://docs.julialang.org/en/v1/ }
  - { label: Julia の学習リソース一覧, url: https://julialang.org/learning/ }
  - { label: Modern Julia Workflows（開発の進め方）, url: https://modernjuliaworkflows.org/ }
---

### はじめの一歩

公式のインストーラー juliaup で入れると、バージョンの切り替えもできます。`julia` だけで対話モード（REPL）が起動します。

```sh
curl -fsSL https://install.julialang.org | sh   # Linux / macOS（Windows は winget）
julia hello.jl                                   # スクリプトを実行
julia                                            # REPL（exit() で終了）
```

```julia
println("Hello, World!")
name = "Julia"
println("こんにちは、$name さん")
```

REPL では先頭に `?` を打つとヘルプ、`]` でパッケージ管理、`;` でシェルのモードに切り替わります（Backspace で戻る）。最初の実行はコンパイルが走るため少し待ちますが、2 回目以降は速くなります。

### 変数と基本の型

型宣言は不要で、代入した値から型が決まります。整数の割り算 `/` は浮動小数点数を返し、整数の商は `÷`（または `div`）で求めます。

```julia
count = 3            # Int64
price = 1.5          # Float64
ratio = 1//3         # Rational（分数のまま計算する）
ok = true            # Bool
c = 'J'              # Char（1 文字はシングルクォート）

println(typeof(count), " ", typeof(price), " ", typeof(c))  # Int64 Float64 Char
println(7 / 2, " ", 7 ÷ 2, " ", 7 % 2, " ", 2^10)          # 3.5 3 1 1024
println(ratio + 1//6)          # 1//2
println(2count + 1)            # 7（数値と変数を並べると掛け算）
println(sqrt(2), " ", π)       # 1.4142135623730951 π
x = parse(Int, "42") + 1       # 文字列 → 数値
```

変数名には `α` や `Δt` のような Unicode も使えます。REPL やエディタで `\alpha` と打って Tab を押すと入力できます。

### 文字列の操作

文字列の連結は `*`、繰り返しは `^` です。`$変数` や `$(式)` で値を埋め込めます。

```julia
lang = "julia"
println("$(uppercase(lang)) は $(length(lang)) 文字")  # JULIA は 5 文字
println("Hello, " * "World", " / ", "ab"^3)           # Hello, World / ababab

s = "  a,b,c  "
println(join(split(strip(s), ","), "-"))   # a-b-c
println(occursin("li", lang), " ", startswith(lang, "ju"))   # true true
println(replace(lang, "j" => "J"))         # Julia
println(lang[1], " ", lang[2:4])           # j uli（添字は 1 から）
println(length("日本語"), " ", ncodeunits("日本語"))  # 3 9
```

文字列は UTF-8 のバイト列として扱われるため、日本語を含む文字列を `s[2]` のように添字で切り出すとエラーになることがあります。1 文字ずつ処理するときは `for ch in s` や `collect(s)` を使います。

### 条件分岐とループ

ブロックはインデントではなく `end` で閉じます。

```julia
score = 72
if score >= 80
    grade = "A"
elseif score >= 60
    grade = "B"
else
    grade = "C"
end
println(grade)                             # B

label = score >= 60 ? "合格" : "不合格"    # 三項演算子

for i in 1:3                               # 1, 2, 3（範囲は両端を含む）
    print(i, " ")
end
println()

for (i, fruit) in enumerate(["apple", "banana"])
    println(i, ": ", fruit)                # 1: apple / 2: banana
end

n = 0
while n < 3
    global n += 1                          # スクリプトのトップレベルでは global が必要
end

squares = [x^2 for x in 1:5 if isodd(x)]   # 内包表記
println(squares)                           # [1, 9, 25]
```

### 関数

`function ... end` のほか、1 行なら `f(x) = ...` と数式のように書けます。`;` より後ろの引数はキーワード引数です。

```julia
function greet(name, greeting = "こんにちは"; excited = false)
    msg = "$(greeting)、$(name)"
    return excited ? msg * "!" : msg
end

println(greet("Nico"))                       # こんにちは、Nico
println(greet("Nico", "やあ"; excited = true))  # やあ、Nico!

square(x) = x^2                              # 1 行の関数
println(map(x -> x + 1, [1, 2, 3]))          # [2, 3, 4]（無名関数）
total(xs...) = sum(xs)                       # 可変長引数
println(total(1, 2, 3))                      # 6
```

引数を書き換える関数の名前には `!` を付ける慣習があります（`push!`、`sort!` など）。`sort(v)` は新しい配列を返し、`sort!(v)` は `v` 自体を並べ替えます。

### 配列と行列

配列は 1 から数えます。`[1, 2, 3]` はベクトル、`[1 2; 3 4]` は 2×2 の行列で、線形代数の演算がそのまま書けます。

```julia
v = [3, 1, 2]
push!(v, 5)
sort!(v)
println(v, " ", length(v), " ", v[end])   # [1, 2, 3, 5] 4 5
println(sum(v), " ", maximum(v), " ", v[2:3])   # 11 5 [2, 3]

A = [1 2; 3 4]
println(size(A))      # (2, 2)
println(A * A)        # [7 10; 15 22]（行列の積）
println(A')           # [1 3; 2 4]（転置）
x = A \ [5, 6]        # 連立方程式 A x = b を解く → x ≈ [-4.0, 4.5]
zeros(2, 3)           # 2×3 のゼロ行列
rand(3)               # 0〜1 の乱数 3 個
```

### ブロードキャスト

関数名や演算子の前後に `.` を付けると、配列の要素ごとに適用されます（ブロードキャスト）。ループを書かずに済み、複数の演算は 1 回のループにまとめて実行されます。

```julia
x = [1, 2, 3]
println(x .+ 10)          # [11, 12, 13]
println(x .* x)           # [1, 4, 9]（要素ごとの積）
f(t) = t^2 + 1
println(f.(x))            # [2, 5, 10]
println(@. x^2 + 1)       # [2, 5, 10]（式全体に . を付ける）
println(uppercase.(["a", "b"]))   # ["A", "B"]
```

### 辞書とタプル

```julia
prices = Dict("apple" => 120, "kiwi" => 80)
prices["banana"] = 100
println(get(prices, "grape", 0))          # 0（キーがなければ既定値）
println(haskey(prices, "apple"))          # true
for (k, v) in prices
    println(k, " => ", v)                 # 順序は保証されない
end
println(sort(collect(keys(prices))))      # ["apple", "banana", "kiwi"]

t = (1, "a", 2.5)                         # タプル（変更不可）
a, b, c = t                               # 分割代入
user = (name = "Ann", age = 20)           # 名前付きタプル
println(user.name, " ", user.age)         # Ann 20
```

### 構造体と型

`struct` で独自の型を定義します。既定では変更不可（イミュータブル）で、書き換えたいときは `mutable struct` にします。`abstract type` で型の階層を作れます。

```julia
struct Point
    x::Float64
    y::Float64
end

p = Point(3, 4)                  # 整数を渡しても Float64 に変換される
println(p, " ", hypot(p.x, p.y)) # Point(3.0, 4.0) 5.0

mutable struct Counter
    count::Int
end
c = Counter(0)
c.count += 1

struct Box{T}                    # 型パラメーター付き（ジェネリック）
    value::T
end
println(typeof(Box(1)), " ", typeof(Box("a")))   # Box{Int64} Box{String}
```

### 多重ディスパッチ

Julia の関数は、すべての引数の型の組み合わせによって実行するメソッドを選びます（多重ディスパッチ）。クラスにメソッドを持たせる代わりに、同じ名前の関数に型ごとのメソッドを追加していきます。

```julia
abstract type Shape end

struct Circle <: Shape
    r::Float64
end

struct Rect <: Shape
    w::Float64
    h::Float64
end

area(c::Circle) = π * c.r^2
area(r::Rect) = r.w * r.h

shapes = [Circle(1), Rect(2, 3)]
println(sum(area, shapes))       # 9.141592653589793

collide(a::Circle, b::Circle) = "円と円"
collide(a::Shape, b::Shape) = "その他の組み合わせ"
println(collide(Circle(1), Circle(2)), " / ", collide(Circle(1), Rect(1, 1)))
# 円と円 / その他の組み合わせ

Base.show(io::IO, c::Circle) = print(io, "Circle(r=", c.r, ")")   # 表示を変える
println(Circle(2))               # Circle(r=2.0)
```

`+` や `show` のような既存の関数に自分の型用のメソッドを足せるので、自作の型が標準ライブラリや他のパッケージとそのまま組み合わさります。

### エラー処理

例外は `throw` で投げ、`try` / `catch` / `finally` で受け止めます。

```julia
function parse_port(s)
    port = tryparse(Int, s)                 # 失敗すると nothing を返す
    port === nothing && throw(ArgumentError("数値ではありません: $s"))
    0 < port < 65536 || throw(DomainError(port, "範囲外のポート番号"))
    return port
end

try
    parse_port("http")
catch e
    if e isa ArgumentError
        println("エラー: ", e.msg)          # エラー: 数値ではありません: http
    else
        rethrow()
    end
finally
    println("チェック終了")
end
```

`cond && 処理` は「条件が真なら実行」、`cond || 処理` は「条件が偽なら実行」という短い書き方で、引数チェックによく使われます。

### モジュールとパッケージ

`module` で名前空間を作り、`export` した名前は `using` で取り込めます。パッケージは REPL の `]` モード（Pkg）で追加し、プロジェクトごとの依存は `Project.toml` と `Manifest.toml` に記録されます。

```julia
module Geometry
export circle_area
circle_area(r) = π * r^2
end

using .Geometry                  # 同じファイル内のモジュールは . を付ける
println(round(circle_area(2), digits = 2))   # 12.57
```

```julia
using Pkg
Pkg.activate(".")                # カレントディレクトリをプロジェクトにする
Pkg.add(["DataFrames", "CSV"])   # REPL なら ] add DataFrames CSV
using DataFrames, CSV
```

`julia --project=. script.jl` とすると、そのディレクトリの環境でスクリプトを実行します。

### 速いコードを書くコツ

Julia は関数単位で、引数の型に特化した機械語にコンパイルします。次の点を守ると C に近い速度が出ます。

```julia
function sum_squares(n)
    s = 0                       # 型が途中で変わらないようにする（型安定性）
    for i in 1:n
        s += i^2
    end
    return s
end

sum_squares(10)                 # 1 回目はコンパイルを含む
@time sum_squares(10^7)         # 実行時間とメモリ割り当てを表示
@code_warntype sum_squares(10)  # 型が推論できていない箇所を調べる（REPL 用。スクリプトでは using InteractiveUtils が必要）
```

- 重い処理はトップレベルに書かず、関数の中に入れる
- 型の決まらないグローバル変数を避ける（定数は `const` を付ける）
- 配列は事前に確保し、`push!` の繰り返しや一時配列の生成を減らす
- 正確な計測には BenchmarkTools パッケージの `@btime` を使う

### よく使う標準ライブラリ

```julia
using Statistics, LinearAlgebra, Dates, Printf, Random

println(mean([1, 2, 3, 4]), " ", median([3, 1, 2]))   # 2.5 2.0
println(norm([3, 4]), " ", dot([1, 2], [3, 4]))       # 5.0 11
println(Date(2026, 12, 12) + Day(7))                   # 2026-12-19
@printf("%.2f\n", π)                                   # 3.14
Random.seed!(42)                                        # 乱数を再現可能にする
println(rand(1:6, 3))                                   # サイコロ 3 回分
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `top_words(text, n = 3)` を書いてみましょう。大文字・小文字は区別せず、同数の場合はアルファベット順にします。

<details>
<summary>解答例</summary>

```julia
function top_words(text, n = 3)
    counts = Dict{String, Int}()
    for m in eachmatch(r"[a-z']+"i, text)
        w = lowercase(m.match)
        counts[w] = get(counts, w, 0) + 1
    end
    ranked = sort(collect(counts), by = p -> (-p.second, p.first))
    return first(ranked, n)
end

println(top_words("The cat and the hat. The END and the start"))
# ["the" => 4, "and" => 2, "cat" => 1]
```

</details>
