---
name:
  en: scikit-learn
aliases:
  - sklearn
category:
  main: ml
  sub: classic-ml
tags:
  - oss
  - library
icon: devicon:scikitlearn/scikitlearn-original.svg
summary:
  ja: Pythonの古典的機械学習ライブラリ。分類・回帰・クラスタリング・前処理・評価を統一されたAPI（fit/predict）で扱える。
  en: Machine learning in Python.
useCases:
  - 表形式データで分類や回帰のモデルを手早く作りたいとき
  - 深層学習を使わずに古典的な機械学習で精度を比べたいとき
  - 前処理から交差検証までを統一されたAPIで書きたいとき
links:
  website: https://scikit-learn.org/
  repo: https://github.com/scikit-learn/scikit-learn
sources:
  github: scikit-learn/scikit-learn
  pypi: scikit-learn
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - numpy
  pairs:
    - pandas
---

### 基本の流れ

分割・学習・評価

```python
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report

X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=0)
clf = RandomForestClassifier().fit(X_tr, y_tr)
print(classification_report(y_te, clf.predict(X_te)))
```
