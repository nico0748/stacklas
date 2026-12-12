---
name:
  en: Prisma
category:
  main: data
  sub: orm
tags:
  - oss
  - library
icon: devicon:prisma/prisma-original.svg
summary:
  ja: TypeScript向けのORM。スキーマファイルから型安全なクライアントを生成し、マイグレーションも管理する。
  en: Type-safe ORM for Node.js and TypeScript.
useCases:
  - スキーマファイルから型安全な DB クライアントを生成したいとき
  - Node.js アプリのマイグレーションを宣言的に管理したいとき
  - TypeScript のバックエンドで補完の効く DB アクセスを書きたいとき
links:
  website: https://www.prisma.io/
  repo: https://github.com/prisma/prisma
  docs: https://www.prisma.io/docs
sources:
  github: prisma/prisma
  npm: prisma
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  pairs:
    - postgresql
---

### よく使うコマンド

初期化

```sh
npx prisma init
```

開発用マイグレーション

```sh
npx prisma migrate dev --name init
```

クライアント生成

```sh
npx prisma generate
```

GUIでデータ閲覧

```sh
npx prisma studio
```
