---
name:
  en: Argo Workflows
aliases:
  - argo
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - cli
  - server
summary:
  ja: Kubernetes ネイティブのワークフローエンジン。各ステップをコンテナ（Pod）として実行し、ステップ列や DAG を CRD（YAML）で定義する。CI/CD、データ処理、機械学習パイプラインに使われ、Web UI と argo CLI で操作する。CNCF の Graduated プロジェクトで Apache-2.0。
  en: Workflow engine for Kubernetes.
useCases:
  - Kubernetes上で各ステップをコンテナとして実行したいとき
  - 機械学習パイプラインをKubernetesのリソースとして定義したいとき
  - 大量の並列ジョブをDAGでKubernetesに流したいとき
links:
  website: https://argoproj.github.io/workflows/
  repo: https://github.com/argoproj/argo-workflows
  docs: https://argo-workflows.readthedocs.io/
sources:
  github: argoproj/argo-workflows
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
  alternatives:
    - airflow
---

### インストール（クイックスタート）

```sh
kubectl create namespace argo
kubectl apply --server-side -n argo -f \
  "https://github.com/argoproj/argo-workflows/releases/download/${ARGO_WORKFLOWS_VERSION}/quick-start-minimal.yaml"
kubectl -n argo port-forward service/argo-server 2746:2746
```

### ワークフロー定義

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Workflow
metadata:
  generateName: hello-world-
spec:
  entrypoint: hello-world
  templates:
    - name: hello-world
      container:
        image: busybox
        command: [echo]
        args: ["hello world"]
```

### argo CLI

```sh
argo submit -n argo --watch hello-world.yaml
argo list -n argo
argo get -n argo @latest
argo logs -n argo @latest
```
