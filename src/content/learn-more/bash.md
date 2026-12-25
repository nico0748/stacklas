---
can:
  - { text: 秘密の値を読み、データベースの起動を待ってからアプリを立ち上げる、コンテナの入口を書ける, see: コンテナのエントリポイント }
  - { text: 公開の切り替えと、失敗したときの巻き戻しを、サーバーに何も足さずに自動化できる, see: 失敗したら元に戻るデプロイ }
  - { text: 手元で書いた関数を、ファイルを置かずにリモートのサーバーで動かせる, see: 関数ごと SSH の先へ送る }
  - { text: lint やテストを並べて走らせ、失敗したもののログだけを読める, see: コマンドを並べて走らせる道具 }
  - { text: 何ページにも分かれた Web API の結果を、1 つの表にまとめられる, see: curl と jq で API を最後まで読む }
checked: Bash 5.3.0 で実行し、GLOBSORT、Tab 補完、fzf 以外は 5.2.21 でも実行。curl 8.5、jq 1.7.1、fzf 0.76、Bats 1.14、ShellCheck 0.11、OpenSSH 9.6。GitHub Actions は actionlint 1.7 で検査し、run の中身だけを手元で実行（GitHub 上では動かしていない）
---

## この言語ならではの書き方

### コマンドを配列で組み立てる

> 条件によって増える引数を、空白を含む値も壊さずにコマンドへ渡せる。

```bash
mkdir -p site/node_modules "site/old logs"
touch site/index.html site/node_modules/a.js "site/old logs/1.log"

args=(--create --gzip --file site.tgz)
for name in node_modules "old logs"; do
  args+=(--exclude "$name")
done
verbose=1
(( verbose )) && args+=(--verbose)     # 条件に合うときだけ引数を足す

tar "${args[@]}" site
# site/
# site/index.html
echo "${args[*]@Q}"                    # 端末に貼って再実行できる形で表示
# '--create' '--gzip' '--file' 'site.tgz' '--exclude' 'node_modules' '--exclude' 'old logs' '--verbose'
```

同じことを文字列でやると壊れます。

```bash
opts='--exclude "old logs"'
printf '<%s> ' $opts; echo             # <--exclude> <"old> <logs">

opt=
cp "$opt" site.tgz copy.tgz            # cp: target 'copy.tgz': No such file or directory
cp ${opt:+"$opt"} site.tgz copy.tgz    # 空なら引数ごと消える
```

Bash は引用符を解釈したあとで変数を展開します。変数の中から出てきた `"` はただの文字で、空白で切る処理だけが働きます。`"${args[@]}"` は 1 要素を 1 つの引数として渡し、要素がなければ引数も 0 個です。`"$opt"` のほうは、中身が空でも「空文字列の引数」を 1 つ渡します。

足したい引数が 1 つだけなら `${opt:+"$opt"}`、2 つ以上なら配列にします。`eval` で文字列をもう一度解釈させる方法もありますが、値に `$(…)` が入っているとそれも実行されます。

### 1 つのコマンドにだけ効く代入

> タイムゾーンや区切り文字を、その 1 行の間だけ変えて、あとに残さない。

```bash
TZ=America/New_York date -d '2026-04-01 09:00 +0900' '+%F %H:%M %Z'   # 2026-03-31 20:00 EDT
printf '%s\n' b A a B | LC_ALL=C sort | tr '\n' ' '; echo              # A B a b

IFS=: read -r user _ uid _ <<< 'deploy:x:1001:1001::/home/deploy:/bin/bash'
echo "$user $uid ${IFS@Q}"       # deploy 1001 $' \t\n'（IFS は元のまま）

greet() { echo "[$name]"; }
name=Ann greet                   # [Ann]
name=Ann bash -c 'echo "[$name]"'  # [Ann]
name=Ann echo "[$name]"          # []
```

コマンドの直前に書いた `名前=値` は、そのコマンドの環境変数になり、終わると消えます。`IFS=: read` は「この `read` だけ `:` で切る」、`LC_ALL=C sort` は「この `sort` だけ文字コード順に並べる」という意味です。`export` してから元に戻す手順が要りません。

最後の行が空になるのは、`"[$name]"` を展開するのが代入より先だからです。`echo` が受け取るのは展開済みの `[]` で、環境変数の `name` は見ていません。1 行の中で値も使いたいときは、`name=Ann; echo "[$name]"` と `;` で分けます。[ShellCheck](/entries/shellcheck/) はこの間違いを SC2097 と SC2098 で指摘します。

### 波かっこやループに入出力をつなぐ

> CSV の見出しを残して並べ替えるなど、複数のコマンドで 1 つの入力を分け合える。

```bash
cat > sales.csv <<'END'
store,yen
大阪,900
東京,1500
名古屋,700
END

{ read -r head; echo "$head"; sort -t, -k2,2nr; } < sales.csv > sorted.csv
cat sorted.csv
# store,yen
# 東京,1500
# 大阪,900
# 名古屋,700
```

`{ …; }` も `while … done` も `if … fi` も、全体が 1 つのコマンドとして扱われ、後ろに `<` や `>`、`|` を付けられます。中のコマンドは同じ標準入力を共有するので、`read` が 1 行目を取ると、`sort` には 2 行目からが届きます。`>` でファイルを開くのも 1 回だけです。

この共有は、ループの中で標準入力を読むコマンドを呼ぶと困ったことになります。

```bash
printf '%s\n' web1 web2 web3 > hosts.txt
while read -r host; do
  echo "接続: $host"
  cat > /dev/null                      # ssh や ffmpeg も、同じように標準入力を読む
done < hosts.txt
# 接続: web1

while read -r host <&3; do             # ホスト名は 3 番から読む
  echo "接続: $host"
  cat > /dev/null
done 3< hosts.txt < /dev/null
# 接続: web1
# 接続: web2
# 接続: web3
```

1 台目の処理が `hosts.txt` の残りを全部読んでしまい、エラーも出ずに 1 回で終わります。`ssh` なら `ssh -n` と書いて、標準入力を読ませない方法もあります。

### 丸かっこの中だけで cd する

> 作業フォルダーやシェルの設定を変えても、呼び出し元には影響しない関数を作れる。

```bash
mkdir -p docs; touch docs/{a,b}.md

count() (                              # { } ではなく ( ) で本体を囲む
  cd "$1" || exit 1
  shopt -s nullglob
  trap 'echo "片付け（${PWD##*/}）"' EXIT
  files=(*.md)
  echo "${#files[@]} 件"
)

count docs
# 2 件
# 片付け（docs）
echo "${files[@]-files は空}"          # files は空
shopt nullglob                         # nullglob            	off
count no-such; echo "続く: $?"
# main.sh: line 4: cd: no-such: No such file or directory
# 続く: 1
```

`( … )` の中は、今のシェルを複製した別のプロセス（サブシェル）で動きます。カレントディレクトリ、変数、`shopt`、`trap` をどう変えても、かっこを出れば元のままです。`cd ..` で戻る処理も、変数の `local` も要りません。

`exit` で終わるのもサブシェルだけなので、`count no-such` のあとも続きます。スクリプト全体を止めたいときは `count docs || exit 1` と外側で受けます。値は外へ持ち出せないので、結果は標準出力に出すか、`{ … }` の関数にします。

### 配列の全要素をまとめて書き換える

> 拡張子の付け替えや `--exclude=` の前置きを、ループを書かずに全要素へ適用する。

```bash
show() { printf '<%s> ' "$@"; echo; }
files=("img/top page.png" img/logo.png img/icon.svg)

show "${files[@]##*/}"              # <top page.png> <logo.png> <icon.svg>
show "${files[@]/%.png/.webp}"      # <img/top page.webp> <img/logo.webp> <img/icon.svg>
show "${files[@]/#/--exclude=}"     # <--exclude=img/top page.png> <--exclude=img/logo.png> <--exclude=img/icon.svg>
( IFS=,; echo "${files[*]}" )       # img/top page.png,img/logo.png,img/icon.svg
```

`${名前…}` に書ける加工は、`[@]` を付けると要素ごとに働きます。`/%` は末尾、`/#` は先頭に一致させる置換です。探す文字列を空にした `/#/--exclude=` は「先頭に足す」になります。`"$@"` も同じで、`"${@/#/--exclude=}"` と書けます。

置き換える側の `&` には注意が要ります。

```bash
tpl='<h1>{{title}}</h1>' title='Q&A'
echo "${tpl/'{{title}}'/$title}"      # <h1>Q{{title}}A</h1>
echo "${tpl/'{{title}}'/"$title"}"    # <h1>Q&A</h1>
```

Bash 5.2 からは、`&` が「一致した部分」を表します。変数から来た `&` にも働くので、値をそのまま入れるときは、置き換える側も `"$title"` と引用符で囲みます。

### 呼び出した先から見える local

> 引数を増やさずに、呼び出し先の関数へ設定を伝えたり、結果を受け取ったりする。

```bash
log() { echo "[${level:-info}] $*"; }
deploy() { local level=deploy; log "開始"; }
deploy                                 # [deploy] 開始
log "終了"                             # [info] 終了

split() { key=${1%%=*} value=${1#*=}; }
load() {
  local key value                      # split が書き込む先を、ここで用意する
  split "PORT=8080"
  echo "$key は $value"
}
load                                   # PORT は 8080
echo "${key-未定義}"                   # 未定義
```

`local` の変数は、その関数が動いている間、そこから呼ばれた関数にも見えます（動的スコープ）。JavaScript や Python の関数は書いた場所の外側の変数を見ますが、Bash の関数は呼び出し元の変数を見ます。`split` は `$( )` を使わずに 2 つの値を返していて、別のプロセスも作りません。

どの変数に書くかを呼ぶ側で決めたいときは、`local -n` で「別の変数の別名」を作ります。

```bash
push() { local -n target=$1; target+=("$2"); }
tools=(jq)
push tools "fzf 0.76"
echo "${#tools[@]} 個、最後は ${tools[1]}"   # 2 個、最後は fzf 0.76

target=(x)
push target y                            # local: warning: target: circular name reference
```

別名と同じ名前の変数を渡すと、自分自身を指すことになって警告が出ます。`local -n _target=$1` のように、呼ぶ側が使わない名前にしておきます。

## 一歩進んだ記法

### `>( )` で出力を枝分かれさせる

> 1 回しか読めない出力を、保存しながら別のコマンドにも流す。

`>(コマンド)` は、書き込むとそのコマンドの標準入力に届く「ファイル名」に置き換わります。ファイル名を受け取るところなら、`>` の右にも `tee` の引数にも書けます。

```bash
echo >(true)                                   # /dev/fd/63

build() { echo "compile main.c"; echo "warning: x is unused" >&2; echo "done"; }
build > build.log 2> >(tee warn.log >&2)       # 警告だけは、画面とファイルの両方へ
# warning: x is unused
wait "$!"                                      # >( ) の中が終わるまで待つ
cat warn.log                                   # warning: x is unused

mkdir -p site; seq 100000 > site/data.txt
tar -c site | tee >(sha256sum > site.sha256) | gzip > site.tar.gz
```

最後の行は、`tar` の出力を 1 回流すだけで、圧縮とハッシュの計算を同時に済ませます。`pg_dump` や `curl` のように、やり直すと時間がかかる出力で役に立ちます。

`>( )` の中は裏で動き、シェルは終わるのを待ちません。

```bash
echo hi > >(sleep 0.3; cat > late.txt)
cat late.txt                                   # cat: late.txt: No such file or directory
wait "$!"; cat late.txt                        # hi
```

`$!` には最後の `>( )` の番号が入るので、続けて読むなら `wait "$!"` を挟みます。`tee` の例のようにパイプの中に書いた `>( )` は `$!` に入らないので、すぐには読まない処理に使います。

### shopt でグロブの働きを変える

> 「テスト以外の .ts を全階層から」「新しい順に 2 個を残す」を、find や ls なしで選ぶ。

`GLOBSORT` は Bash 5.3 からの機能です。ほかは 4.x でも動きます。

```bash
mkdir -p src/ui logs
touch src/{app,app.test}.ts src/ui/{button,button.test}.ts
for i in 1 2 3 4; do touch -d "2026-04-0$i" "logs/$i.log"; done

shopt -s globstar extglob nullglob
printf '%s\n' src/**/!(*.test).ts      # ** は全階層、!( ) は「これ以外」
# src/app.ts
# src/ui/button.ts

GLOBSORT=-mtime                        # 更新日時の新しい順に展開する
logs=(logs/*.log)
echo 消す: "${logs[@]:2}"              # 消す: logs/2.log logs/1.log
```

グロブをファイル名に展開するのは、`rm` や `ls` ではなくシェルです。コマンドには一致したファイル名が 1 つずつ引数として届くので、空白や改行を含む名前も壊れません。`ls -t` の出力を切り分ける方法では、ここが崩れます。

Bash 5.2 以前では `GLOBSORT` がただの変数になり、エラーも出ずに名前順のままです。上の例なら、いちばん新しい `logs/3.log` と `logs/4.log` が消す側に入ります。

一致するものがないときの動きも `shopt` で変わります。

```bash
shopt -u nullglob; ls *.bak            # ls: cannot access '*.bak': No such file or directory
shopt -s nullglob; ls *.bak            # logs  src（すべて表示される）
shopt -s failglob; ls *.bak            # no match: *.bak
```

初期状態では、パターンの文字がそのまま渡ります。`nullglob` は何も渡さないので、配列や `for` には向きますが、`ls` は「引数なし」と受け取ってすべてを表示します。`failglob` は、コマンドを実行せずにエラーにします。

### set -e をすり抜ける失敗

> 失敗したら止まるはずのスクリプトが、どこで止まらずに進むかを知っておく。

```bash
set -e
build() { false; echo "build は続いた"; }
if build; then echo "成功と判定"; fi
# build は続いた
# 成功と判定

version() { local v=$(cat VERSION 2> /dev/null); echo "version=[$v]"; }
version                              # version=[]

list=$(false; echo "置換の中も続いた")
echo "$list"                         # 置換の中も続いた

n=0
(( n++ ))                            # 失敗していないのに、ここで終わる
echo "ここまで来ない"
```

`if`、`&&`、`||` の条件として呼んだ関数は、中身の全部で `-e` が無効になります。`local v=$(…)` は、`local` 自身が成功するので失敗が隠れます。`$( )` の中には `-e` が引き継がれません。逆に `(( n++ ))` は、式の値が 0 だと「失敗」を返すので、数え始めの 1 回で止まります。

すり抜けを減らして、止まった場所も表示する書き出しは次の形です。

```bash
set -Eeuo pipefail                   # -E は、関数の中でも ERR トラップを動かす
shopt -s inherit_errexit             # $( ) の中にも -e を引き継ぐ
trap 'echo "失敗: ${BASH_SOURCE[0]}:$LINENO: $BASH_COMMAND" >&2' ERR

n=0
n=$(( n + 1 ))
version() { local v; v=$(cat VERSION); echo "$v"; }   # 宣言と代入を分ける
version
# cat: VERSION: No such file or directory
# 失敗: main.sh:7: cat VERSION
# 失敗: main.sh:7: v=$(cat VERSION)
```

`if build; then` の問題は、この書き出しでも残ります。関数の中で止まってほしい行には `|| return 1` を付けます。

### 関数ごと SSH の先へ送る

> サーバーに何も置かずに、手元で書いた関数を引数付きで実行する。

```bash
disk_report() {
  local label=$1 limit=$2 used mount
  df --output=pcent,target / | tail -n +2 | while read -r used mount; do
    (( ${used%\%} >= limit )) && echo "$label: $mount が $used"
  done
}

label="it's web1"
echo "${label@Q}"                      # 'it'\''s web1'
ssh web1 "$(declare -f disk_report); disk_report ${label@Q} 70"
# it's web1: / が 75%
ssh web1 "$(declare -f disk_report); disk_report '$label' 70"
# bash: -c: line 7: unexpected EOF while looking for matching `''
```

`declare -f 名前` は、関数の定義をソースコードとして出力します。`ssh` は受け取った文字列を相手のシェルに渡すだけなので、定義と呼び出しをつないで送れば、相手側で関数が作られて動きます。

文字列は相手のシェルでもう一度解釈されます。`${label@Q}` は、解釈されたあとで元の値に戻るように引用符を付ける書き方です。自分で `'$label'` と囲むと、値の中の `'` で崩れます。配列も `declare -p` で同じように送れます。相手のログインシェルが Bash でないときは、`{ declare -f disk_report; echo "disk_report web1 70"; } | ssh web1 bash` と、標準入力から Bash へ渡します。

送り先が同じマシンの子プロセスなら、`export -f` で足ります。

```bash
size() { printf '%s: %d 文字\n' "$1" "${#1}"; }
export -f size
printf '%s\0' "a b" "c'd" | xargs -0 -n 1 bash -c 'size "$1"' _
# a b: 3 文字
# c'd: 3 文字
```

### 自作の関数に Tab 補完を付ける

> 選べる環境名やファイルを、Tab キーで出せるコマンドにする。

次の内容を `~/.bashrc` から `source` で読み込みます。

```bash
deploy() { echo "deploy $*"; }

_deploy() {
  local cur=${COMP_WORDS[COMP_CWORD]} prev=${COMP_WORDS[COMP_CWORD - 1]} words w
  case $prev in
    deploy) words=(--env) ;;
    --env)  words=(staging production) ;;
    *)      words=(releases/*.tgz)                  # その場にあるファイルから作る
            words=("${words[@]#releases/}") ;;
  esac
  COMPREPLY=()
  for w in "${words[@]}"; do
    [[ $w == "$cur"* ]] && COMPREPLY+=("$w")        # cur で始まるものだけ残す
  done
}
complete -F _deploy deploy
```

```text
$ deploy --e[Tab]
$ deploy --env p[Tab]
$ deploy --env production 2026-0[Tab][Tab]
2026-04-01.tgz  2026-04-08.tgz  2026-05-02.tgz
```

Tab を押すと、Bash は登録された関数を今のシェルの中で呼びます。入力中の単語は配列 `COMP_WORDS`、カーソルのある単語の番号は `COMP_CWORD` に入っています。関数が配列 `COMPREPLY` に候補を入れると、1 つなら確定し、2 つ以上なら一覧になります。

候補は普通のコマンドで作れるので、`git branch` や `docker ps` の結果も出せます。押すたびに動くため、時間のかかる通信は入れません。

よく見かける `compgen -W "$words" -- "$cur"` は、渡した文字列をもう一度展開します。ファイル名やブランチ名に `$(…)` が入っていると、Tab を押しただけで実行されます。自分で決めていない候補は、上のようにループで選びます。

## 小さな実装例

### コンテナのエントリポイント

> 秘密の値を用意し、データベースを待ってから、アプリ本体に入れ替わる。

コンテナの起動時に、環境変数とデータベースの準備を整えてからアプリを始めるスクリプトです。`entrypoint.sh` として保存し、Dockerfile の `ENTRYPOINT` に指定します。

```bash
#!/usr/bin/env bash
set -euo pipefail

read_secret() {                            # DB_PASSWORD_FILE があれば、中身を DB_PASSWORD に入れる
  local name=$1 file_var=${1}_FILE
  if [[ -n ${!file_var-} ]]; then          # file_var に入っている名前の変数を読む
    export "$name=$(< "${!file_var}")"
    unset "$file_var"
  fi
  [[ -n ${!name-} ]] || { echo "$name か ${name}_FILE が必要です" >&2; exit 1; }
}

wait_for() {
  local host=$1 port=$2 i
  for (( i = 1; i <= ${WAIT_SECONDS:-30}; i++ )); do
    if (exec 3<> "/dev/tcp/$host/$port") 2> /dev/null; then
      echo "$host:$port につながりました（$i 回目）"
      return
    fi
    sleep 1
  done
  echo "$host:$port につながりません" >&2
  return 1
}

read_secret DB_PASSWORD
wait_for "${DB_HOST:-db}" "${DB_PORT:-5432}"

if [[ ${1-} == -* ]]; then                 # オプションだけ渡されたら、既定のコマンドに足す
  set -- node server.js "$@"
fi
exec "$@"
```

Docker がなくても、待ち受けるサーバーを 2 秒遅れて立てれば試せます。

```sh
echo 's3cret pw' > db_password.txt
(sleep 2; exec python3 -m http.server 5433 --bind 127.0.0.1 > /dev/null 2>&1) &
export DB_PASSWORD_FILE=db_password.txt DB_HOST=127.0.0.1 DB_PORT=5433
bash entrypoint.sh bash -c 'echo "DB_PASSWORD=$DB_PASSWORD"'
```

```text
127.0.0.1:5433 につながりました（4 回目）
DB_PASSWORD=s3cret pw
```

`/dev/tcp/ホスト/ポート` という名前へのリダイレクトは、Bash が TCP の接続に読み替えます。実際にそのファイルがあるわけではなく、`nc` などを入れていない小さなイメージでも使えます。Alpine の `sh` にはない機能なので、`bash` を入れておきます。

最後の `exec "$@"` は、シェルのプロセスをアプリに入れ替えます。`exec` を付けないと、`docker stop` の合図（SIGTERM）は Bash に届くだけで、アプリに伝わりません。

### 失敗したら元に戻るデプロイ

> 展開、切り替え、動作確認のどこで失敗しても、前の版を公開し続ける。

アーカイブを日時の名前のフォルダーに展開し、`current` というリンクの行き先を切り替えて公開するスクリプトです。切り替えたあと、アーカイブに入れておいた `check.sh` で動作を確かめます。`deploy.sh` として保存します（GNU coreutils と `flock` が必要です）。

```bash
#!/usr/bin/env bash
set -Eeuo pipefail                         # -E は、関数の中の失敗でも ERR トラップを動かす
archive=$1 root=$2 keep=3

exec {lock}> "$root/.lock"                 # 空いている番号で開き、番号を変数 lock に入れる
flock --nonblock "$lock" || { echo "別のデプロイが動いています" >&2; exit 1; }

release=$root/releases/$(date +%Y%m%d-%H%M%S-%N)    # %N はナノ秒
previous=$(readlink "$root/current" || true)

switch_to() {                              # 新しいリンクを作ってから、名前の変更 1 回で置き換える
  ln -sfn "$1" "$root/current.tmp"
  mv -T "$root/current.tmp" "$root/current"
}

rollback() {
  echo "失敗したコマンド: $BASH_COMMAND" >&2
  if [[ -n $previous ]]; then switch_to "$previous"; else rm -f "$root/current"; fi
  rm -rf "$release"
}
mkdir -p "$root/releases"
mkdir "$release"                           # 同じ名前があればここで止まり、何も消さない
trap rollback ERR                          # これより後で失敗したら、元に戻してから止まる
tar -xzf "$archive" -C "$release"
switch_to "releases/${release##*/}"
bash "$root/current/check.sh"

releases=("$root"/releases/*)              # 名前順なので、先頭が一番古い
if (( ${#releases[@]} > keep )); then
  rm -rf "${releases[@]:0:${#releases[@]} - keep}"
fi
echo "公開中: ${release##*/}"
```

試すためのアーカイブを 2 つ作ります。`v2.tgz` は、`check.sh` が失敗する中身にします。

```sh
mkdir -p v1 v2 www
cat > v1/check.sh <<'END'
grep -q '</h1>' "$(dirname "$0")/index.html" && exit 0
echo "check: index.html がおかしい" >&2
exit 1
END
cp v1/check.sh v2/
echo '<h1>v1</h1>' > v1/index.html
echo '<h1>v2' > v2/index.html                 # 閉じタグがない
tar -czf v1.tgz -C v1 .
tar -czf v2.tgz -C v2 .
```

`v1.tgz` のあとに `v2.tgz` を公開すると、次のようになります。

```sh
bash deploy.sh v1.tgz www
bash deploy.sh v2.tgz www
readlink www/current
```

```text
公開中: 20261225-030331-418205377
check: index.html がおかしい
失敗したコマンド: bash "$root/current/check.sh"
releases/20261225-030331-418205377
```

展開は `tar`、リンクは `ln`、排他は `flock` と、作業はどれも既存のコマンドです。Bash が受け持つのは、順番と失敗したときの行き先です。`trap … ERR` を 1 行置くと、`tar` が壊れたファイルで失敗したときも同じ `rollback` に入ります。

`exec {lock}>` で開いたファイルはスクリプトが終わるまで開いたままで、ロックも同時に外れます。途中で強制終了しても、ロックが残りません。

### コマンドを並べて走らせる道具

> どれかが終わるたびに次を始め、失敗したコマンドのログだけを表示する。

引数に渡したコマンドを、同時に `MAX` 個まで走らせるスクリプトです。`par.sh` として保存します（`wait -n -p` を使うので Bash 5.1 以降）。

```bash
#!/usr/bin/env bash
set -uo pipefail
max=${MAX:-4} failed=0
logs=$(mktemp -d)
trap 'rm -rf "$logs"' EXIT
declare -A cmds=() started=()              # どちらも PID がキー

reap() {                                   # どれか 1 つが終わるのを待って、結果を書く
  local pid status=0 ms
  wait -n -p pid || status=$?
  ms=$(( (${EPOCHREALTIME/./} - started[$pid]) / 1000 ))
  if (( status == 0 )); then
    printf 'ok   %5d ms  %s\n' "$ms" "${cmds[$pid]}"
  else
    printf 'FAIL %5d ms  %s（終了ステータス %d）\n' "$ms" "${cmds[$pid]}" "$status"
    sed 's/^/     | /' "$logs/$pid"
    failed=1
  fi
  unset "cmds[$pid]"
}

for cmd in "$@"; do
  if (( ${#cmds[@]} >= max )); then reap; fi
  { exec bash -c "$cmd" > "$logs/$BASHPID" 2>&1; } &
  cmds[$!]=$cmd started[$!]=${EPOCHREALTIME/./}
done
while (( ${#cmds[@]} )); do reap; done
exit "$failed"
```

```sh
MAX=2 bash par.sh 'sleep 0.8; echo lint' 'sleep 0.3; echo "2 failed" >&2; exit 3' \
  'sleep 0.4' 'grep -c root /etc/passwd'
```

```text
FAIL   316 ms  sleep 0.3; echo "2 failed" >&2; exit 3（終了ステータス 3）
     | 2 failed
ok     414 ms  sleep 0.4
ok      10 ms  grep -c root /etc/passwd
ok     810 ms  sleep 0.8; echo lint
```

`wait -n` は、裏で動いているもののうち最初に終わった 1 つを待ち、その終了ステータスを返します。`-p pid` で、どれが終わったかも分かります。合計で約 1.5 秒かかる 4 本が、0.8 秒で終わりました。

`EPOCHREALTIME` は、`1782345678.123456` のように現在の時刻をマイクロ秒まで返す変数です。Bash の計算は整数だけなので、小数点を消して引き算しています。`declare -A cmds` と `=()` なしで宣言すると、`set -u` のもとでは `${#cmds[@]}` が `cmds: unbound variable` になります。

## ライブラリと組み合わせる

### curl と jq で API を最後まで読む

> ページに分かれた JSON を順に取得し、並べ替えのできる表に直す。

```sh
brew install jq          # Debian / Ubuntu は sudo apt install jq curl
```

npm のパッケージ検索 API から `shellcheck` というキーワードの付いたものをすべて取り、ダウンロード数の多い 3 件を表示します。

```bash
#!/usr/bin/env bash
set -euo pipefail
api=https://registry.npmjs.org/-/v1/search
size=10 from=0 total=1

while (( from < total )); do
  page=$(curl --silent --show-error --fail-with-body --retry 3 --get "$api" \
    --data-urlencode "text=keywords:shellcheck" --data "size=$size&from=$from")
  total=$(jq '.total' <<< "$page")
  jq -r '.objects[] | [.package.name, .package.version, .downloads.weekly] | @tsv' <<< "$page"
  (( from += size ))
done > packages.tsv

echo "$(wc -l < packages.tsv) 件"
sort -t$'\t' -k3,3nr packages.tsv | head -n 3 |
  while IFS=$'\t' read -r name version weekly; do
    printf '%-18s %-7s %7d 回/週\n' "$name" "$version" "$weekly"
  done
```

2026 年 12 月に実行した結果です。

```text
29 件
shellcheck         4.1.0     76710 回/週
@trunkio/launcher  1.3.4     38568 回/週
@kjanat/actionlint 1.17.1    26731 回/週
```

Bash には JSON を読む機能がありません。jq が JSON を「1 行 1 件、タブ区切り」に直し、そこから先は `sort` や `read` が扱います。`curl` は 404 や 500 でも終了ステータス 0 を返すので、`--fail-with-body` を付けて `set -e` で止まるようにします。

JSON を作る側も jq に任せます。文字列の中に変数を埋め込むと、値に `"` が入ったときに壊れます。

```bash
title='「"最高"」の設定'
echo "{\"title\": \"$title\"}" | jq -c .
# jq: parse error: Invalid numeric literal at line 1, column 22
jq -nc --arg title "$title" --argjson stars 5 '{title: $title, stars: $stars}'
# {"title":"「\"最高\"」の設定","stars":5}

IFS=$'\t' read -r name note date < <(jq -nr '["vite", "", "2026-04-01"] | @tsv')
echo "note=[$note] date=[$date]"      # note=[2026-04-01] date=[]
```

最後の例は、空の列が消えて 1 つずれています。`read` は、タブと空白が続くと 1 つの区切りとみなすためです。空になりうる列があるときは、空白ではない文字で区切ります。jq の `join("\u001f")` と `IFS=$'\x1f'` を組にすると、`note=[]` のまま読めます。

### fzf で選んだ値をコマンドに渡す

> 一覧から絞り込んで選ぶ画面を、どんなコマンドの途中にも挟める。

```sh
brew install fzf          # --accept-nth は 0.60 以降
```

```bash
fbr() {                                # ブランチを選んで切り替える
  local branch
  branch=$(git for-each-ref refs/heads --sort=-committerdate \
      --format='%(refname:short)%09%(subject)' |
    fzf --delimiter='\t' --accept-nth=1 --preview='git log --oneline -n 5 {1}') || return
  git switch "$branch"
}
```

```text
$ fbr
（一覧で log と打って Enter）
Switched to branch 'fix/login'
```

fzf は、候補を標準入力から読み、画面は端末へ直接描き、選んだ行だけを標準出力に出します。そのため `$( )` の中に置けて、前後のコマンドは普通のパイプのままです。Esc で閉じると 130 を返すので、`|| return` で何もせずに抜けます。Bash だけで書くなら `select` 文がありますが、番号を打つ方式で、絞り込みもプレビューもありません。

`bind -x` を使うと、キーを押したときに関数を動かし、入力中の行を書き換えられます。

```bash
insert_branch() {
  local b
  b=$(git branch --format='%(refname:short)' | fzf --height=40%) || return
  READLINE_LINE=${READLINE_LINE:0:READLINE_POINT}$b${READLINE_LINE:READLINE_POINT}
  (( READLINE_POINT += ${#b} ))
}
bind -x '"\C-g": insert_branch'        # git merge と打ってから Ctrl+G で、ブランチ名が入る
```

`READLINE_LINE` は入力中の行、`READLINE_POINT` はカーソルの位置です。どちらの関数も `~/.bashrc` に書きます。履歴の検索（Ctrl+R）を fzf に替えるだけなら、`eval "$(fzf --bash)"` の 1 行で済みます。

### Bats で偽の curl に差し替えてテストする

> 通信もサーバーも使わずに、「つながらないとき」の動きまで確かめる。

```sh
npm install -D bats       # または brew install bats-core
```

```bash
#!/usr/bin/env bash
# health.sh
set -euo pipefail
url=$1
code=$(curl --silent --output /dev/null --write-out '%{http_code}' "$url") || code=000

if [[ $code != 2* ]]; then
  echo "NG $code $url" >&2
  exit 1
fi
echo "OK $code $url"
```

```bash
# health.bats
bats_require_minimum_version 1.5.0
url=https://example.com/

@test "204 も成功とみなす" {
  curl() { echo 204; }
  export -f curl                          # health.sh の中の curl も、この関数になる
  run -0 bash health.sh "$url"
  [ "$output" = "OK 204 $url" ]
}

@test "つながらないときは 000 と書いて失敗する" {
  curl() { return 7; }
  export -f curl
  run -1 --separate-stderr bash health.sh "$url"
  [ "$stderr" = "NG 000 $url" ]
  [ -z "$output" ]
}
```

```sh
npx bats health.bats
```

`@test` の中身は、`set -e` のもとで動く普通の Bash です。どれかのコマンドが 0 以外を返すと、その行を示して失敗になります。`run -1` は、コマンドを実行して終了ステータスが 1 であることを確かめ、出力を `$output` に入れます。

Bash は、コマンドを探すときに関数を先に見ます。`export -f` した関数は子プロセスの Bash にも渡るので、`health.sh` を 1 文字も変えずに `curl` だけを偽物にできます。`/usr/bin/curl` のように絶対パスで呼んでいるスクリプトには効きません。

否定の `!` は、`set -e` の対象から外れます。

```bash
@test "! は失敗にならない" {
  ! true                                  # 失敗のはずが、素通りする
  echo "ここまで来る"
}
# ok 1 ! は失敗にならない
```

「失敗すること」を確かめるときは、`run ! コマンド` と書きます。

### GitHub Actions で手順と検査を動かす

> ワークフローの `run` を Bash のスクリプトとして書き、同じ場所で ShellCheck も通す。

[GitHub Actions](/entries/github-actions/) の `run` の中身は、シェルに渡されます。Linux のランナー `ubuntu-latest`（2026 年 12 月は Ubuntu 26.04）には、Bash 5.3 と [ShellCheck](/entries/shellcheck/) が最初から入っています。

```yaml
name: scripts
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    defaults:
      run:
        shell: bash                      # 書かないと pipefail が付かない
    steps:
      - uses: actions/checkout@v7
      - run: git ls-files -z '*.sh' | xargs -0 shellcheck
      - id: app
        run: echo "version=$(< VERSION)" >> "$GITHUB_OUTPUT"
      - env:
          TITLE: ${{ github.event.pull_request.title }}
          VERSION: ${{ steps.app.outputs.version }}
        run: |
          printf '### %s\n対象は v%s\n' "$TITLE" "$VERSION" >> "$GITHUB_STEP_SUMMARY"
```

手順ごとに別のシェルが起動するので、変数は次の手順に残りません。`$GITHUB_OUTPUT` や `$GITHUB_STEP_SUMMARY` は書き込み先のファイル名で、`名前=値` の行を足すと、後ろの手順が読めます。

`shell` を省くと `bash -e`、`shell: bash` と書くと `bash --noprofile --norc -eo pipefail` で動きます。パイプの途中で失敗したときの結果が変わります。

```sh
printf '%s\n' 'grep -c TODO no-such.txt | sort' 'echo "続いた"' > step.sh
bash -e step.sh                               # 続いた（grep の失敗に気づかない）
bash --noprofile --norc -eo pipefail step.sh  # grep のエラーで止まる
```

`${{ }}` は、Bash が読む前に文字として埋め込まれます。プルリクエストの題名を `run` に直接書くと、題名に入れた `$(…)` が実行されてしまいます。上のように `env` を通せば、Bash はただの変数の値として扱います。[actionlint](/entries/actionlint/) は、この書き方を `"github.event.pull_request.title" is potentially untrusted` と指摘します。
