---
intro: AWK の基本文法を、手を動かしながら上から順に読めるようにまとめています。例はシェルのコマンドラインでそのまま実行できる形にしてあり、最初に作るサンプルファイル sales.txt を使い回します。
requires: POSIX 準拠の awk（Linux や macOS に最初から入っているもので動く。「gawk の拡張機能」の節だけ GNU Awk 5.3 以降）
resources:
  - { label: GNU Awk ユーザーズガイド（公式）, url: https://www.gnu.org/software/gawk/manual/ }
  - { label: POSIX の awk 仕様, url: https://pubs.opengroup.org/onlinepubs/9799919799/utilities/awk.html }
  - { label: The AWK Programming Language（第 2 版）, url: https://awk.dev/ }
---

### はじめの一歩

AWK のプログラムは「**パターン { アクション }**」の並びです。入力を 1 行ずつ読み、パターンに一致した行に対してアクションを実行します。まず練習用のファイルを作ります。

```sh
cat > sales.txt <<'EOF'
2026-04-01 tokyo apple 120 3
2026-04-01 osaka banana 80 5
2026-04-02 tokyo banana 80 2
2026-04-02 nagoya apple 120 1
2026-04-03 osaka apple 120 4
EOF

awk '{ print }' sales.txt            # すべての行を表示（cat と同じ）
awk '/apple/' sales.txt              # apple を含む行だけ（アクション省略で行を表示）
awk '{ print $2, $3 }' sales.txt     # 2 列目と 3 列目
# tokyo apple
# osaka banana
# ...
```

パターンを省略するとすべての行が対象になり、アクションを省略すると一致した行をそのまま表示します。プログラムはシェルに解釈されないよう、シングルクォートで囲みます。

### レコードとフィールド

AWK は 1 行を**レコード**、空白で区切った各列を**フィールド**として扱います。`$1`・`$2`… がフィールド、`$0` が行全体です。

```sh
awk '{ print NR ": " $0 }' sales.txt | head -n 2   # NR は行番号
# 1: 2026-04-01 tokyo apple 120 3
# 2: 2026-04-01 osaka banana 80 5

awk '{ print NF, $NF }' sales.txt | head -n 1      # NF はフィールド数、$NF は最後の列
# 5 3

awk 'NR == 3 { print $3 }' sales.txt               # 3 行目の 3 列目
# banana

awk '{ $4 = $4 * 2; print }' sales.txt | head -n 1 # フィールドを書き換えると $0 も作り直される
# 2026-04-01 tokyo apple 240 3
```

`$` の後には式を書けるので、`$NF` は「最後のフィールド」、`$(NF-1)` は「最後から 2 番目」になります。

### パターン

パターンには正規表現・比較式・それらの組み合わせ・範囲が使えます。

```sh
awk '$2 == "tokyo"' sales.txt                 # 2 列目が tokyo の行
awk '$4 * $5 >= 400 { print $1, $2 }' sales.txt   # 売上（単価×個数）が 400 以上
# 2026-04-01 osaka
# 2026-04-03 osaka
awk '$3 ~ /^ban/' sales.txt | wc -l           # 3 列目が ban で始まる行（~ は正規表現に一致）
# 2
awk '$2 !~ /o/' sales.txt                     # 2 列目に o を含まない行（!~ は不一致）
# （該当なし）
awk '/04-02/, /04-03/ { print NR }' sales.txt # 範囲: 最初のパターンから 2 つ目のパターンまで
# 3
# 4
# 5
awk 'NR > 1 && $3 == "apple"' sales.txt | wc -l
# 2
```

### 変数と演算

変数は宣言なしで使え、初期値は空文字列（数値としては 0）です。値は文脈に応じて文字列にも数値にもなります。文字列の連結は、値を並べて書くだけです。

```sh
awk 'BEGIN {
  x = 7; y = 2
  print x / y, x % y, x ^ y       # 3.5 1 49
  print int(x / y)                # 3
  s = "awk" "-" "lang"            # 並べると連結
  print s, length(s)              # awk-lang 8
  print "10" + 5, "3 apples" * 2  # 15 6（先頭の数字だけが使われる）
  print undefined + 1, "[" undefined "]"   # 1 []
  count++; count += 10
  print count                     # 11
}'
```

`BEGIN` ブロックは入力を読む前に 1 回だけ実行されます。入力ファイルを渡さなければ、計算機のようにも使えます。

### BEGIN と END で集計する

`END` ブロックは全行を読み終えた後に 1 回だけ実行されます。「行ごとに足し込み、最後に出力する」が AWK の基本形です。

```sh
awk '
BEGIN { print "日付 売上" }
      { total += $4 * $5; n++ }
END   {
  print "合計", total
  print "平均", total / n
}' sales.txt
# 日付 売上
# 合計 1520
# 平均 304
```

### 区切り文字と出力の書式

入力の区切りは `FS`（`-F` オプション）、出力の区切りは `OFS` で指定します。`printf` を使うと桁をそろえて出力できます。

```sh
printf 'name,price,qty\napple,120,3\nbanana,80,5\n' > items.csv

awk -F, 'NR > 1 { print $1, $2 * $3 }' items.csv          # カンマ区切りで読む
# apple 360
# banana 400

awk -F, -v OFS='\t' 'NR > 1 { $1 = $1; print }' items.csv  # タブ区切りに変換
# apple	120	3
# banana	80	5

awk 'BEGIN { FS = ","; OFS = " | " } NR > 1 { print $1, $2 }' items.csv
# apple | 120
# banana | 80

awk '{ printf "%-8s %5d円\n", $3, $4 * $5 }' sales.txt | head -n 2
# apple      360円
# banana     400円

awk -v rate=1.1 '{ printf "%.1f\n", $4 * rate }' sales.txt | head -n 1   # -v で変数を渡す
# 132.0
```

`$1 = $1` のようにフィールドに代入すると、行全体が `OFS` で組み立て直されます。`-F` には正規表現も書けて、`-F '[,;]'` ならカンマかセミコロンで区切ります。

### 条件分岐とループ

アクションの中は C 言語に似た文法です。

```sh
awk '{
  amount = $4 * $5
  if (amount >= 400)      rank = "A"
  else if (amount >= 200) rank = "B"
  else                    rank = "C"
  print $2, amount, rank
}' sales.txt
# tokyo 360 B
# osaka 400 A
# tokyo 160 C
# nagoya 120 C
# osaka 480 A

awk 'BEGIN {
  for (i = 1; i <= 3; i++) printf "%d ", i       # 1 2 3
  print ""
  n = 0
  while (n < 3) n++
  print n                                         # 3
  print (n > 2 ? "大きい" : "小さい")             # 大きい
}'

echo "a b c d e" | awk '{ for (i = NF; i >= 1; i--) printf "%s ", $i; print "" }'   # 列を逆順に
# e d c b a
```

ループの中では `break`・`continue` が使えます。`next` はその行の処理を打ち切って次の行へ進み、`exit` は（`END` を実行してから）プログラムを終了します。

### 連想配列

AWK の配列はすべて**連想配列**（文字列をキーにした表）です。「キーごとに数える・足す」処理がとても短く書けます。

```sh
awk '{ sales[$2] += $4 * $5 } END { for (city in sales) print city, sales[city] }' sales.txt | sort
# nagoya 120
# osaka 880
# tokyo 520

awk '{ count[$3]++ } END { for (k in count) print k, count[k] }' sales.txt | sort -k2,2nr
# apple 3
# banana 2

awk '!seen[$2]++ { print $2 }' sales.txt       # 初めて出た値だけ（重複を除く定番）
# tokyo
# osaka
# nagoya

awk 'BEGIN {
  n = split("2026-04-01", parts, "-")          # 分割して配列に入れる（添字は 1 から）
  print n, parts[1], parts[3]                  # 3 2026 01
  if ("tokyo" in sales) print "ある"; else print "ない"   # ない（in はキーの存在確認）
  a["x"] = 1; delete a["x"]                    # 要素を削除
  print length(a)                              # 0
}'
```

`for (key in array)` の順序は決まっていないので、並べたいときは `sort` に渡します。存在確認に `if (sales["tokyo"])` と書くと、その時点で空の要素が作られてしまうので `in` を使います。

### 文字列関数

```sh
awk 'BEGIN {
  s = "Hello, AWK World"
  print length(s)                     # 16
  print substr(s, 8, 3)               # AWK（8 文字目から 3 文字）
  print index(s, "World")             # 12（見つからなければ 0）
  print toupper(s), tolower("ABC")    # HELLO, AWK WORLD abc
  t = s; n = gsub(/o/, "0", t)        # すべて置換（置換した数を返す）
  print t, n                          # Hell0, AWK W0rld 2
  u = s; sub(/World/, "Users", u)     # 最初の 1 つだけ置換
  print u                             # Hello, AWK Users
  if (match(s, /[A-Z]+[a-z]*$/))      # 一致した位置と長さが RSTART / RLENGTH に入る
    print RSTART, RLENGTH, substr(s, RSTART, RLENGTH)   # 12 5 World
  printf "%s\n", sprintf("%05.1f", 3.14159)              # 003.1
}'
```

`sub`・`gsub` は第 3 引数（省略時は `$0`）を**書き換える**関数です。置換後の文字列で `&` を使うと、一致した部分そのものを表します。

### ユーザー定義関数

`function 名前(引数)` で関数を定義できます。AWK には `local` がないので、ローカル変数は**余分な引数**として宣言するのが慣習です（呼び出し側は渡さない）。

```sh
awk '
function max(a, b) { return a > b ? a : b }

function join(arr, n, sep,    i, s) {   # i と s はローカル変数（空白を空けて区別する）
  s = arr[1]
  for (i = 2; i <= n; i++) s = s sep arr[i]
  return s
}

{ best = max(best, $4 * $5); names[NR] = $3 }
END {
  print "最大売上:", best          # 最大売上: 480
  print join(names, NR, ",")       # apple,banana,banana,apple,apple
}' sales.txt
```

配列は参照渡し、それ以外の値は値渡しです。関数を呼ぶときは、関数名と `(` の間に空白を入れてはいけません。

### 複数ファイルと外部コマンド

複数のファイルを読むとき、`NR` は通し番号、`FNR` はファイルごとの行番号です。`NR == FNR` は「1 つ目のファイルを読んでいる間」を表し、2 つのファイルを結合する定番の書き方になります。

```sh
printf 'tokyo 東京\nosaka 大阪\n' > cities.txt

awk 'NR == FNR { name[$1] = $2; next }       # 1 つ目のファイル: 対応表を作る
     { print $1, ($2 in name ? name[$2] : $2), $3 }' cities.txt sales.txt | head -n 4
# 2026-04-01 東京 apple
# 2026-04-01 大阪 banana
# 2026-04-02 東京 banana
# 2026-04-02 nagoya apple

awk '{ print > ($2 ".txt") }' sales.txt && cat osaka.txt   # 列の値ごとにファイルへ振り分ける
# 2026-04-01 osaka banana 80 5
# 2026-04-03 osaka apple 120 4

awk 'BEGIN {
  "date +%Y" | getline year          # 外部コマンドの出力を 1 行読む
  close("date +%Y")
  print (year >= 2026)               # 1
  print "b\na" | "sort"              # 出力を外部コマンドに渡す
  close("sort")                      # a / b
  system("echo system で実行")       # system で実行
}'
```

ファイル名やコマンド文字列は、使い終わったら `close()` で閉じます。開いたままだと、同じコマンドを 2 回目に実行できなかったり、ファイル数の上限に達したりします。

### スクリプトファイルにする

長くなったプログラムはファイルに保存して `-f` で実行します。1 行目にシバンを書けば、実行権限を付けて直接実行もできます。

```awk
#!/usr/bin/awk -f
# report.awk: 都市ごとの売上を集計する
BEGIN {
    printf "%-8s %6s\n", "city", "sales"
}

{
    sales[$2] += $4 * $5
    total += $4 * $5
}

END {
    for (city in sales)
        printf "%-8s %6d\n", city, sales[city] | "sort"
    close("sort")
    printf "%-8s %6d\n", "TOTAL", total
}
```

```sh
awk -f report.awk sales.txt
# city      sales
# nagoya      120
# osaka       880
# tokyo       520
# TOTAL      1520
```

`printf` の桁そろえはバイト単位で数える実装が多いので、日本語を含む列はずれることがあります（gawk は UTF-8 環境なら文字単位で数えます）。

### gawk の拡張機能

GNU Awk（gawk）には POSIX にない便利な機能が多くあります。Linux では `awk` が gawk であることも多いですが、mawk の場合もあるので、使うときは `gawk` を明示して呼ぶと確実です。

```sh
# GNU Awk 5.3 以降
printf 'name,memo\napple,"red, sweet"\n' | gawk --csv 'NR > 1 { print $2 }'   # 引用符付き CSV
# red, sweet

gawk 'BEGIN { print strftime("%Y-%m-%d", 0, 1) }'       # 日付の書式化（UTC）
# 1970-01-01

gawk '{ s[$2] += $4 * $5 }
      END {
        PROCINFO["sorted_in"] = "@val_num_desc"         # for-in を値の降順で回す
        for (c in s) print c, s[c]
      }' sales.txt
# osaka 880
# tokyo 520
# nagoya 120

gawk 'BEGIN { print gensub(/([0-9]+)-([0-9]+)/, "\\2/\\1", "g", "04-01 05-02") }'   # 後方参照つき置換
# 01/04 02/05
```

このほか `asort`・`asorti`（配列の並べ替え）、`BEGINFILE` / `ENDFILE`、ネットワーク通信、`-i inplace`（ファイルをその場で書き換え）なども使えます。

### よく使うワンライナー

```sh
awk 'END { print NR }' sales.txt                        # 行数（wc -l の代わり）
# 5
awk '{ print $NF }' sales.txt | head -n 2               # 最後の列
# 3
# 5
awk 'NF' sales.txt | wc -l                              # 空行を除く
# 5
awk '{ $1 = ""; sub(/^ /, ""); print }' sales.txt | head -n 1   # 1 列目を除く
# tokyo apple 120 3
awk 'length($0) > 28' sales.txt | wc -l                 # 28 文字より長い行
# 1
awk '{ s += $5 } END { print s / NR }' sales.txt        # 5 列目の平均
# 3
awk 'NR % 2 == 1' sales.txt | wc -l                     # 奇数行だけ
# 3
awk '{ a[NR] = $0 } END { for (i = NR; i > 0; i--) print a[i] }' sales.txt | head -n 1   # 逆順（tac の代わり）
# 2026-04-03 osaka apple 120 4
```

### 練習問題

文章中の単語の出現回数を数え、多い順（同数なら単語の辞書順）に上位 3 件を「単語 回数」で表示してみましょう。大文字・小文字は区別しません。AWK で数えて、並べ替えは `sort` に任せてかまいません。

<details>
<summary>解答例</summary>

```sh
echo "The cat and the hat. The END and the start" |
awk '{
  $0 = tolower($0)
  gsub(/[^a-z\047]+/, " ")         # 英字とアポストロフィ以外を空白に（\047 はアポストロフィ）
  for (i = 1; i <= NF; i++) count[$i]++
}
END {
  for (w in count) print w, count[w]
}' | sort -k2,2nr -k1,1 | head -n 3
# the 4
# and 2
# cat 1
```

`$0` に代入するとフィールドが分割し直されるので、記号を空白に置き換えたあとは `$1`〜`$NF` が単語になります。シングルクォートで囲んだプログラムの中では `'` を直接書けないため、8 進数のエスケープ `\047` で表しています。並べ替えは `sort -k2,2nr -k1,1`（2 列目を数値の降順、同じなら 1 列目の昇順）に任せています。

</details>
