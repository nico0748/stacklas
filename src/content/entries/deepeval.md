---
name:
  en: DeepEval
aliases:
  - deepeval
  - Confident AI
category:
  main: observability
  sub: llm-observability
tags:
  - oss
  - library
  - cli
summary:
  ja: LLM アプリのユニットテスト・評価フレームワーク。pytest と同じ感覚でテストケースを書き、G-Eval・回答関連性・忠実性（faithfulness）・ハルシネーションなどの指標を LLM-as-a-judge で計測できる。RAG・エージェント・会話の評価にも対応し、レッドチーミングは姉妹プロジェクトの DeepTeam で行う。Confident AI が開発し、結果は同社のクラウドでも閲覧できる。Apache-2.0。
  en: The LLM Evaluation Framework.
useCases:
  - pytestと同じ感覚でLLMアプリのテストを書きたいとき
  - RAGの回答の忠実性やハルシネーションを指標で測りたいとき
  - LLMアプリの品質評価をCIに組み込みたいとき
links:
  website: https://deepeval.com/
  repo: https://github.com/confident-ai/deepeval
  docs: https://deepeval.com/docs/getting-started
sources:
  github: confident-ai/deepeval
  pypi: deepeval
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - promptfoo
  pairs:
    - pytest
---

### テストを書く

```sh
pip install -U deepeval
export OPENAI_API_KEY=...   # 既定の評価モデルは OpenAI
```

`test_app.py`

```python
from deepeval import assert_test
from deepeval.metrics import GEval
from deepeval.test_case import LLMTestCase, SingleTurnParams


def test_correctness():
    correctness = GEval(
        name="Correctness",
        criteria="Determine if the 'actual output' is correct based on the 'expected output'.",
        evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
        threshold=0.5,
    )
    test_case = LLMTestCase(
        input="What if these shoes don't fit?",
        actual_output=my_app("What if these shoes don't fit?"),
        expected_output="We offer a 30-day full refund at no extra costs.",
    )
    assert_test(test_case, [correctness])
```

### 実行

```sh
deepeval test run test_app.py
deepeval login    # 任意: 結果を Confident AI に記録する
```
