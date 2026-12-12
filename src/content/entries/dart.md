---
name:
  en: Dart
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:dart/dart-original.svg
summary:
  ja: Google が開発した、クライアントアプリ開発向けの言語。Flutter の言語として iOS・Android・Web・デスクトップのアプリに使われ、ネイティブコード・JavaScript・WebAssembly にコンパイルできる。健全な null 安全を備え、2026年8月の 3.13 ではフィールドとコンストラクタを 1 行で宣言できるプライマリコンストラクタが正式に入った。
  en: Client-optimized language for fast apps on any platform, best known as the language of Flutter.
useCases:
  - FlutterでiOS・Android・Webのアプリを1つのコードで作りたいとき
  - null安全な言語でクライアントアプリを堅く書きたいとき
  - ネイティブコードやWebAssemblyにコンパイルして動かしたいとき
links:
  website: https://dart.dev/
  repo: https://github.com/dart-lang/sdk
  docs: https://dart.dev/language
sources:
  github: dart-lang/sdk
  versionFrom: none
version: 3.14.3
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - dart
relations:
  pairs:
    - flutter
    - fvm
  alternatives:
    - kotlin
    - typescript
---

### プロジェクトの作成と実行

```sh
dart --version
dart create my_app           # コンソールアプリの雛形
dart create -t server-shelf api   # Shelf を使った HTTP サーバーの雛形
cd my_app && dart run        # bin/my_app.dart を実行
dart run bin/tool.dart arg1  # ファイルを指定して実行
```

### コンパイル

```sh
dart compile exe bin/my_app.dart -o my_app   # ネイティブの実行ファイル
dart compile js web/main.dart -o main.js     # JavaScript
dart compile wasm web/main.dart              # WebAssembly
```

### pub でパッケージを管理

```sh
dart pub add http
dart pub add dev:test
dart pub get                 # pubspec.lock どおりに取得
dart pub outdated            # 更新できるパッケージを確認
dart pub upgrade --major-versions
```

### 解析・整形・テスト

```sh
dart analyze                 # 静的解析（analysis_options.yaml で設定）
dart format .
dart fix --apply             # 非推奨 API などを自動修正
dart test
```
