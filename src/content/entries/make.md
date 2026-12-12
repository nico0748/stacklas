---
name:
  en: Make
aliases:
  - Make.com
  - Integromat
category:
  main: automation
  sub: workflow
tags:
  - saas
  - freemium
  - gui
icon: si:make
summary:
  ja: 旧 Integromat。モジュールを線でつなぐビジュアルな「シナリオ」で SaaS 連携を作る iPaaS。ルーター・イテレーター・エラーハンドラなど分岐やデータ変換に強い。クラウド専用で、無料プランはオペレーション数に上限あり。
  en: Visual platform to design, build and automate workflows.
useCases:
  - 分岐やループを含む SaaS 連携を画面上で組み立てたいとき
  - 複数サービス間でデータを変換しながら受け渡したいとき
  - Zapier より細かくシナリオの流れやエラー処理を制御したいとき
links:
  website: https://www.make.com/
  docs: https://help.make.com/
license: Proprietary
platforms:
  - web
relations:
  alternatives:
    - activepieces
    - pipedream
---

### シナリオの基本

1. Create a new scenario → 最初のモジュール（トリガー）を選ぶ
2. モジュールを追加してフィールドに前段の出力をマッピング
3. 分岐は Router、配列の展開は Iterator、集約は Aggregator を使う
4. 「Run once」でテストし、スケジュールを設定して有効化

### Custom webhook で起動

Webhooks モジュールで発行された URL に送るとシナリオが動く

```sh
curl -X POST https://hook.eu1.make.com/xxxxxxxxxxxxxxxx \
  -H 'Content-Type: application/json' -d '{"orderId":123}'
```

### 関数でデータ変換

マッピング欄で使える組み込み関数の例

```text
{{formatDate(now; "YYYY-MM-DD")}}
{{if(1.amount > 1000; "high"; "low")}}
```
