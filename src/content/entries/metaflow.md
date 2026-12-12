---
name:
  en: Metaflow
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - library
  - cli
summary:
  ja: Netflix 発の、データサイエンス・ML／AI のワークフローを Python で書くためのフレームワーク。FlowSpec のステップをローカルで実行し、デコレータでそのまま AWS Batch や Kubernetes の計算資源にスケールさせ、Argo Workflows・Step Functions・Airflow 向けに本番デプロイできる。成果物と実行履歴を自動でバージョン管理する。商用版は Outerbounds が提供。Apache-2.0。
  en: Build, manage and deploy AI/ML systems.
useCases:
  - ローカルで書いたMLワークフローをそのままクラウドの計算資源に移したいとき
  - 実験の成果物と実行履歴を自動でバージョン管理したいとき
  - データサイエンティストが書いたフローをArgoやStep Functionsで本番運用したいとき
links:
  website: https://metaflow.org/
  repo: https://github.com/Netflix/metaflow
  docs: https://docs.metaflow.org/
sources:
  github: Netflix/metaflow
  pypi: metaflow
platforms:
  - linux
  - macos
languages:
  - python
relations:
  depends:
    - python
  alternatives:
    - flyte
  pairs:
    - argo-workflows
    - aws-step-functions
---

### フローを書く（train_flow.py）

```python
from metaflow import FlowSpec, Parameter, step

class TrainFlow(FlowSpec):
    alpha = Parameter("alpha", default=0.5)

    @step
    def start(self):
        self.data = [1, 2, 3]
        self.next(self.train)

    @step
    def train(self):
        self.score = sum(self.data) * self.alpha
        self.next(self.end)

    @step
    def end(self):
        print("score:", self.score)

if __name__ == "__main__":
    TrainFlow()
```

### 実行とデプロイ

```sh
python train_flow.py run --alpha 0.8
python train_flow.py run --with kubernetes
python train_flow.py argo-workflows create
python train_flow.py argo-workflows trigger
```
