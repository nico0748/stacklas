---
name:
  en: OpenBao
aliases:
  - bao
category:
  main: security
  sub: secret-vault
tags:
  - oss
  - self-hosted
  - server
  - cli
icon: si:openbao
summary:
  ja: HashiCorp Vault が BSL に移行する前の MPL-2.0 版から分岐したコミュニティフォーク。Linux Foundation（OpenSSF）配下で開発され、Vault 互換の API と KV・動的シークレット・PKI などを備える。CLI は bao。
  en: Open source, community-driven fork of Vault managed by the Linux Foundation.
useCases:
  - BSL ではない OSS ライセンスで Vault 互換の基盤を使いたいとき
  - 既存の Vault の API や運用知識を活かして移行したいとき
  - 動的シークレットや PKI をセルフホストで提供したいとき
links:
  website: https://openbao.org/
  repo: https://github.com/openbao/openbao
  docs: https://openbao.org/docs/
sources:
  github: openbao/openbao
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - hcl
relations:
  alternatives:
    - vault
  pairs:
    - kubernetes
security:
  caution: false
---

### 開発サーバー

インメモリで起動（本番禁止）

```sh
bao server -dev
export BAO_ADDR='http://127.0.0.1:8200'
```

### KV シークレット

保存 / 読み出し

```sh
bao kv put secret/myapp api_key=xxxx
bao kv get -field=api_key secret/myapp
```

### 状態確認とポリシー

```sh
bao status
bao policy write myapp-read policy.hcl
```
