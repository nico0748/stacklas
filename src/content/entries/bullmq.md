---
name:
  en: BullMQ
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - library
summary:
  ja: Redis を使う Node.js（TypeScript）のジョブキュー。Queue にジョブを追加して Worker が並列に処理し、遅延ジョブ、リトライとバックオフ、優先度、cron による繰り返し実行、レート制限、親子ジョブ（Flow）を備える。前身 Bull の作者（Taskforce.sh）が開発し、Python・Elixir・PHP 版もある。MIT。アイコンは前身 Bull のロゴ。
  en: Message queue and batch processing for NodeJS, Python, Elixir and PHP based on Redis.
links:
  website: https://bullmq.io/
  repo: https://github.com/taskforcesh/bullmq
  docs: https://docs.bullmq.io/
sources:
  github: taskforcesh/bullmq
  npm: bullmq
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
  - python
relations:
  depends:
    - redis
    - nodejs
---

### ジョブの追加と処理

```ts
import { Queue, Worker } from "bullmq";

const connection = { host: "localhost", port: 6379 };
const queue = new Queue("emails", { connection });

await queue.add("welcome", { to: "a@example.com" }, {
  attempts: 3,
  backoff: { type: "exponential", delay: 1000 },
});

new Worker("emails", async (job) => {
  await sendMail(job.data.to);
}, { connection, concurrency: 5 });
```

### 定期実行（Job Scheduler）

毎朝 9 時にジョブを作る

```ts
await queue.upsertJobScheduler(
  "daily-report",
  { pattern: "0 9 * * *" },
  { name: "report", data: {} },
);
```
