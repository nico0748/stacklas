---
name:
  en: unbuild
category:
  main: web
  sub: build
tags:
  - oss
  - cli
icon: si:unjs
summary:
  ja: UnJS製のRollupベースのライブラリ向けビルドツール。package.jsonからエントリと出力形式を推測し、ESM/CJSと型定義を生成する。--stubで再ビルドなしに開発中のパッケージをリンクできる。Nuxtのモジュール開発などで使われ、Rolldownベースの後継obuildが試験中。
  en: A unified JavaScript build system.
useCases:
  - package.json から推測させて設定少なくライブラリをビルドしたいとき
  - Nuxt のモジュールを開発したいとき
  - --stub で再ビルドなしに開発中のパッケージを試したいとき
links:
  repo: https://github.com/unjs/unbuild
  docs: https://github.com/unjs/unbuild#readme
sources:
  github: unjs/unbuild
  npm: unbuild
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  depends:
    - rollup
  alternatives:
    - tsdown
    - tsup
  pairs:
    - nuxt
---

### よく使うコマンド

ビルド

```sh
npx unbuild
```

dist にスタブを作り、ソース変更を再ビルドなしで反映させる

```sh
npx unbuild --stub
```

### 設定（build.config.ts）

```ts
import { defineBuildConfig } from 'unbuild';

export default defineBuildConfig({
  entries: ['./src/index'],
  declaration: true,
  rollup: {
    emitCJS: true,
  },
});
```
