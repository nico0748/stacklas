---
name:
  en: code-server
aliases:
  - coder/code-server
category:
  main: devtools
  sub: editor
tags:
  - oss
  - self-hosted
  - server
summary:
  ja: Coder社が開発する、VS Codeをサーバーで動かしてブラウザから使えるようにするソフトウェア（MIT）。手元の端末に依存せず、強力なリモートマシンやクラウド上の開発環境を、iPadなど任意のブラウザから操作できる。拡張機能はOpen VSXから入れる。インストールスクリプト、各種パッケージ、Dockerイメージで導入できる。
  en: VS Code in the browser.
useCases:
  - iPad などブラウザだけの端末から VS Code で開発したいとき
  - 強力なリモートマシン上の開発環境をブラウザで使いたいとき
  - チームに同じ開発環境を自社サーバーで配りたいとき
links:
  website: https://coder.com/docs/code-server
  repo: https://github.com/coder/code-server
sources:
  github: coder/code-server
  npm: code-server
platforms:
  - linux
  - macos
  - web
languages:
  - typescript
relations:
  alternatives:
    - vscodium
  pairs:
    - docker
---

### インストールと起動

インストールスクリプト（事前に --dry-run で内容を確認できる）

```sh
curl -fsSL https://code-server.dev/install.sh | sh -s -- --dry-run
curl -fsSL https://code-server.dev/install.sh | sh
```

起動（既定は 127.0.0.1:8080。パスワードは設定ファイルに書かれる）

```sh
code-server
cat ~/.config/code-server/config.yaml
```

### Docker で起動

```sh
docker run -it --name code-server -p 127.0.0.1:8080:8080 \
  -v "$HOME/.config:/home/coder/.config" \
  -v "$PWD:/home/coder/project" \
  codercom/code-server:latest
```
