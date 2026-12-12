---
name:
  en: Smalltalk
aliases:
  - Pharo
  - Squeak
  - Smalltalk-80
category:
  main: languages
  sub: language
tags:
  - oss
summary:
  ja: 1970 年代に Xerox PARC のアラン・ケイらが開発した、純粋なオブジェクト指向言語の元祖。すべてがオブジェクトで if やループもメッセージ送信で表し、動いているシステムをその場で書き換えながら開発するライブ環境が特徴。MVC・SUnit・リファクタリングツールなど現代の開発手法の源流でもある。現在の主要な実装はオープンソースの Pharo で、2026年10月の Pharo 14 で RISC-V 向け JIT や新しい開発ツールが加わった。
  en: A pure object-oriented, message-passing language with a live, image-based environment; Pharo is its main modern implementation.
useCases:
  - 動いているシステムの中身を見ながら直して開発したいとき
  - すべてがオブジェクトの純粋なオブジェクト指向を学びたいとき
  - PharoなどでGUIのある探索的なツールを作りたいとき
links:
  website: https://pharo.org/
  repo: https://github.com/pharo-project/pharo
  docs: https://pharo.org/documentation
sources:
  github: pharo-project/pharo
  versionFrom: none
version: Pharo 14
platforms:
  - linux
  - macos
  - windows
languages:
  - smalltalk
relations:
  alternatives:
    - ruby
---

### Pharo の入手と起動

GUI の Pharo Launcher でイメージを作るのが基本。コマンドラインで最新の安定版を取得する方法もある

```sh
curl -L https://get.pharo.org | bash   # Pharo.image と VM を取得
./pharo-ui Pharo.image                 # IDE を起動
```

### コマンドラインで使う

```sh
./pharo Pharo.image eval "(1 to: 10) inject: 0 into: [:a :b | a + b]"
./pharo Pharo.image st --quit script.st
./pharo Pharo.image metacello install github://svenvc/NeoJSON/repository NeoJSON
./pharo Pharo.image test --junit-xml-output "MyApp.*"
```

### よく使うショートカット

```text
Ctrl+D        Do it（選んだコードを実行）
Ctrl+P        Print it（結果をその場に表示）
Ctrl+I        Inspect it（結果のオブジェクトを調べる）
Ctrl+B        選んだクラスをブラウザで開く
Ctrl+M / N    実装しているメソッド / 呼び出している箇所の一覧
Ctrl+O, W     Playground を開く
Ctrl+O, B     システムブラウザを開く
```

macOS では Ctrl の代わりに Cmd を使う。
