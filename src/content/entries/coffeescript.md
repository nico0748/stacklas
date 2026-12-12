---
name:
  en: CoffeeScript
aliases:
  - coffee
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:coffeescript/coffeescript-original.svg
summary:
  ja: JavaScript に変換して動かす、Ruby や Python の影響を受けた簡潔な構文の言語。インデントでブロックを書き、矢印関数・分割代入・クラスなど後の JavaScript（ES2015）に取り入れられた書き方を先取りした。いまは Rails や Atom 時代の既存コードの保守で使われることが多く、2022年の 2.7.0 以来となる 2.7.1 が 2026年10月に公開された。
  en: A little language that compiles into JavaScript, with a concise, indentation-based syntax.
useCases:
  - Railsなど既存のCoffeeScriptコードを保守したいとき
  - インデントで書く簡潔な構文でJavaScriptに変換したいとき
  - 昔のプロジェクトのコードをES2015以降へ書き換える前に読みたいとき
links:
  website: https://coffeescript.org/
  repo: https://github.com/jashkenas/coffeescript
  docs: https://coffeescript.org/#language
sources:
  github: jashkenas/coffeescript
  npm: coffeescript
  versionFrom: npm
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - coffeescript
relations:
  depends:
    - nodejs
  pairs:
    - npm
    - babel
  alternatives:
    - javascript
    - typescript
---

### インストールと実行

プロジェクトにコンパイラを入れて、`.coffee` をそのまま実行

```sh
npm install --save-dev coffeescript
npx coffee --version
npx coffee app.coffee
npx coffee            # 対話モード（REPL）
```

### JavaScript への変換

ディレクトリごと変換し、ソースマップも出力

```sh
npx coffee -c -m -o dist src
```

保存のたびに変換（監視モード）

```sh
npx coffee -c -w -o dist src
```

変換後の JavaScript を確認（`-b` は全体を関数で包まない）

```sh
npx coffee -p -b -e 'double = (x) -> x * 2'
```

### 構文の早見表

関数・文字列の埋め込み・存在演算子・内包表記

```coffeescript
square = (x) -> x * x
greet = (name = "World") -> "Hello, #{name}!"

port = config?.server?.port ? 3000     # null/undefined なら 3000
evens = (n for n in [1..10] when n % 2 is 0)

class Dog extends Animal
  constructor: (@name) -> super()
  speak: -> "#{@name}: ワン"
```
