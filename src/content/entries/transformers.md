---
name:
  en: Hugging Face Transformers
aliases:
  - transformers
  - HF
category:
  main: ml
  sub: deep-learning
tags:
  - oss
  - library
icon: devicon:huggingface/huggingface-original.svg
summary:
  ja: 事前学習済みモデル（テキスト・画像・音声）を数行で読み込み、推論やファインチューニングができるライブラリ。
  en: State-of-the-art pretrained models for PyTorch and more.
useCases:
  - 事前学習済みの言語モデルを数行で推論に使いたいとき
  - 既存のモデルを自分のデータでファインチューニングしたいとき
  - 画像や音声の事前学習済みモデルを手軽に試したいとき
links:
  website: https://huggingface.co/docs/transformers
  repo: https://github.com/huggingface/transformers
sources:
  github: huggingface/transformers
  pypi: transformers
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - pytorch
---

### よく使うコード

パイプラインで推論

```python
from transformers import pipeline
clf = pipeline("sentiment-analysis")
clf("Stacklas is great!")
```
