---
name:
  en: Flyte
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - library
  - cli
  - self-hosted
summary:
  ja: ML・データパイプラインや AI エージェントを純粋な Python でオーケストレーションする Kubernetes ベースの基盤。タスクごとのコンテナイメージ・リソース指定、キャッシュ、型付きの入出力、並列実行を備える。Flyte 2（Python SDK は flyte パッケージ）が GA となり、Flyte 1（flytekit）も保守されている。LF AI & Data Foundation の Graduated プロジェクトで Apache-2.0。マネージド版は Union.ai。
  en: Reliably orchestrate ML pipelines, models, and agents at scale — in pure Python.
useCases:
  - MLパイプラインのタスクごとにコンテナやGPUを指定したいとき
  - 型付きの入出力とキャッシュで再現性のあるML実験を回したいとき
  - Kubernetes上でPythonのワークフローを大規模に並列実行したいとき
links:
  website: https://flyte.org/
  repo: https://github.com/flyteorg/flyte
sources:
  github: flyteorg/flyte
  pypi: flyte
platforms:
  - linux
  - macos
languages:
  - python
  - go
relations:
  depends:
    - kubernetes
  alternatives:
    - airflow
---

### インストール

```sh
uv pip install flyte
```

### タスクを書く（hello.py）

```python
import asyncio
import flyte

env = flyte.TaskEnvironment(
    name="hello_world",
    image=flyte.Image.from_debian_base(python_version=(3, 12)),
)

@env.task
def calculate(x: int) -> int:
    return x * 2 + 5

@env.task
async def main(numbers: list[int]) -> float:
    results = await asyncio.gather(*[calculate.aio(n) for n in numbers])
    return sum(results) / len(results)

if __name__ == "__main__":
    flyte.init()
    run = flyte.run(main, numbers=list(range(10)))
    print(run.result)
```

### CLI で実行

```sh
flyte run hello.py main --numbers '[1,2,3]'
```
