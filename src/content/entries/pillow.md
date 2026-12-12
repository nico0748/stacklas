---
name:
  en: Pillow
aliases:
  - PIL
category:
  main: vision
  sub: image-processing
tags:
  - oss
  - library
summary:
  ja: Pythonの基本的な画像処理ライブラリ（PILのフォーク）。読み込み・リサイズ・形式変換・描画などを手軽に行える。
  en: Python Imaging Library fork.
useCases:
  - Python で画像のリサイズや形式変換を手軽に行いたいとき
  - 画像に文字や図形を描き込んで生成したいとき
  - Web アプリでアップロード画像のサムネイルを作りたいとき
links:
  website: https://python-pillow.github.io/
  repo: https://github.com/python-pillow/Pillow
  docs: https://pillow.readthedocs.io/
sources:
  github: python-pillow/Pillow
  pypi: pillow
platforms:
  - linux
  - macos
  - windows
languages:
  - python
---

### よく使うコード

リサイズして保存

```python
from PIL import Image
im = Image.open("in.png")
im.thumbnail((800, 800))
im.save("out.webp", quality=85)
```
