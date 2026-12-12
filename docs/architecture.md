# 構成例（アーキテクチャ図）の書き方

各ツールの詳細ページに「構成例」として、そのツールが実際のシステムの中でどう使われるかを図で示します。
図はビルド時に [ELK](https://eclipse.dev/elk/) で自動レイアウトされ、SVG として埋め込まれます。座標を書く必要はありません。

- 置き場所: `src/content/architectures/<エントリID>.yaml`（ファイル名 = 主役のツールの ID）
- 1 ファイルに 1〜3 個の構成例（`examples`）
- 図に登場するツールの詳細ページにも「このツールが登場する構成例」として自動で表示されます
- 検証: `npm run validate`

## 例

```yaml
examples:
  - id: fullstack-vercel            # ファイル内で一意（英小文字・数字・ハイフン）
    title: Vercel 上のフルスタック Web アプリ
    summary: App Router の Server Components から Prisma 経由で PostgreSQL を読み、ページを SSR して返す典型構成。
    direction: right                # right（左→右、既定）| down（上→下）
    nodes:
      - { id: user, kind: browser, label: ブラウザ }
      - { id: edge, kind: cdn, label: Vercel Edge Network, group: vercel }
      - { id: next, ref: nextjs, note: App Router, group: vercel }
      - { id: prisma, ref: prisma, note: ORM, group: vercel }
      - { id: db, ref: postgresql }
      - { id: s3, label: Amazon S3, icon: si:amazons3 }
    groups:
      - { id: vercel, label: Vercel }
    edges:
      - { user -> edge: HTTPS }       # ラベル付き
      - edge -> next                  # ラベルなし
      - { next -> prisma: クエリ }
      - { prisma -> db: SQL }
      - next --> s3                   # 点線（非同期・任意の流れ）
    points:                           # 図の下に出す補足（任意・2〜3 行）
      - 静的にできるページはビルド時に生成され、Edge から直接返る
```

## ノード

| キー | 説明 |
| --- | --- |
| `id` | 図の中で一意な ID |
| `ref` | Stacklas のエントリ ID。名前・アイコン・リンクはエントリから自動で入る |
| `label` | 表示名。`ref` が無いときは必須（22 文字以内） |
| `kind` | 汎用ノードの種類（下表）。アイコンが Lucide の線画になる |
| `icon` | エントリにない製品のロゴ。`si:<slug>`（Simple Icons）/ `devicon:<dir>/<file>.svg` / `file:<name>` |
| `note` | ノード下の小さな補足（役割など、短く） |
| `group` | 所属グループの ID |

**すべてのノードにアイコンが必要です**（`ref` / `kind` / `icon` のどれか）。

`kind` の一覧は `src/lib/architecture.mjs` の `nodeKinds` を参照（user, browser, mobile, server, api, database, cache, storage, queue, cloud, cdn, container, function, repo, pipeline, model, agent, llm, dataset, target, packet, malware, evidence, report など）。

## エッジ

| 書き方 | 意味 |
| --- | --- |
| `a -> b` | 実線の矢印（主な流れ） |
| `a --> b` | 点線の矢印（非同期・任意・補助的な流れ） |
| `a <-> b` | 双方向 |
| `{ a -> b: ラベル }` | ラベル付き（短く。プロトコルやデータの種類） |

## 書くときの指針

- 主役のツールは必ず `ref` で登場させる（強調表示される）
- ノードは 4〜9 個が読みやすい。12 個を超えると警告
- 図に出すほかのツールも、Stacklas にエントリがあれば `ref` でつなぐ（ページ間の回遊になる）
- 横長になりすぎる場合（6 段以上つながる場合など）は `direction: down` にする
- セキュリティツールは「許可された検証環境」での構成として描く（例: 自社ラボ・診断対象の検証環境）
