---
name:
  en: Quarkus
aliases:
  - quarkus
  - quarkus cli
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
  - cli
icon: devicon:quarkus/quarkus-original.svg
summary:
  ja: Red Hat発の、コンテナ・Kubernetes向けに最適化されたJavaフレームワーク。ビルド時に多くの処理を済ませて起動を高速化し、GraalVMでネイティブバイナリにもできる。Jakarta EE・MicroProfileのAPIを使い、ライブリロード付きの開発モードを備える。
  en: Supersonic Subatomic Java.
useCases:
  - Kubernetes 上で起動の速い Java のコンテナを動かしたいとき
  - Jakarta EE や MicroProfile の知識を活かしてクラウド向けに作りたいとき
  - ライブリロードで Java の開発サイクルを速くしたいとき
links:
  website: https://quarkus.io/
  repo: https://github.com/quarkusio/quarkus
  docs: https://quarkus.io/guides/
sources:
  github: quarkusio/quarkus
platforms:
  - linux
  - macos
  - windows
languages:
  - java
  - kotlin
relations:
  alternatives:
    - spring-boot
  pairs:
    - kubernetes
---

### プロジェクト作成

CLI を入れて作成・開発モードで起動（ライブリロード）

```sh
sdk install quarkus
quarkus create app org.acme:getting-started
cd getting-started
quarkus dev
```

Maven ラッパーで起動する場合

```sh
./mvnw quarkus:dev
```

### 拡張・ビルド

```sh
quarkus ext add rest-jackson
quarkus build
quarkus build --native
```

### REST エンドポイント

```java
@Path("/hello")
public class GreetingResource {
    @GET
    @Produces(MediaType.TEXT_PLAIN)
    public String hello() {
        return "Hello from Quarkus REST";
    }
}
```
