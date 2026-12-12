---
name:
  en: subfinder
category:
  main: security
  sub: recon
tags:
  - oss
  - cli
summary:
  ja: ProjectDiscovery製のパッシブなサブドメイン列挙ツール。公開情報源（証明書透過ログ・各種API）からサブドメインを集める。
  en: Passive subdomain discovery tool.
useCases:
  - 対象に通信せずに公開情報からサブドメインを集めたいとき
  - バグバウンティの対象範囲のサブドメインを素早く列挙したいとき
  - 自社ドメインの把握していないサブドメインを見つけたいとき
links:
  website: https://docs.projectdiscovery.io/tools/subfinder/overview
  repo: https://github.com/projectdiscovery/subfinder
sources:
  github: projectdiscovery/subfinder
platforms:
  - linux
  - macos
  - windows
languages:
  - go
security:
  caution: true
---

### よく使うコマンド

インストール

```sh
go install -v github.com/projectdiscovery/subfinder/v2/cmd/subfinder@latest
```

サブドメインを列挙

```sh
subfinder -d example.com -silent
```

生存確認までパイプ

```sh
subfinder -d example.com -silent | httpx -silent -title -status-code
```
