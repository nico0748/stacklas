---
name:
  en: Genkit
aliases:
  - Firebase Genkit
  - genkit-cli
  - "@genkit-ai"
category:
  main: ai
  sub: framework
tags:
  - oss
  - framework
  - library
summary:
  ja: GoogleのFirebaseチームが開発するAIアプリ開発フレームワーク。Gemini・OpenAI・Anthropic・Ollamaなどを統一APIで呼び、構造化出力、ツール呼び出し、Dotprompt、フロー、RAG、評価を扱え、ローカルの開発者UIで実行・トレースを確認できる。JavaScript/TypeScript・Goが本番対応、Pythonはベータ、Dartはプレビュー。Apache-2.0。
  en: Open-source framework for building agentic apps in JavaScript, Go, Dart, and Python, built and used in production by Google.
links:
  website: https://genkit.dev/
  repo: https://github.com/genkit-ai/genkit
  docs: https://genkit.dev/docs/
sources:
  github: genkit-ai/genkit
  npm: genkit
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - go
  - python
  - dart
relations:
  alternatives:
    - vercel-ai-sdk
    - mastra
  pairs:
    - google-genai-sdk
---

### インストール（TypeScript）

```sh
npm install genkit @genkit-ai/google-genai
npm install -g genkit-cli
```

### 生成する

```typescript
import { genkit } from "genkit";
import { googleAI } from "@genkit-ai/google-genai";

const ai = genkit({ plugins: [googleAI()] });

const { text } = await ai.generate({
  model: googleAI.model("gemini-flash-latest"),
  prompt: "What is the meaning of life?",
});
console.log(text);
```

### 開発者 UI

アプリを起動しつつトレース・フロー実行用の UI を立ち上げる

```sh
genkit start -- npx tsx --watch src/index.ts
```
