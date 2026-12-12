---
name:
  en: Inertia.js
aliases:
  - inertia
  - inertiajs
  - '@inertiajs/react'
  - '@inertiajs/vue3'
  - inertia-laravel
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: si:inertia
summary:
  ja: サーバー側のルーティング・コントローラーをそのまま使い、ページをReact・Vue・Svelteのコンポーネントとして描画するSPA構築用のアダプター。APIを別に作らずにSPAを作れる。Laravel公式スターターキットで採用されている。
  en: Build single-page apps, without building an API.
useCases:
  - Laravel のルーティングのまま React や Vue で画面を作りたいとき
  - API を別に作らずに SPA を構築したいとき
  - Laravel の公式スターターキットで開発を始めたいとき
links:
  website: https://inertiajs.com/
  repo: https://github.com/inertiajs/inertia
  docs: https://inertiajs.com/docs/v3/getting-started
sources:
  github: inertiajs/inertia
  npm: '@inertiajs/core'
platforms:
  - web
languages:
  - javascript
  - typescript
  - php
relations:
  pairs:
    - laravel
    - rails
    - react
    - vue
    - svelte
---

### 導入（Laravel）

スターターキットで React / Vue / Svelte を選ぶと Inertia 構成になる

```sh
laravel new my-app
```

既存アプリに手動で入れる場合

```sh
composer require inertiajs/inertia-laravel
npm install @inertiajs/react
```

### コントローラーからページを返す

```php
use Inertia\Inertia;

return Inertia::render('Users/Index', [
    'users' => User::all(),
]);
```

### ページコンポーネント

props で受け取り、`Link` で SPA 遷移する

```tsx
import { Link } from '@inertiajs/react';

export default function Index({ users }) {
  return users.map((u) => <Link key={u.id} href={`/users/${u.id}`}>{u.name}</Link>);
}
```
