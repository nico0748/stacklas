---
name:
  en: gulp
aliases:
  - gulp.js
  - gulpfile
category:
  main: devtools
  sub: task-runner
tags:
  - oss
  - cli
icon: devicon:gulp/gulp-plain.svg
summary:
  ja: Node.jsのストリームでファイル処理をつなぐタスクランナー。gulpfile.jsにJavaScriptでタスクを書き、Sassのコンパイルや画像の最適化、ファイル監視などをプラグインで組み合わせる。最盛期は過ぎ、新規ではViteやnpm scriptsを使うことが多いが、既存のWeb制作の現場では今も使われている。現行は5系。
  en: A toolkit to automate & enhance your workflow.
useCases:
  - 既存のWeb制作案件でSassのコンパイルや画像最適化を自動化したいとき
  - ファイル監視で変更のたびにビルド処理を走らせたいとき
  - JavaScriptのコードでファイル処理の流れを柔軟に書きたいとき
links:
  website: https://gulpjs.com/
  repo: https://github.com/gulpjs/gulp
  docs: https://gulpjs.com/docs/en/getting-started/quick-start
sources:
  github: gulpjs/gulp
  npm: gulp
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  alternatives:
    - grunt
    - vite
  depends:
    - nodejs
---

### セットアップ

```sh
npm install -g gulp-cli
npm install --save-dev gulp
```

### gulpfile.js の例

```js
const { src, dest, watch, series, parallel } = require('gulp');

function copyHtml() {
  return src('src/**/*.html').pipe(dest('dist'));
}

function copyAssets() {
  return src('src/assets/**/*', { encoding: false }).pipe(dest('dist/assets'));
}

exports.build = parallel(copyHtml, copyAssets);
exports.default = series(exports.build, () => watch('src/**/*', exports.build));
```

### 実行

```sh
gulp
gulp build
gulp --tasks
```
