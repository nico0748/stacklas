---
name:
  en: ShellCheck
aliases:
  - shellcheck
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: sh/bashスクリプトの静的解析ツール。クォート漏れや移植性の問題などをSCコード付きで指摘する。Haskell製、GPL-3.0ライセンス。
  en: A static analysis tool for shell scripts.
useCases:
  - シェルスクリプトのクォート漏れなどのバグを見つけたいとき
  - sh と bash の移植性の問題を事前に確認したいとき
  - CI でデプロイスクリプトを自動検査したいとき
links:
  website: https://www.shellcheck.net/
  repo: https://github.com/koalaman/shellcheck
  docs: https://www.shellcheck.net/wiki/
sources:
  github: koalaman/shellcheck
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - shell
relations:
  pairs:
    - pre-commit
---

### よく使うコマンド

スクリプトを検査

```sh
shellcheck script.sh
```

source 先のファイルもたどる

```sh
shellcheck -x script.sh
```

修正案を diff で出力して適用

```sh
shellcheck -f diff script.sh | git apply
```

### 警告の抑制

次の行だけ SC2086 を無視

```sh
# shellcheck disable=SC2086
echo $UNQUOTED
```
