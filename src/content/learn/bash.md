---
intro: Bash でシェルスクリプトを書くための基本文法を、手を動かしながら上から順に読めるようにまとめています。コードはそのまま .sh ファイルに貼って bash コマンドで実行できます。
requires: Bash 4.4 以降（連想配列・mapfile・${var@Q} を使うため。macOS に最初から入っている /bin/bash は 3.2 なので、Homebrew で新しい Bash を入れる。最新は 5.3）
resources:
  - { label: Bash リファレンスマニュアル（GNU）, url: https://www.gnu.org/software/bash/manual/ }
  - { label: Bash Guide（Greg's Wiki）, url: https://mywiki.wooledge.org/BashGuide }
  - { label: Bash Pitfalls（よくある落とし穴）, url: https://mywiki.wooledge.org/BashPitfalls }
  - { label: ShellCheck の警告一覧, url: https://www.shellcheck.net/wiki/ }
---

### はじめの一歩

`hello.sh` を作って実行します。1 行目の `#!`（シバン）は、このファイルをどのプログラムで実行するかを指定します。

```bash
#!/usr/bin/env bash
echo "Hello, World!"
name="Bash"
echo "こんにちは、${name} さん"
printf '%s は %d 文字\n' "$name" "${#name}"   # Bash は 4 文字
```

```sh
bash hello.sh            # bash に渡して実行
chmod +x hello.sh        # 実行権限を付けると
./hello.sh               # 直接実行できる
bash -c 'echo $((1 + 2))'  # 1 行だけ実行
```

シェルスクリプトは「コマンドを並べたもの」です。`echo` や `printf` もコマンドで、引数は空白で区切られます。

### 変数と引用符

代入は `名前=値` で、`=` の前後に空白を入れてはいけません。値を使うときは `$名前` または `${名前}` と書きます。

```bash
#!/usr/bin/env bash
greeting="Hello World"
count=3
readonly MAX=100           # 読み取り専用

echo "$greeting"           # Hello World
echo '$greeting'           # $greeting（シングルクォートでは展開しない）
echo "${greeting}!"        # Hello World!
echo "count=$count, max=$MAX"   # count=3, max=100

files="a.txt b.txt"
for f in $files; do echo "[$f]"; done    # [a.txt] [b.txt]（引用符なしだと空白で分割）
for f in "$files"; do echo "[$f]"; done  # [a.txt b.txt]

export APP_ENV=production  # 子プロセスにも渡す環境変数にする
bash -c 'echo "子プロセスから: $APP_ENV"'  # 子プロセスから: production
```

変数を引用符で囲まずに使うと、空白で分割されたり `*` がファイル名に展開されたりします（単語分割とグロブ）。**変数は基本的に `"$var"` とダブルクォートで囲む**のが鉄則です。

### パラメータ展開

`${...}` の中で、既定値・文字数・部分文字列・置換などの加工ができます。外部コマンドを呼ばずに済むので高速です。

```bash
#!/usr/bin/env bash
path="/var/log/nginx/access.log"

echo "${path##*/}"         # access.log（最長一致で先頭から削除 → ファイル名）
echo "${path%/*}"          # /var/log/nginx（最短一致で末尾から削除 → ディレクトリ）
echo "${path##*.}"         # log（拡張子）
echo "${path/log/LOG}"     # /var/LOG/nginx/access.log（最初の 1 つを置換）
echo "${path//log/LOG}"    # /var/LOG/nginx/access.LOG（すべて置換）
echo "${#path}"            # 25（文字数）
echo "${path:5:3}"         # log（5 文字目から 3 文字）

lang="bash"
echo "${lang^^} ${lang^}"  # BASH Bash（大文字に）

unset port
echo "${port:-8080}"       # 8080（未定義・空なら既定値を使う）
echo "${port:=3000}"       # 3000（既定値を代入もする）
echo "$port"               # 3000
: "${API_KEY:?API_KEY を設定してください}"  # 未定義ならエラーで終了
```

最後の行の `:` は「何もしない」コマンドで、引数の展開だけを行わせるために使います。

### 条件分岐

`if` の条件にはコマンドを書き、その**終了ステータス**が 0（成功）なら真になります。文字列や数値の比較には `[[ ]]` を使います。

```bash
#!/usr/bin/env bash
score=72
name="stacklas"

if (( score >= 80 )); then         # (( )) は数値の比較・計算
  echo "A"
elif (( score >= 60 )); then
  echo "B"                         # B
else
  echo "C"
fi

if [[ $name == stack* ]]; then     # == の右辺はパターン（ワイルドカード）
  echo "stack で始まる"
fi
if [[ $name =~ ^([a-z]+)las$ ]]; then  # =~ は正規表現
  echo "前半: ${BASH_REMATCH[1]}"  # 前半: stack
fi
if [[ -z ${undefined:-} && -n $name ]]; then  # -z は空、-n は空でない
  echo "空と空でない"
fi

[[ -d /tmp ]] && echo "/tmp はディレクトリ"   # && と || で短く書ける
[[ -f /no/such ]] || echo "ファイルがない"

if grep -q root /etc/passwd; then  # コマンドの成否で分岐
  echo "root ユーザーがいる"
fi

case "$1" in                       # パターンで分岐
  start | run) echo "起動します" ;;
  stop)        echo "停止します" ;;
  *)           echo "使い方: $0 {start|stop}" ;;
esac
```

`[[ ]]` の中では変数を引用符で囲まなくても単語分割されません。ファイルの判定は `-e`（存在）、`-f`（通常ファイル）、`-d`（ディレクトリ）、`-r`（読める）などを使います。

### ループ

```bash
#!/usr/bin/env bash
for i in 1 2 3; do printf '%s ' "$i"; done; echo        # 1 2 3
for i in {1..10..3}; do printf '%s ' "$i"; done; echo   # 1 4 7 10（ブレース展開）
for (( i = 0; i < 3; i++ )); do printf '%s ' "$i"; done; echo  # 0 1 2

for f in /etc/*.conf; do           # グロブでファイルを回す
  echo "設定ファイル: ${f##*/}"
  break                            # ループを抜ける
done

n=0
while (( n < 3 )); do
  (( n++ ))
done
echo "$n"                          # 3

printf 'a 1\nb 2\n' | while read -r key value; do   # 1 行ずつ読む
  echo "$key=$value"               # a=1 / b=2
done

for i in {1..6}; do
  (( i % 2 )) && continue          # 奇数なら次へ
  echo -n "$i "                    # 2 4 6
done
echo
```

ファイルを 1 行ずつ処理するときは `while IFS= read -r line; do ...; done < file.txt` が定番です（`-r` でバックスラッシュをそのまま読み、`IFS=` で前後の空白を残す）。

### 関数

関数は `名前() { ... }` で定義し、引数は `$1`・`$2`…、全引数は `"$@"` で受け取ります。関数の中の変数は `local` を付けないとグローバルになります。

```bash
#!/usr/bin/env bash
greet() {
  local name=$1
  local greeting=${2:-こんにちは}   # 2 つ目の引数がなければ既定値
  echo "${greeting}、${name}"
}

greet "Brian"                      # こんにちは、Brian
greet "Ann" "やあ"                 # やあ、Ann

sum() {
  local total=0 n
  for n in "$@"; do (( total += n )); done
  echo "$total"                    # 値は標準出力で「返す」
}
result=$(sum 1 2 3)                # コマンド置換で受け取る
echo "合計: $result"               # 合計: 6

is_even() {
  (( $1 % 2 == 0 ))                # 最後のコマンドの終了ステータスが戻り値
}
if is_even 4; then echo "4 は偶数"; fi

count_args() { echo "$# 個: $*"; }  # $# は引数の個数
count_args a "b c" d               # 3 個: a b c d
```

`return` で返せるのは 0〜255 の終了ステータスだけです。文字列や数値の結果は `echo` で出力し、呼び出し側で `$(...)` で受け取ります。

### 配列と連想配列

```bash
#!/usr/bin/env bash
fruits=("apple" "banana split" "cherry")
fruits+=("date")                       # 末尾に追加
echo "${fruits[0]}"                    # apple
echo "${#fruits[@]}"                   # 4（要素数）
echo "${fruits[@]:1:2}"                # banana split cherry（スライス）

for f in "${fruits[@]}"; do            # "${arr[@]}" で要素ごとに回す
  echo "- $f"
done

unset 'fruits[1]'                      # 削除（添字は詰められない）
echo "${!fruits[@]}"                   # 0 2 3（残っている添字）

declare -A ports=([http]=80 [https]=443)   # 連想配列（Bash 4 以降）
ports[ssh]=22
echo "${ports[https]}"                 # 443
for key in $(printf '%s\n' "${!ports[@]}" | sort); do
  echo "$key=${ports[$key]}"           # http=80 / https=443 / ssh=22
done
[[ -v ports[ftp] ]] || echo "ftp は未登録"

mapfile -t lines < <(printf 'x\ny\nz\n')  # コマンドの出力を行ごとに配列へ
echo "${#lines[@]} 行: ${lines[*]}"    # 3 行: x y z
```

空白を含む要素を壊さないために、配列は必ず `"${arr[@]}"` の形で展開します。`${arr[*]}` は全要素を 1 つの文字列につなげます。

### 算術式

`$(( ))` で整数の計算ができます。中では変数に `$` を付けなくても構いません。

```bash
#!/usr/bin/env bash
a=7 b=2
echo $(( a + b )) $(( a / b )) $(( a % b )) $(( a ** b ))   # 9 3 1 49
(( a++ ))
echo "$a"                          # 8
echo $(( a > b ? a : b ))          # 8（三項演算子）
echo $(( 16#ff )) $(( 2#1010 ))    # 255 10（基数を指定）
printf '%.2f\n' "$(echo 'scale=4; 10 / 3' | bc)"  # 3.33（小数は bc や awk で）
```

Bash の算術は整数だけです。小数の計算は `bc` や `awk` に任せます。

### コマンド置換とパイプ

`$(コマンド)` で出力を文字列として取り込めます。`|`（パイプ）は前のコマンドの出力を次のコマンドの入力につなぎます。

```bash
#!/usr/bin/env bash
today=$(date +%Y-%m-%d)
echo "今日は $today"

files=$(ls /etc | wc -l)
echo "/etc には ${files// /} 個"

printf 'b\na\nc\na\n' | sort | uniq -c | sort -rn | head -n 1   #       2 a

diff <(printf '1\n2\n') <(printf '1\n3\n') || true   # <( ) はコマンドの出力をファイルのように渡す

while read -r user shell; do
  echo "$user → $shell"
done < <(printf 'root /bin/bash\nwww /usr/sbin/nologin\n')
```

パイプの右側（`cmd | while ...`）はサブシェルで動くので、その中で変えた変数は外に残りません。ループの外で結果を使いたいときは、最後の例のように `< <(コマンド)` でつなぎます。

### リダイレクトとヒアドキュメント

```bash
#!/usr/bin/env bash
tmp=$(mktemp)

echo "1行目" > "$tmp"           # 上書き
echo "2行目" >> "$tmp"          # 追記
wc -l < "$tmp"                  # 2（ファイルを標準入力に）

ls /no/such 2> /dev/null || echo "エラー出力を捨てた"
ls /no/such > "$tmp.log" 2>&1 || true   # 標準出力とエラーを同じファイルへ
echo "エラーです" >&2           # 標準エラーに出す

cat <<EOF > "$tmp"
ユーザー: $USER
ホーム: $HOME
EOF
head -n 1 "$tmp"                # ユーザー: （$USER の値が入る）

cat <<'EOF'
'EOF' と引用符で囲むと $HOME も展開されない
EOF

rm -f "$tmp" "$tmp.log"
```

`2>&1` は「標準エラー（2）を標準出力（1）と同じ先に向ける」という意味で、書く順番が大切です（`> file 2>&1` の順）。

### 終了ステータスとエラー処理

コマンドは終了時に 0（成功）〜255 の**終了ステータス**を返し、直前の値は `$?` で確認できます。スクリプトの先頭で `set -euo pipefail` を書くと、失敗したところで止まるようになります。

```bash
#!/usr/bin/env bash
set -euo pipefail                  # -e 失敗で終了 / -u 未定義変数でエラー / pipefail パイプの失敗を拾う

tmpdir=$(mktemp -d)
cleanup() {
  rm -rf "$tmpdir"
  echo "後片付けしました"
}
trap cleanup EXIT                  # スクリプト終了時（エラー時も）に必ず実行

die() { echo "エラー: $*" >&2; exit 1; }

grep -q "^root:" /etc/passwd || die "root がいません"

if ! output=$(ls /no/such 2>&1); then   # 失敗してよいコマンドは if で受ける
  echo "ls は失敗（終了ステータスは 0 以外）"
fi

count=$(grep -c "nologin" /etc/passwd || true)   # 0 件で失敗扱いになるのを防ぐ
echo "nologin のユーザー: $count 人"

touch "$tmpdir/work.txt"
echo "処理が完了しました"
```

`set -e` は `if` の条件や `||` の左側では働きません。「失敗してもよい」コマンドは `|| true` を付けるか `if` で受けるのが定石です。

### 引数とオプションの解析

スクリプトに渡した引数は `$1`・`$2`…、全部は `"$@"`、個数は `$#` で取り出します。`-v` のような短いオプションは組み込みの `getopts` で解析します。

```bash
#!/usr/bin/env bash
set -euo pipefail

usage() { echo "使い方: $0 [-v] [-n 回数] 名前" >&2; exit 2; }

verbose=false
count=1
while getopts "vn:" opt; do        # n: はオプションが値を取る
  case $opt in
    v) verbose=true ;;
    n) count=$OPTARG ;;
    *) usage ;;
  esac
done
shift $(( OPTIND - 1 ))            # 解析したオプションを取り除く

(( $# == 1 )) || usage
for (( i = 0; i < count; i++ )); do
  echo "Hello, $1"
done
$verbose && echo "（${count} 回あいさつしました）"
```

```sh
./greet.sh -v -n 2 Ann
# Hello, Ann
# Hello, Ann
# （2 回あいさつしました）
```

`--verbose` のような長いオプションも扱いたいときは、`while (( $# )); do case $1 in ...; esac; shift; done` の形で自分で解析します。

### バックグラウンド実行と並列処理

コマンドの末尾に `&` を付けるとバックグラウンドで実行され、`wait` で終了を待てます。

```bash
#!/usr/bin/env bash
work() {
  sleep "$1"
  echo "ジョブ $1 完了"
}

work 2 &                 # バックグラウンドで開始
pid=$!                   # 直前のバックグラウンドジョブの PID
work 1 &
wait "$pid"              # 特定のジョブを待つ
wait                     # 残りすべてを待つ
echo "すべて完了"
# ジョブ 1 完了 / ジョブ 2 完了 / すべて完了 の順に表示される

printf '%s\n' a b c | xargs -P 3 -I{} sh -c 'echo "処理: {}"'   # 最大 3 並列
timeout 1 sleep 5 || echo "タイムアウト（終了ステータス $?）"      # タイムアウト（終了ステータス 124）
```

### Bash 5.3 のコマンド置換

Bash 5.3 では、サブシェルを作らずに現在のシェルで実行するコマンド置換 `${ コマンド; }` が入りました。中で変えた変数が外に残り、プロセスを作らないぶん高速です。

```bash
#!/usr/bin/env bash
# Bash 5.3 以降
count=0
out=${ echo "hello"; count=1; }   # 現在のシェルで実行して出力を取り込む
echo "$out $count"                # hello 1（$( ) だと count は 0 のまま）

value=${| REPLY="結果"; }         # ${| } は出力ではなく変数 REPLY の値を返す
echo "$value"                     # 結果
```

### よく使うコマンドとの組み合わせ

シェルスクリプトの力の多くは、組み合わせる外部コマンドから来ています。

```bash
#!/usr/bin/env bash
dir=$(mktemp -d)
printf 'GET /a 200\nGET /b 404\nPOST /a 200\nGET /a 500\n' > "$dir/access.log"
touch "$dir/old.tmp" "$dir/new.tmp"

grep -c " 200$" "$dir/access.log"                           # 2（一致した行数）
awk '{ print $3 }' "$dir/access.log" | sort | uniq -c | sort -rn | head -n 1  #       2 200
cut -d' ' -f2 "$dir/access.log" | sort -u | tr '\n' ' '; echo   # /a /b
sed -n 's/^POST \(.*\) .*/\1/p' "$dir/access.log"         # /a
find "$dir" -name '*.tmp' -type f | wc -l                   # 2
find "$dir" -name '*.tmp' -print0 | xargs -0 rm -f         # 空白を含むファイル名でも安全
date -d '2026-04-01 +1 day' +%m/%d                          # 04/02（GNU date）
basename "$dir/access.log" .log                             # access
seq -s, 1 5                                                 # 1,2,3,4,5

rm -rf "$dir"
```

`date -d` や `sed -i` などは GNU 版と BSD 版（macOS）でオプションが違います。macOS では Homebrew の `coreutils`・`gnu-sed` を入れると GNU 版が使えます。

### 練習問題

ファイル（または標準入力）の文章で単語の出現回数を数え、多い順（同数なら辞書順）に上位 3 件を「回数 単語」で表示するスクリプト `top_words.sh` を書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```bash
#!/usr/bin/env bash
set -euo pipefail

n=${2:-3}
cat "${1:-/dev/stdin}" |
  tr '[:upper:]' '[:lower:]' |       # 小文字にそろえる
  tr -cs "a-z'" '\n' |               # 英字以外を改行にして 1 行 1 単語に
  grep -v '^$' |
  sort | uniq -c |                   # 単語ごとに数える
  sort -k1,1nr -k2,2 |               # 回数の降順、同数なら単語の昇順
  head -n "$n" |
  awk '{ print $1, $2 }'
```

```sh
echo "The cat and the hat. The END and the start" | ./top_words.sh
# 4 the
# 2 and
# 1 cat
```

`tr -cs` の `-c` は「指定した文字以外」、`-s` は連続を 1 つにまとめる指定です。`sort | uniq -c` は「数えて集計する」定番の組み合わせで、`sort -k1,1nr -k2,2` で 1 列目を数値の降順、2 列目を文字列の昇順に並べています。

</details>
