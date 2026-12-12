---
name:
  en: Prolog
aliases:
  - SWI-Prolog
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:prolog/prolog-original.svg
summary:
  ja: 事実と規則を書いておき、問い合わせに対して処理系が推論して答えを探す論理型プログラミング言語。1972年に生まれ、ISO規格がある。ルールエンジン、自然言語処理、型検査器やパズルの探索などに使われ、処理系はオープンソースのSWI-Prologが広く使われている（2026年に安定版11.0系が出た）。
  en: A logic programming language based on facts, rules and queries, widely used via SWI-Prolog.
useCases:
  - 事実と規則を書いて、推論で答えを探すルールエンジンを作りたいとき
  - パズルやスケジューリングなど制約を満たす解を探したいとき
  - 自然言語処理や型検査器を宣言的に書きたいとき
links:
  website: https://www.swi-prolog.org/
  repo: https://github.com/SWI-Prolog/swipl-devel
  docs: https://www.swi-prolog.org/pldoc/doc_for?object=manual
platforms:
  - linux
  - macos
  - windows
languages:
  - prolog
relations:
  pairs:
    - python
---

### SWI-Prolog の起動

バージョン確認と対話環境の起動（`halt.` で終了）

```sh
swipl --version
swipl
swipl family.pl      # ファイルを読み込んで起動
```

対話環境での操作（問い合わせは `.` で終える。答えが複数あるときは `;` で次へ）

```prolog
?- [family].           % family.pl を読み込む
?- make.               % 変更したファイルを再読み込み
?- help(append).       % 述語のドキュメント
?- listing(parent).    % 定義を表示
```

### スクリプトとして実行

`main` を実行して終了する

```sh
swipl -g main -t halt app.pl
```

ファイルに `:- initialization(main, main).` と書いておけば、`swipl app.pl` だけで `main` が動いて終了する。保存状態（実行ファイル）も作れる。

```sh
swipl app.pl
swipl -o app -c app.pl
./app
```

### パック（ライブラリ）の導入

```prolog
?- pack_list(json).        % パックを検索
?- pack_install(func).     % パックを入れる
?- use_module(library(http/json)).  % 標準ライブラリの読み込み
```
