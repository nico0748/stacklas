---
name:
  en: Husky
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: npmプロジェクトでGitフックを簡単に設定するツール。.husky/配下のシェルスクリプトがフックになる。lint-stagedと組み合わせ、変更ファイルだけをLint・整形するのが定番。
  en: Modern native Git hooks made easy.
useCases:
  - npm プロジェクトでコミット前に Lint やテストを自動実行したいとき
  - lint-staged と組み合わせて変更ファイルだけを整形したいとき
  - チーム全員に同じ Git フックを npm install で配りたいとき
links:
  website: https://typicode.github.io/husky/
  repo: https://github.com/typicode/husky
sources:
  github: typicode/husky
  npm: husky
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - shell
relations:
  depends:
    - nodejs
  pairs:
    - eslint
    - prettier
---

### セットアップ

インストールして初期化（prepare スクリプトと .husky/pre-commit を作成）

```sh
npm i -D husky
npx husky init
```

### フックを書く

.husky/pre-commit の中身（シェルスクリプト）

```sh
npm test
```

lint-staged と組み合わせる

```sh
npm i -D lint-staged
echo "npx lint-staged" > .husky/pre-commit
```

```json
{
  "lint-staged": {
    "*.{js,ts}": "eslint --fix",
    "*.{json,md,css}": "prettier --write"
  }
}
```
