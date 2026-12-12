---
name:
  en: Bash
aliases:
  - Bourne Again Shell
  - シェルスクリプト
  - shell script
category:
  main: languages
  sub: language
tags:
  - oss
  - cli
icon: devicon:bash/bash-original.svg
summary:
  ja: GNU プロジェクトのシェルで、多くの Linux ディストリビューションで標準のコマンド実行環境。Bash で書くシェルスクリプトは、サーバー運用や CI、Docker のエントリポイントなど幅広い自動化に使われる。2025年7月の 5.3 では、サブシェルを作らずに出力を取り込むコマンド置換 ${ command; } が加わった。
  en: The GNU Bourne Again shell, the standard shell and scripting language on most Linux systems.
useCases:
  - サーバー運用やデプロイの定型作業をスクリプトで自動化したいとき
  - CIやDockerのエントリポイントで複数のコマンドをつなぎたいとき
  - コマンドを組み合わせた手軽なツールをすぐ作りたいとき
links:
  website: https://www.gnu.org/software/bash/
  repo: https://git.savannah.gnu.org/cgit/bash.git
  docs: https://www.gnu.org/software/bash/manual/
version: "5.3"
license: GPL-3.0-or-later
platforms:
  - linux
  - macos
  - windows
languages:
  - shell
relations:
  pairs:
    - shellcheck
    - shfmt
    - git
  alternatives:
    - powershell
    - python
---

### 実行とデバッグ

バージョン確認とスクリプトの実行

```sh
bash --version
bash script.sh
chmod +x script.sh && ./script.sh   # 先頭行 #!/usr/bin/env bash が必要
```

構文チェックと、実行するコマンドを 1 行ずつ表示するトレース

```sh
bash -n script.sh
bash -x script.sh
```

### 安全なスクリプトの書き出し

エラーで止まり、未定義の変数を検出し、パイプの途中の失敗も拾う

```bash
#!/usr/bin/env bash
set -euo pipefail
```

### 静的解析と整形

```sh
shellcheck script.sh      # よくある間違い（引用符の付け忘れなど）を指摘
shfmt -i 2 -w script.sh   # 2 スペースで整形して上書き
```

### 対話シェルの便利操作

```sh
history | tail -n 5       # 直近のコマンド履歴
!!                        # 直前のコマンドを再実行
sudo !!                   # 直前のコマンドを sudo 付きで再実行
cd -                      # 直前のディレクトリへ戻る
```

`Ctrl+R` で履歴を検索、`Ctrl+A` / `Ctrl+E` で行頭・行末へ移動できます。
