---
name:
  en: Drizzle ORM
aliases:
  - drizzle
category:
  main: data
  sub: orm
tags:
  - oss
  - library
icon: si:drizzle
summary:
  ja: SQLに近い書き味の軽量TypeScript ORM。スキーマをTypeScriptで定義し、型推論で安全にクエリを書ける。
  en: Lightweight, SQL-like TypeScript ORM.
links:
  website: https://orm.drizzle.team/
  repo: https://github.com/drizzle-team/drizzle-orm
sources:
  github: drizzle-team/drizzle-orm
  npm: drizzle-orm
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  alternatives:
    - prisma
---

### drizzle-kit

マイグレーション生成と適用

```sh
npx drizzle-kit generate
npx drizzle-kit migrate
```

スキーマをDBへ直接反映（開発用）

```sh
npx drizzle-kit push
```
