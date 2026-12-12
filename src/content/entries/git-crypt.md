---
name:
  en: git-crypt
category:
  main: security
  sub: secret-injection
tags:
  - oss
  - cli
icon: devicon:git/git-original.svg
summary:
  ja: Git リポジトリ内の指定したファイルを、コミット時に自動で暗号化しチェックアウト時に復号する透過的な暗号化ツール。.gitattributes で対象を指定し、鍵を持たない人には暗号化されたバイナリに見える。共有は GPG でメンバーを追加するか、対称鍵をエクスポートして CI で使う。ファイル丸ごとの暗号化で、鍵のローテーションやアクセスの取り消しには向かない。C++ 製で GPL-3.0。アイコンは Git のロゴ。
  en: Transparent file encryption in git.
useCases:
  - リポジトリ内の一部の設定ファイルだけを透過的に暗号化したいとき
  - 鍵を持つメンバーだけが機密ファイルを読めるようにしたいとき
  - 既存の Git の操作を変えずに機密ファイルを管理したいとき
links:
  website: https://www.agwa.name/projects/git-crypt/
  repo: https://github.com/AGWA/git-crypt
sources:
  github: AGWA/git-crypt
platforms:
  - linux
  - macos
  - windows
languages:
  - cpp
relations:
  pairs:
    - git
  alternatives:
    - sops
security:
  caution: false
---

### 初期化と対象ファイルの指定

```sh
git-crypt init
```

.gitattributes

```text
secrets/** filter=git-crypt diff=git-crypt
*.key filter=git-crypt diff=git-crypt
```

### メンバー追加・状態確認・施錠

```sh
git-crypt add-gpg-user alice@example.com
git-crypt status
git-crypt lock
git-crypt unlock
```

### 対称鍵で共有（CI など）

```sh
git-crypt export-key /path/to/git-crypt.key
git-crypt unlock /path/to/git-crypt.key
```
