---
name:
  en: Sphinx
aliases:
  - sphinx-doc
  - sphinx-build
  - sphinx-quickstart
category:
  main: web
  sub: frontend
tags:
  - oss
  - cli
icon: si:sphinx
summary:
  ja: Python公式ドキュメントにも使われているドキュメント生成ツール。reStructuredText（MyST拡張でMarkdownも可）からHTML・PDFなどを生成し、autodocでdocstringからAPIリファレンスを作れる。Read the Docsと組み合わせて使われることが多い。
  en: The Sphinx documentation generator.
useCases:
  - Python ライブラリの API リファレンスを docstring から作りたいとき
  - Read the Docs でドキュメントを公開したいとき
  - 同じ原稿から HTML と PDF のドキュメントを出力したいとき
links:
  website: https://www.sphinx-doc.org/
  repo: https://github.com/sphinx-doc/sphinx
  docs: https://www.sphinx-doc.org/en/master/usage/quickstart.html
sources:
  github: sphinx-doc/sphinx
  pypi: sphinx
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - python
---

### プロジェクト作成・ビルド

```sh
pip install sphinx
sphinx-quickstart docs --sep
sphinx-build -M html docs/source docs/build
```

quickstart が生成した Makefile を使う場合

```sh
cd docs && make html
```

### API ドキュメント

`conf.py` で拡張を有効にする

```python
extensions = ["sphinx.ext.autodoc", "sphinx.ext.napoleon"]
```

パッケージから .rst を自動生成

```sh
sphinx-apidoc -o docs/source mypackage
```
