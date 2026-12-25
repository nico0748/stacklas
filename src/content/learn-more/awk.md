---
can:
  - { text: アクセスログの生の行から、パスごとのエラー率と 95 パーセンタイルを出せる, see: アクセスログから応答時間の表を作る }
  - { text: 何行にもわたるエラーを 1 件にまとめ、原因ごとに数えられる, see: スタックトレースを原因ごとに数える }
  - { text: 2 つの設定ファイルを突き合わせて、CI を止める検査コマンドを作れる, see: .env の書き忘れを見つける }
  - { text: 起動したままのコマンドや TCP の相手と、1 行ずつやり取りできる（gawk）, see: 双方向パイプで相手と会話する }
  - { text: git や SQLite の出入り口に挟んで、足りない集計や変換を補える, see: git log を人とファイルで集計する }
checked: GNU Awk 5.2.1 で実行。コマンドが awk の例は mawk 1.3.4 と BWK awk（2023-11-27 版）でも実行。組み合わせの相手は git 2.43、jq 1.7、SQLite 3.45。gawk 5.3 の --csv は動かしていない
---

## この言語ならではの書き方

### `$` を演算子として使う

> 見出し行を読んで列の位置を覚え、`$3` ではなく列名で値を取り出せます。

`$` は変数名の一部ではなく、「右の値の番号の列」を返す演算子です。番号は配列から取ってきてもかまいません。

```sh
cat > pods.txt <<'EOF'
NAME CPU MEM
web 12 340
db 48 2100
cache 5 1500
EOF

awk 'NR == 1 { for (i = 1; i <= NF; i++) col[$i] = i; next }   # col["MEM"] = 3
     $(col["MEM"]) > 1000 { print $(col["NAME"]), $(col["MEM"]) }' pods.txt
# db 2100
# cache 1500
```

列が増えたり並びが変わったりしても、プログラムは直さずに済みます。`$` は引き算や掛け算より先に働くので、かっこの位置で意味が変わります。

```sh
awk 'NR == 2 {
  print $NF-1, $(NF-1)      # 339 12（左は「最後の列の値 − 1」）
  print $(col["MEMORY"])    # web 12 340（列名の間違い）
}' pods.txt
```

存在しない列名は空、つまり 0 になり、`$0`（行全体）が返ります。gawk と mawk ではエラーになりません。BWK awk は `illegal field $()` で止まります。

### パターンに代入や計算を書く

> 「一致した行と次の 2 行」「2 本の線の間だけ」を、if を書かずに選べます。

パターンの位置には任意の式を書けて、0 と空文字列以外なら行が選ばれます。式の中で変数を変えると、パターンが前の行のことを覚えていられます。

```sh
printf '%s\n' '10:01 INFO start' '10:02 ERROR timeout' \
  '  host=db1' '  retry=3' '10:03 INFO ok' > app.log

awk '/ERROR/ { c = 3 }  c && c--' app.log     # 一致した行から 3 行。c が 0 になると止まる
# 10:02 ERROR timeout
#   host=db1
#   retry=3

awk '{ sub(/ERROR/, "error") } 1' app.log | head -n 2   # 最後の 1 は「全行を表示」
# 10:01 INFO start
# 10:02 error timeout
```

末尾の `1` は、いつも真になるパターンです。アクションがないので行が表示され、`{ print }` の代わりになります。

範囲パターン `/a/, /b/` は、始まりと終わりの目印が同じ文字列だと使えません。1 行の中で始まって終わるからです。目印を数える変数に置き換えます。

```sh
printf '%s\n' '---' 'title: AWK 入門' 'draft: false' '---' '本文です。' > post.md

awk '/^---$/, /^---$/' post.md                # 目印の行しか出ない
# ---
# ---
awk '/^---$/ { n++; next }  n == 1' post.md   # 1 本目と 2 本目の間
# title: AWK 入門
# draft: false
```

### 空行までを 1 件として読む

> 複数行のかたまりを 1 レコードにして、設定ファイルのブロックを表に直せます。

`RS`（レコードの区切り）を空文字列にすると「段落モード」になり、空行で区切られたかたまりが `$0` に入ります。改行も列の区切りになるので、行をまたいで `$1`、`$2` と数えられます。

```sh
cat > hosts.conf <<'EOF'
Host web1
  User deploy
  Port 2222

Host db1
  User admin
EOF

awk -v RS= '/admin/' hosts.conf               # 一致した行ではなく、ブロックごと表示
# Host db1
#   User admin

awk -v RS= '{
  delete h
  for (i = 1; i < NF; i += 2) h[$i] = $(i + 1)       # 名前と値が交互に並ぶ
  print h["Host"], h["User"], ("Port" in h ? h["Port"] : 22)
}' hosts.conf
# web1 deploy 2222
# db1 admin 22
```

値に空白が入るデータでは `-F'\n'` を足し、1 行を 1 列にします。空白だけの行は空行とみなされず、前後のブロックがつながります。

### 数字に見える値の比べ方

> 同じ `>` でも、入力から来た値と切り出した値では比べ方が変わります。

入力から来た値は、数字に見えれば数として比べられます。列、`split` の結果、`-v` の値がこれに当たります。文字列関数や連結で作った値は、中身が数字でも文字列として比べられます。

```sh
printf '10 9\n1e3 1000\n007 7\n' | awk '{ print $1, $2, ($1 > $2), ($1 == $2), ($1 "" == $2 "") }'
# 10 9 1 0 0
# 1e3 1000 0 1 0
# 007 7 0 1 0

printf 'v10\nv8\n' | awk '{ n = substr($1, 2); print n, (n > 9), (n + 0 > 9) }'
# 10 0 1
# 8 0 0
```

1 つ目の例では、ID の `1e3` と `1000`、`007` と `7` が等しくなっています。ID や郵便番号は `$1 "" == $2 ""` のように空文字列をつないで文字列にします。2 つ目の例の `n > 9` は「文字列の "10" と "9"」を比べるので偽です。`+ 0` を付けると数の比較になります。

### 2 つの列を組にして数える

> `c[日付, 状態]` と書くだけで、縦横の集計表を作れます。

添字をカンマで並べると、見えない区切り文字 `SUBSEP`（初期値は `\034`）でつないだ 1 つの文字列がキーになります。

```sh
printf '%s\n' '04-01 200' '04-01 500' '04-01 200' '04-02 200' '04-02 404' |
awk '{ c[$1, $2]++; days[$1] }                 # days[$1] は値を入れず、キーだけ作る
END {
  n = split("200 404 500", code, " ")
  for (d in days) {
    printf "%s", d
    for (i = 1; i <= n; i++) printf "%4d", c[d, code[i]]
    print ""
  }
}' | sort
# 04-01   2   0   1
# 04-02   1   1   0

awk 'BEGIN {
  bad["1" "23"]++;  bad["12" "3"]++            # カンマなしは連結。どちらも "123"
  good["1", "23"]++; good["12", "3"]++
  print length(bad), length(good)              # 1 2
  if (("1", "23") in good) print "ある"        # ある
}'
```

ループでキーを取り出したときは、`split(key, part, SUBSEP)` で元の列に分けます。gawk だけなら `c[$1][$2]` という本物の入れ子も使えます。

### ファイル名の間に代入を書く

> 区切り文字の違う 2 つのファイルを、1 回の実行で突き合わせられます。

引数に `変数=値` を書くと、AWK はそれをファイルとして開かず、そこまで読み進んだ時点で代入します。

```sh
printf 'u1,tokyo\nu2,osaka\n' > users.csv
printf 'u1:30\nu2:12\nu1:5\n' > points.txt

awk 'src == "users" { city[$1] = $2; next }
                    { sum[city[$1]] += $2 }
     END            { for (c in sum) print c, sum[c] }' \
    src=users FS=, users.csv  src=points FS=: points.txt | sort
# osaka 12
# tokyo 35

awk 'BEGIN { print "[" m "]" } END { print "[" m "]" }' m=5 users.csv
# []
# [5]
```

`BEGIN` はファイルを読む前に動くので、この書き方の値はまだ見えません。`BEGIN` でも使う値は `-v` で渡します。`a=1.txt` のような名前のファイルも代入と解釈されるので、`./a=1.txt` と書きます。

## 一歩進んだ記法

### 読む場所を選ぶ getline

> 入力の途中で別のファイルを開いて差し込むなど、自動の行送りから外れた読み方ができます。

AWK は行を自動で読みますが、`getline` を使うと自分の都合で次の 1 行を取れます。下は `#include` の行を、ファイルの中身に置き換える例です。

```sh
printf 'title\n#include part.txt\nend\n' > main.txt
printf 'part 1\npart 2\n' > part.txt

awk '/^#include / {
  while ((getline line < $2) > 0) print "  " line
  close($2)
  next
} 1' main.txt
# title
#   part 1
#   part 2
# end

awk 'BEGIN { print (getline line < "none.txt") }'    # -1
timeout 1 awk 'BEGIN { while (getline line < "none.txt") n++ }'; echo $?
# 124（終わらないので timeout が止めた）
```

`getline` は、読めたら 1、終わりなら 0、開けなければ -1 を返します。-1 も真なので、`> 0` を省くとファイルがないときに無限ループになります。何が書き換わるかは形で決まります。

| 書き方 | 読む場所 | 変わるもの |
| --- | --- | --- |
| `getline` | いまの入力の次の行 | `$0`、`NF`、`NR`、`FNR` |
| `getline v` | いまの入力の次の行 | `v`、`NR`、`FNR` |
| `getline < f` | ファイル `f` | `$0`、`NF` |
| `getline v < f` | ファイル `f` | `v` |
| `cmd \| getline v` | コマンドの出力 | `v` |

一致した行の続きを表示するだけなら、`getline` より `c && c--` のほうが短く、入力の終わりの判定も要りません。

### 区切りではなく中身や幅で列を決める

> 引用符や角かっこの中に空白があるログも、桁の決まった帳票も、列として読めます。

gawk だけの機能です。`FS` が「何で区切るか」なのに対し、`FPAT` は「列とはどんな文字の並びか」を正規表現で決めます。

```sh
printf '%s %s %s\n' '10.0.0.1 - - [01/Apr/2026:10:00:01 +0900]' \
  '"GET /api/items HTTP/1.1" 200 512 "-"' '"Mozilla/5.0 (X11; Linux)"' > nginx.log

gawk '{ print NF; print $4, $6 }' nginx.log
# 14
# [01/Apr/2026:10:00:01 "GET
gawk -v FPAT='\\[[^]]*\\]|"[^"]*"|[^ ]+' '{ print NF; print $4; print $5; print $9 }' nginx.log
# 9
# [01/Apr/2026:10:00:01 +0900]
# "GET /api/items HTTP/1.1"
# "Mozilla/5.0 (X11; Linux)"

# 桁で決まるデータ: 4 桁、2 桁、2 桁、4 桁、残り全部
echo '20260401A001000120' |
gawk -v FIELDWIDTHS='4 2 2 4 *' '{ print $1 "-" $2 "-" $3, $4, $5 + 0 }'
# 2026-04-01 A001 120

echo 'a,,c' | gawk -v FPAT='[^,]+' '{ print NF, $2 }'     # 空の列が消えてずれる
# 2 c
```

空の列がありうるデータでは、`FPAT='[^,]*'` のように 0 文字も許します。引用符付きの CSV は、gawk 5.3 以降なら `--csv` に任せます。

### 正規表現のかっこの中を取り出す

> `キー=値` が順不同に並ぶログを、名前で引ける配列に直せます。

gawk だけの機能です。`match` に 3 つ目の引数として配列を渡すと、`m[0]` に一致した全体、`m[1]` から先にかっこの中身が入ります。1 行に何度も出るものは、一致したところまでを切り捨てながら繰り返します。

```sh
cat > logfmt.awk <<'EOF'
{
    delete kv
    rest = $0
    while (match(rest, /([a-z_]+)=("([^"]*)"|[^ ]+)/, m)) {
        kv[m[1]] = (3 in m) ? m[3] : m[2]         # 引用符付きなら中身だけ
        rest = substr(rest, RSTART + RLENGTH)
    }
}
kv["ms"] > 1000 { print kv["ms"], kv["msg"] }
EOF

printf '%s\n' 'level=error msg="db timeout" ms=5021' 'ms=12 level=info msg=ok' | gawk -f logfmt.awk
# 5021 db timeout
```

`m` に入る値は入力から来た値と同じ扱いなので、`kv["ms"] > 1000` は数として比べられます。mawk で実行すると `syntax error at or near ,` になります。移植性が必要なら、`RSTART` と `RLENGTH` で切り出してから `index` で `=` の位置を探します。

### 関数名を変数に入れて呼ぶ

> 集計の方法を、コマンドラインの引数で差し替えられます。

gawk だけの機能です。`@変数(引数)` は、変数に入っている名前の関数を呼びます。配列の要素にさらに配列を入れられるので、グループごとの値をまとめて関数に渡せます。

```sh
cat > agg.awk <<'EOF'
function sum(a,    i, s) { for (i in a) s += a[i]; return s }
function mean(a)         { return sum(a) / length(a) }
function max(a,    i, m) { for (i in a) if (m == "" || a[i] > m) m = a[i]; return m }

{ v[$1][NR] = $2 }                       # v["web"] が 1 つの配列になる
END { for (k in v) print k, @fn(v[k]) }
EOF
printf 'web 120\ndb 40\nweb 300\ndb 60\n' > ms.txt

gawk -v fn=max  -f agg.awk ms.txt | sort
# db 60
# web 300
gawk -v fn=mean -f agg.awk ms.txt | sort
# db 50
# web 210
gawk -v fn=men  -f agg.awk ms.txt
# gawk: agg.awk:6: (FILENAME=ms.txt FNR=4) fatal: `men' is not a function, so it cannot be called indirectly
```

関数そのものを値として持てるわけではなく、渡しているのは名前の文字列です。無名関数もないので、差し替える候補はすべて名前を付けて書いておきます。

### 双方向パイプで相手と会話する

> 1 つのプロセスを起動したまま、送って受け取るやり取りを続けられます。

gawk だけの機能です。`|` は片方向ですが、`|&` で開いた相手には `print` も `getline` もできます。名前を `/inet/tcp/0/ホスト/ポート` にすると、相手は TCP の接続先になります。

```sh
gawk 'BEGIN {
  calc = "bc"                              # 大きな整数も丸めない計算コマンド
  n = split("2^64 2^100", q, " ")
  for (i = 1; i <= n; i++) {
    print q[i] |& calc
    calc |& getline ans
    print q[i], "=", ans
  }
  close(calc)
}'
# 2^64 = 18446744073709551616
# 2^100 = 1267650600228229401496703205376

python3 -m http.server 8765 >/dev/null 2>&1 & sleep 1
gawk 'BEGIN {
  web = "/inet/tcp/0/localhost/8765"
  printf "HEAD / HTTP/1.0\r\n\r\n" |& web
  web |& getline status
  print status
  close(web)
}'
# HTTP/1.0 200 OK
kill %1
```

`sort` のように入力の終わりを待つコマンドでは、読む前に `close(cmd, "to")` で送る側だけを閉じます。閉じないと、互いに待ち続けて止まります。TLS は扱えないので、HTTPS の相手には `"curl -s ..." | getline` を使います。

## 小さな実装例

### アクセスログから応答時間の表を作る

> 平均では見えない遅いパスを、95 パーセンタイルの順に並べて見つけます。

nginx の標準の形式の末尾に `$request_time`（秒）を足したログを読み、パスごとの件数、5xx の割合、50 と 95 パーセンタイルを出すプログラムです。`latency.awk` として保存します。gawk 用です。

```awk
function percentile(sorted, n, p,    i) {
    i = int(n * p / 100)
    if (i < n * p / 100) i++            # 端数は切り上げ
    return sorted[i]
}

function by_p95(i1, v1, i2, v2) {       # for-in の順番を決める比較関数
    return p95[i2] - p95[i1]            # 正の数を返すと i2 が先になる
}

{
    path = $7
    sub(/\?.*/, "", path)               # クエリ文字列を落とす
    gsub(/\/[0-9]+/, "/:id", path)      # /items/42 と /items/7 を同じパスにする
    ms[path][NR] = $NF * 1000
    if ($9 >= 500) err[path]++
}

END {
    for (path in ms) {
        n[path] = asort(ms[path], s)    # 昇順に並べて s[1] から詰め、個数を返す
        p50[path] = percentile(s, n[path], 50)
        p95[path] = percentile(s, n[path], 95)
    }
    printf "%-12s %5s %6s %5s %5s\n", "path", "count", "5xx", "p50", "p95"
    PROCINFO["sorted_in"] = "by_p95"    # 並べ替えの関数を名前で渡す
    for (path in n)
        printf "%-12s %5d %5.1f%% %5.0f %5.0f\n",
            path, n[path], err[path] * 100 / n[path], p50[path], p95[path]
}
```

```sh
# 試すためのログを 200 行作る
seq 200 | awk '{
  k = $1 % 4
  path = k == 0 ? "/search?q=" $1 : k == 1 ? "/login" : "/items/" $1
  sec  = k == 0 ? 0.2 + $1 / 200 : 0.01 + ($1 % 50) / 1000
  printf "10.0.0.1 - - [01/Apr/2026:10:00:00 +0900] "
  printf "\"GET %s HTTP/1.1\" %d 512 \"-\" \"curl/8.5.0\" %.3f\n",
    path, ($1 % 40 == 0 ? 502 : 200), sec
}' > access.log

gawk -f latency.awk access.log
# path         count    5xx   p50   p95
# /search         50  10.0%   700  1160
# /login          50   0.0%    35    57
# /items/:id     100   0.0%    34    57
```

`err[path]` は 5xx が 1 件もないパスでは未定義ですが、計算では 0 になるので場合分けが要りません。値をすべて配列に持つので、メモリは行数に比例して増えます。比較関数が同じ順位とみなすパス（上の下 2 行）の前後関係は、決まっていないものとして扱います。

### スタックトレースを原因ごとに数える

> 数行ずつ散らばった例外を、種類と発生場所ごとの件数に直します。

Java のログから例外を拾い、「例外の種類」と「自分のコードで最初に出てくる場所」の組で数えるプログラムです。`exceptions.awk` として保存します。mawk や BWK awk でも動きます。

```awk
function flush_error(    key) {                  # 1 件分がたまっていれば数える
    if (type != "") {
        key = type "\t" (where != "" ? where : "-")
        if (!count[key]++) first[key] = at       # 初めての組なら時刻を残す
        last[key] = at
    }
    type = where = ""
}

/^[0-9]+-[0-9]+-[0-9]+ / {                       # 日付で始まる行 = 新しい 1 件
    flush_error()
    at = $2
    next
}

/^[A-Za-z0-9_.$]+(Exception|Error)(:|$)/ {       # 例外の種類の行
    type = $1
    sub(/:$/, "", type)
    next
}

/^\tat / && where == "" && index($2, app) == 1 { # 自分のパッケージの最初の行だけ
    where = $2
}

END {
    flush_error()                                # 最後の 1 件
    for (key in count)
        print count[key], first[key] "-" last[key], key | "sort -rn"
}
```

```sh
# T をタブに置き換えて、スタックトレースの行を作る
awk '{ sub(/^T/, "\t") } 1' > java.log <<'EOF'
2026-04-01 10:00:02 ERROR charge failed order=1001
java.net.SocketTimeoutException: Read timed out
Tat java.net.Socket.read(Socket.java:120)
Tat com.example.pay.Client.charge(Client.java:42)
Tat com.example.App.main(App.java:10)
2026-04-01 10:00:03 INFO retry order=1001
2026-04-01 10:00:09 ERROR charge failed order=1002
java.net.SocketTimeoutException: Read timed out
Tat java.net.Socket.read(Socket.java:120)
Tat com.example.pay.Client.charge(Client.java:42)
2026-04-01 10:01:30 ERROR cannot render order=1003
java.lang.NullPointerException: name is null
Tat com.example.web.View.render(View.java:88)
EOF

awk -v app=com.example. -f exceptions.awk java.log
# 2 10:00:02-10:00:09 java.net.SocketTimeoutException	com.example.pay.Client.charge(Client.java:42)
# 1 10:01:30-10:01:30 java.lang.NullPointerException	com.example.web.View.render(View.java:88)
```

「どの行が来たら何をするか」がパターンに並ぶので、行の種類が増えたらブロックを 1 つ足します。覚えているのは読みかけの 1 件と集計結果だけです。`tail -F` を流し込む場合は `END` に届かないので、`flush_error` の中で表示します。

### .env の書き忘れを見つける

> 見本の設定ファイルと比べ、足りないキーがあれば終了コードで CI に知らせます。

`.env.example` と `.env` を比べ、足りないキー、値が空のキー、見本にないキーを報告するプログラムです。`envcheck.awk` として保存します。

```awk
/^[ \t]*(#|$)/ { next }                          # コメントと空行

{
    sub(/^export[ \t]+/, "")
    eq = index($0, "=")                          # 値にも = が入るので -F= は使わない
    if (!eq) next
    key = substr($0, 1, eq - 1)
    value = substr($0, eq + 1)
}

FILENAME == ARGV[1] { want[key]; order[++n] = key; next }
                    { have[key] = value }

END {
    for (i = 1; i <= n; i++) {
        key = order[i]                           # 見本に書かれた順で報告する
        if (!(key in have))       { print "不足: " key; bad = 1 }
        else if (have[key] == "") { print "空: " key;   bad = 1 }
    }
    for (key in have)
        if (!(key in want)) print "見本にない: " key
    exit bad
}
```

```sh
cat > .env.example <<'EOF'
# database
DATABASE_URL=
REDIS_URL=redis://localhost:6379
export API_KEY=
LOG_LEVEL=info
EOF
cat > .env <<'EOF'
DATABASE_URL=postgres://localhost/app?sslmode=disable
LOG_LEVEL=debug
API_KEY=
SENTRY_DSN=https://example.com/1
EOF

awk -f envcheck.awk .env.example .env; echo "終了コード $?"
# 不足: REDIS_URL
# 空: API_KEY
# 見本にない: SENTRY_DSN
# 終了コード 1
```

1 つ目のファイルかどうかを `NR == FNR` ではなく `FILENAME == ARGV[1]` で調べています。`NR == FNR` は、見本が空のファイルだと 2 つ目のファイルで真になります。

## ライブラリと組み合わせる

### git log を人とファイルで集計する

> コミットの見出し行と数字の行が混ざった出力から、変更量と変更回数を出せます。

[Git](/entries/git/) の `--numstat` は、変更ごとに「追加行数、削除行数、ファイル名」をタブ区切りで出します。`--format` で作者の行に目印 `@` を付けておくと、パターンで行の種類を見分けられます。

```sh
git log --no-renames --numstat --format='@%an' | awk -F'\t' '
/^@/    { who = substr($0, 2); next }              # ここから先は、この人の変更
NF == 3 { add[who] += $1; del[who] += $2; hits[$3]++ }
END {
  for (w in add)  print w ": +" add[w] " -" del[w]
  for (f in hits) print hits[f], f | "sort -k1,1nr -k2 | head -n 2"
}'
# Sato Ken: +26 -2
# Mori Yui: +20 -0
# 3 src/app.js
# 1 docs/a.png
```

出力は、2 人が 4 回コミットした練習用リポジトリのものです。前の行の値を `who` に残すので、`grep` と `cut` ではつなげない「見出しと明細」の形を扱えます。画像などのバイナリは行数の代わりに `-` が出ますが、足し算では 0 になります。`--no-renames` を付けないと、名前を変えたコミットではファイル名が `src/{b.js => c.js}` という形になり、別のファイルとして数えられます。付けた場合は、移動が全行の削除と追加になり、人ごとの行数が増えます。

### jq で平らにした JSON を集計する

> 入れ子の JSON を 1 件 1 行に開き、そこから先を列の計算にできます。

`jq` は JSON を加工するコマンドです。`sudo apt install jq` や `brew install jq` で入ります。AWK には JSON を読む機能がないので、入れ子をほどくところを jq に任せ、`@tsv` でタブ区切りにして受け取ります。

```sh
cat > orders.json <<'EOF'
[{"customer":"Sato Ken","coupon":null,    "items":[{"sku":"A1","qty":2},{"sku":"B2","qty":1}]},
 {"customer":"Mori Yui","coupon":"SPRING","items":[{"sku":"A1","qty":5}]}]
EOF
jq -r '.[] | . as $o | .items[]
  | [$o.customer, $o.coupon, .sku, .qty] | @tsv' orders.json > orders.tsv

awk -F'\t' '{ qty[$3] += $4; if ($2 != "") promo[$3] += $4 }
END { for (s in qty) printf "%s 計%d うちクーポン%d\n", s, qty[s], promo[s] }' orders.tsv | sort
# A1 計7 うちクーポン5
# B2 計1 うちクーポン0

awk '{ print $3 }' orders.tsv        # -F を忘れた場合
# A1
# B2
# SPRING
```

`null` は空の列になります。いつもの空白区切りのままだと、続いたタブが 1 つの区切りとみなされ、名前の中の空白でも切れるので、列がずれます。`-F'\t'` なら空の列も 1 列と数えます。

### SQLite にログを流し込む

> 決まった形式のないログを AWK で列に切り、あとは SQL で何度でも調べられます。

[SQLite](/entries/sqlite/) のコマンドラインツールは `sudo apt install sqlite3` で入ります。`.import` は、ファイル名の代わりに `|` で始まるコマンドを受け取れます。中間ファイルを作らずに、AWK の出力がそのまま表の行になります。

```sh
cat > to_tsv.awk <<'EOF'
BEGIN { OFS = "\t" }
{ sub(/\?.*/, "", $7); print $7, $9, $NF }
EOF

sqlite3 log.db <<'EOF'
CREATE TABLE req(path TEXT, status INTEGER, sec REAL);
.mode tabs
.import '|awk -f to_tsv.awk access.log' req
.mode box
SELECT status, count(*) AS n, max(sec) AS slowest FROM req GROUP BY status;
EOF
# ┌────────┬─────┬─────────┐
# │ status │  n  │ slowest │
# ├────────┼─────┼─────────┤
# │ 200    │ 195 │ 1.18    │
# │ 502    │ 5   │ 1.2     │
# └────────┴─────┴─────────┘
```

`access.log` は、応答時間の表の例で作ったものです。AWK だけで書くと、集計の軸を変えるたびにログを最初から読み直します。表に入れておけば、`WHERE` や `JOIN` を変えて試せます。1 回きりの集計なら AWK だけのほうが手順は少なくなります。

### gawk 付属のライブラリを読み込む

> オプションの解析やファイル情報の取得を足して、AWK をコマンドに仕立てられます。

gawk だけの機能です。AWK で書かれた関数集は `@include`、C で書かれた拡張は `@load` で読み込みます。Debian や Ubuntu では、下の 3 つとも `sudo apt install gawk` で一緒に入ります。例は、ディレクトリの中身を拡張子ごとに集計するコマンドで、`exts.awk` として保存します。

```awk
@include "getopt"       # getopt(): -m 100 のようなオプションを読む
@load "readdir"         # ディレクトリを 1 項目 1 行の入力として読む
@load "filefuncs"       # stat(): 大きさや更新日時を調べる

BEGIN {
    while ((opt = getopt(ARGC, ARGV, "m:")) != -1) {
        if (opt != "m") exit 2                    # 知らないオプション
        min = Optarg
    }
    for (i = 1; i < Optind; i++) ARGV[i] = ""     # オプションをファイルとして開かせない
    FS = "/"                                      # 1 行は「番号/名前/種類」
}

stat(FILENAME "/" $2, st) == 0 && st["type"] == "file" && st["size"] >= min + 0 {
    ext = match($2, /\.[^.]+$/) ? substr($2, RSTART) : "(なし)"
    size[ext] += st["size"]
}

END { for (e in size) print e, size[e] }
```

```sh
mkdir -p demo/sub
printf '%300s' x > demo/a.js; printf '%200s' x > demo/b.js
printf '%50s' x > demo/c.css; printf '%120s' x > demo/Makefile

gawk -f exts.awk -- -m 100 demo | sort     # -- から後ろは exts.awk への引数
# (なし) 120
# .js 500
gawk 'END { print NR }' demo               # readdir を読み込まない場合
# gawk: warning: command line argument `demo' is a directory: skipped
# 0
```

`ls` の出力を切り分けるのと違い、大きさを列の位置で探さずに `st["size"]` で取れます。サブディレクトリの中まではたどらないので、深い階層を調べるなら `find` を使います。
