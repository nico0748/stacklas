---
name:
  en: Mastra
aliases:
  - mastra
  - create-mastra
category:
  main: ai
  sub: framework
tags:
  - oss
  - framework
  - cli
summary:
  ja: TypeScript製のAIエージェント・ワークフローフレームワーク。エージェント、ワークフロー、RAG、メモリ、評価、MCPサーバー作成を備え、ローカルのMastra Studioで動作確認できる。Apache-2.0だが ee/ ディレクトリのエンタープライズ機能は別ライセンス。
  en: TypeScript framework for building AI agents and workflows.
useCases:
  - TypeScriptでAIエージェントとワークフローを作りたいとき
  - Mastra Studioでエージェントの動作をローカルで確認したいとき
  - 自作のツールをMCPサーバーとして公開したいとき
links:
  website: https://mastra.ai/
  repo: https://github.com/mastra-ai/mastra
  docs: https://mastra.ai/docs
sources:
  github: mastra-ai/mastra
  npm: "@mastra/core"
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
    - langgraph
  pairs:
    - vercel-ai-sdk
---

### プロジェクト

テンプレートから作成（プロバイダを指定）

```sh
npm create mastra@latest my-mastra-app -- --llm anthropic
```

開発サーバー（Mastra Studio は http://localhost:4111）

```sh
npx mastra dev
```

本番ビルドと起動

```sh
npx mastra build
npx mastra start
```

### エージェント定義

`src/mastra/agents/` に置き、Mastra インスタンスに登録する

```ts
import { Agent } from '@mastra/core/agent';

export const testAgent = new Agent({
  id: 'test-agent',
  name: 'Test Agent',
  instructions: 'You are a helpful assistant.',
  model: 'openai/gpt-5-mini',
});
```

呼び出し

```ts
const agent = mastra.getAgentById('test-agent');
const res = await agent.generate('今日の予定を整理して');
console.log(res.text);
```
