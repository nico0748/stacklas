---
name:
  en: Ultralytics YOLO
aliases:
  - YOLO
  - YOLOv8
  - YOLO11
category:
  main: vision
  sub: detection
tags:
  - oss
  - library
icon: si:ultralytics
summary:
  ja: YOLO系の物体検出・セグメンテーション・姿勢推定モデルを簡単に学習・推論できるライブラリ。ライセンスはAGPL（商用ライセンスあり）。
  en: YOLO models for detection, segmentation and pose.
useCases:
  - 自前の画像データで物体検出モデルを手早く学習させたいとき
  - カメラ映像からリアルタイムに人や物を検出したいとき
  - セグメンテーションや姿勢推定を同じライブラリで試したいとき
links:
  website: https://www.ultralytics.com/
  repo: https://github.com/ultralytics/ultralytics
  docs: https://docs.ultralytics.com/
sources:
  github: ultralytics/ultralytics
  pypi: ultralytics
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - pytorch
  pairs:
    - opencv
---

### CLI

画像で推論

```sh
yolo predict model=yolo11n.pt source=image.jpg
```

学習

```sh
yolo train data=coco8.yaml model=yolo11n.pt epochs=50 imgsz=640
```

ONNX にエクスポート

```sh
yolo export model=yolo11n.pt format=onnx
```
