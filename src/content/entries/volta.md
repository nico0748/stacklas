---
name:
  en: Volta
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
summary:
  ja: Rust製のJavaScriptツールチェーン管理。Node.jsとnpm/Yarn/pnpmのバージョンをpackage.jsonの`volta`フィールドに固定でき、Windowsにも対応。ただし公式に「unmaintained（メンテナンス終了）」と告知されており、miseへの移行が推奨されている。
  en: The Hassle-Free JavaScript Tool Manager.
useCases:
  - Voltaで管理されている既存のNode.js環境を保守するとき
  - Voltaからmiseなどへの移行を計画するとき
links:
  website: https://volta.sh/
  repo: https://github.com/volta-cli/volta
  docs: https://docs.volta.sh/
sources:
  github: volta-cli/volta
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - javascript
relations:
  alternatives:
    - nvm
    - fnm
    - mise
    - proto
---

### インストールと基本

インストール（macOS / Linux）

```sh
curl https://get.volta.sh | bash
```

Node.js とパッケージマネージャをデフォルトとして入れる

```sh
volta install node@22
volta install pnpm
```

### プロジェクトに固定

package.json の `volta` フィールドに書き込む

```sh
volta pin node@22 npm@10
```

グローバルに入れたCLIツールも管理対象

```sh
volta install typescript
volta list
```
