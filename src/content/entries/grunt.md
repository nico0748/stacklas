---
name:
  en: Grunt
aliases:
  - grunt.js
  - Gruntfile
category:
  main: devtools
  sub: task-runner
tags:
  - oss
  - cli
icon: devicon:grunt/grunt-original.svg
summary:
  ja: 設定ベースのJavaScriptタスクランナーの元祖。Gruntfile.jsにプラグイン（grunt-contrib-*）の設定を書いて、圧縮・結合・Lintなどを実行する。新規採用はほぼなく保守中心だが、古いプロジェクトでは現役。
  en: The JavaScript Task Runner.
useCases:
  - Gruntで構築された既存のフロントエンドのビルドを保守するとき
  - 設定ファイルだけで圧縮・結合などの定型処理を組みたいとき
links:
  website: https://gruntjs.com/
  repo: https://github.com/gruntjs/grunt
sources:
  github: gruntjs/grunt
  npm: grunt
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  depends:
    - nodejs
---

### セットアップ

```sh
npm install -g grunt-cli
npm install --save-dev grunt grunt-contrib-uglify
```

### Gruntfile.js の例

```js
module.exports = function (grunt) {
  grunt.initConfig({
    uglify: {
      build: {
        src: 'src/app.js',
        dest: 'dist/app.min.js',
      },
    },
  });

  grunt.loadNpmTasks('grunt-contrib-uglify');
  grunt.registerTask('default', ['uglify']);
};
```

### 実行

```sh
grunt
grunt uglify
grunt --help
```
