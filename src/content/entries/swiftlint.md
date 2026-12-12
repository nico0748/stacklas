---
name:
  en: SwiftLint
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:swift/swift-original.svg
summary:
  ja: Swiftのスタイルと規約を検査するLinter。200以上のルールを持ち、一部は自動修正できる。Xcodeのビルドフェーズ・Swift Package Managerのビルドツールプラグインとして組み込むのが定番。Realm（現MongoDB）発のプロジェクト。
  en: A tool to enforce Swift style and conventions.
useCases:
  - iOSアプリのSwiftコードのスタイルをチームで統一したいとき
  - Xcodeのビルド時に規約違反を警告として表示させたいとき
  - プルリクエストのCIでSwiftの規約違反を自動チェックしたいとき
links:
  website: https://realm.github.io/SwiftLint/
  repo: https://github.com/realm/SwiftLint
sources:
  github: realm/SwiftLint
platforms:
  - macos
  - linux
languages:
  - swift
relations:
  pairs:
    - swift
    - swiftformat
---

### よく使うコマンド

インストール

```sh
brew install swiftlint
```

検査

```sh
swiftlint
```

自動修正できるものを修正

```sh
swiftlint --fix
```

警告もエラー扱いにする（CI 向け）

```sh
swiftlint lint --strict
```

### 設定（.swiftlint.yml）

```yaml
disabled_rules:
  - trailing_whitespace
opt_in_rules:
  - empty_count
excluded:
  - Pods
line_length: 120
```
