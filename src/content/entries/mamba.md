---
name:
  en: Mamba
aliases:
  - micromamba
  - libmamba
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
summary:
  ja: C++で実装された高速なcondaパッケージマネージャ。condaとほぼ同じコマンドでconda-forgeなどのパッケージを扱え、依存解決とダウンロードが速い。単一バイナリで動くmicromambaはCIやDockerで便利。conda本体も依存解決にlibmambaを使っている。
  en: The Fast Cross-Platform Package Manager.
useCases:
  - condaの依存解決が遅くて環境構築に時間がかかるとき
  - CIやDockerでmicromambaを使って軽量にconda環境を作りたいとき
  - condaと同じコマンドのまま環境構築を速くしたいとき
links:
  repo: https://github.com/mamba-org/mamba
  docs: https://mamba.readthedocs.io/
sources:
  github: mamba-org/mamba
platforms:
  - linux
  - macos
  - windows
languages:
  - cpp
  - python
relations:
  alternatives:
    - conda
    - pixi
---

### セットアップ

micromamba を入れる（mamba は Miniforge に同梱）

```sh
"${SHELL}" <(curl -L micro.mamba.pm/install.sh)
```

### 環境

作成して有効化（mamba も同じ書き方）

```sh
micromamba create -n myenv -c conda-forge python=3.12 numpy pandas
micromamba activate myenv
```

environment.yml から作る / パッケージを追加

```sh
micromamba create -f environment.yml
micromamba install -n myenv -c conda-forge scikit-learn
```

環境の一覧

```sh
micromamba env list
```
