---
name:
  en: Pipedream
category:
  main: automation
  sub: workflow
tags:
  - saas
  - freemium
  - gui
summary:
  ja: 3,000 以上の API 連携を持つ開発者向けの統合・ワークフロー基盤。各ステップに Node.js・Python のコードを書け、Pipedream Connect で自社アプリや AI エージェントに連携を組み込める。2025年に Workday が買収を発表。連携コンポーネントのリポジトリはソースアベイラブルライセンス。
  en: Connect APIs, AI, databases and more.
useCases:
  - ワークフローの途中で Node.js や Python のコードを書きたいとき
  - Webhook を受けて API を呼ぶ処理をサーバーなしで動かしたいとき
  - 自社アプリや AI エージェントに外部サービス連携を組み込みたいとき
links:
  website: https://pipedream.com/
  repo: https://github.com/PipedreamHQ/pipedream
  docs: https://pipedream.com/docs
sources:
  github: PipedreamHQ/pipedream
  versionFrom: none
license: Pipedream Source Available License
platforms:
  - web
languages:
  - javascript
  - typescript
  - python
  - go
relations:
  alternatives:
    - zapier
---

### Node.js コードステップ

前ステップの出力は steps、連携アカウントは props で受け取る

```js
export default defineComponent({
  async run({ steps, $ }) {
    const body = steps.trigger.event.body;
    return { total: body.items.length };
  },
});
```

### Python コードステップ

```python
def handler(pd: "pipedream"):
    body = pd.steps["trigger"]["event"]["body"]
    return {"total": len(body["items"])}
```

### HTTP トリガー

ワークフローのエンドポイントに送って起動

```sh
curl -X POST https://xxxxxxxx.m.pipedream.net -d '{"items":[1,2,3]}'
```
