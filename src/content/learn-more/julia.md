---
can:
  - { text: 数式に近い記述のまま、1 億回を超える更新を数秒で回すシミュレーションを書ける, see: 反応と拡散で模様を作る }
  - { text: 普通に書いた関数を、手を加えずに微分できる, see: 自作の数で微分を求める }
  - { text: 測定データに式を当てはめ、誤差の付いた値を求められる, see: 冷めていく温度に曲線を当てはめる }
  - { text: 途中で薬を飲むような「出来事」の入った微分方程式を解ける, see: DifferentialEquations.jl で解く }
  - { text: シフト表のような条件だらけの割り当てを、条件を並べるだけで決められる, see: JuMP でシフト表を組む }
checked: Julia 1.13.4 と gcc 13.3 で実行。DataFrames 1.8.3、DifferentialEquations 8.1.2、JuMP 1.33.0 と HiGHS 1.29.1、CairoMakie 0.15.17。GLMakie は動かしていない
---

## この言語ならではの書き方

### 長い関数を後ろに書く do

> ファイルを開いて閉じる、ディレクトリを移って戻る、といった前後の処理を任せて中身だけを書く。

```julia
path = joinpath(mktempdir(), "scores.csv")

open(path, "w") do io                 # 書き終わると、自動で閉じる
    println(io, "Ann,80")
    println(io, "Bob,65")
end
println(open(readlines, path))        # ["Ann,80", "Bob,65"]

function in_dir(f, dir)               # 関数を最初の引数で受け取る
    old = pwd()
    cd(dir)
    try
        return f()
    finally
        cd(old)                       # f が失敗しても元に戻す
    end
end

files = in_dir(dirname(path)) do
    readdir()
end
println(files)                        # ["scores.csv"]
```

`do io … end` は無名関数で、呼び出しの**最初の引数**として渡されます。`open(io -> …, path, "w")` と同じ意味ですが、複数行の中身を丸かっこの外に出せます。`map`、`filter`、`sum` が関数を先頭で受け取るのは、この形で書けるようにするためです。自分で作るときも、関数を先頭の引数にすれば `do` で呼べます。

Python の `with` のような専用の構文はなく、後始末は `in_dir` のように `try` / `finally` を書いた普通の関数が受け持ちます。中身がすでにある関数 1 つで済むなら、`open(readlines, path)` のようにそのまま渡します。

### 記号から関数を作る >(3) と ∘

> `x -> x > 3` のような小さな無名関数を書かずに、比較や合成の記号で済ませる。

```julia
words = ["julia", "r", "python", "go"]

println(count(==('a'), "banana"))             # 3
println(filter(!in(["r", "go"]), words))      # ["julia", "python"]
println(findfirst(startswith("p"), words))    # 3
println(filter(>(2) ∘ length, words))         # ["julia", "python"]
println(map(uppercase ∘ first, words))        # ['J', 'R', 'P', 'G']
println([1.0, 4.0, 9.0] |> sum |> sqrt)       # 3.7416573867739413

⊕(a, b) = mod(a + b, 12)                      # 記号も演算子として定義できる
println(10 ⊕ 5)                               # 3
```

`>` や `==` に引数を 1 つだけ渡すと、「残りの 1 つを待つ関数」が返ります。`in(xs)`、`startswith("p")` も同じです。`∘` は右の関数から順に当てる合成で、REPL やエディタでは `\circ` と打って Tab を押すと入力できます。`!` を関数の前に付けると、結果を反転した関数になります。

`|>` は値を右の関数へ渡すだけの演算子で、R のパイプのように引数を足すことはできません。2 引数の関数をつなぐ場面では、`xs |> v -> filter(isodd, v)` と無名関数が要ります。

係数の `2x` は、割り算より先に結び付きます。

```julia
k = 2
println(1 / 2k, " ", 1 / 2 * k)               # 0.25 1.0
```

### ドットをつなげて .= で書き込む

> 大きな配列の計算を、途中の配列を 1 つも作らずに済ませる。

```julia
update!(y, x) = (y .= 2 .* x .+ x .^ 2; nothing)
update(x) = 2 * x + x .^ 2

x = rand(10_000)
y = similar(x)                            # 同じ大きさの、中身が未定の配列
update!(y, x); update(x)                  # 1 回目はコンパイルを含むので、先に呼んでおく
println(@allocated(update!(y, x)))        # 0（新しく確保したバイト数）
println(@allocated(update(x)))            # 240216

println([1, 2, 3] .+ [10 20])             # [11 21; 12 22; 13 23]
println([1 2; 3 4]^2)                     # [7 10; 15 22]（行列の積）
println([1 2; 3 4] .^ 2)                  # [1 4; 9 16]（要素ごと）
```

隣り合うドット付きの演算は、`for` 1 つにまとめられてから実行されます。`2 * x + x .^ 2` は 80 KB の配列を 3 つ作りますが、すべてにドットを付けて `.=` で受けると、`y` に直接書き込みます。`y = …` は `y` という名前を新しい配列に付け替えるだけなので、中身を書き換えたいときは `.=` を使います。

縦と横のように形が違う配列は、長さ 1 の向きを繰り返してそろえます。片方の配列を 1 つの値として扱いたいときは `Ref()` で包みます。忘れると、要素どうしの組で計算されます。

```julia
primes = [2, 3, 5, 7]
println(in.([2, 5, 8, 9], primes))        # Bool[1, 0, 0, 0]（2 と 2、5 と 3 … を比べた）
println(in.([2, 5, 8, 9], Ref(primes)))   # Bool[1, 1, 0, 0]
```

### 関数として呼べる構造体

> 係数を持った多項式や学習済みのモデルを、`p(x)` と数式の形で使う。

```julia
struct Poly
    c::Vector{Float64}                    # 定数項から順に並べた係数
end
(p::Poly)(x) = evalpoly(x, p.c)           # p(x) と書いたときの計算

derivative(p::Poly) = Poly([k * p.c[k + 1] for k in 1:length(p.c)-1])
derivative(::typeof(sin)) = cos           # sin という関数だけに当てはまるメソッド

p = Poly([1, 0, 2])                       # 1 + 2x²
println(p(3), " ", p.([0, 1, 2]))         # 19.0 [1.0, 3.0, 9.0]
println(derivative(p)(3))                 # 12.0
println(derivative(sin)(0))               # 1.0
```

`(p::Poly)(x) = …` は、`Poly` 型の値を関数の位置に置いたときのメソッドです。無名関数に係数を閉じ込めても `p(3)` とは書けますが、構造体なら `p.c` で係数を読め、`derivative` のように型で処理を分けられます。`println(derivative(p)(3))` では、返ってきた `Poly` をそのまま呼んでいます。

関数にも 1 つずつ専用の型があり、`typeof(sin)` で書けます。引数名を省いた `::typeof(sin)` は「値は使わず、型だけで選ぶ」という意味です。

呼べるからといって `Function` 型になるわけではありません。引数を `f::Function` と制限した関数に `p` を渡すと `MethodError` になるので、関数を受け取る引数には型を付けないでおきます。

### r"" や big"" はマクロの呼び出し

> 正規表現、精度の高い数、バージョン番号を、読み込みの時点で専用の型にする。

```julia
println(0.1 + 0.2 == 0.3)                     # false
println(big"0.1" + big"0.2" == big"0.3")      # true
println(v"1.10" > v"1.9", " ", "1.10" > "1.9")   # true false

m = match(r"(?<y>\d{4})-(?<m>\d\d)", "log-2026-12.txt")
println(m["y"], " ", m["m"])                  # 2026 12
println(replace("2026-12-24", r"(\d+)-(\d+)-(\d+)" => s"\3/\2"))   # 24/12

macro hex_str(text)                           # hex"…" の動きを決める
    return [parse(UInt8, text[i:i+1]; base = 16) for i in 1:2:length(text)]
end
println(hex"89504e47" == b"\x89PNG")          # true
```

`hex"…"` のように名前を文字列の直前に付けると、`hex_str` という名前のマクロが呼ばれます。`r""` は正規表現、`s""` は置換後の文字列、`b""` はバイト列、`raw""` は `\` や `$` を特別扱いしない文字列です。どれも言語の構文ではなく、上の `hex` と同じ方法で定義されています。

変換は 1 度だけ、コードを読み込むときに済みます。ループの中に `r"…"` を書いても、毎回は作り直されません。関数の中に `hex"8950zz"` と誤って書くと、その関数を呼ばなくてもエラーになります。

`big(0.1)` は、すでに誤差の入った 0.1 を変換するので、`big"0.1"` とは違う値です。

```julia
println(big(0.1) == big"0.1")                 # false
```

### 行列は列の順に並ぶ

> 添字の意味とメモリの並びをつかみ、行と列のどちらから回すかを決める。

```julia
A = [10i + j for i in 1:2, j in 1:3]
display(A)
# 2×3 Matrix{Int64}:
#  11  12  13
#  21  22  23
println(vec(A))                       # [11, 21, 12, 22, 13, 23]
println(A[2], " ", A[2, 1], " ", A[end, end])   # 21 21 23
println(A[1, :], " ", A[1:1, :])      # [11, 12, 13] [11 12 13]
println([sum(col) for col in eachcol(A)])       # [32, 34, 36]
println(A[A .> 12])                   # [21, 22, 13, 23]
println([A; 7 8 9])                   # [11 12 13; 21 22 23; 7 8 9]

function by_column(A)
    total = 0.0
    for j in axes(A, 2), i in axes(A, 1)        # あとに書いた i が内側のループ
        total += A[i, j]
    end
    return total
end
println(by_column(A))                 # 102.0
```

C の配列や NumPy の既定は 1 行目を端から並べますが、Julia の行列は 1 列目を上から並べます。隣り合うメモリを順に読むほうが速いので、内側のループでは行の番号 `i` を動かします。5000×5000 の行列では、`i` と `j` の順を逆にすると、手元では数倍の時間がかかりました。

`[1 2 3]` のように空白で区切ると横に、`;` か改行で区切ると縦につながります。`[1 2 3]` は 1×3 の行列で、`[1, 2, 3]` というベクトルとは等しくありません。`A[1, :]` のように番号 1 つで取り出すと、その向きは消えてベクトルになります。行列のまま残したいときは `A[1:1, :]` と範囲で書きます。

`v[2:3]` はコピーなので、書き換えても元の `v` は変わりません。元の配列を書き換えるときや、コピーを避けたいときは `@view v[2:3]` を使います。

## 一歩進んだ記法

### マクロで式を書き換える

> 失敗したときに、式そのものと左右の値を表示する検査を作る。

```julia
macro check(ex)
    Meta.isexpr(ex, :call, 3) || error("比較の式を書いてください: $ex")
    op, a, b = ex.args                       # x^2 > 30 は :>、:(x ^ 2)、30 に分かれる
    text = string(ex)
    return quote
        left, right = $(esc(a)), $(esc(b))   # esc: 呼び出した側の変数として読む
        ok = $(esc(op))(left, right)
        ok || println("失敗: ", $text, "（", left, " と ", right, "）")
        ok
    end
end

x = 5
@check x^2 > 30              # 失敗: x ^ 2 > 30（25 と 30）
println(@check x < 10)       # true

ex = :(a + 2b)               # 式も値として持てる
println(ex.head, " ", ex.args)   # call Any[:+, :a, :(2b)]
```

関数には計算の終わった `false` しか届きませんが、マクロには計算する前の式が `Expr` という木の形で届きます。`quote … end` で返した式が、`@check` を書いた場所に埋め込まれてからコンパイルされます。標準の `@time`、`@show`、`@assert` も同じ作りです。どう変わったかは `@macroexpand @check x > 10` で見られます。

`esc()` を付けないと、`a` や `x` は「マクロを定義したモジュールの変数」として探されます。関数の中のローカル変数に使ったときに ``UndefVarError: `x` not defined`` となる原因の多くはこれです。反対に、`left` のようにマクロの中で作った変数は自動で別の名前に変えられるので、呼び出す側の `left` を壊しません。

式の形を見る必要がないなら、関数で書きます。

### 配列のふりをする型

> 2 つのメソッドを書くだけで、`maximum` も `sort` も `.` も使える自作の配列にする。

```julia
struct Smoothed <: AbstractVector{Float64}
    data::Vector{Float64}
    width::Int
end
Base.size(s::Smoothed) = size(s.data)
function Base.getindex(s::Smoothed, i::Int)      # s[i] のたびに、前後の平均を計算する
    checkbounds(s, i)
    near = max(1, i - s.width):min(length(s.data), i + s.width)
    return sum(@view s.data[near]) / length(near)
end

temps = [12.0, 18.0, 15.0, 30.0, 14.0, 16.0]
s = Smoothed(temps, 1)
println(s[3], " ", s[end], " ", s[1:3])     # 21.0 15.0 [15.0, 15.0, 21.0]
println(maximum(s), " ", sort(s)[1:2])      # 21.0 [15.0, 15.0]
println(temps .> s)                         # Bool[0, 1, 0, 1, 0, 1]
temps[4] = 0
println(s[3])                               # 11.0（元のデータの変更が見える）
```

`AbstractVector` の下に型を作り、大きさ（`size`）と 1 要素の読み方（`getindex`）を教えると、標準ライブラリの配列用の関数がそのまま動きます。`sort` や `s[1:3]` は、この 2 つだけを使って書かれているからです。`s` は平均を保存しておらず、読むたびに計算します。標準の範囲 `1:1000` も、両端だけを持つ同じ種類の型です。

`checkbounds` を書かないと、`s[7]` はエラーにならず `16.0` を返します。範囲の外を調べるのは、`getindex` を書いた側の仕事です。代入もできるようにするなら `setindex!` を足します。

順に読めればよく、番号で引く必要がないものは、`iterate` を定義します。

```julia
struct Countdown
    from::Int
end
Base.iterate(c::Countdown, n = c.from) = n < 1 ? nothing : (n, n - 1)   # 値と、次の状態
Base.length(c::Countdown) = c.from
Base.eltype(::Type{Countdown}) = Int                    # 要素の型を知らせる

println(collect(Countdown(3)), " ", sum(Countdown(4)))   # [3, 2, 1] 10
```

### 型パラメーターで単位を区別する

> km と時間を足す誤りを、計算を遅くせずに止める。

```julia
struct Quantity{U, T <: Real}               # U には、型ではなく :km のような記号を入れる
    value::T
end
Quantity{U}(v::T) where {U, T <: Real} = Quantity{U, T}(v)

Base.:+(a::Quantity{U}, b::Quantity{U}) where {U} = Quantity{U}(a.value + b.value)
Base.:/(a::Quantity{U}, b::Quantity{V}) where {U, V} =
    Quantity{Symbol(U, "/", V)}(a.value / b.value)
Base.show(io::IO, q::Quantity{U}) where {U} = print(io, q.value, " ", U)

km(v) = Quantity{:km}(v)
hours(v) = Quantity{:h}(v)

walk = km(12) + km(3.5)
println(walk, "、", walk / hours(4))         # 15.5 km、3.875 km/h
println(sum([km(1), km(2), km(3)]))         # 6 km
println(sizeof(walk))                       # 8（値の 8 バイトだけ。単位は型が持つ）
walk + hours(1)
# ERROR: MethodError: no method matching +(::Quantity{:km, Float64}, ::Quantity{:h, Int64})
```

`where {U}` は「どんな `U` でもよいが、2 つの引数で同じもの」という条件です。`+` は単位がそろったときにだけ見つかり、`/` は違う単位どうしでも計算して新しい単位の型を作ります。型の中には、型のほかに記号や整数も入れられます。`Array{Float64, 2}` の `2` がその例です。

同じ `{ }` でつまずくのが、`Vector{Int}` は `Vector{Real}` の一種ではないという点です。`Real` ならどれでも受ける引数は `<:` を付けて書きます。

```julia
total(xs::Vector{Real}) = sum(xs)
total([1, 2, 3])
# ERROR: MethodError: no method matching total(::Vector{Int64})

total(xs::AbstractVector{<:Real}) = sum(xs)
println(total([1, 2, 3]), " ", total(1:3))   # 6 6
```

`Vector{Real}` は、`Int` と `Float64` が混ざってもよい箱の列という別の型です。

### タスクに分けてコアを使い切る

> 1 件ごとに重さの違う計算を小分けにし、空いたスレッドから順に片付ける。

スレッドの数は起動時に決まります。この例は `julia -t 4 steps.jl` で実行します。

```julia
using Base.Threads

function steps(n)                         # 1 になるまでの手数。n によって計算量が違う
    k = 0
    while n != 1
        n = iseven(n) ? n ÷ 2 : 3n + 1
        k += 1
    end
    return k
end

function longest(range)
    parts = Iterators.partition(range, cld(length(range), 4nthreads()))
    tasks = map(parts) do part
        @spawn maximum(steps, part)       # 空いているスレッドで動き始める
    end
    return maximum(fetch, tasks)          # 終わるのを待って、結果を集める
end

println(nthreads())                       # 4
println(longest(1:3_000_000) == maximum(steps, 1:3_000_000))   # true
```

`@spawn` はその場で処理を始めてタスクを返し、`fetch` は終わるまで待って結果を渡します。スレッドの数の 4 倍に分けているのは、早く終わったスレッドに次の束を渡すためです。Julia のスレッドは同時に計算を進められ、メモリも共有しているので、大きな配列を渡してもコピーは起きません。

`for` の前に `@threads` を付ける短い書き方もあります。`y[i] = f(x[i])` のように、書き込む先が回ごとに別ならこれで足ります。1 つの変数に足し込むと、読み出しと書き込みの間に割り込まれて数が減ります。

```julia
function count_even(range)
    hits = 0
    @threads for n in range
        iseven(steps(n)) && (hits += 1)   # 4 本のスレッドが同時に書き換える
    end
    return hits
end
println(count_even(1:1_000_000))              # 418058（実行のたびに違う）
println(count(iseven ∘ steps, 1:1_000_000))   # 498896（正しい数）
```

合計や最大値は、`longest` のように束ごとに求めてから、最後に 1 か所でまとめます。

### C の関数をその場で呼ぶ @ccall

> 手元にある C のライブラリを、つなぎのコードを書かずに Julia の配列で動かす。

```c
#include <stddef.h>

double smooth(double *x, size_t n, double rate) {   /* その場で平滑化し、最後の値を返す */
    if (n == 0) return 0;
    for (size_t i = 1; i < n; i++)
        x[i] = rate * x[i] + (1 - rate) * x[i - 1];
    return x[n - 1];
}
```

```sh
gcc -O2 -shared -fPIC -o libsig.so sig.c    # 上のファイルを sig.c として保存
```

```julia
const LIB = joinpath(@__DIR__, "libsig.so")

smooth!(x::Vector{Float64}, rate) =
    @ccall LIB.smooth(x::Ptr{Cdouble}, length(x)::Csize_t, rate::Cdouble)::Cdouble

x = [10.0, 20.0, 10.0, 40.0]
println(smooth!(x, 0.5))                  # 26.25
println(x)                                # [10.0, 15.0, 12.5, 26.25]

compare(a, b) = Cint(cmp(b, a))           # 大きい順に並べるための比較
callback = @cfunction(compare, Cint, (Ref{Cint}, Ref{Cint}))
xs = Cint[5, 3, 9, 1]
@ccall qsort(xs::Ptr{Cint}, length(xs)::Csize_t, sizeof(Cint)::Csize_t, callback::Ptr{Cvoid})::Cvoid
println(xs)                               # Int32[9, 5, 3, 1]
```

`@ccall` には、C の宣言を写すように引数と戻り値の型を書きます。配列はコピーされず、先頭の位置がそのまま渡るので、C の側で書き換えた内容が `x` に残ります。`qsort` のように C の標準ライブラリにある関数は、ファイル名なしで呼べます。`@cfunction` は、Julia の関数を C から呼べる形に変えます。

型が正しいかは誰も調べません。`Csize_t` を `Cint` と書き間違えたり、短い配列に大きな `n` を渡したりすると、エラーではなく壊れた値やプロセスの異常終了になります。`smooth!` のように、型と長さを間違えようのない Julia の関数で包んでから使います。Python のライブラリを使いたいときは PythonCall.jl、R なら RCall.jl があります。

## 小さな実装例

### 自作の数で微分を求める

> 値と微分を一緒に持つ数を作り、普通の関数に流し込んで正確な微分を得る。

関数の微分と、`f(x) = 0` の解を求めるプログラムです。式を変形する処理はどこにもなく、足し算や掛け算の決まりだけを教えます。`dual.jl` として保存します。

```julia
import Base: +, -, *, /, exp, sin

struct Dual <: Number
    value::Float64
    slope::Float64                        # 値と一緒に、微分も持ち歩く
end

+(a::Dual, b::Dual) = Dual(a.value + b.value, a.slope + b.slope)
-(a::Dual, b::Dual) = Dual(a.value - b.value, a.slope - b.slope)
-(a::Dual) = Dual(-a.value, -a.slope)
*(a::Dual, b::Dual) = Dual(a.value * b.value, a.slope * b.value + a.value * b.slope)
/(a::Dual, b::Dual) = Dual(a.value / b.value, (a.slope * b.value - a.value * b.slope) / b.value^2)
exp(a::Dual) = Dual(exp(a.value), exp(a.value) * a.slope)
sin(a::Dual) = Dual(sin(a.value), cos(a.value) * a.slope)
Base.convert(::Type{Dual}, x::Real) = Dual(x, 0)          # ただの数は、微分が 0
Base.promote_rule(::Type{Dual}, ::Type{<:Real}) = Dual    # 混ざったら Dual にそろえる

derivative(f, x) = f(Dual(x, 1)).slope

function solve(f, x)                                      # ニュートン法で f(x) = 0 を解く
    for step in 1:50
        y = f(Dual(x, 1))
        abs(y.value) < 1e-12 && return (; x, step)
        x -= y.value / y.slope
    end
    error("収束しません")
end

wave(t) = exp(-t / 2) * sin(3t)
println(derivative(wave, 1.0))
println(exp(-0.5) * (3cos(3) - sin(3) / 2), "（手で微分した式）")

function remaining(rate)                                  # 100 万円を借り、毎月 10 万円ずつ返す
    debt = 100
    for month in 1:12
        debt = debt * (1 + rate) - 10
    end
    return debt
end
println(solve(remaining, 0.02))
```

```sh
julia dual.jl
```

```text
-1.8441792120144773
-1.8441792120144773（手で微分した式）
(x = 0.029228540769133577, step = 5)
```

`wave` も `remaining` も、`Dual` のことを何も知りません。Julia の関数は、渡された型に合う `*` や `sin` を選んで動くので、数の側を差し替えるだけで中身が微分の計算に変わります。ループで書いた返済の計算まで微分でき、1 年で返し終わる月利 2.92% が求まりました。

`1 + rate` のように整数と `Dual` が混ざった計算は、`promote_rule` を見て `Dual` にそろえてから `+` に渡されます。`convert` と `promote_rule` の 2 行がないと、`Int` との組み合わせを演算子ごとに書くことになります。決まりを書いていない `tan` を使うと、`MethodError: no method matching tan(::Dual)` で止まります。実際の仕事では、関数がひと通りそろった ForwardDiff.jl が同じ仕組みで動きます。

### 反応と拡散で模様を作る

> 1 マスずつの `for` を 1 億 6 千万回まわし、2 つの物質から生まれる縞模様を描く。

2 種類の物質が広がりながら反応する様子（グレイ・スコット模型）を計算し、結果を文字の濃さで表示するプログラムです。`pattern.jl` として保存します。

```julia
function react!(u2, v2, u, v; feed, kill)
    n = size(u, 1)
    wrap(i) = i < 1 ? n : i > n ? 1 : i               # 端は反対側につなぐ
    for j in 1:n, i in 1:n                             # 右に書いた i が内側のループ
        Δu = u[wrap(i-1), j] + u[wrap(i+1), j] + u[i, wrap(j-1)] + u[i, wrap(j+1)] - 4u[i, j]
        Δv = v[wrap(i-1), j] + v[wrap(i+1), j] + v[i, wrap(j-1)] + v[i, wrap(j+1)] - 4v[i, j]
        uv² = u[i, j] * v[i, j]^2
        u2[i, j] = u[i, j] + 0.16Δu - uv² + feed * (1 - u[i, j])
        v2[i, j] = v[i, j] + 0.08Δv + uv² - (feed + kill) * v[i, j]
    end
end

function simulate(n, steps; rates...)
    u, v = ones(n, n), zeros(n, n)
    center = n ÷ 2 .+ (-6:6)
    u[center, center] .= 0.5
    v[center, center] .= 0.25
    u2, v2 = similar(u), similar(v)
    for _ in 1:steps
        react!(u2, v2, u, v; rates...)
        u, u2, v, v2 = u2, u, v2, v                    # 新旧の配列を入れ替えて使い回す
    end
    return v
end

shade(x) = " .:*#"[clamp(floor(Int, 14x) + 1, 1, 5)]

@time v = simulate(128, 10_000; feed = 0.035, kill = 0.060)
for row in eachrow(v[1:6:end, 1:3:end])
    println(join(shade.(row)))
end
```

```sh
julia pattern.jl
```

```text
  2.273507 seconds (165.92 k allocations: 9.883 MiB, 11.14% compilation time)
       .#*.                     .*#.
 #*:*#*  :###**###*******###**###:  *#*:*#
 #*   *#:   :.   .  .#.  .   .:   :#*   *#
 .*#*. .*#..:*#**** :#: ****#*:..#*. .*#*.
#:  :#*. .##:   .#: :#: :#.   :##. .*#:  :#
.*#.  .##.  :#* .#: :#: :#. *#:  .##.  .#*.
 *#.:#: :#:. :: :#. .#. .#: :: .:#: :#:.#*
 **  *#  .*#: .*#. :***: .#*. :#*.  #*  **
 *#  **.....:##:  *#. .#*  :##:.....**  #*
 **  **:::::.  :*. .*#*. .*:  .:::::**  **
 :*:.:::::::.:*:.:*:   :*:.:*:.:::::::.:*:
 :*:.:::::::.:*:.:*:   :*:.:*:.:::::::.:*:
 **  **:::::.  :*. .*#*. .*:  .:::::**  **
 *#  **.....:##:  *#. .#*  :##:.....**  #*
 **  *#  .*#: .*#. :***: .#*. :#*.  #*  **
 *#.:#: :#:. :: :#. .#. .#: :: .:#: :#:.#*
.*#.  .##.  :#* .#: :#: :#. *#:  .##.  .#*.
#:  :#*. .##:   .#: :#: :#.   :##. .*#:  :#
 .*#*. .*#..:*#**** :#: ****#*:..#*. .*#*.
 #*   *#:   :.   .  .#.  .   .:   :#*   *#
 #*:*#*  :###**###*******###**###:  *#*:*#
       .#*.                     .*#.
```

時間は手元の 1 回の計測で、環境によって変わります。128×128 マスを 1 万回、合わせて約 1 億 6400 万マスの更新です。Python や R でこの量を扱うときは、1 マスずつ回さず、行列全体の演算に書き直すか、C などで書いた関数に任せます。Julia では、隣のマスを読む式をそのままループに書けます。

`Δu` や `uv²` は、ただの変数名です。`0.16Δu` は掛け算で、論文の式と見比べながら書けます。`; feed = 0.035, …` と渡したキーワード引数は、`rates...` でまとめて受け取り、そのまま `react!` へ渡しています。`feed` を 0.03、`kill` を 0.062 に変えると、縞ではなく斑点になります。

作業用の配列を最初に 4 つだけ作り、`u, u2 = u2, u` と名前を付け替えて使い回します。`react!` の中で新しい配列を作ると、1 万回分の確保と後片付けが加わります。

### 冷めていく温度に曲線を当てはめる

> 測定値の CSV から、冷める速さと室温を誤差付きで割り出す。

冷めていくコーヒーの温度を「室温 + 差 × e^(-kt)」という式に当てはめるプログラムです。標準ライブラリだけで書き、`fit.jl` として保存します。

```julia
using LinearAlgebra, Printf

rows = [parse.(Float64, split(line, ',')) for line in readlines(ARGS[1])[2:end]]
t, y = first.(rows), last.(rows)

model(t, (room, gap, k)) = room + gap * exp(-k * t)      # 温度 = 室温 + 差 × e^(-kt)
residual(p) = model.(t, Ref(p)) .- y
jacobian((room, gap, k)) = [ones(length(t)) exp.(-k .* t) -gap .* t .* exp.(-k .* t)]

function fit(p; tol = 1e-10)
    for step in 1:50
        δ = jacobian(p) \ residual(p)                    # 最小二乗法で、直す量を求める
        p -= δ
        norm(δ) < tol && return p, step
    end
    error("収束しません")
end

p, steps = fit([20.0, 70.0, 0.05])
J, r = jacobian(p), residual(p)
σ² = sum(abs2, r) / (length(r) - length(p))
errors = sqrt.(diag(σ² * inv(J'J)))

println(steps, " 回で収束")
for (name, value, err) in zip(["室温", "差", "k"], p, errors)
    @printf("%s = %.4f ± %.4f\n", name, value, err)
end
room, gap, k = p
@printf("50 度になるのは %.1f 分後\n", log(gap / (50 - room)) / k)
```

入力は、経過時間（分）と温度を並べた `cooling.csv` です。

```text
min,temp
0,90.0
5,76.1
10,65.4
15,56.6
20,49.8
30,40.7
40,34.6
60,28.1
```

```sh
julia fit.jl cooling.csv
```

```text
7 回で収束
室温 = 24.4182 ± 0.3216
差 = 65.4882 ± 0.3165
k = 0.0470 ± 0.0006
50 度になるのは 20.0 分後
```

`J \ r` は、`J` が正方行列なら連立方程式を解き、縦に長ければ最小二乗法の答えを返します。逆行列や転置の式を書かなくても、`\` が行列の形を見て解き方を選びます。`J'J` は転置との積で、`'` のあとの掛け算の記号は省けます。出力の `±` は標準誤差です。

`model(t, (room, gap, k))` のように、引数の場所で組をほどけます。`model.(t, Ref(p))` の `Ref` は、`p` の 3 つの数を `t` と組にせず、まとめて 1 つの値として渡す印です。初期値が答えから遠すぎると収束しません。式の形が複雑なときや範囲の制限を付けたいときは、LsqFit.jl や Optimization.jl を使います。

## ライブラリと組み合わせる

### DataFrames.jl で表を集計する

> 「どの列を、どの関数で、何という列に」を矢印でつないで、群ごとの集計や差分を書く。

```julia
using Pkg
Pkg.add("DataFrames")
```

```julia
using DataFrames

orders = DataFrame(
    shop  = ["東京", "東京", "東京", "大阪", "大阪"],
    item  = ["本", "本", "ペン", "本", "本"],
    month = [4, 5, 4, 4, 5],
    qty   = [120, missing, 40, 90, 70],
)

combine(groupby(orders, :shop), :qty => sum ∘ skipmissing => :total, nrow => :rows)
#  Row │ shop    total  rows
#    1 │ 東京      160      3
#    2 │ 大阪      160      2

transform(groupby(orders, [:shop, :item]), :qty => (q -> q .- first(q)) => :diff)
#  Row │ shop    item    month  qty      diff
#    1 │ 東京    本          4      120        0
#    2 │ 東京    本          5  missing  missing
#    3 │ 東京    ペン        4       40        0
#    4 │ 大阪    本          4       90        0
#    5 │ 大阪    本          5       70      -20

subset(orders, :qty => ByRow(>(80)); skipmissing = true)
#  Row │ shop    item    month  qty
#    1 │ 東京    本          4     120
#    2 │ 大阪    本          4      90
```

結果のコメントでは、列の型の行と枠線を省いています。`:qty => sum => :total` は、専用の構文ではなくただの値（`Pair` の入れ子）です。列名のリストから `for` で作って渡すこともできます。`combine` は群ごとに行をまとめ、`transform` は元の行を残して列を足します。真ん中の関数には列が丸ごとベクトルで届くので、自作の関数もそのまま使えます。1 行ずつ処理したいときだけ `ByRow` で包みます。

素の Julia で同じ集計をするなら、店ごとの合計を入れる `Dict` を用意して 1 行ずつ足します。遅くはないので、集計が複雑なら `for row in eachrow(orders)` と書いてもかまいません。

値がないことを表す `missing` は、R の `NA` と同じように計算に伝わります。`sum(orders.qty)` は `missing` になり、条件に使うと次のように止まります。

```julia
orders[orders.qty .> 80, :]
# ERROR: ArgumentError: unable to check bounds for indices of type Missing
```

`skipmissing` で除くか、`coalesce.(orders.qty, 0)` で別の値に置き換えます。CSV は CSV.jl の `CSV.read("orders.csv", DataFrame)` で読めます。

### DifferentialEquations.jl で解く

> 変化の速さを関数で書いて渡し、刻み幅の調整と「この値になったら」の処理を任せる。

```julia
using Pkg
Pkg.add("DifferentialEquations")
```

飲んだ薬が胃から血液に移り、体から抜けていく様子を計算します。版 8 で確かめています。

```julia
using DifferentialEquations

function dose!(du, u, p, t)               # du に、いまの変化の速さを書き込む
    gut, blood = u
    du[1] = -p.absorb * gut
    du[2] = p.absorb * gut - p.remove * blood
end

rates = (absorb = 1.0, remove = 0.2)
prob = ODEProblem(dose!, [100.0, 0.0], (0.0, 24.0), rates)
once = solve(prob)
println(once(3.3)[2])                     # 59.99615442378063（3.3 時間後の血中の量）
println(length(once.t))                   # 34（計算した時刻の数）

low = ContinuousCallback((u, t, integrator) -> u[2] - 20,   # これが 0 をまたいだら
    nothing,                                                # 増えながらなら、何もしない
    integrator -> integrator.u[1] += 100)                   # 減りながらなら、もう 1 錠飲む
again = solve(prob; callback = low)
for t in 0:8:24
    println(t, " 時間後 ", round(once(t)[2]; digits = 1), " / ", round(again(t)[2]; digits = 1))
end
# 0 時間後 0.0 / 0.0
# 8 時間後 25.2 / 25.2
# 16 時間後 5.1 / 36.8
# 24 時間後 1.0 / 53.1
```

自分で書くなら、時間を細かく刻んで `u += h * 速さ` を繰り返します。`solve` は誤差を見積もりながら刻み幅を変え、解き方も問題に合わせて選ぶので、24 時間分を 34 個の時刻だけで計算しました。返り値は関数として呼べ、計算した時刻の間は補間されます。

式の中身は普通の Julia の関数なので、渡す数の型を替えると、その精度のまま解きます。

```julia
exact = ODEProblem(dose!, big.([100, 0]), (big(0.0), big(24.0)),
                   (absorb = 1, remove = 1 // 5))
fine = solve(exact;
             abstol = 1e-25, reltol = 1e-25)
println(first(string(last(fine.u)[2]), 24))                          # 1.0287183764085854248213
byhand = 125 * (exp(-big(24) / 5) - exp(-big(24)))                  # 手で解いた式
println(first(string(byhand), 24))                                  # 1.0287183764085854248213
```

既定では、相対誤差の目安が 0.001 です。桁が必要なときは `reltol` と `abstol` を小さくします。版 8 に入っている解き方は常微分方程式のものが中心です。乱数の入った確率微分方程式には StochasticDiffEq.jl を追加します。

### JuMP でシフト表を組む

> 必要な人数や休みの希望を数式のまま並べ、条件をすべて満たす割り当てを探させる。

```julia
using Pkg
Pkg.add(["JuMP", "HiGHS"])                # HiGHS は、実際に解く側のプログラム
```

```julia
using JuMP, HiGHS

staff = ["青木", "井上", "上田", "江口"]
days = ["月", "火", "水", "木", "金"]
need = Dict("月" => 2, "火" => 1, "水" => 2, "木" => 2, "金" => 3)
off = [("青木", "金"), ("井上", "月"), ("上田", "水")]

model = Model(HiGHS.Optimizer)
set_silent(model)
@variable(model, x[staff, days], Bin)                          # 入る日は 1、休みは 0
@variable(model, busiest)
@constraint(model, [d in days], sum(x[:, d]) == need[d])       # 曜日ごとの必要人数
@constraint(model, [(p, d) in off], x[p, d] == 0)              # 休みの希望
@constraint(model, [p in staff, i in 1:3], sum(x[p, days[i:i+2]]) <= 2)   # 3 日続けない
@constraint(model, [p in staff], sum(x[p, :]) <= busiest)
@objective(model, Min, busiest)                                # 最も多い人の日数を減らす
optimize!(model)

println(termination_status(model), "、最大 ", round(Int, objective_value(model)), " 日")
for p in staff
    println(p, " ", join(value(x[p, d]) > 0.5 ? "○" : "・" for d in days))
end
```

```text
OPTIMAL、最大 3 日
青木 ○・・○・
井上 ・・○・○
上田 ・○・○○
江口 ○・○・○
```

表は一例で、同じ日数に収まる組み合わせはほかにもあります。素の Julia で書くなら、20 マスの ○ と ・ を順に試して条件に合うものを残します。人数と日数が増えると組み合わせが爆発するため、工夫した探し方が要ります。JuMP では条件だけを書き、探し方は HiGHS に任せます。

`==` や `<=` がここで比較にならないのは、`@constraint` がマクロだからです。計算する前の式を受け取り、「この関係を守れ」という条件に組み立てます。添字には番号のほか、`"青木"` のような名前も使えます。

条件どうしが矛盾すると、解はありません。`optimize!` はエラーにならないので、値を読む前に状態を確かめます。

```julia
@constraint(model, sum(x[:, "金"]) >= 4)   # 金曜は 3 人と決めたのに、4 人以上も求める
optimize!(model)
println(termination_status(model))        # INFEASIBLE
println(is_solved_and_feasible(model))    # false
```

### Makie で関数をそのまま図にする

> 自作の関数を渡して色の面や流れの線を描き、値を差し替えるだけで動画にする。

```julia
using Pkg
Pkg.add("CairoMakie")
```

プラスとマイナスの電荷を 1 つずつ置き、電位と力の向きを描きます。

```julia
using CairoMakie

charges = [(-1.0, 0.0, 1.0), (1.0, 0.0, -1.0)]            # x、y、電荷
potential(x, y) = sum(q / hypot(x - a, y - b) for (a, b, q) in charges)
force((x, y)) = sum(q * Point2f(x - a, y - b) / hypot(x - a, y - b)^3 for (a, b, q) in charges)

xs, ys = range(-3, 3; length = 240), range(-2, 2; length = 160)
fig = Figure(size = (900, 360))
plane = Axis(fig[1, 1]; title = "potential", aspect = DataAspect())
heat = heatmap!(plane, xs, ys, potential; colormap = :balance, colorrange = (-3, 3))
streamplot!(plane, force, -3 .. 3, -2 .. 2; color = _ -> :gray20, linewidth = 1, arrow_size = 7)
Colorbar(fig[1, 2], heat)

cut = Axis(fig[1, 3]; title = "y = 0.5", xlabel = "x")
lines!(cut, xs, x -> potential(x, 0.5))
hlines!(cut, 0; color = :gray, linestyle = :dash)
colsize!(fig.layout, 1, Relative(0.55))
save("dipole.png", fig)
```

左の面は、プラスの周りが赤、マイナスの周りが青に塗られ、赤から青へ向かう矢印付きの線が重なります。右には、y = 0.5 の高さで切った電位の折れ線が出ます。`heatmap!`、`streamplot!`、`lines!` は、座標と関数を渡すと、必要な点での値を自分で求めます。`-3 .. 3` は区間を表す値で、点の数は Makie が決めます。

`fig[1, 3]` のように、置き場所は行列と同じ行と列の番号で指定します。新しい図は `lines`、すでにある軸に重ねるのは `lines!` と、書き換える関数に `!` を付ける習慣どおりに分かれています。`!` を付けずに `lines(xs, …)` と書くと、重ならずに別の図ができます。

図に渡す値を `Observable` で包むと、中身を入れ替えるたびに図が描き直されます。

```julia
using CairoMakie

xs = range(0, 4π; length = 300)
shift = Observable(0.0)
wave = @lift sin.(xs .- $shift)           # shift が変わると計算し直される

fig, ax, plt = lines(xs, wave)
record(fig, "wave.mp4", range(0, 2π; length = 48); framerate = 24) do t
    shift[] = t                           # 図には触れず、値だけを替える
end
```

`CairoMakie` は画像ファイルや動画を作るときに使います。`using GLMakie` に替えて REPL で `display(fig)` すると、図はマウスで拡大や移動のできるウィンドウに出ます。グラフを 1 枚手早く出すだけなら、`plot(xs, ys)` で済む Plots.jl もあります。
