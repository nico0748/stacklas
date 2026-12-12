---
name:
  en: Spring AI
aliases:
  - spring-ai
  - spring-ai-starter-model-openai
  - ChatClient
category:
  main: ai
  sub: framework
tags:
  - oss
  - framework
  - library
icon: si:spring
summary:
  ja: Spring公式のAIアプリケーション開発フレームワーク（Java）。ChatClientの流れるようなAPIで主要プロバイダ（OpenAI・Anthropic・Amazon Bedrock・Google・Ollama・Mistralなど）を共通に扱い、Advisors、構造化出力（POJOへのマッピング）、ツール呼び出し、メモリ、MCP、ベクトルストア抽象化とRAG用ETL、評価・可観測性を備える。Spring Bootの自動設定で使え、2.0系はSpring Boot 4系に対応（1.1系はBoot 3.5）。Apache-2.0。
  en: An Application Framework for AI Engineering.
links:
  website: https://spring.io/projects/spring-ai
  repo: https://github.com/spring-projects/spring-ai
  docs: https://docs.spring.io/spring-ai/reference/
sources:
  github: spring-projects/spring-ai
platforms:
  - linux
  - macos
  - windows
languages:
  - java
  - kotlin
relations:
  depends:
    - spring-boot
  alternatives:
    - semantic-kernel
---

### 依存関係（Maven）

start.spring.io で「Spring Web」と「OpenAI」を選ぶのと同じ

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

APIキー（application.properties）

```ini
spring.ai.openai.api-key=${OPENAI_API_KEY}
```

### ChatClient で呼ぶ

自動設定された ChatClient.Builder を注入する

```java
@RestController
class ChatController {
    private final ChatClient chatClient;

    ChatController(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    @GetMapping("/ai")
    String ask(@RequestParam(defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt()
            .user(message)
            .call()
            .content();
    }
}
```
