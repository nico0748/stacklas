---
name:
  en: Fortran
aliases:
  - FORTRAN
  - Modern Fortran
  - gfortran
category:
  main: languages
  sub: language
tags:
  - spec
icon: devicon:fortran/fortran-original.svg
summary:
  ja: 1957年にIBMで生まれた最古の高水準言語の1つで、配列演算や行列計算を得意とする科学技術計算向けの言語。気象・気候モデル、流体解析、量子化学などのスーパーコンピューター上の計算や、LAPACKなどの数値計算ライブラリで今も中心的に使われる。現行規格はFortran 2023（ISO/IEC 1539-1:2023）で、コミュニティのfortran-langがパッケージマネージャーfpmや標準ライブラリstdlibを整備している。
  en: A compiled language for numerical and scientific computing with first-class array operations.
useCases:
  - 気象や流体など大規模な数値シミュレーションを書きたいとき
  - 配列や行列の計算をスーパーコンピューターで高速に回したいとき
  - LAPACKなど既存の科学技術計算コードを保守・拡張したいとき
links:
  website: https://fortran-lang.org/
  docs: https://fortran-lang.org/learn/
version: Fortran 2023
platforms:
  - linux
  - macos
  - windows
languages:
  - fortran
relations:
  pairs:
    - numpy
  alternatives:
    - cpp
---

### コンパイラの確認

GNU Fortran（GCC 同梱）・LLVM Flang・Intel ifx のバージョン確認

```sh
gfortran --version
flang --version
ifx --version
```

### ビルドと実行

コンパイルして実行

```sh
gfortran -O2 -o app main.f90
./app
```

開発中は警告と実行時チェックを有効にする

```sh
gfortran -g -Wall -Wextra -fcheck=all -fbacktrace main.f90
```

OpenMP で並列化してビルド

```sh
gfortran -O2 -fopenmp main.f90 -o app
OMP_NUM_THREADS=8 ./app
```

BLAS / LAPACK をリンク

```sh
gfortran main.f90 -llapack -lblas -o app
```

### fpm でプロジェクト管理

プロジェクトの作成・実行・テスト（依存は fpm.toml に書く）

```sh
fpm new myapp
cd myapp
fpm run
fpm test
fpm build --profile release
```

### Python から使う

NumPy 付属の f2py で Fortran のコードを Python の拡張モジュールにする

```sh
python -m numpy.f2py -c -m mylib mylib.f90
python -c "import mylib; print(mylib.__doc__)"
```
