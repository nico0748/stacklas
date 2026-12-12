---
name:
  en: Lefthook
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: si:lefthook
summary:
  ja: Evil Martians製のGo製Gitフックマネージャ。単一バイナリで言語を問わず使え、lefthook.ymlにコマンドを書くと並列実行やステージ済みファイルの絞り込みができる。
  en: Fast and powerful Git hooks manager for any type of projects.
useCases:
  - Node.js 以外のプロジェクトでも Git フックを管理したいとき
  - 複数のチェックを並列に動かしてコミット前の待ち時間を減らしたいとき
  - モノレポで言語の違うツールのフックを1つの YAML で管理したいとき
links:
  website: https://lefthook.dev/
  repo: https://github.com/evilmartians/lefthook
sources:
  github: evilmartians/lefthook
  npm: lefthook
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - yaml
relations:
  alternatives:
    - husky
---

### セットアップ

インストールしてフックを登録

```sh
npm i -D lefthook
npx lefthook install
```

### 設定（lefthook.yml）

ステージ済みファイルだけを並列に検査

```yaml
pre-commit:
  parallel: true
  jobs:
    - name: lint
      glob: "*.{js,ts}"
      run: npx eslint --fix {staged_files}
      stage_fixed: true
    - name: format
      glob: "*.py"
      run: ruff format {staged_files}
      stage_fixed: true
```

### 手動実行

```sh
npx lefthook run pre-commit
```
