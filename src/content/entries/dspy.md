---
name:
  en: DSPy
aliases:
  - dspy
  - Declarative Self-improving Python
category:
  main: ai
  sub: framework
tags:
  - oss
  - framework
summary:
  ja: Stanford NLP発の「プロンプトを書く代わりにプログラムする」LLMフレームワーク。入出力のシグネチャとモジュールで処理を組み、GEPA・MIPROv2などのオプティマイザがプロンプトや少数例を自動で最適化する。MITライセンス。
  en: The framework for programming—rather than prompting—language models.
useCases:
  - プロンプトを手で調整せずにオプティマイザで改善したいとき
  - LLMの処理をシグネチャとモジュールでプログラムとして組みたいとき
  - 評価データに合わせて少数例を自動で選ばせたいとき
links:
  website: https://dspy.ai/
  repo: https://github.com/stanfordnlp/dspy
sources:
  github: stanfordnlp/dspy
  pypi: dspy
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - langchain
---

### インストール

```sh
pip install dspy
```

### シグネチャとモジュール

LM を設定して「question -> answer」を推論付きで解く

```python
import dspy

dspy.configure(lm=dspy.LM("openai/gpt-5-mini"))

qa = dspy.ChainOfThought("question -> answer")
print(qa(question="RAG とは何？").answer)
```

### 最適化

評価指標と学習データでプログラムを最適化（MIPROv2）

```python
def metric(gold, pred, trace=None):
    return gold.answer == pred.answer

optimizer = dspy.MIPROv2(metric=metric, auto="light")
optimized = optimizer.compile(qa, trainset=trainset)
optimized.save("qa.json")
```
