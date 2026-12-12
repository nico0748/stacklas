---
name:
  en: PyTorch
aliases:
  - torch
category:
  main: ml
  sub: deep-learning
tags:
  - oss
  - framework
icon: devicon:pytorch/pytorch-original.svg
summary:
  ja: Meta発の深層学習フレームワーク。動的な計算グラフで書きやすく、研究から本番まで最も広く使われている。
  en: Deep learning framework with dynamic computation graphs.
useCases:
  - 論文の深層学習モデルを再現・改良したいとき
  - 独自のニューラルネットワークを柔軟に組んで学習させたいとき
  - 研究で作ったモデルを本番の推論にも使いたいとき
links:
  website: https://pytorch.org/
  repo: https://github.com/pytorch/pytorch
  docs: https://docs.pytorch.org/docs/stable/
sources:
  github: pytorch/pytorch
  pypi: torch
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - cpp
relations:
  depends:
    - python
  alternatives:
    - tensorflow
---

### よく使うコード

GPUが使えるか確認

```python
import torch
print(torch.cuda.is_available(), torch.backends.mps.is_available())
```

デバイスへ転送

```python
device = "cuda" if torch.cuda.is_available() else "cpu"
model.to(device); x = x.to(device)
```

学習ループの基本

```python
optimizer.zero_grad()
loss = criterion(model(x), y)
loss.backward()
optimizer.step()
```
