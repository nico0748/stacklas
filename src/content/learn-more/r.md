---
can:
  - { text: 測定データから傾向を推定し、予測の幅まで付けた図を画像に書き出せる, see: 停止距離を予測する幅つきの図 }
  - { text: 調査や実験に何人必要かを、始める前に模擬実験で見積もれる, see: A/B テストの必要人数を見積もる }
  - { text: 集計表のどこに、偶然とは考えにくい偏りがあるかを示せる, see: アンケートの偏りを検定で調べる }
  - { text: 色や面の分け方を足していくだけで、傾向の見える図を組み立てられる, see: ggplot2 で層を重ねて図を作る }
  - { text: 分析のコードを、選んで触れる Web 画面にできる, see: Shiny で回帰を触れる画面にする }
checked: R 4.6.2 で実行。dplyr 1.2.1、tidyr 1.3.2、ggplot2 4.0.5、Shiny 1.14.0（Chromium で操作）、testthat 3.3.2
---

## この言語ならではの書き方

### ~ で書くモデルの式

> 「何を、何で説明するか」だけを書いて、回帰にも集計にも渡す。

```r
fit <- lm(mpg ~ wt + factor(cyl), data = mtcars)   # 燃費を、重さと気筒数で説明する
round(coef(fit), 2)
#  (Intercept)           wt factor(cyl)6 factor(cyl)8
#        33.99        -3.21        -4.26        -6.07

round(summary(update(fit, . ~ . + hp))$r.squared, 2)   # [1] 0.86（説明に馬力を足す）
aggregate(cbind(mpg, hp) ~ am, data = mtcars, FUN = mean)
#   am      mpg       hp
# 1  0 17.14737 160.2632
# 2  1 24.39231 126.8462

attr(terms(mpg ~ wt * hp), "term.labels")   # [1] "wt"    "hp"    "wt:hp"
```

`~` を含む式は計算されず、書いた形のまま関数に渡ります。`mpg` や `wt` は変数ではなく、`data` に渡した表の列名として後から読まれます。`factor(cyl)` のようなカテゴリは、4 気筒を基準にした差（6 気筒は -4.26）へ自動で展開されます。`glm()`、`t.test()`、`boxplot()` も同じ書き方の式を受け取ります。

式の中の記号は算術ではありません。`+` は説明に使う列を足す、`:` は 2 つの組み合わせの効果（交互作用）、`*` はその両方、`.` は残りの全部の列です。`^` も「組み合わせの次数」という意味なので、2 乗のつもりで書くと消えます。計算として書きたい部分は `I()` で囲みます。

```r
coef(lm(mpg ~ wt + wt^2, data = mtcars))
# (Intercept)          wt
#   37.285126   -5.344472
coef(lm(mpg ~ wt + I(wt^2), data = mtcars))
# (Intercept)          wt     I(wt^2)
#   49.930811  -13.380337    1.171087
```

### 左辺に関数を書く代入

> 列名や因子の水準を、読み出すときと同じ形のまま書き換える。

```r
x <- c(a = 1, b = 2, c = 3)
names(x)[2] <- "B"
x
# a B c
# 1 2 3

size <- factor(c("low", "high", "low"))
levels(size)[levels(size) == "low"] <- "弱"
size
# [1] 弱   high 弱
# Levels: high 弱

`rename<-` <- function(x, from, value) {      # 名前の最後に <- を付けて定義する
  names(x)[names(x) == from] <- value
  x
}
orders <- data.frame(id = 1:2, price = c(120, 80))
rename(orders, "price") <- "yen"
names(orders)                                 # [1] "id"  "yen"
```

`names(x) <- v` は、`` x <- `names<-`(x, value = v) `` と読み替えられます。左辺に書けるのは、`<-` で終わる名前の関数が用意されているものだけです。自分で作るときは、最後の引数を必ず `value` という名前にし、書き換えたあとの全体を返します。最後の `x` を忘れると、`orders` は `"yen"` という文字列だけになります。

見た目は書き換えですが、呼んだ側の変数には新しい値が入り直すだけです。`y <- x` で分けておいた `y` のほうは変わりません。

### 添字で引く・並べ替える・書き換える

> 対応表の参照、並べ替え、条件つきの修正を、ループも結合も書かずに済ませる。

```r
stock <- data.frame(item = c("ペン", "本", "付箋", "定規"), qty = c(12, NA, 0, 5))
price <- c(本 = 1200, ペン = 150, 定規 = 300, 付箋 = 250)   # 名前付きベクトルを対応表にする

price[stock$item]
# ペン   本 付箋 定規
#  150 1200  250  300
stock$yen <- stock$qty * price[stock$item]
stock$item[order(stock$yen, decreasing = TRUE)]   # [1] "ペン" "定規" "付箋" "本"

stock[stock$qty < 10, ]                           # NA の行が、中身ごと NA になって混ざる
#    item qty  yen
# NA <NA>  NA   NA
# 3  付箋   0    0
# 4  定規   5 1500
stock$qty[is.na(stock$qty)] <- 0                  # 条件に合うところだけ書き換える
stock[stock$qty < 10, "item"]                     # [1] "本"   "付箋" "定規"
```

`[ ]` には、位置、名前、`TRUE` / `FALSE` のどれも渡せます。位置や名前なら、渡した順番と個数のまま結果が返ります。`price[stock$item]` が表の結合の代わりになり、`order()` が返す位置を渡すと並べ替えになるのはこのためです。

条件が `NA` の行は、除かれずに `NA` の行として残ります。`stock[which(stock$qty < 10), ]` と `which()` で位置に直すか、`subset()` を使うと除けます。ただし「除く」側に `which()` を使うと、1 件も当てはまらないときに全部消えます。

```r
v <- c(3, 5, 8)
v[-which(v > 100)]   # numeric(0)
v[!(v > 100)]        # [1] 3 5 8
```

### 演算子も [[ も関数として渡す

> 四則演算や取り出しの記号を、`sapply()` や `outer()` にそのまま渡す。

`%||%` は R 4.4 以降で標準に入った演算子です。

```r
users <- list(list(name = "Ann", age = 31), list(name = "Bob"), list(name = "Eve", age = 25))
sapply(users, `[[`, "name")            # [1] "Ann" "Bob" "Eve"
sapply(users, \(u) u$age %||% NA)      # [1] 31 NA 25（NULL なら右を使う）

outer(c(1000, 5000), c(0.08, 0.10), `*`)
#      [,1] [,2]
# [1,]   80  100
# [2,]  400  500

`%+%` <- function(a, b) paste0(a, b)   # % で挟むと、自分の演算子になる
"id-" %+% 1:3                          # [1] "id-1" "id-2" "id-3"
as.list(quote(x[1] + 2))[[1]]          # `+`

n <- 3
1:n - 1                                # [1] 0 1 2
1:(n - 1)                              # [1] 1 2
```

R では、`a + b` も `x[1]` も `if` も関数の呼び出しです。バッククォートで囲むと記号を名前として扱えるので、`\(u) u[["name"]]` と書く代わりに `` `[[` `` を渡せます。

`%` で挟んだ演算子は、どれも `*` や `+` より先、`:` よりは後に計算されます。`:` は `-` より先なので、`1:n - 1` は「1 から n までの全部から 1 を引く」になります。1 から n - 1 まで回すつもりなら、丸かっこを付けます。

### 使うまで計算されない引数

> 重い計算を渡しても、関数の中で使われなければ実行されない。

```r
verbose <- FALSE
log_debug <- function(text) if (verbose) cat(text, "\n")
report <- function() { cat("重い集計を実行\n"); "合計 120 件" }

log_debug(report())                    # 何も出ない（集計も動いていない）
verbose <- TRUE
log_debug(report())
# 重い集計を実行
# 合計 120 件

center <- function(x, keep = x[x < limit], limit = 3 * median(x)) mean(keep)
center(c(10, 12, 11, 500))                  # [1] 11
center(c(10, 12, 11, 500), limit = 1000)    # [1] 133.25
```

引数は「式」と「それを計算する場所」の組で渡され、最初に使われたときに 1 度だけ計算されます。既定値も同じで、関数の中で計算されるので、`keep` の既定値からほかの引数の `limit` や、本体で作った変数を参照できます。

計算が後回しになるため、関数を返す関数では、ループの変数が変わったあとの値を読むことがあります。

```r
make_tax <- function(rate) function(yen) yen * (1 + rate)
taxes <- list()
for (r in c(0.08, 0.10)) taxes[[length(taxes) + 1]] <- make_tax(r)
sapply(taxes, \(f) f(100))                  # [1] 110 110

make_tax <- function(rate) { force(rate); function(yen) yen * (1 + rate) }
taxes <- list()
for (r in c(0.08, 0.10)) taxes[[length(taxes) + 1]] <- make_tax(r)
sapply(taxes, \(f) f(100))                  # [1] 108 110
```

`force(rate)` は、その場で `rate` を計算させるための 1 行です。

### 属性で行列や日付に変わるベクトル

> 日付や行列の正体を知り、途中で数値に化ける原因を見分ける。

```r
x <- 1:6
dim(x) <- c(2, 3)                       # 大きさという属性を付けると、行列になる
x
#      [,1] [,2] [,3]
# [1,]    1    3    5
# [2,]    2    4    6

unclass(as.Date("2026-01-05"))          # [1] 20458（1970-01-01 からの日数）
structure(20458, class = "Date")        # [1] "2026-01-05"

days <- as.Date(c("2026-01-05", "2026-02-01"))
for (d in days) print(d)                # 属性が落ちて、ただの数値になる
# [1] 20458
# [1] 20485
ifelse(days > as.Date("2026-01-10"), days, NA)   # [1]    NA 20485

days[days <= as.Date("2026-01-10")] <- NA
days                                    # [1] NA           "2026-02-01"
```

R のベクトルには、`dim`、`names`、`class`、`levels` といった属性を付けられます。行列は `dim` の付いたベクトル、日付は `class` が `"Date"` の数値、因子は `levels` の付いた整数で、値の並びそのものは変わりません。どの属性があるかは `attributes(x)` で見られます。

`for` は要素を 1 つずつ取り出すときに属性を落とします。`ifelse()` の結果には、選んだ値ではなく条件のほうの属性が付きます。日付を回すときは `for (d in as.list(days))`、一部だけ替えるときは最後の例のように添字への代入にすると、日付のまま扱えます。

## 一歩進んだ記法

### 式を計算せずに受け取る substitute

> 列名を引用符なしで書ける `subset()` のような関数を、自分で作る。

```r
where <- function(data, cond) {
  expr <- substitute(cond)                    # 値ではなく、書かれた式を受け取る
  cat("条件:", deparse(expr), "\n")
  rows <- eval(expr, data, parent.frame())    # まず表の列、なければ呼び出し元の変数を探す
  data[which(rows), ]
}

limit <- 30
where(mtcars, mpg > limit & hp < 100)[, c("mpg", "hp")]
# 条件: mpg > limit & hp < 100
#                 mpg hp
# Fiat 128       32.4 66
# Honda Civic    30.4 52
# Toyota Corolla 33.9 65

rule <- quote(price * (1 + tax))              # 式を値として持っておく
all.vars(rule)                                # [1] "price" "tax"
eval(rule, list(price = 100, tax = 0.1))      # [1] 110
D(quote(x^2 * exp(-x)), "x")                  # 式を微分した式
# 2 * x * exp(-x) - x^2 * exp(-x)
```

引数は使われるまで計算されないので、`substitute()` で元の式を取り出せます。`eval()` の 2 つめに表を渡すと、列がその場限りの変数になります。グラフの軸に `mtcars$wt` のような式がそのまま出るのも、`plot()` が `substitute()` で受け取っているからです。

この形の関数は、別の関数で包むと壊れます。

```r
heavy <- function(data, cond) where(data, cond)
try(heavy(mtcars, wt > 5))
# 条件: cond
# Error : object 'wt' not found
```

`where` に届く式は `wt > 5` ではなく `cond` です。対話で使う道具には向きますが、ほかの関数から呼ぶ処理では、列名を文字列で受け取って `data[[name]]` と書きます。モデルの式は `reformulate(c("wt", "hp"), "mpg")` で文字列から組み立てられます。

### <<- と環境で状態を覚える

> 計算の結果を覚えておく関数を、クラスを使わずに作る。

```r
remember <- function(f) {
  cache <- list()
  function(key) {
    if (is.null(cache[[key]])) {
      cat("取得:", key, "\n")
      cache[[key]] <<- f(key)         # 1 つ外側の cache を書き換える
    }
    cache[[key]]
  }
}

rate <- remember(\(cur) c(USD = 150, EUR = 165)[[cur]])   # 本来は通信する
rate("USD") * 3
# 取得: USD
# [1] 450
rate("USD") * 5                       # [1] 750（取得しない）
```

関数は、作られたときの変数の置き場所（環境）を覚えています。`remember()` を呼ぶたびに新しい `cache` ができ、返した関数だけがそれを見られます。`<-` は必ず関数の中の変数を作るので、外側を書き換えるには `<<-` が要ります。`<<-` は、同じ名前が外側のどこにもないとグローバル変数を作ります。`total <<- 1` のような代入は、名前を打ち間違えてもエラーになりません。

環境そのものも `new.env()` で作れます。見た目はリストに似ていますが、コピーされません。

```r
bump <- function(x) { x$n <- x$n + 1; invisible(x) }
a <- list(n = 0)
b <- new.env()
b$n <- 0
bump(a); bump(b)
c(a$n, b$n)                           # [1] 0 1
```

リストは関数の中で書き換えても呼んだ側に残らず、環境は残ります。R6 パッケージのクラスは、この環境にメソッドを入れたものです。

### 警告を集めながら処理を続ける

> 1 件の不正な値で止めず、問題の一覧と残りの結果を両方受け取る。

```r
read_yen <- function(x) {
  n <- suppressWarnings(as.numeric(x))
  if (is.na(n)) warning("読めない値: ", x)
  n
}

problems <- character()
yen <- withCallingHandlers(
  sapply(c("1200", "未定", "980"), read_yen, USE.NAMES = FALSE),
  warning = function(w) {
    problems <<- c(problems, conditionMessage(w))
    invokeRestart("muffleWarning")        # 警告を出した場所へ戻って、続ける
  }
)
yen                                       # [1] 1200   NA  980
problems                                  # [1] "読めない値: 未定"

tryCatch(sapply(c("1200", "未定", "980"), read_yen), warning = conditionMessage)
# [1] "読めない値: 未定"（ここで打ち切られ、1200 も失われる）
```

`tryCatch()` は、警告を受けた時点で呼び出しの途中をすべて捨てて抜けます。`withCallingHandlers()` は、処理を途中で止めたまま、その上でハンドラーを動かします。戻り方はハンドラーが選び、`"muffleWarning"` は `warning()` が用意している「なかったことにして次へ進む」という戻り先（リスタート）です。

戻り先は自分でも用意できます。読む側は失敗を知らせるだけにして、直し方は呼ぶ側が決めます。

```r
read_num <- function(x) withRestarts(
  {
    n <- suppressWarnings(as.numeric(x))
    if (is.na(n)) stop(errorCondition("数値ではない", input = x))   # 原因の値も渡す
    n
  },
  use_text = function(text) as.numeric(text)     # 直した文字列を受け取って続ける
)
load_all <- function(xs) sapply(xs, read_num, USE.NAMES = FALSE)

withCallingHandlers(load_all(c("980", "1200円")),
  error = \(e) invokeRestart("use_text", sub("円$", "", e$input)))
# [1]  980 1200
```

### split と do.call で群ごとに処理する

> 表を群に分けて同じ分析を当て、結果をもう一度 1 つの表に戻す。

```r
slope <- function(d) {
  fit <- lm(mpg ~ wt, data = d)
  ci <- confint(fit)["wt", ]
  data.frame(cyl = d$cyl[1], n = nrow(d), slope = coef(fit)[["wt"]], low = ci[[1]], high = ci[[2]])
}

groups <- split(mtcars, mtcars$cyl)      # 気筒数ごとの表が 3 つ入ったリスト
names(groups)                            # [1] "4" "6" "8"
round(do.call(rbind, lapply(groups, slope)), 2)
#   cyl  n slope   low  high
# 4   4 11 -5.65 -9.83 -1.46
# 6   6  7 -2.78 -6.21  0.65
# 8   8 14 -2.19 -3.80 -0.58

args <- list(mtcars$mpg, probs = c(0.1, 0.9))
do.call(quantile, args)                  # quantile(mtcars$mpg, probs = c(0.1, 0.9)) と同じ
#   10%   90%
# 14.34 30.09
```

`rbind` は表をいくつでも受け取りますが、リストは 1 つの引数にしかなりません。`do.call()` は、リストの中身を引数として並べて関数を呼びます。名前の付いた要素は、名前付きの引数になります。

群ごとに 1 つの数を出すだけなら `tapply()`、いくつかの列を平均するだけなら `aggregate()` で足ります。`lm()` のように表を丸ごと必要とする処理や、群ごとに何行か返す処理でこの形を使います。群の平均を元の行の順番に並べて返したいときは `ave(mtcars$mpg, mtcars$cyl)` が使えます。

`split()` に渡した因子に、使われていない水準があると、0 行の表もリストに入って `lm()` が止まります。`split(d, d$g, drop = TRUE)` で除きます。

### S3 で演算子を自分の型に合わせる

> 通貨の違う金額を足したら止まる、という型を数値のベクトルから作る。

```r
money <- function(x, cur) structure(x, cur = cur, class = "money")

Ops.money <- function(e1, e2) {                 # + - * / や比較をまとめて受ける
  curs <- unique(c(attr(e1, "cur"), attr(e2, "cur")))
  if (length(curs) > 1) stop("通貨が違います: ", paste(curs, collapse = " と "))
  out <- get(.Generic)(as.vector(e1), as.vector(e2))
  if (.Generic %in% c("+", "-", "*", "/")) money(out, curs) else out
}
`[.money` <- function(x, i) money(NextMethod(), attr(x, "cur"))
format.money <- function(x, ...) paste(format(as.vector(x), big.mark = ","), attr(x, "cur"))
print.money <- function(x, ...) print(format(x), quote = FALSE)

p <- money(c(1200, 98000, 450), "JPY")
p * 2 + 100          # [1]   2,500 JPY 196,100 JPY   1,000 JPY
p[p > 1000]          # [1]  1,200 JPY 98,000 JPY
rev(p)               # [1]    450 JPY 98,000 JPY  1,200 JPY
try(p + money(5, "USD"))
# Error in Ops.money(p, money(5, "USD")) : 通貨が違います: JPY と USD
sum(p)               # [1] 99650（通貨が落ちる）
```

`Ops.クラス名` を 1 つ書くと、四則演算と比較の両方がそこへ来ます。どの演算子で呼ばれたかは `.Generic` に文字列で入っています。`NextMethod()` は「自分の次に当てはまる処理」を呼ぶもので、ここでは組み込みの `[` です。

`rev()` は書いていないのに `money` のまま返ります。中で `x[length(x):1L]` と添字を使っていて、`[.money` を通るからです。逆に `sum()` は別の一群（`Summary`）なので、`Summary.money` を書くまで属性が落ちます。属性を残すかどうかは関数ごとに違うので、自分の型に使う関数は 1 つずつ確かめます。型の定義そのものを厳密にしたいときは、S7 パッケージを使います。

## 小さな実装例

### 停止距離を予測する幅つきの図

> モデルを 3 つ比べ、前提に合うもので「次の 1 台」が収まる範囲を描く。

R に付属する `cars`（1920 年代の車の速度と停止距離、50 件）に回帰を当て、予測の幅を付けた図を PNG に書き出すプログラムです。`stopping.R` として保存します。追加のパッケージは使いません。

```r
d <- data.frame(kmh = cars$speed * 1.609, m = cars$dist * 0.3048)

models <- list(直線 = m ~ kmh, 二次 = m ~ kmh + I(kmh^2), 平方根 = sqrt(m) ~ kmh)
fits <- lapply(models, lm, data = d)
speed <- cut(d$kmh, quantile(d$kmh, 0:3 / 3), include.lowest = TRUE,
             labels = c("低速", "中速", "高速"))      # 件数がほぼ同じ 3 組
cat("速さの組ごとの、残差の標準偏差\n")
print(round(sapply(fits, \(fit) tapply(residuals(fit), speed, sd)), 2))

grid <- data.frame(kmh = 8:42)
band <- predict(fits$平方根, grid, interval = "prediction", level = 0.95)^2
print(cbind(grid, round(band, 1))[grid$kmh %in% c(20, 30, 40), ], row.names = FALSE)

png("stopping.png", width = 900, height = 600, res = 130)
plot(m ~ kmh, data = d, pch = 19, col = "#2563eb99", ylim = range(band, d$m),
     xlab = "速度 (km/h)", ylab = "停止距離 (m)")
polygon(c(grid$kmh, rev(grid$kmh)), c(band[, "lwr"], rev(band[, "upr"])),
        col = "#f59e0b33", border = NA)
lines(grid$kmh, band[, "fit"], col = "#b45309", lwd = 2)
invisible(dev.off())
```

```sh
Rscript stopping.R
```

```text
速さの組ごとの、残差の標準偏差
     直線 二次 平方根
低速 2.54 2.33   0.49
中速 5.81 5.78   0.75
高速 5.51 5.09   0.56
 kmh  fit  lwr  upr
  20  8.5  2.8 17.3
  30 16.2  7.7 27.7
  40 26.3 14.9 41.0
```

図には、点の散らばりの上に曲線と、速いほど広がる帯が描かれます。時速 30 km なら 16 m 前後が中心で、次に測る 1 台は約 95% の確率で 8〜28 m に収まる、というのがこのモデルの見積もりです。

式が値なので、候補のモデルをリストに並べて `lapply()` で全部当てられます。予測の幅は、どの速さでも残差（実測と予測の差）のばらつきが同じ、という前提で計算されます。直線と二次は、低速より中速と高速のばらつきが 2 倍以上あり、前提に合いません。平方根にしたモデルは差が小さいので、これを使い、予測したあとで 2 乗して元の単位へ戻しました。単位が違うので、数値は列の中で比べます。残差の偏りや正規分布からのずれは、`plot(fits$平方根)` の図でも確かめられます。

`interval = "prediction"` は次の 1 件が収まる範囲です。`"confidence"` にすると平均の位置の誤差になり、帯はずっと細くなります。個々の車の話をするときに後者を描くと、確からしさを大きく見せてしまいます。

### A/B テストの必要人数を見積もる

> 同じ実験を 4000 回ずつ模擬し、差を見つけられる割合が人数でどう変わるかを出す。

成約率が 10% から 13% に上がるとき、A と B にそれぞれ何人集めれば統計的な差として検出できるかを調べるプログラムです。`power.R` として保存します。

```r
set.seed(2026)

detect_rate <- function(n, p_a, p_b, times = 4000) {
  a <- rbinom(times, n, p_a)              # n 人のうち成約した人数を、times 回ぶん
  b <- rbinom(times, n, p_b)
  p <- mapply(\(x, y) prop.test(c(x, y), c(n, n))$p.value, a, b)
  mean(p < 0.05)                          # 「差がある」と判定できた割合
}

sizes <- c(500, 1000, 1500, 2000, 2500)
rates <- sapply(sizes, detect_rate, p_a = 0.10, p_b = 0.13)
print(data.frame(各群の人数 = sizes, 検出率 = round(rates, 2)), row.names = FALSE)

theory <- power.prop.test(p1 = 0.10, p2 = 0.13, power = 0.8)
cat("検出率 80% に必要な人数（公式）:", ceiling(theory$n), "\n")
cat("差がないのに「ある」と出る割合:", detect_rate(1500, 0.10, 0.10), "\n")
```

```sh
Rscript power.R
```

```text
 各群の人数 検出率
        500   0.29
       1000   0.53
       1500   0.71
       2000   0.84
       2500   0.90
検出率 80% に必要な人数（公式）: 1774
差がないのに「ある」と出る割合: 0.0475
```

A と B が 500 人ずつでは、本当に差があっても 7 割は見逃します。最後の行は同じ成約率どうしを比べた結果で、判定の基準にした 5% に近い割合で「差がある」と誤って出ています。

`rbinom()` のように、`r` で始まる関数が確率分布に従う乱数を作ります。正規分布の `rnorm()`、待ち時間などに使う `rexp()` も標準にあり、1 回の呼び出しで何千件でも返します。同じ分布の `p`（累積確率）、`q`（分位点）、`d`（密度）も `pnorm()`、`qnorm()`、`dnorm()` のようにそろっています。

二群の比率なら `power.prop.test()` の公式で足ります。模擬実験が役に立つのは、途中で離脱する人がいる、店ごとに成約率が違うなど、公式の前提から外れるときです。`detect_rate()` の乱数を作る 2 行を実際の状況に合わせて書き換えると、同じ形で必要な人数を出せます。

### アンケートの偏りを検定で調べる

> 集計表の中から、偶然のばらつきでは説明しにくい組み合わせだけを拾い出す。

契約プランと満足度の集計 CSV を読み、割合の表を作って、偏りのある組み合わせを報告するコマンドです。`survey.R` として保存します。

```r
path <- commandArgs(trailingOnly = TRUE)[1]
d <- read.csv(path)
d$answer <- factor(d$answer, levels = c("満足", "普通", "不満"))   # 表に並べる順番

tab <- xtabs(count ~ plan + answer, data = d)
print(addmargins(tab))
cat("\nプランごとの割合 (%)\n")
print(round(100 * prop.table(tab, margin = "plan"), 1))

test <- chisq.test(tab)
cat(sprintf("\nプランと回答が無関係な場合に、これ以上偏る確率は %.4f\n", test$p.value))

cells <- as.data.frame(test$stdres, responseName = "ずれ")
cells <- cells[abs(cells$ずれ) > 2, ]
cells$ずれ <- round(cells$ずれ, 1)
print(cells[order(cells$ずれ), ], row.names = FALSE)
```

入力は、組み合わせごとの人数を並べた `survey.csv` です。

```text
plan,answer,count
無料,満足,48
無料,普通,60
無料,不満,42
個人,満足,72
個人,普通,45
個人,不満,33
法人,満足,35
法人,普通,38
法人,不満,7
```

```sh
Rscript survey.R survey.csv
```

```text
      answer
plan   満足 普通 不満 Sum
  個人   72   45   33 150
  法人   35   38    7  80
  無料   48   60   42 150
  Sum   155  143   82 380

プランごとの割合 (%)
      answer
plan   満足 普通 不満
  個人 48.0 30.0 22.0
  法人 43.8 47.5  8.8
  無料 32.0 40.0 28.0

プランと回答が無関係な場合に、これ以上偏る確率は 0.0010
 plan answer ずれ
 法人   不満 -3.1
 無料   満足 -2.8
 個人   普通 -2.5
 法人   普通  2.1
 個人   満足  2.3
 無料   不満  2.5
```

`xtabs()` は、`左辺 ~ 行 + 列` という式から集計表を作ります。左辺を省くと行数を数えるので、1 行に 1 人の回答が入った元データにも同じ関数を使えます。できた表は `chisq.test()` にそのまま渡せます。

p 値だけでは、どこに偏りがあるか分かりません。`stdres`（調整済み標準化残差）は、無関係だった場合に期待される人数とのずれを、その標準偏差で割った値です。絶対値が 2 を超えるマス目は、偏りを疑って見る目安になります。マス目が多いと偶然でも超えるものが出るので、1 マスごとの判定には使いません。割合の表では無料プランの不満 28.0% が目に付きますが、最も大きくずれているのは、法人プランに不満が少ないほうです。

人数の少ないマス目があると、`chisq.test()` は `Chi-squared approximation may be incorrect` という警告を出します。そのときは `fisher.test(tab)` を使います。

## ライブラリと組み合わせる

### dplyr と tidyr で表を組み替える

> 横に広がった表を縦に直し、群ごとの計算を元の行に付けたまま進める。

```r
install.packages(c("dplyr", "tidyr"))
```

```r
library(dplyr)
library(tidyr)

orders <- tribble(
  ~shop,  ~item,  ~apr, ~may, ~jun,
  "東京", "本",    120,  135,   NA,
  "東京", "ペン",   40,   52,   61,
  "大阪", "本",     90,   70,   88
)

long <- orders |> pivot_longer(apr:jun, names_to = "month", values_to = "qty")
long |>
  mutate(diff = qty - lag(qty), .by = c(shop, item)) |>     # 店と品ごとに、前の月との差
  filter(diff > 10)
#   shop  item  month   qty  diff
# 1 東京  本    may     135    15
# 2 東京  ペン  may      52    12
# 3 大阪  本    jun      88    18

orders |> mutate(across(apr:jun, \(x) round(x / sum(x, na.rm = TRUE), 2)))
#   shop  item    apr   may   jun
# 1 東京  本     0.48  0.53 NA
# 2 東京  ペン   0.16  0.2   0.41
# 3 大阪  本     0.36  0.27  0.59

share <- function(data, group, value) {
  data |>
    summarise(total = sum({{ value }}, na.rm = TRUE), .by = {{ group }}) |>
    mutate(share = round(total / sum(total), 2))
}
share(long, item, qty)
#   item  total share
# 1 本      503  0.77
# 2 ペン    153  0.23
```

結果のコメントでは、表の大きさと列の型の行を省いています。`pivot_longer()` は、`apr` から `jun` までの列名を値に変え、1 行に 1 つの観測が入る形にします。標準の R では `reshape()` に列の対応を細かく指定するか、`stack()` のあとで残りの列をつなぎ直します。`apr:jun` のような列の範囲指定や、複数の列へ同じ処理を当てる `across()` も、標準の `[ ]` では位置を調べて書くところです。

列名を引用符なしで書けるのは、dplyr が引数を計算せずに受け取り、表の中で計算するからです。そのため、自作の関数の引数で列名を渡すときは `{{ value }}` と二重の波かっこで囲み、「この名前ではなく、渡された列名を使う」と伝えます。`.by = group` とそのまま書くと、`share()` を呼んだところで列が見つからずに止まります。

`filter()` は、条件が `NA` になった行も捨てます。`qty` が 40 の行だけを除くつもりで `!=` を書くと、欠測の行まで消えます。dplyr 1.2 からは、除く条件のほうを書く `filter_out()` があります。

```r
nrow(long)                                 # [1] 9
long |> filter(qty != 40) |> nrow()        # [1] 7（東京の本の 6 月も消える）
long |> filter_out(qty == 40) |> nrow()    # [1] 8
```

### ggplot2 で層を重ねて図を作る

> 「どの列をどの見た目に割り当てるか」を決め、点、線、面の分け方を足し算で重ねる。

```r
install.packages("ggplot2")
```

```r
library(ggplot2)

drive <- c("4" = "四輪駆動", f = "前輪駆動", r = "後輪駆動")

p <- ggplot(mpg, aes(displ, hwy)) +
  geom_point(aes(colour = class == "2seater"), alpha = 0.5) +
  geom_smooth(method = "lm", formula = y ~ x, colour = "black") +
  facet_wrap(vars(drv), labeller = as_labeller(drive)) +
  scale_colour_manual(values = c("#2563eb", "#dc2626"), labels = c("その他", "2 人乗り"), name = NULL) +
  labs(x = "排気量 (L)", y = "高速燃費 (mpg)") +
  theme_minimal(base_size = 13) +
  theme(legend.position = "bottom")

ggsave("mpg.png", p, width = 8, height = 4, dpi = 130)
```

駆動方式ごとに 3 つの面が横に並び、それぞれに散布図、回帰直線、誤差の帯が入ります。後輪駆動の面だけに 2 人乗りの赤い点が出て、排気量のわりに燃費がよいことが分かります。

標準の `plot()` は呼んだ順に紙へ描いていく形で、面を分けるには表を分けて 3 回描き、軸の範囲と凡例を自分でそろえます。ggplot2 の `p` は図の設計を持った値で、表示か保存をするまで描かれません。`facet_wrap()` の 1 行を消せば 1 面に戻り、`p + scale_y_log10()` と足せば縦軸だけが対数になります。回帰直線は、面ごとに分けたデータから計算し直されます。

`aes()` の中に書いたものは、すべて「データの値」として扱われます。色そのものを指定したいときは外に書きます。

```r
wrong <- ggplot(mpg, aes(class)) + geom_bar(aes(fill = "blue"))
layer_data(wrong)$fill[1]    # [1] "#F8766D"（"blue" という分類に、1 番目の色が付く）
right <- ggplot(mpg, aes(class)) + geom_bar(fill = "blue")
layer_data(right)$fill[1]    # [1] "blue"
```

### Shiny で回帰を触れる画面にする

> 列を選ぶと回帰し直し、図をなぞると、囲んだ点の元データが表に出るページを作る。

```r
install.packages("shiny")
```

`app.R` として保存します。

```r
library(shiny)

ui <- fluidPage(
  selectInput("x", "横軸", c("重さ" = "wt", "馬力" = "hp", "排気量" = "disp")),
  plotOutput("plot", height = 300, brush = "area"),
  textOutput("r2"),
  tableOutput("picked")
)

server <- function(input, output, session) {
  fit <- reactive({
    message("回帰を計算: ", input$x)
    lm(reformulate(input$x, "mpg"), data = mtcars)
  })
  output$plot <- renderPlot({
    plot(formula(fit()), data = mtcars, pch = 19)
    abline(fit())
  })
  output$r2 <- renderText(sprintf("決定係数 %.2f", summary(fit())$r.squared))
  output$picked <- renderTable(
    brushedPoints(mtcars, input$area, xvar = input$x, yvar = "mpg")[c("mpg", input$x)],
    rownames = TRUE
  )
}

shinyApp(ui, server)
```

```sh
Rscript -e 'shiny::runApp("app.R", port = 8123)'
```

```text
Listening on http://127.0.0.1:8123
回帰を計算: wt
回帰を計算: hp
```

ブラウザで開くと「決定係数 0.75」と出て、横軸を馬力に変えると 0.60 になります。左上の点を囲むと、Fiat 128 や Honda Civic の行が下の表に並びます。JavaScript も、URL ごとの処理も書いていません。

普通のスクリプトは上から 1 度だけ動きますが、`reactive()` と `render…()` の中身は、読んでいる `input` が変わるたびに動き直します。どれがどれに依存するかは、実行中に `input$x` や `fit()` が読まれたことから記録されます。図と決定係数の両方が `fit()` を使うのに、回帰は 1 回の変更につき 1 度しか計算されません。

`fit` は値ではなく関数なので、`fit()` と丸かっこを付けて読みます。`input$x` を `server` の直下で読むと、`Can't access reactive value 'x' outside of reactive consumer.` と出て止まります。

### testthat で表示結果ごと守る

> 数値の誤差を許して比べ、回帰の表示が前回から変わったら気づけるようにする。

```r
install.packages("testthat")
```

R では、関数とテストを小さなパッケージの形に置くのが普通です。次の 3 つのファイルを作ります。1 つめは `price/DESCRIPTION` です。

```text
Package: price
Version: 0.0.1
Title: Price
Description: Price.
Encoding: UTF-8
Config/testthat/edition: 3
```

```r
# price/R/price.R
fetch_rate <- function(cur) stop("ここで為替レートの API を呼ぶ")
to_yen <- function(x, cur) x * fetch_rate(cur)
fee_model <- function(d) round(coef(lm(fee ~ weight, data = d)), 2)
```

```r
# price/tests/testthat/test-price.R
test_that("レートを掛けて円にする", {
  local_mocked_bindings(fetch_rate = \(cur) 150.1)   # このテストの間だけ差し替える
  expect_equal(to_yen(3, "USD"), 450.3)
})

test_that("送料の式が前回から変わっていない", {
  d <- data.frame(weight = c(1, 2, 3, 4), fee = c(310, 420, 480, 610))
  expect_snapshot(fee_model(d))
})
```

```sh
Rscript -e 'testthat::test_local("price")'
```

1 回目の実行で、`expect_snapshot()` は式と表示結果を `tests/testthat/_snaps/price.md` に保存します。そのあと `fee ~ weight` を `fee ~ log(weight)` に変えると、2 回目は差を示して失敗します。

```text
FAILURE: 'test-price.R:9:3' -----------------------
Snapshot of code has changed:
    old                        | new
[1] Code                       | Code                       [1]
[2]   fee_model(d)             |   fee_model(d)             [2]
[3] Output                     | Output                     [3]
[4]   (Intercept)      weight  -   (Intercept) log(weight)  [4]
[5]           215          96  -        295.19      201.14  [5]
```

変更が正しければ `testthat::snapshot_accept()` で新しい結果を採用します。正解を手で書き写さずに済むので、モデルの要約や長い表のように、1 つの数では表せない出力に向いています。

標準の `stopifnot(to_yen(3, "USD") == 450.3)` では、実際に通信が走ります。レートを固定しても `3 * 150.1 == 450.3` は `FALSE` で、浮動小数点の誤差まで比べてしまいます。`expect_equal()` はわずかな誤差を許し、違ったときは期待した値と実際の値を並べて表示します。誤差も許さないなら `expect_identical()` です。
