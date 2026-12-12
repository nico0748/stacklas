---
name:
  en: MATLAB
aliases:
  - MATrix LABoratory
  - GNU Octave（互換実装）
category:
  main: languages
  sub: language
tags:
  - paid
icon: devicon:matlab/matlab-original.svg
summary:
  ja: MathWorks が開発・販売する数値計算環境とその言語。行列を基本単位とした計算とグラフ描画が得意で、信号処理・制御設計・画像処理などのツールボックスや、モデルベース開発の Simulink と組み合わせて大学の研究や自動車・機械の製品開発で広く使われる。商用ライセンス制で、文法互換のオープンソース実装に GNU Octave がある。2026年9月の R2026b で（Windows と Linux では）Java ランタイムの同梱をやめ、ライブスクリプトの既定の保存形式がプレーンテキストの .m になった。
  en: A proprietary numerical computing environment and matrix-based programming language by MathWorks.
useCases:
  - 行列計算や信号処理のアルゴリズムを手早く試したいとき
  - Simulinkで制御系や機械のモデルを設計・検証したいとき
  - 研究室や製品開発で実測データを解析してグラフにしたいとき
links:
  website: https://www.mathworks.com/products/matlab.html
  docs: https://jp.mathworks.com/help/matlab/
version: R2026b
license: Proprietary
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - matlab
relations:
  pairs:
    - vscode
  alternatives:
    - python
    - r
---

### コマンドラインから実行

GUI を開かずにスクリプトや関数を実行（CI やバッチ処理向け）

```sh
matlab -batch "analysis"                  # analysis.m を実行して終了
matlab -batch "results = runtests('tests'); assertSuccess(results)"
matlab -nodesktop                         # ターミナル内で対話実行
```

### コマンドウィンドウの基本操作

```matlab
whos                 % ワークスペースの変数一覧
clear x              % 変数を削除（clear だけで全部）
clc                  % 画面をクリア
doc plot             % ドキュメントを開く
which mean           % 関数の定義場所
format long          % 表示桁数を増やす（format short で戻す）
addpath("lib")       % 関数の検索パスに追加
```

### GNU Octave で動かす

互換のオープンソース実装 Octave でも多くのスクリプトがそのまま動く

```sh
octave --version
octave script.m                 # スクリプトを実行
octave --eval "disp(magic(3))"  # 1 行だけ実行
```
