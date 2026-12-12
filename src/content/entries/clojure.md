---
name:
  en: Clojure
aliases:
  - ClojureScript
  - clj
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:clojure/clojure-original.svg
summary:
  ja: Rich Hickey氏が2007年に公開した、JVM上で動くLisp系の関数型言語。不変のデータ構造とREPL駆動の開発が特徴で、ブラジルのデジタル銀行Nubankをはじめ金融やデータ処理のバックエンドで使われている。JavaScript向けのClojureScriptもある。安定版は1.12系で、1.12ではJavaのメソッドをそのまま関数として渡せるようになり、次の1.13はアルファ版の段階。
  en: A dynamic, functional Lisp dialect for the JVM built around immutable data.
useCases:
  - 不変のデータ構造でJVM上の安定したバックエンドを作りたいとき
  - REPLで動かしながら対話的に開発を進めたいとき
  - 既存のJavaライブラリを使いつつLispで簡潔に書きたいとき
links:
  website: https://clojure.org/
  repo: https://github.com/clojure/clojure
  docs: https://clojure.org/reference/documentation
sources:
  github: clojure/clojure
  versionFrom: none
version: 1.12.8
license: EPL-1.0
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - clojure
relations:
  pairs:
    - java
    - emacs
    - vscode
  alternatives:
    - scala
---

### Clojure CLI

バージョン確認・REPL の起動・ファイルの実行

```sh
clj -version
clj
clj -M script.clj
```

deps.edn のエイリアスで実行・依存ツリーを確認

```sh
clj -M:run
clj -X:deps tree
```

REPL を起動したまま、ライブラリを追加して読み込む（Clojure 1.12 以降）

```clojure
(add-lib 'org.clojure/data.json)
(require '[clojure.data.json :as json])
```

### Leiningen

従来から広く使われているビルドツール。project.clj で依存と設定を管理する

```sh
lein new app my-app
lein repl
lein test
lein uberjar
```

### Babashka

起動の速い Clojure インタープリタで、シェルスクリプトの代わりに使う

```sh
bb -e '(println (System/getProperty "os.name"))'
ls | bb -i '(filter #(re-find #"\.clj$" %) *input*)'
bb script.clj
```
