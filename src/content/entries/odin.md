---
name:
  en: Odin
aliases:
  - odin-lang
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:odin/odin-original.svg
summary:
  ja: Ginger Bill氏が開発した、Cの代替を目指すシンプルな手続き型のシステムプログラミング言語。暗黙のcontextで渡すアロケーター、配列プログラミング、SOAデータ型などデータ指向の設計が特徴で、ゲームやEmberGenなどのVFXツールの開発に使われる。Raylib・SDL・Vulkanなどのバインディングを同梱し、毎月dev-YYYY-MM形式でリリースされ、2026年11月版でAndroidがターゲットに加わった。
  en: A data-oriented systems language designed as a pragmatic alternative to C.
useCases:
  - Cの代替になるシンプルなシステム言語でゲームやツールを作りたいとき
  - アロケーターを明示して、データ指向の高速なコードを書きたいとき
  - Raylib・SDL・Vulkanをそのまま使って開発したいとき
links:
  website: https://odin-lang.org/
  repo: https://github.com/odin-lang/Odin
  docs: https://odin-lang.org/docs/overview/
sources:
  github: odin-lang/Odin
platforms:
  - linux
  - macos
  - windows
languages:
  - odin
relations:
  alternatives:
    - c
---

### インストールと確認

リリース版のアーカイブを展開して PATH を通したあと、バージョンと環境を確認

```sh
odin version
odin report
```

### 実行とビルド

カレントディレクトリのパッケージを実行・ビルド

```sh
odin run .
odin build . -o:speed -out:app
```

デバッグ情報付きでビルドし、アドレスサニタイザーを有効にする

```sh
odin build . -debug -sanitize:address
```

型チェックと静的検査だけ行う

```sh
odin check . -vet -strict-style
```

テストを実行（@(test) を付けたプロシージャ）

```sh
odin test .
```

### 別の OS・ターゲット向けにビルド

WebAssembly や別 OS 向けのオブジェクトを出力

```sh
odin build . -target:js_wasm32
odin build . -target:windows_amd64 -build-mode:obj
```
