---
name:
  en: Volatility 3
aliases:
  - volatility
  - vol.py
category:
  main: security
  sub: forensics
tags:
  - oss
  - cli
summary:
  ja: メモリダンプを解析するフォレンジックフレームワーク。プロセス・ネットワーク接続・注入コードなどをメモリイメージから抽出する。
  en: Memory forensics framework.
useCases:
  - インシデント対応で取得したメモリダンプから不審なプロセスを探したいとき
  - メモリ上の通信先や注入されたコードを調べたいとき
  - CTF のメモリフォレンジック問題を解きたいとき
links:
  website: https://volatilityfoundation.org/
  repo: https://github.com/volatilityfoundation/volatility3
  docs: https://volatility3.readthedocs.io/
sources:
  github: volatilityfoundation/volatility3
  pypi: volatility3
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  pairs:
    - yara
security:
  caution: true
---

### よく使うプラグイン（Windows）

OS情報

```sh
vol -f mem.raw windows.info
```

プロセス一覧 / ツリー

```sh
vol -f mem.raw windows.pslist
vol -f mem.raw windows.pstree
```

ネットワーク接続

```sh
vol -f mem.raw windows.netscan
```

コード注入の疑い

```sh
vol -f mem.raw windows.malfind
```

コマンドライン

```sh
vol -f mem.raw windows.cmdline
```
