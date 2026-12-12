---
name:
  en: Object Pascal
  ja: Pascal（Delphi / Free Pascal）
aliases:
  - Pascal
  - Delphi
  - Free Pascal
  - FPC
  - Lazarus
category:
  main: languages
  sub: language
tags:
  - oss
  - paid
icon: devicon:delphi/delphi-original.svg
summary:
  ja: Niklaus Wirth氏のPascalにオブジェクト指向を加えた言語。商用のDelphi（Embarcadero）とオープンソースのFree Pascal（IDEはLazarus）が主な処理系で、ネイティブコードを出力し、フォームデザイナーで画面を作るWindowsの業務アプリやPOS・医療・工場向けのソフトで長く使われている。DelphiはFireMonkeyでmacOS・iOS・Androidにも対応し、最新版は13 Florence系。Free Pascalの安定版は3.2.2で、3.2.4がリリース候補の段階。
  en: An object-oriented Pascal dialect implemented by Delphi and the open-source Free Pascal compiler.
useCases:
  - Delphiで作られたWindowsの業務アプリを保守・開発したいとき
  - Lazarusで画面を作るネイティブアプリをFree Pascalで作りたいとき
  - POSや医療・工場向けの既存システムを引き継ぎたいとき
links:
  website: https://www.freepascal.org/
  repo: https://gitlab.com/freepascal.org/fpc/source
  docs: https://www.freepascal.org/docs.html
version: FPC 3.2.2 / Delphi 13
license: GPL-2.0-or-later・修正 LGPL（Free Pascal）/ 商用（Delphi）
platforms:
  - windows
  - linux
  - macos
  - ios
  - android
languages:
  - pascal
relations:
  alternatives:
    - csharp
    - visual-basic
---

### Free Pascal でコンパイル

バージョン確認とコンパイル（実行ファイルはソースと同じ名前でできる）

```sh
fpc -iV
fpc hello.pas
./hello
```

Delphi 互換モード・最適化・ユニットの検索パスを指定

```sh
fpc -Mdelphi -O2 -Fu./units app.pas
```

範囲チェック・オーバーフロー検出・行番号付きのデバッグ情報を有効にする

```sh
fpc -Cr -Co -g -gl app.pas
```

### Lazarus のプロジェクト

GUI を開かずにプロジェクトをビルド

```sh
lazbuild myproject.lpi
lazbuild --build-mode=Release myproject.lpi
```

### Delphi のコマンドラインビルド

RAD Studio のコマンドプロンプト（rsvars.bat で環境変数を設定したもの）から MSBuild でビルド

```sh
msbuild MyApp.dproj /t:Build /p:Config=Release /p:Platform=Win64
```
