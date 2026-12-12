---
name:
  en: LangChain4j
aliases:
  - langchain4j
  - dev.langchain4j
  - AI Services
category:
  main: ai
  sub: framework
tags:
  - oss
  - library
summary:
  ja: Java向けのLLMアプリ・エージェント開発ライブラリ。インターフェース宣言だけで実装される AI Services、@Tool によるツール呼び出し、RAG、MCP、構造化出力、チャットメモリを備え、多数のLLM・埋め込みストアを共通APIで扱う。Quarkus・Spring Boot等と統合できる。LangChainとは独立したプロジェクト。Apache-2.0。
  en: An open-source Java library for building applications and agents powered by large language models.
useCases:
  - JavaやSpring BootのアプリにLLM機能を組み込みたいとき
  - インターフェース宣言だけでAIサービスを実装したいとき
  - QuarkusアプリでRAGやツール呼び出しを使いたいとき
links:
  website: https://docs.langchain4j.dev/
  repo: https://github.com/langchain4j/langchain4j
  docs: https://docs.langchain4j.dev/
sources:
  github: langchain4j/langchain4j
platforms:
  - linux
  - macos
  - windows
languages:
  - java
relations:
  alternatives:
    - spring-ai
    - langchain
---

### 依存関係（Maven, Java 17+）

```xml
<dependency>
    <groupId>dev.langchain4j</groupId>
    <artifactId>langchain4j</artifactId>
    <version>1.25.0</version>
</dependency>
<dependency>
    <groupId>dev.langchain4j</groupId>
    <artifactId>langchain4j-open-ai</artifactId>
    <version>1.25.0</version>
</dependency>
```

### AI Services とツール

インターフェースとツールを渡すと実装が組み立てられる

```java
interface Assistant {
    @SystemMessage("You are a friendly support agent of an online shop.")
    String chat(String userMessage);
}

class OrderTools {
    @Tool("Returns the delivery status of an order")
    String getOrderStatus(String orderId) {
        return "Order " + orderId + ": shipped, arrives tomorrow";
    }
}

ChatModel model = OpenAiChatModel.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .modelName("gpt-6-luna")
        .reasoningEffort("none")
        .build();

Assistant assistant = AiServices.builder(Assistant.class)
        .chatModel(model)
        .tools(new OrderTools())
        .build();

System.out.println(assistant.chat("Where is my order 12345?"));
```
