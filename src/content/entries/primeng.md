---
name:
  en: PrimeNG
aliases:
  - primeng
category:
  main: web
  sub: ui
tags:
  - library
  - freemium
  - paid
icon: devicon:primeng/primeng-original.svg
summary:
  ja: PrimeTek社のAngular向けUIコンポーネント集で、Angular Materialと並ぶ定番。2026年7月のv22からPrimeUIの独自ライセンス（個人・小規模組織は無償、それ以外は有料）に変わり、GitHubリポジトリはアーカイブされた。v21まではMIT。
  en: The Most Complete Angular UI Component Library.
useCases:
  - Angular で業務アプリ向けの部品を一通り揃えたいとき
  - 既存の PrimeNG v21 以前のアプリを保守したいとき
links:
  website: https://primeng.dev/
sources:
  npm: primeng
license: PrimeUI License（v21 までは MIT）
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - angular
---

### インストール（v21 / MIT 版の例）

```sh
npm install primeng@21 @primeuix/themes
```

`app.config.ts`

```ts
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';

export const appConfig = {
  providers: [providePrimeNG({ theme: { preset: Aura } })],
};
```

### 使い方

```ts
import { ButtonModule } from 'primeng/button';
```

```html
<p-button label="Submit" (onClick)="save()" />
```
