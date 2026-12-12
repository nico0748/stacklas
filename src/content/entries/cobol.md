---
name:
  en: COBOL
aliases:
  - GnuCOBOL
  - Enterprise COBOL
  - Common Business-Oriented Language
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:cobol/cobol-original.svg
summary:
  ja: 1959年に事務処理向けに作られた言語で、英語の文に近い構文と、誤差のない10進数計算・レコード単位のファイル処理が特徴。今も銀行・保険・官公庁のメインフレーム（IBM z/OSなど）で基幹システムを動かしており、オープンソースのGnuCOBOLでLinuxやWindowsでも開発できる。最新の規格はISO/IEC 1989:2023で、IBMのEnterprise COBOL 6.5などが現行の処理系。
  en: A business-oriented language still running core banking and government systems on mainframes.
useCases:
  - 銀行や保険のメインフレーム上の基幹システムを保守・改修したいとき
  - 誤差の出ない10進数計算で帳票や大量のレコード処理を書きたいとき
  - レガシーな業務システムの仕様を読み解いて移行したいとき
links:
  website: https://www.iso.org/standard/74527.html
  repo: https://sourceforge.net/projects/gnucobol/
  docs: https://www.ibm.com/support/pages/enterprise-cobol-zos-documentation-library
version: ISO/IEC 1989:2023
platforms:
  - linux
  - windows
  - macos
languages:
  - cobol
relations:
  pairs:
    - vscode
  alternatives:
    - java
---

### GnuCOBOL でコンパイル

バージョン確認と、実行ファイル・動的モジュールの作成

```sh
cobc --version
cobc -x hello.cob
cobc -m -o SUBPROG.so subprog.cob
```

自由形式で書いたソース・IBM 互換の方言を指定してコンパイル

```sh
cobc -x -free app.cob
cobc -x -std=ibm app.cob
```

コピー句（COPY 文で取り込むファイル）の場所を指定し、構文チェックだけ行う

```sh
cobc -x -I copybooks app.cob
cobc -fsyntax-only app.cob
```

### 実行とデバッグ

動的モジュールの検索パスを指定して実行

```sh
COB_LIBRARY_PATH=./modules ./app
```

実行時チェック（添字の範囲外など）とトレースを有効にしてコンパイル

```sh
cobc -x -debug -ftrace app.cob
COB_SET_TRACE=Y ./app
```
