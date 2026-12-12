---
name:
  en: Apache Maven
aliases:
  - Maven
  - mvn
  - mvnw
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: devicon:maven/maven-original.svg
summary:
  ja: Javaの定番ビルドツール兼依存関係マネージャ。pom.xmlに依存とプラグインを宣言し、Maven Centralからライブラリを取得して、決まったライフサイクル（compile・test・package・install）でビルドする。安定版は3.x系で、Maven 4はリリース候補（RC）の段階。
  en: Apache Maven is a software project management and comprehension tool.
useCases:
  - pom.xmlの宣言に沿って決まった手順でJavaプロジェクトをビルドしたいとき
  - Maven Centralのライブラリを使うJavaアプリを開発するとき
  - スクリプトではなく宣言的なXMLでビルド設定を統一したいとき
links:
  website: https://maven.apache.org/
  repo: https://github.com/apache/maven
sources:
  github: apache/maven
platforms:
  - linux
  - macos
  - windows
languages:
  - java
relations:
  alternatives:
    - gradle
  pairs:
    - sdkman
    - spring-boot
---

### ビルド

プロジェクトをひな形から作る

```sh
mvn archetype:generate -DgroupId=com.example -DartifactId=demo \
  -DarchetypeArtifactId=maven-archetype-quickstart -DinteractiveMode=false
```

テスト / パッケージ（target/ に jar） / ローカルリポジトリに入れる

```sh
mvn test
mvn clean package
mvn install
```

Maven Wrapper を追加して、以後は ./mvnw を使う

```sh
mvn wrapper:wrapper
./mvnw -q -DskipTests package
```

### 依存関係

pom.xml に追加

```xml
<dependencies>
  <dependency>
    <groupId>com.google.guava</groupId>
    <artifactId>guava</artifactId>
    <version>33.4.0-jre</version>
  </dependency>
</dependencies>
```

依存ツリーを表示

```sh
mvn dependency:tree
```
