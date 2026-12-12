---
name:
  en: OpenCV
category:
  main: vision
  sub: image-processing
tags:
  - oss
  - library
icon: devicon:opencv/opencv-original.svg
summary:
  ja: 画像処理・コンピュータビジョンの定番ライブラリ。フィルタ、特徴点、カメラ入力、動画処理などを幅広く提供する。
  en: Open source computer vision library.
useCases:
  - カメラや動画をリアルタイムに処理したいとき
  - 特徴点マッチングや輪郭抽出などの画像処理を実装したいとき
  - C++ と Python のどちらでも使える画像処理ライブラリが必要なとき
links:
  website: https://opencv.org/
  repo: https://github.com/opencv/opencv
  docs: https://docs.opencv.org/
sources:
  github: opencv/opencv
  pypi: opencv-python
platforms:
  - linux
  - macos
  - windows
  - android
  - ios
languages:
  - cpp
  - python
relations:
  alternatives:
    - scikit-image
    - pillow
  pairs:
    - numpy
---

### Python

インストール

```sh
pip install opencv-python
```

読み込み・グレースケール・エッジ検出

```python
import cv2
img = cv2.imread("in.jpg")
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
edges = cv2.Canny(gray, 100, 200)
cv2.imwrite("edges.png", edges)
```
