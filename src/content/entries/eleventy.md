---
name:
  en: Eleventy
aliases:
  - 11ty
  - '@11ty/eleventy'
  - Build Awesome
  - buildawesome
  - '@awesome.me/buildawesome'
category:
  main: web
  sub: frontend
tags:
  - oss
  - cli
  - framework
icon: devicon:eleventy/eleventy-original.svg
summary:
  ja: JavaScript製のシンプルな静的サイトジェネレーター（11ty）。Markdown・Nunjucks・Liquidなど複数のテンプレート言語を混在でき、クライアントJSを出力しない。Font Awesome傘下で2026年に「Build Awesome」へ改称中（安定版は@11ty/eleventy 3.x）。
  en: A simpler static site generator.
useCases:
  - 複数のテンプレート言語を混ぜて静的サイトを作りたいとき
  - クライアント JS を出さないシンプルなブログを作りたいとき
  - Node.js 環境で軽量な静的サイトジェネレーターを使いたいとき
links:
  website: https://www.11ty.dev/
  repo: https://github.com/11ty/buildawesome
  docs: https://www.11ty.dev/docs/
sources:
  github: 11ty/buildawesome
  npm: '@11ty/eleventy'
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  depends:
    - nodejs
  alternatives:
    - hugo
    - jekyll
    - astro
---

### 使い始める

インストールして開発サーバーを起動（カレントの Markdown/HTML を `_site/` へ出力）

```sh
npm install @11ty/eleventy --save-dev
npx @11ty/eleventy --serve
```

本番ビルド

```sh
npx @11ty/eleventy
```

### 設定

`eleventy.config.js` で静的ファイルのコピーや入力ディレクトリを指定

```js
export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy('img');
}

export const config = {
  dir: { input: 'src', output: '_site' },
};
```
