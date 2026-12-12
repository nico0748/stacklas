---
name:
  en: Inngest
category:
  main: automation
  sub: orchestration
tags:
  - saas
  - freemium
  - self-hosted
  - cli
summary:
  ja: イベント駆動のバックグラウンドジョブ・ワークフロー基盤。関数を自社アプリの中に書いて HTTP で公開しておくと、Inngest がイベントやスケジュールに応じて呼び出し、step.run・step.sleep・step.waitForEvent の結果を保存しながら Durable に実行する。Next.js などのサーバーレス環境と相性が良く、ローカルでは Dev Server で確認できる。SDK は Apache-2.0、サーバーと CLI は SSPL（3年後に Apache-2.0 で公開される DOSP 付き）。マネージドクラウド（無料枠あり）とセルフホストがある。
  en: Event-driven durable execution platform for background jobs and workflows.
useCases:
  - Next.jsなどサーバーレス環境で長時間のバックグラウンド処理を動かしたいとき
  - イベントをきっかけに複数ステップの処理を確実に実行したいとき
  - ワークフローの途中でスリープや外部イベント待ちをしたいとき
links:
  website: https://www.inngest.com/
  repo: https://github.com/inngest/inngest
  docs: https://www.inngest.com/docs
sources:
  github: inngest/inngest
  npm: inngest
  versionFrom: github
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - go
  - typescript
  - python
relations:
  alternatives:
    - trigger-dev
    - temporal
---

### ローカルの Dev Server

http://localhost:8288 で関数・イベント・実行履歴を確認

```sh
npx inngest-cli@latest dev
```

### 関数を定義する

```ts
import { Inngest } from "inngest";

export const inngest = new Inngest({ id: "my-app" });

export const onboarding = inngest.createFunction(
  { id: "user-onboarding", triggers: [{ event: "app/user.signup" }] },
  async ({ event, step }) => {
    await step.run("send-welcome", () => sendEmail(event.data.email, "welcome"));
    await step.sleep("wait-3-days", "3d");
    await step.run("send-tips", () => sendEmail(event.data.email, "tips"));
  }
);
```

### 公開とイベント送信

Next.js（pages/api/inngest.ts）で関数を公開

```ts
import { serve } from "inngest/next";
import { inngest, onboarding } from "../../inngest";

export default serve(inngest, [onboarding]);
```

```ts
await inngest.send("app/user.signup", { data: { email: "a@example.com" } });
```
