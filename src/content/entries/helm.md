---
name:
  en: Helm
category:
  main: infra
  sub: container
tags:
  - oss
  - cli
icon: devicon:helm/helm-original.svg
summary:
  ja: Kubernetesのパッケージマネージャ。アプリ一式のマニフェストを「チャート」として配布・設定・アップグレードする。
  en: The package manager for Kubernetes.
useCases:
  - Kubernetesアプリのマニフェスト一式を環境ごとに値を変えて配布したいとき
  - 公開されているチャートでミドルウェアをクラスタに導入したいとき
  - Kubernetesアプリのアップグレードやロールバックを管理したいとき
links:
  website: https://helm.sh/
  repo: https://github.com/helm/helm
  docs: https://helm.sh/docs/
sources:
  github: helm/helm
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - yaml
relations:
  depends:
    - kubernetes
---

### よく使うコマンド

リポジトリ追加と検索

```sh
helm repo add bitnami https://charts.bitnami.com/bitnami
helm search repo postgresql
```

インストール / アップグレード

```sh
helm upgrade --install mydb bitnami/postgresql -f values.yaml
```

テンプレート展開だけ確認

```sh
helm template mychart ./chart
```
