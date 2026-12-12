---
name:
  en: shadcn/ui
aliases:
  - shadcn
  - shadcn-ui
category:
  main: web
  sub: ui
tags:
  - oss
  - cli
  - library
icon: devicon:shadcn/shadcn-original.svg
summary:
  ja: CLIでコンポーネントのソースを自分のプロジェクトへコピーして使うReact向けコンポーネント集。Tailwind CSSで装飾し、土台はRadix UIかBase UIを選べる（2026年7月から新規の既定はBase UI）。独自レジストリでも配布できる。
  en: A set of beautifully designed components that you can customize, extend, and build on.
useCases:
  - コンポーネントのソースを自分で改造しながら使いたいとき
  - Tailwind CSS で統一した React の UI を作りたいとき
  - 社内向けのコンポーネントを独自レジストリで配布したいとき
links:
  website: https://ui.shadcn.com/
  repo: https://github.com/shadcn-ui/ui
  docs: https://ui.shadcn.com/docs
sources:
  github: shadcn-ui/ui
  npm: shadcn
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - react
    - tailwindcss
  pairs:
    - radix-ui
    - nextjs
    - vite
---

### 初期化

既存の React プロジェクト（Next.js / Vite など）で初期化

```sh
npx shadcn@latest init
```

土台を Radix にする場合

```sh
npx shadcn@latest init -b radix
```

### コンポーネントの追加

ソースが `components/ui/` にコピーされる

```sh
npx shadcn@latest add button dialog
```

上流の変更との差分を確認

```sh
npx shadcn@latest diff button
```

### 使い方

```tsx
import { Button } from '@/components/ui/button';

<Button variant="outline">Click</Button>;
```
