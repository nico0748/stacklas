---
name:
  en: Spring Boot
aliases:
  - spring
  - springboot
  - spring-boot-starter
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
icon: si:springboot
summary:
  ja: Spring Frameworkの設定を自動構成で省き、組み込みサーバー入りの単体実行可能なアプリを作るJava/Kotlinの定番フレームワーク。Webの他にData・Security・Actuatorなどをstarter依存で追加する。現行は4.x（Java 17以上）。
  en: Spring Boot helps you to create Spring-powered, production-grade applications and services with absolute minimum fuss.
useCases:
  - Java で業務システムの Web API を定番構成で作りたいとき
  - 組み込みサーバー入りの単体 JAR としてアプリを配布したいとき
  - Spring Security や Actuator で認証と監視を後から足したいとき
links:
  website: https://spring.io/projects/spring-boot
  repo: https://github.com/spring-projects/spring-boot
  docs: https://docs.spring.io/spring-boot/
sources:
  github: spring-projects/spring-boot
platforms:
  - linux
  - macos
  - windows
languages:
  - java
  - kotlin
relations:
  pairs:
    - kotlin
    - postgresql
---

### プロジェクト作成

Spring Initializr からひな形を取得（ブラウザなら start.spring.io）

```sh
curl https://start.spring.io/starter.zip \
  -d dependencies=web,actuator -d type=maven-project -o demo.zip
unzip demo.zip -d demo
```

### 起動とビルド

Maven / Gradle で起動

```sh
./mvnw spring-boot:run
./gradlew bootRun
```

実行可能 JAR を作って起動

```sh
./mvnw package
java -jar target/*.jar
```

### REST コントローラー

```java
@RestController
public class HelloController {
    @GetMapping("/hello")
    public String hello(@RequestParam(defaultValue = "world") String name) {
        return "Hello, " + name;
    }
}
```

### 設定

`src/main/resources/application.yml`

```yaml
server:
  port: 8080
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/app
management:
  endpoints:
    web:
      exposure:
        include: health,info
```
