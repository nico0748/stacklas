---
name:
  en: Stagehand
aliases:
  - "@browserbasehq/stagehand"
  - stagehand
  - Browserbase Stagehand
category:
  main: ai
  sub: framework
tags:
  - oss
  - library
summary:
  ja: Browserbase製のブラウザエージェント用SDK（TypeScript・Python）。通常のブラウザ自動化コードの中で act()（自然言語で操作）・extract()（スキーマで構造化抽出）・observe()（セレクタを返す）をLLMに任せられ、サイト変更に強い。ローカルChromeでもBrowserbaseのクラウドブラウザでも動く。MIT。
  en: The SDK for browser agents.
useCases:
  - 既存のブラウザ自動化コードの一部だけをLLMに任せたいとき
  - サイトの変更に強いスクレイピングをスキーマ付きで書きたいとき
  - Browserbaseのクラウドブラウザでエージェントを動かしたいとき
links:
  website: https://stagehand.dev/
  repo: https://github.com/browserbase/stagehand
  docs: https://docs.stagehand.dev/
sources:
  github: browserbase/stagehand
  npm: "@browserbasehq/stagehand"
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - python
relations:
  alternatives:
    - browser-use
  pairs:
    - playwright
---

### インストール

TypeScript / Python

```sh
npm install @browserbasehq/stagehand zod
pip install stagehand
```

### act / observe / extract（TypeScript）

ローカル Chrome を起動し、Cookie を ./browser-data に保持

```typescript
import { localBrowser, Stagehand } from "@browserbasehq/stagehand";
import { z } from "zod/v4";

const browser = await localBrowser.launch({ userDataDir: "./browser-data" });
const stagehand = await Stagehand.create({
  browser,
  model: { modelName: "openai/gpt-5.4-mini", apiKey: process.env.OPENAI_API_KEY },
});
const [page] = await browser.context.pages();
await page.goto("https://app.example.com/billing");

await stagehand.act("open the billing page");
const { data } = await stagehand.extract(
  "extract every invoice in the table",
  z.object({ invoices: z.array(z.object({ number: z.string(), amount: z.number() })) }),
);
console.log(data.invoices);

await stagehand.close();
await browser.close();
```
