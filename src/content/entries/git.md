---
name:
  en: Git
category:
  main: devtools
  sub: vcs
tags:
  - oss
  - cli
icon: devicon:git/git-original.svg
summary:
  ja: 分散型バージョン管理システム。ほぼすべての開発プロジェクトで使われる。
  en: Distributed version control system.
useCases:
  - ソースコードの変更履歴を残していつでも戻せるようにしたいとき
  - ブランチを切って複数の機能開発を並行して進めたいとき
  - GitHubなどでチームとコードを共有してレビューしたいとき
links:
  website: https://git-scm.com/
  repo: https://github.com/git/git
  docs: https://git-scm.com/docs
sources:
  github: git/git
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
license: GPL-2.0
platforms:
  - linux
  - macos
  - windows
languages:
  - c
relations:
  pairs:
    - github-actions
---

### 日常操作

ブランチを作って切り替え

```sh
git switch -c feature/x
```

変更の一部だけステージ

```sh
git add -p
```

直前のコミットを修正

```sh
git commit --amend
```

履歴をグラフ表示

```sh
git log --oneline --graph --all
```

作業を一時退避

```sh
git stash push -m "wip"
git stash pop
```

### 取り消し

ファイルの変更を戻す

```sh
git restore path/to/file
```

ステージを外す

```sh
git restore --staged path/to/file
```

コミットを打ち消すコミット

```sh
git revert <commit>
```

消したコミットを探す

```sh
git reflog
```

### 整理

main に追従（rebase）

```sh
git fetch origin
git rebase origin/main
```

マージ済みブランチを削除

```sh
git branch --merged | grep -v "\*\|main" | xargs git branch -d
```
