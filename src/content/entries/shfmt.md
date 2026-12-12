---
name:
  en: shfmt
aliases:
  - mvdan/sh
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:bash/bash-original.svg
summary:
  ja: Go製のシェルスクリプトフォーマッタ（mvdan/shの一部）。POSIX sh・Bash・mkshを解析して整形し、.editorconfigのインデント設定にも従う。ShellCheckと組み合わせて使うのが定番。BSD-3-Clauseライセンス。
  en: A shell parser, formatter, and interpreter with bash support; includes shfmt.
useCases:
  - シェルスクリプトのインデントや書式を統一したいとき
  - ShellCheck と組み合わせてシェルの品質を揃えたいとき
  - .editorconfig の設定に合わせてシェルを整形したいとき
links:
  repo: https://github.com/mvdan/sh
  docs: https://github.com/mvdan/sh/blob/master/cmd/shfmt/shfmt.1.scd
sources:
  github: mvdan/sh
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - shell
relations:
  pairs:
    - shellcheck
---

### よく使うコマンド

インストール

```sh
go install mvdan.cc/sh/v3/cmd/shfmt@latest
```

整形が必要なファイルを表示しつつ上書き整形

```sh
shfmt -l -w .
```

差分だけ表示（CI 向け）

```sh
shfmt -d .
```

2 スペースインデント、case の中もインデント

```sh
shfmt -i 2 -ci -w script.sh
```

### .editorconfig で設定

```ini
[*.sh]
indent_style = space
indent_size = 2
switch_case_indent = true
```
