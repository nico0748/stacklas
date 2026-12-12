---
name:
  en: PocketBase
aliases:
  - pocketbase
category:
  main: web
  sub: backend
tags:
  - oss
  - self-hosted
  - server
icon: si:pocketbase
summary:
  ja: Go製の単一バイナリで動くオープンソースのバックエンド。SQLite組み込みのDB・リアルタイム購読・認証・ファイル保存・管理画面を1ファイルで提供し、GoやJavaScriptで拡張できる。まだ1.0前で、後方互換性は保証されない点に注意。
  en: Open source backend in 1 file.
useCases:
  - 個人開発のアプリに認証と DB 付きのバックエンドをすぐ用意したいとき
  - 単一バイナリを置くだけで小さなサービスの裏側を動かしたいとき
  - リアルタイム購読付きのプロトタイプを手早く作りたいとき
links:
  website: https://pocketbase.io/
  repo: https://github.com/pocketbase/pocketbase
  docs: https://pocketbase.io/docs/
sources:
  github: pocketbase/pocketbase
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - javascript
relations:
  depends:
    - sqlite
  alternatives:
    - supabase
    - firebase
---

### 起動

Releases から実行ファイルを取得して起動（管理画面は `http://127.0.0.1:8090/_/`）

```sh
./pocketbase serve
```

管理者（superuser）を作成

```sh
./pocketbase superuser upsert admin@example.com change-me-123
```

### JavaScript SDK

```js
import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');
await pb.collection('users').authWithPassword('test@example.com', 'password123');
const list = await pb.collection('posts').getList(1, 20, { filter: 'published = true' });
```

### Go から拡張

```go
app := pocketbase.New()
if err := app.Start(); err != nil {
	log.Fatal(err)
}
```
