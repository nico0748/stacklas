---
name:
  en: Kubernetes
aliases:
  - k8s
  - kubectl
category:
  main: infra
  sub: container
tags:
  - oss
  - server
icon: devicon:kubernetes/kubernetes-original.svg
summary:
  ja: コンテナのデプロイ・スケーリング・自己修復を自動化するオーケストレーションシステム。クラウドネイティブの事実上の標準。
  en: Production-grade container orchestration.
useCases:
  - 多数のコンテナを複数ノードにまたがって運用したいとき
  - 負荷に応じてコンテナを自動でスケールさせたいとき
  - 落ちたコンテナを自動で再起動して可用性を保ちたいとき
links:
  website: https://kubernetes.io/
  repo: https://github.com/kubernetes/kubernetes
  docs: https://kubernetes.io/docs/
sources:
  github: kubernetes/kubernetes
platforms:
  - linux
languages:
  - go
  - yaml
relations:
  depends:
    - docker
---

### kubectl

リソース一覧（全Namespace）

```sh
kubectl get pods -A
```

詳細とイベント

```sh
kubectl describe pod <pod>
```

ログを追う

```sh
kubectl logs -f deploy/myapp
```

マニフェスト適用

```sh
kubectl apply -f k8s/
```

ポートフォワード

```sh
kubectl port-forward svc/myapp 8080:80
```

コンテキスト切り替え

```sh
kubectl config use-context my-cluster
```
