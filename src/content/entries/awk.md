---
name:
  en: AWK
aliases:
  - awk
  - gawk
  - GNU Awk
  - mawk
category:
  main: languages
  sub: language
tags:
  - oss
  - cli
icon: devicon:awk/awk-original.svg
summary:
  ja: 1977年にベル研究所の Aho・Weinberger・Kernighan の 3 氏が作った、テキストを行と列（フィールド）単位で処理する小さな言語。POSIX で標準化されていて Linux や macOS にほぼ必ず入っており、ログや CSV の集計、シェルスクリプトの中のデータ加工に今も使われる。主な実装の GNU Awk（gawk）は、2026年2月の 5.4 で正規表現エンジンが新しい MinRX に置き換わった。
  en: Pattern-directed text processing language for scanning and aggregating line-oriented data.
useCases:
  - ログやCSVを列ごとに集計・抽出するワンライナーを書きたいとき
  - シェルスクリプトの中でテキストを手早く加工したいとき
  - 余計なツールを入れずにどのLinuxでも動くデータ整形をしたいとき
links:
  website: https://www.gnu.org/software/gawk/
  repo: https://git.savannah.gnu.org/cgit/gawk.git
  docs: https://www.gnu.org/software/gawk/manual/
version: 5.4.2
license: GPL-3.0-or-later
platforms:
  - linux
  - macos
  - windows
languages:
  - awk
relations:
  pairs:
    - bash
  alternatives:
    - perl
---

### 実行の基本

```sh
awk '{ print $1 }' access.log              # 各行の 1 列目
awk -F, '{ print $2 }' data.csv            # 区切り文字を , にする
awk -v limit=100 '$3 > limit' data.txt     # シェルから変数を渡す
awk -f report.awk data.txt                 # スクリプトファイルを実行
```

### 実装とバージョンの確認

```sh
awk --version 2>/dev/null || awk -W version   # gawk / mawk の確認
gawk --version                                # GNU Awk
```

macOS の `/usr/bin/awk` は BWK awk（The One True Awk）です。gawk は `brew install gawk` で入ります。

### 定番のワンライナー

```sh
awk 'END { print NR }' file.txt                    # 行数
awk '{ s += $NF } END { print s }' file.txt        # 最終列の合計
awk '!seen[$0]++' file.txt                         # 順序を保ったまま重複行を削除
awk 'NR >= 10 && NR <= 20' file.txt                # 10〜20 行目
awk '{ c[$1]++ } END { for (k in c) print c[k], k }' access.log | sort -rn   # 1 列目ごとの件数
```
