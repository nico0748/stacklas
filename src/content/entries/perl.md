---
name:
  en: Perl
aliases:
  - Perl 5
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:perl/perl-original.svg
summary:
  ja: 1987年に Larry Wall 氏が公開した、テキスト処理に強いスクリプト言語。正規表現を言語に組み込んでおり、ログ解析やシステム管理、OpenSSL のビルドスクリプトなどインフラの裏側で今も使われている。毎年初夏に安定版が出て、2026年の 5.44 ではサブルーチンシグネチャの名前付き引数が実験的に入った。
  en: Mature scripting language known for text processing and built-in regular expressions.
useCases:
  - ログ解析やテキスト整形を正規表現で素早く書きたいとき
  - システム管理用の古くからあるスクリプトを保守したいとき
  - ビルドスクリプトなどインフラの裏側の処理を書きたいとき
links:
  website: https://www.perl.org/
  repo: https://github.com/Perl/perl5
  docs: https://perldoc.perl.org/
sources:
  github: Perl/perl5
  endoflife: perl
  versionFrom: endoflife
license: Artistic-1.0-Perl OR GPL-1.0-or-later
platforms:
  - linux
  - macos
  - windows
languages:
  - perl
relations:
  alternatives:
    - python
    - ruby
---

### 実行とワンライナー

バージョン確認とスクリプトの実行（警告付き）

```sh
perl -v
perl -w script.pl
perl -c script.pl      # 構文チェックだけ
```

grep / sed の代わりに使うワンライナー

```sh
perl -ne 'print if /ERROR/' app.log                 # 一致した行を表示
perl -lane 'print $F[0]' access.log                 # 空白区切りの 1 列目
perl -pi.bak -e 's/http:/https:/g' *.html           # その場で置換（.bak を残す）
```

### CPAN モジュールの導入

cpanm（App::cpanminus）でモジュールを入れる

```sh
cpanm Mojolicious
cpanm --installdeps .        # cpanfile の依存をまとめて入れる
```

プロジェクトごとに依存を固定する Carton

```sh
carton install
carton exec perl app.pl
```

### perldoc でドキュメントを引く

```sh
perldoc -f split          # 組み込み関数の説明
perldoc -v '$_'           # 特殊変数の説明
perldoc List::Util        # モジュールのドキュメント
perldoc perlre            # 正規表現のマニュアル
```
