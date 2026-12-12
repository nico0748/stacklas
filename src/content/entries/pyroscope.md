---
name:
  en: Grafana Pyroscope
aliases:
  - pyroscope
  - pyroscope-io
  - Phlare
category:
  main: observability
  sub: tracing
tags:
  - oss
  - self-hosted
  - server
summary:
  ja: 継続的プロファイリング基盤。本番で CPU・メモリ・ロック待ちなどのプロファイルを常時収集し、フレームグラフを時系列で比較してボトルネックを探せる。各言語の SDK・eBPF・Grafana Alloy から送れ、トレースとも紐付く。2023 年に Grafana Labs が買収し Phlare と統合。AGPLv3。
  en: Continuous profiling platform. Debug performance issues down to a single line of code.
useCases:
  - 本番環境で CPU やメモリを食っている関数を継続的に探したいとき
  - デプロイ前後のフレームグラフを比較して性能劣化を調べたいとき
  - 遅いトレースとプロファイルを紐付けて原因を特定したいとき
links:
  website: https://grafana.com/oss/pyroscope/
  repo: https://github.com/grafana/pyroscope
  docs: https://grafana.com/docs/pyroscope/latest/
sources:
  github: grafana/pyroscope
platforms:
  - linux
  - macos
languages:
  - go
  - typescript
relations:
  pairs:
    - grafana
    - grafana-alloy
---

### サーバーの起動

UI・API は :4040

```sh
docker run -it -p 4040:4040 grafana/pyroscope
```

```sh
brew install pyroscope-io/brew/pyroscope
brew services start pyroscope
```

### Python SDK

```sh
pip install pyroscope-io
```

```python
import pyroscope

pyroscope.configure(
    application_name="checkout.api",
    server_address="http://pyroscope:4040",
    tags={"region": "ap-northeast-1"},
)
```

### Go SDK

```go
import "github.com/grafana/pyroscope-go"

pyroscope.Start(pyroscope.Config{
    ApplicationName: "checkout.api",
    ServerAddress:   "http://pyroscope:4040",
})
```
