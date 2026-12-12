---
name:
  en: Guidance
aliases:
  - guidance
  - guidance-ai
  - llguidance
category:
  main: ai
  sub: framework
tags:
  - oss
  - library
summary:
  ja: Microsoft発の、LLMの出力を制御するPythonライブラリ。プロンプトと gen()／select()／正規表現・文法による制約を組み合わせ、生成中にトークンを制約して形式どおりの出力を得る（Transformers・llama.cpp・APIモデル対応）。制約エンジンはRust製の llguidance として分離され、各推論エンジンの構造化出力にも使われる。本体の更新は少なめ（最新は2026年2月の0.3.1）。MITライセンス。
  en: A guidance language for controlling large language models.
links:
  repo: https://github.com/guidance-ai/guidance
sources:
  github: guidance-ai/guidance
  pypi: guidance
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - baml
  pairs:
    - transformers
    - llama-cpp
---

### インストール

```sh
pip install guidance
```

### 対話を組み立てて生成

モデルオブジェクトは不変で、`+=` でコピーに追記していく

```python
from guidance import system, user, assistant, gen
from guidance.models import Transformers

phi_lm = Transformers("microsoft/Phi-4-mini-instruct")

lm = phi_lm
with system():
    lm += "You are a helpful assistant"
with user():
    lm += "Hello. What is your name?"
with assistant():
    lm += gen(name="lm_response", max_tokens=20)

print(lm["lm_response"])
```

### 正規表現・選択肢で制約

```python
from guidance import select

with assistant():
    lm += gen("lm_age", regex=r"\d+", temperature=0.8)

with assistant():
    lm += select(["A", "B", "C", "D"], name="model_selection")
```
