---
name:
  en: Changesets
aliases:
  - "@changesets/cli"
  - changeset
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
summary:
  ja: npmパッケージ（特にモノレポ）のバージョン管理とCHANGELOG生成のツール。変更ごとにMarkdownの「changeset」を書いておき、リリース時にまとめてsemverのバージョンを上げ、CHANGELOGを更新して公開する。GitHub Actions用のchangesets/actionでリリースPRを自動化できる。
  en: A way to manage your versioning and changelogs with a focus on monorepos.
useCases:
  - モノレポ内の複数npmパッケージのバージョンをまとめて上げたいとき
  - 変更内容からCHANGELOGを自動で生成したいとき
  - GitHub Actionsでリリース用のPRを自動作成したいとき
links:
  repo: https://github.com/changesets/changesets
sources:
  github: changesets/changesets
  npm: "@changesets/cli"
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  pairs:
    - pnpm
    - github-actions
    - turborepo
---

### セットアップ

```sh
npm install -D @changesets/cli
npx changeset init
```

### リリースの流れ

変更内容と semver の種類（patch/minor/major）を記録（.changeset/*.md ができる）

```sh
npx changeset
```

バージョンと CHANGELOG を更新 / npm に公開

```sh
npx changeset version
npx changeset publish
```

### GitHub Actions

```yaml
- uses: changesets/action@v1
  with:
    publish: npx changeset publish
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
    NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
```
