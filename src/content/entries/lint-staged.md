---
name:
  en: lint-staged
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:git/git-original.svg
summary:
  ja: Gitでステージされたファイルだけに対してLinterやフォーマッタを実行するツール。pre-commitフックから呼び出し、変更したファイルだけを高速にチェック・自動修正する。Huskyとの組み合わせが定番。
  en: Run tasks like formatters and linters against staged git files.
useCases:
  - ステージしたファイルだけに Linter やフォーマッタをかけたいとき
  - 大きなリポジトリでもコミット前のチェックを速く済ませたいとき
  - Husky の pre-commit フックから自動修正を走らせたいとき
links:
  repo: https://github.com/lint-staged/lint-staged
  docs: https://github.com/lint-staged/lint-staged#readme
sources:
  github: lint-staged/lint-staged
  npm: lint-staged
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  depends:
    - nodejs
    - git
  pairs:
    - husky
    - eslint
    - prettier
---

### 導入

```sh
npm install --save-dev lint-staged
```

### 設定（package.json）

拡張子ごとに実行するコマンドを指定（ファイル名は自動で渡される）

```json
{
  "lint-staged": {
    "*.{js,ts,tsx}": "eslint --fix",
    "*.{json,md,css}": "prettier --write"
  }
}
```

### Husky の pre-commit フックに登録

```sh
echo "npx lint-staged" > .husky/pre-commit
```

### 全ファイルに対して実行

```sh
npx lint-staged --all
```
