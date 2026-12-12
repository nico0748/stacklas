---
name:
  en: Glances
aliases:
  - glances
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - cli
  - server
summary:
  ja: Python 製のクロスプラットフォームなシステム監視ツール。CPU・メモリ・ディスク・ネットワーク・センサー・コンテナ・プロセスを 1 画面に表示し、Web UI・REST API・クライアント／サーバーモードを持つ。InfluxDB・Prometheus など多数の出力先へのエクスポートにも対応。LGPL-3.0。
  en: A top/htop alternative for GNU/Linux, BSD, macOS and Windows operating systems.
useCases:
  - 1つの画面でサーバーのリソースやコンテナの状況を確認したいとき
  - リモートのマシンの状態を Web UI や REST API で見たいとき
  - 収集したメトリクスを InfluxDB や Prometheus へ送りたいとき
links:
  website: https://nicolargo.github.io/glances/
  repo: https://github.com/nicolargo/glances
  docs: https://glances.readthedocs.io/
sources:
  github: nicolargo/glances
  pypi: glances
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - python
relations:
  alternatives:
    - btop
    - htop
---

### インストールと起動

```sh
pipx install 'glances[all]'
glances
```

Docker（ホストの情報を見るために PID 名前空間とネットワークを共有）

```sh
docker run --rm -it --pid host --network host \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  nicolargo/glances:latest-full
```

### Web UI・リモート監視

Glances 5 では Web UI と REST API のサーバーモードが `-s`（`-w` は別名）に統一された

```sh
glances -s                  # Web UI と REST API（http://localhost:61208、既定は 127.0.0.1 で待ち受け）
glances -s -B 0.0.0.0       # 他のマシンから接続できるようにする（認証は既定で無効なので注意）
glances -c 192.0.2.10       # TUI クライアントとしてリモートのサーバーを表示
```

### エクスポート

```sh
glances --export prometheus           # Prometheus からスクレイプできるエンドポイントを公開
glances --export influxdb2 -q         # 設定ファイルの [influxdb2] に送る（画面表示なし）
glances --stdout cpu.user,mem.percent # 指定項目を標準出力へ
```
