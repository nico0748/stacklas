---
intro: R の基本文法を、手を動かしながら上から順に読めるようにまとめています。R は「すべてがベクトル」という考え方と、データフレームを中心にした統計処理が特徴です。コードは R コンソール（または RStudio・Positron）にそのまま貼って実行できます。
requires: R 4.1 以降（ネイティブパイプ |> と \(x) 形式の無名関数を使うため。%notin% は R 4.6 以降）
playground: https://webr.r-wasm.org/latest/
resources:
  - { label: An Introduction to R（公式マニュアル）, url: https://cran.r-project.org/doc/manuals/r-release/R-intro.html }
  - { label: R for Data Science（2e）, url: https://r4ds.hadley.nz/ }
  - { label: CRAN Task Views（分野別パッケージ案内）, url: https://cran.r-project.org/web/views/ }
---

### はじめの一歩

`hello.R` を作って `Rscript` で実行します。`R` だけで対話モード（コンソール）が起動し、式を打つとすぐ結果が表示されます。

```r
print("Hello, World!")
name <- "R"
cat("こんにちは、", name, " さん\n", sep = "")
```

```sh
Rscript hello.R   # スクリプトを実行
R                 # 対話モード（q() で終了）
```

コンソールで値を表示すると先頭に `[1]` が付きます。これは「この行の最初の要素が 1 番目」という意味で、R では 1 つの数値も長さ 1 のベクトルとして扱われます。関数の説明は `?mean` や `help(mean)` で引けます。

### 変数とベクトル

代入には `<-` を使うのが慣習です（`=` も使えます）。`c()` で複数の値をまとめたベクトルを作り、演算は要素ごとにまとめて行われます（ベクトル化）。

```r
x <- c(3, 1, 4, 1, 5)
x * 2            # [1]  6  2  8  2 10
x + c(10, 20)    # 長さが違うと短いほうを繰り返す（警告が出る）
1:5              # [1] 1 2 3 4 5
seq(0, 1, by = 0.25)   # [1] 0.00 0.25 0.50 0.75 1.00
rep("a", 3)      # [1] "a" "a" "a"

x[1]             # [1] 3（添字は 1 から）
x[c(1, 3)]       # [1] 3 4
x[-1]            # [1] 1 4 1 5（先頭以外）
x[x > 2]         # [1] 3 4 5（条件で抜き出す）
length(x); sum(x); mean(x)   # 5 / 14 / 2.8
```

基本の型は `numeric`（実数）、`integer`（`1L` のように L を付ける）、`character`（文字列）、`logical`（`TRUE` / `FALSE`）です。`class()` で確かめられます。欠損値は `NA`、値がないことは `NULL` で表します。

```r
class(1.5); class(1L); class("a"); class(TRUE)
# [1] "numeric" / "integer" / "character" / "logical"
as.integer("42") + 1L   # [1] 43
c(1, "a", TRUE)         # [1] "1" "a" "TRUE"（ベクトルは同じ型にそろえられる）
```

### 文字列の操作

文字列の連結は `paste()`（区切りあり）と `paste0()`（区切りなし）、書式付きの埋め込みは `sprintf()` です。多くの関数はベクトルをそのまま受け取ります。

```r
lang <- "R"
paste("Hello", lang)            # [1] "Hello R"
paste0("file", 1:3, ".csv")     # [1] "file1.csv" "file2.csv" "file3.csv"
sprintf("%s は %d 歳、%.1f%%", "Alice", 31L, 12.345)
# [1] "Alice は 31 歳、12.3%"

s <- "  a,b,c  "
trimws(s)                       # [1] "a,b,c"
strsplit(trimws(s), ",")[[1]]   # [1] "a" "b" "c"
toupper("stats"); nchar("stats")          # "STATS" / 5
gsub("[0-9]+", "#", "v1.2.30")            # [1] "v#.#.#"
grepl("^ab", c("abc", "xab"))             # [1]  TRUE FALSE
substr("statistics", 1, 4)                # [1] "stat"
```

### 条件分岐とループ

`if` は長さ 1 の条件に使います。ベクトルの要素ごとに分岐したいときは `ifelse()` を使います。

```r
score <- 72
grade <- if (score >= 80) {
  "A"
} else if (score >= 60) {
  "B"
} else {
  "C"
}
grade                                   # [1] "B"

scores <- c(90, 55, 72)
ifelse(scores >= 60, "合格", "不合格")   # [1] "合格"   "不合格" "合格"

for (i in seq_along(scores)) {
  cat(i, ":", scores[i], "\n")
}

n <- 0
while (n < 3) n <- n + 1

switch("b", a = "りんご", b = "バナナ", "その他")   # [1] "バナナ"
```

R ではループよりベクトル演算のほうが簡潔で速いことが多いので、まず `sum(scores >= 60)` のような書き方を考えるのがコツです。`1:length(x)` は `x` が空のとき `1 0` になってしまうので、`seq_along(x)` を使います。

### 関数

`function(引数) 本体` で関数を作ります。最後に評価した式が戻り値になるので、`return()` は途中で抜けるときだけ使います。引数は名前で指定でき、既定値も書けます。

```r
greet <- function(name, greeting = "こんにちは") {
  paste0(greeting, "、", name)
}
greet("Nico")                     # [1] "こんにちは、Nico"
greet(greeting = "やあ", "Nico")  # [1] "やあ、Nico"

square <- \(x) x^2                # R 4.1 以降の短い無名関数
square(1:4)                       # [1]  1  4  9 16

total <- function(...) sum(...)   # 可変長引数
total(1, 2, 3)                    # [1] 6
```

R の関数は引数のコピーを受け取る（値渡しのように振る舞う）ので、関数の中で引数を書き換えても呼び出し元の変数は変わりません。

### リストと名前付きベクトル

型の違う値をまとめるには `list()` を使います。要素には名前を付けられ、`$名前` や `[["名前"]]` で取り出します。

```r
ages <- c(Alice = 31, Bob = 25)       # 名前付きベクトル
ages["Bob"]                           # Bob 25

user <- list(name = "Alice", age = 31, tags = c("admin", "dev"))
user$name                             # [1] "Alice"
user[["tags"]][2]                     # [1] "dev"
user$email <- "alice@example.com"     # 要素を追加
names(user)                           # [1] "name"  "age"   "tags"  "email"
str(user)                             # 構造を一覧表示
```

`[ ]` はリストのまま一部を取り出し、`[[ ]]` は中身そのものを取り出す、という違いがあります。

### データフレーム

表形式のデータは `data.frame` で扱います。列はそれぞれ 1 本のベクトルで、`df[行, 列]` の形で絞り込みます。

```r
df <- data.frame(
  name  = c("Alice", "Bob", "Carol", "Dave"),
  dept  = c("dev", "sales", "dev", "sales"),
  score = c(88, 72, 95, 60)
)

nrow(df); ncol(df)               # 4 / 3
df$score                         # [1] 88 72 95 60
df[df$score >= 70, c("name", "score")]
#    name score
# 1 Alice    88
# 2   Bob    72
# 3 Carol    95

df[order(-df$score), ][1:2, ]    # スコアの高い順に上位 2 行
df$pass <- df$score >= 70        # 列を追加
aggregate(score ~ dept, data = df, FUN = mean)
#    dept score
# 1   dev  91.5
# 2 sales  66.0
```

CSV の読み書きは `read.csv("data.csv")` と `write.csv(df, "out.csv", row.names = FALSE)` です。`head(df)`、`str(df)`、`summary(df)` で中身をざっと確認できます。

### 因子（factor）

カテゴリを表す値は因子にすると、取りうる値（水準）と並び順を管理でき、集計やモデルでカテゴリとして扱われます。

```r
size <- factor(c("M", "S", "L", "M"), levels = c("S", "M", "L"))
levels(size)     # [1] "S" "M" "L"
table(size)
# size
# S M L
# 1 2 1
as.integer(size) # [1] 2 1 3 2（内部では水準の番号）
```

### apply 系の関数とパイプ

ベクトルやリストの各要素に関数を適用するには `sapply()` / `lapply()` / `vapply()` を使います。R 4.1 から使えるネイティブパイプ `|>` で、処理を左から右へつなげられます。

```r
words <- c("apple", "kiwi", "banana")
sapply(words, nchar)             # 名前付きの結果: apple 5 kiwi 4 banana 6
vapply(words, nchar, integer(1)) # 戻り値の型を指定する安全な版
lapply(1:2, \(i) i * 10)         # 結果はリスト
Filter(\(w) nchar(w) > 4, words) # [1] "apple"  "banana"
Reduce(`+`, 1:5, accumulate = TRUE)   # [1]  1  3  6 10 15

c(3, 1, 2) |> sort() |> rev()    # [1] 3 2 1
df |> subset(dept == "dev", select = c(name, score))
```

`tapply(df$score, df$dept, mean)` のようにグループごとに関数を適用する関数もあります。

### 欠損値 NA

`NA` を含む計算は結果も `NA` になります。集計関数では `na.rm = TRUE` で除外します。`NA` かどうかは `==` ではなく `is.na()` で調べます。

```r
v <- c(4, NA, 10)
mean(v)                 # [1] NA
mean(v, na.rm = TRUE)   # [1] 7
is.na(v)                # [1] FALSE  TRUE FALSE
v[!is.na(v)]            # [1]  4 10
NA == NA                # [1] NA（「不明」同士の比較は不明）
3 %in% c(1, 2, NA)      # [1] FALSE
3 %notin% c(1, 2)       # [1] TRUE（R 4.6 以降）
```

### エラー処理

エラーは `stop()`、警告は `warning()` で出します。`tryCatch()` でエラーや警告を受け止め、`finally` は必ず実行されます。

```r
parse_port <- function(text) {
  port <- suppressWarnings(as.integer(text))
  if (is.na(port)) stop("数値ではありません: ", text)
  if (port <= 0 || port >= 65536) stop("範囲外のポート番号: ", port)
  port
}

result <- tryCatch(
  parse_port("http"),
  error = function(e) {
    message("エラー: ", conditionMessage(e))
    NA_integer_
  },
  finally = message("チェック終了")
)
result   # [1] NA
```

`&&` と `||` は長さ 1 の条件用（短絡評価）、`&` と `|` はベクトルの要素ごとの論理演算です。

### S3 クラス

R の基本的なオブジェクト指向は S3 です。リストに `class` 属性を付け、`print.クラス名` のような関数を定義すると、`print()` などの汎用関数がそのクラス用に振る舞いを変えます。

```r
new_counter <- function(start = 0) {
  structure(list(value = start), class = "counter")
}

increment <- function(x, ...) UseMethod("increment")   # 汎用関数を定義
increment.counter <- function(x, step = 1, ...) {
  x$value <- x$value + step
  x                                                    # 新しいオブジェクトを返す
}
print.counter <- function(x, ...) cat("<counter:", x$value, ">\n")

c1 <- new_counter() |> increment() |> increment(5)
c1          # <counter: 6 >
class(c1)   # [1] "counter"
```

より厳密なクラスが必要な場合は、組み込みの S4（`setClass()`）や、パッケージの R6・S7 が使われます。

### パッケージ

CRAN（公式パッケージリポジトリ）からインストールし、`library()` で読み込みます。`パッケージ名::関数名` と書けば読み込まずに 1 つの関数だけ使えます。

```r
install.packages(c("dplyr", "ggplot2"))   # 初回だけ
library(dplyr)

df |>
  group_by(dept) |>
  summarise(avg = mean(score), n = n()) |>
  arrange(desc(avg))

dplyr::n_distinct(df$dept)   # library() せずに 1 つの関数だけ使う
```

プロジェクトごとにパッケージのバージョンを固定するには renv を使います（`renv::init()` → `renv::snapshot()` で `renv.lock` が作られる）。

### 統計とグラフ

記述統計・検定・回帰などの統計関数とグラフ描画が最初から入っているのが R の強みです。

```r
set.seed(42)                      # 乱数を再現可能にする
x <- 1:20
y <- 3 * x + rnorm(20, sd = 2)    # 正規分布のノイズを加える

c(mean = mean(y), sd = sd(y))
quantile(y, c(0.25, 0.5, 0.75))

fit <- lm(y ~ x)                  # 線形回帰
round(coef(fit), 2)               # 切片と傾き（傾きはほぼ 3）
summary(fit)$r.squared            # 決定係数

t.test(c(5.1, 4.9, 5.3, 5.0), mu = 5)   # 1 標本 t 検定

plot(x, y, main = "回帰の例")    # 散布図
abline(fit, col = "red")          # 回帰直線を重ねる
hist(rnorm(1000), breaks = 30)
```

グラフをファイルに保存するときは `png("plot.png")` → 描画 → `dev.off()` の順に呼びます。見栄えのよいグラフには ggplot2 パッケージが定番です。

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `top_words(text, n = 3)` を書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```r
top_words <- function(text, n = 3) {
  words <- unlist(strsplit(tolower(text), "[^a-z']+"))
  words <- words[words != ""]
  counts <- sort(table(words), decreasing = TRUE)
  head(counts, n)
}

top_words("The cat and the hat. The END and the start")
# words
# the and cat
#   4   2   1
```

</details>
