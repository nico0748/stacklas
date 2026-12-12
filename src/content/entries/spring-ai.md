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
  ja: Spring公式のAIアプリ開発フレームワーク（Java）。ChatClient APIで主要プロバイダ（OpenAI・Anthropic・Bedrock・Google・Ollamaなど）を共通に扱い、構造化出力、ツール呼び出し、メモリ、MCP、ベクトルストア抽象化とRAGを備える。Spring Bootの自動設定で使える。Apache-2.0。
  en: An Application Framework for AI Engineering.
useCases:
  - Spring BootアプリにLLM機能を自動設定で組み込みたいとき
  - Javaでプロバイダを切り替えられるRAGを作りたいとき
  - SpringアプリからMCPやツール呼び出しを使いたいとき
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
