---
name:
  en: commitlint
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: si:commitlint
summary:
  ja: コミットメッセージが規約（Conventional Commitsなど）に沿っているかを検査するツール。HuskyやLefthookのcommit-msgフックやCIで使い、semantic-releaseなどの自動リリース・変更履歴生成の前提を整える。
  en: Lint commit messages.
useCases:
  - コミットメッセージを Conventional Commits の形式に揃えたいとき
  - semantic-release で自動リリースや変更履歴の生成をしたいとき
  - commit-msg フックで規約外のコミットを弾きたいとき
links:
  website: https://commitlint.js.org/
  repo: https://github.com/conventional-changelog/commitlint
sources:
  github: conventional-changelog/commitlint
  npm: "@commitlint/cli"
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  depends:
    - nodejs
  pairs:
    - husky
    - lefthook
    - git
---

### 導入

Conventional Commits の設定で導入

```sh
npm install --save-dev @commitlint/cli @commitlint/config-conventional
echo "export default { extends: ['@commitlint/config-conventional'] };" > commitlint.config.js
```

### Husky の commit-msg フックに登録

```sh
echo "npx --no -- commitlint --edit \$1" > .husky/commit-msg
```

### CI で過去のコミットを検査

直前のコミットを検査

```sh
npx commitlint --from HEAD~1 --to HEAD --verbose
```
