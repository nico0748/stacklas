---
name:
  en: SDKMAN!
aliases:
  - sdkman
  - sdk
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
summary:
  ja: JDKやGradle・Maven・Kotlin・Scalaなど、JVM系のSDKを複数バージョン並行して入れ替えられるツール。プロジェクトごとの指定は.sdkmanrcで行う。現行CLIはBash製で、コマンドをRustで書き直す新プロジェクト（sdkman-cli-native）への移行が進んでいる。
  en: The Software Development Kit Manager.
useCases:
  - 複数のJDKバージョンを入れて切り替えたいとき
  - GradleやMaven・KotlinなどJVM系ツールをまとめて導入したいとき
  - .sdkmanrcでプロジェクトごとのJDKバージョンを固定したいとき
links:
  website: https://sdkman.io/
  repo: https://github.com/sdkman/sdkman-cli
sources:
  github: sdkman/sdkman-cli
platforms:
  - linux
  - macos
languages:
  - shell
  - java
  - kotlin
relations:
  alternatives:
    - mise
---

### インストール

```sh
curl -s "https://get.sdkman.io" | bash
```

### SDK の管理

使える JDK のディストリビューション・バージョン一覧

```sh
sdk list java
```

インストール / このシェルだけ切り替え / デフォルトに設定

```sh
sdk install java 21.0.5-tem
sdk use java 21.0.5-tem
sdk default java 21.0.5-tem
```

Gradle や Maven も同様

```sh
sdk install gradle
sdk install maven
```

### プロジェクトで固定（.sdkmanrc）

現在のバージョンで .sdkmanrc を作成 / 記載どおりにインストール・切り替え

```sh
sdk env init
sdk env install
sdk env
```
