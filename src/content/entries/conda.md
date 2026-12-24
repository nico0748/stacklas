---
name:
  en: conda
aliases:
  - Miniforge
  - Miniconda
  - Anaconda
  - conda-forge
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
summary:
  ja: 言語に依存しないバイナリパッケージと環境のマネージャ。PythonだけでなくCUDAやC/C++ライブラリも含めて環境を作れ、データサイエンス分野で広く使われる。conda自体はBSDライセンスだが、Anaconda社のdefaultsチャネルは一定規模以上の組織での利用に有償契約が必要になるため、conda-forgeチャネルのみを使うMiniforgeが無難。
  en: A system-level, binary package and environment manager running on all major operating systems and platforms.
useCases:
  - CUDAやC/C++ライブラリを含むPython環境をまとめて構築したいとき
  - データ分析用にプロジェクトごとの独立した環境を作りたいとき
  - Miniforgeでconda-forgeだけを使う環境を組織で運用したいとき
links:
  website: https://docs.conda.io/
  repo: https://github.com/conda/conda
sources:
  github: conda/conda
  versionFrom: github
  versionScheme: calver
platforms:
  - linux
  - macos
  - windows
languages:
  - python
---

### 環境の作成

環境を作って有効化

```sh
conda create -n myenv python=3.12 numpy pandas
conda activate myenv
```

environment.yml から作成 / 書き出し

```sh
conda env create -f environment.yml
conda env export --from-history > environment.yml
```

### パッケージとチャネル

conda-forge からインストール

```sh
conda install -c conda-forge polars
```

conda-forge を優先チャネルにする（Miniforge では最初からこの構成）

```sh
conda config --add channels conda-forge
conda config --set channel_priority strict
```

環境の一覧 / 削除

```sh
conda env list
conda remove -n myenv --all
```
