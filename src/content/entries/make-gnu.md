---
name:
  en: GNU Make
aliases:
  - Makefile
  - gmake
category:
  main: devtools
  sub: task-runner
tags:
  - oss
  - cli
icon: si:gnu
summary:
  ja: Makefileに書いたルール（ターゲット・依存・コマンド）に従い、更新が必要なものだけをビルドする古典的なビルドツール。タスクランナーとしても広く使われる。レシピ行はタブでインデントする必要がある。ライセンスはGPL-3.0以降。
  en: A tool which controls the generation of executables and other non-source files of a program from the program's source files.
useCases:
  - C言語のプロジェクトで変更があったファイルだけを再ビルドしたいとき
  - Linux環境で追加ツールなしに定型コマンドをまとめたいとき
  - make testなどの定番コマンドでプロジェクトの操作を統一したいとき
links:
  website: https://www.gnu.org/software/make/
  docs: https://www.gnu.org/software/make/manual/
sources:
  versionFrom: none
license: GPL-3.0-or-later
platforms:
  - linux
  - macos
  - windows
languages:
  - c
---

### Makefile の例

レシピ行の先頭はタブ

```makefile
CC ?= cc
CFLAGS ?= -O2 -Wall

.PHONY: all clean test

all: app

app: main.o util.o
	$(CC) $(CFLAGS) -o $@ $^

%.o: %.c
	$(CC) $(CFLAGS) -c $<

test: app
	./app --self-test

clean:
	rm -f app *.o
```

### 実行

並列ビルド / 別ディレクトリで実行 / 変数を上書き

```sh
make -j8
make -C subdir
make CC=clang
```

実行せずにコマンドだけ表示（ドライラン）

```sh
make -n
```
