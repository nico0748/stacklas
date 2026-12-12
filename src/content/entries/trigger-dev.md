---
name:
  en: Trigger.dev
aliases:
  - trigger.dev
  - triggerdotdev
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - saas
  - freemium
  - self-hosted
  - cli
summary:
  ja: TypeScript でバックグラウンドジョブ・長時間タスク・AI エージェントのワークフローを書くための基盤。タスクを自社のコードベースに書いて CLI でデプロイすると、マネージドな実行環境でタイムアウトなし・リトライ・キュー・スケジュール・リアルタイム監視付きで動く。現行は v4。マネージドクラウド（無料枠あり）のほか Docker・Kubernetes でセルフホストできる。リポジトリは Apache-2.0（SDK パッケージは MIT）。
  en: Open-source platform for building background jobs and AI workflows in TypeScript.
useCases:
  - TypeScriptでタイムアウトのない長時間タスクを動かしたいとき
  - AIエージェントの処理をリトライ付きのバックグラウンドジョブにしたいとき
  - ジョブの進捗をリアルタイムにフロントエンドへ表示したいとき
links:
  website: https://trigger.dev/
  repo: https://github.com/triggerdotdev/trigger.dev
  docs: https://trigger.dev/docs
sources:
  github: triggerdotdev/trigger.dev
  npm: '@trigger.dev/sdk'
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
relations:
  depends:
    - nodejs
  alternatives:
    - bullmq
    - temporal
---

### セットアップ・開発・デプロイ

```sh
npx trigger.dev@latest init
npx trigger.dev@latest dev
npx trigger.dev@latest deploy
```

### タスクを書く（trigger/example.ts）

```ts
import { task, wait } from "@trigger.dev/sdk";

export const helloWorld = task({
  id: "hello-world",
  retry: { maxAttempts: 3 },
  run: async (payload: { name: string }) => {
    await wait.for({ seconds: 5 });
    return { message: `Hello, ${payload.name}` };
  },
});
```

### バックエンドから起動

```ts
import { tasks } from "@trigger.dev/sdk";
import type { helloWorld } from "./trigger/example";

await tasks.trigger<typeof helloWorld>("hello-world", { name: "Taro" });
```
