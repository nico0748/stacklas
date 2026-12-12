---
name:
  en: httpx (ProjectDiscovery)
aliases:
  - httpx
category:
  main: security
  sub: recon
tags:
  - oss
  - cli
summary:
  ja: 大量のホストに対してHTTPの生存確認・ステータス・タイトル・技術スタックを調べるツール。PythonのHTTPクライアント「httpx」とは別物。
  en: Fast multi-purpose HTTP toolkit for probing.
useCases:
  - 洗い出した大量のホストから HTTP で応答するものを絞り込みたいとき
  - 自社の公開ホストのタイトルや使用技術を一覧化したいとき
  - subfinder の結果をパイプで渡して生存確認したいとき
links:
  website: https://docs.projectdiscovery.io/tools/httpx/overview
  repo: https://github.com/projectdiscovery/httpx
sources:
  github: projectdiscovery/httpx
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  pairs:
    - subfinder
    - nuclei
security:
  caution: true
---

### よく使うコマンド

ホスト一覧を調査（ステータス・タイトル・技術）

```sh
httpx -l hosts.txt -status-code -title -tech-detect
```

特定ポートも確認

```sh
httpx -l hosts.txt -ports 80,443,8080,8443
```
