---
name:
  en: direnv
category:
  main: security
  sub: secret-injection
tags:
  - oss
  - cli
summary:
  ja: ディレクトリに入ると .envrc を読み込んで環境変数を設定し、出ると元に戻すシェル拡張。プロジェクトごとの環境変数や PATH の切り替えに使う。.envrc は direnv allow で明示的に許可したものだけ実行される。MIT。
  en: Unclutter your .profile.
useCases:
  - プロジェクトのディレクトリに入ったときだけ環境変数を設定したいとき
  - リポジトリごとに PATH やツールのバージョンを切り替えたいとき
  - 複数の案件で異なるクラウドの認証設定を使い分けたいとき
links:
  website: https://direnv.net/
  repo: https://github.com/direnv/direnv
  docs: https://direnv.net/man/direnv-stdlib.1.html
sources:
  github: direnv/direnv
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - shell
relations:
  alternatives:
    - mise
security:
  caution: false
---

### シェルに組み込む

```sh
echo 'eval "$(direnv hook zsh)"' >> ~/.zshrc
```

### .envrc を書いて許可

```sh
echo 'export API_URL=http://localhost:8080' > .envrc
direnv allow .
```

### stdlib の例（.envrc）

.env を読む / PATH に追加 / Python 仮想環境を作る

```sh
dotenv
PATH_add bin
layout python3
```
