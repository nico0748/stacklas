---
name:
  en: Raku
aliases:
  - Perl 6
  - Rakudo
category:
  main: languages
  sub: language
tags:
  - oss
summary:
  ja: Perl 6 として開発され、2019年に改名した汎用スクリプト言語。漸進的型付け・多重ディスパッチ・遅延リスト・並行処理に加え、正規表現を発展させたグラマーで構文解析を言語の中で書けるのが特徴で、テキスト処理やツール作りに使われる。処理系 Rakudo は毎月リリースされ、次の言語版 6.e に向けて新しいコンパイラ基盤 RakuAST への移行が進んでいる。
  en: A gradually typed, multi-paradigm language from the Perl family, with built-in grammars and concurrency.
useCases:
  - グラマーを使って複雑なテキストの構文解析を書きたいとき
  - Perlの流れをくむ表現力の高い言語でツールを作りたいとき
  - 多重ディスパッチや並行処理を使った実験的なコードを書きたいとき
links:
  website: https://raku.org/
  repo: https://github.com/rakudo/rakudo
  docs: https://docs.raku.org/
sources:
  github: rakudo/rakudo
  versionFrom: github
license: Artistic-2.0
platforms:
  - linux
  - macos
  - windows
languages:
  - raku
relations:
  alternatives:
    - perl
    - ruby
    - python
---

### インストールと実行

Rakudo（処理系）とモジュール管理ツール zef を入れる（rakubrew はビルド済みの Rakudo を取得して切り替える）

```sh
brew install rakudo-star        # macOS（Rakudo + zef + 定番モジュール）
rakubrew download               # 最新の Rakudo を取得して有効にする
raku --version
```

スクリプトの実行・構文チェック・REPL

```sh
raku app.raku
raku -c app.raku     # 構文チェックだけ
raku                 # 対話モード
```

### ワンライナー

`-n` は 1 行ずつ `$_` に入れて実行、`-p` は実行後にその行を出力する

```sh
raku -ne '.say if /error/' app.log         # error を含む行を表示
raku -pe '.=uc' notes.txt                  # 大文字にして出力
raku -e 'say lines().elems' notes.txt      # 行数を数える
raku -e 'say [+] 1..100'                   # 5050
```

### zef でモジュール管理

モジュールの検索・インストール（公開モジュールは raku.land で探せる）

```sh
zef search JSON
zef install JSON::Fast
zef list --installed
zef upgrade JSON::Fast
```

`META6.json` を置いたプロジェクトで依存を入れてテストする

```sh
zef install --deps-only .
zef test .           # t/*.rakutest を実行
```

### よく使う書き方

型付きシグネチャ・多重ディスパッチ・メタ演算子

```raku
sub greet(Str $name, :$greeting = "こんにちは") { "$greeting、{$name}さん" }
multi fact(0) { 1 }
multi fact(Int $n) { $n * fact($n - 1) }

say greet("Alice", greeting => "やあ");   # やあ、Aliceさん
say fact(10);                             # 3628800
say [+] (1..10).grep(* %% 2);             # 30
say <a b c> Z~ 1..3;                      # (a1 b2 c3)
```
