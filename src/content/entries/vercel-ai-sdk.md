---
name:
  en: Vercel AI SDK
aliases:
  - AI SDK
  - ai
  - "@ai-sdk"
category:
  main: ai
  sub: sdk
tags:
  - oss
  - library
icon: si:vercel
summary:
  ja: Vercel製のTypeScript向けAIツールキット（npm パッケージ名は ai）。テキスト生成・ストリーミング・構造化出力・ツール呼び出しエージェントを統一APIで扱い、React/Vue/Svelte用のチャットUIフックもある。モデル指定は既定でVercel AI Gateway経由（@ai-sdk/openai 等で直接接続も可）。Apache-2.0。
  en: The AI Toolkit for TypeScript.
useCases:
  - Next.jsなどのWebアプリにストリーミング対応のAIチャットを組み込みたいとき
  - TypeScriptで複数のLLMを統一APIで切り替えたいとき
  - ReactのフックでチャットUIを手早く作りたいとき
links:
  website: https://ai-sdk.dev/
  repo: https://github.com/vercel/ai
  docs: https://ai-sdk.dev/docs
sources:
  github: vercel/ai
  npm: ai
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  depends:
    - nodejs
  alternatives:
    - langchain
  pairs:
    - nextjs
    - react
---

### インストール

本体と（直接接続する場合の）プロバイダ

```sh
npm install ai zod
npm install @ai-sdk/anthropic @ai-sdk/openai
```

### テキスト生成 / ストリーミング

`'provider/model'` 文字列は AI Gateway 経由（AI_GATEWAY_API_KEY）

```ts
import { generateText, streamText } from 'ai';

const { text } = await generateText({
  model: 'anthropic/claude-opus-5.5',
  prompt: 'エージェントとは？',
});

const result = streamText({ model: 'anthropic/claude-opus-5.5', prompt: 'HTTP ストリーミングを説明して' });
for await (const delta of result.textStream) process.stdout.write(delta);
```

### ツールを使うエージェント

```ts
import { ToolLoopAgent, tool } from 'ai';
import { z } from 'zod';

const agent = new ToolLoopAgent({
  model: 'anthropic/claude-opus-5.5',
  instructions: 'You are a helpful weather assistant.',
  tools: {
    getWeather: tool({
      description: 'Get the current weather for a city',
      inputSchema: z.object({ city: z.string() }),
      execute: async ({ city }) => ({ city, condition: 'sunny' }),
    }),
  },
});

const { text } = await agent.generate({ prompt: '東京の天気は？' });
```
