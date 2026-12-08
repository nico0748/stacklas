---
name:
  en: Podman
category:
  main: infra
  sub: container
tags:
  - oss
  - cli
icon: devicon:podman/podman-original.svg
summary:
  ja: デーモン不要・ルートレスで動くコンテナエンジン。Docker互換のCLIを持ち、Pod単位の管理もできる。
  en: Daemonless, rootless container engine.
links:
  website: https://podman.io/
  repo: https://github.com/containers/podman
sources:
  github: containers/podman
platforms:
  - linux
  - macos
  - windows
languages:
  - go
---

### よく使うコマンド

Docker と同じ感覚で実行

```sh
podman run --rm -it alpine sh
```

macOS/Windows で VM を初期化

```sh
podman machine init
podman machine start
```
