---
name:
  en: R
aliases:
  - R言語
  - GNU R
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:r/r-original.svg
summary:
  ja: 統計解析とデータ可視化のために作られたオープンソースの言語・実行環境。ベクトル演算とデータフレームを中心に、回帰・検定・グラフ描画が標準で揃い、CRAN の豊富なパッケージ（dplyr・ggplot2 など）とともに研究・医療統計・データ分析で広く使われる。2026年4月の R 4.6 で、要素が含まれないことを調べる %notin% 演算子が加わった。
  en: A free language and environment for statistical computing and graphics.
useCases:
  - 統計解析や論文用のグラフを作りたいとき
  - 回帰や検定など医療・研究のデータ分析をしたいとき
  - dplyrやggplot2を使ってデータを整形・可視化したいとき
links:
  website: https://www.r-project.org/
  docs: https://cran.r-project.org/manuals.html
version: 4.6.2
license: GPL-2.0-or-later
platforms:
  - linux
  - macos
  - windows
languages:
  - r
relations:
  pairs:
    - rstudio
    - positron
    - jupyterlab
  alternatives:
    - python
---

### 実行とバージョン確認

```sh
R --version
Rscript analysis.R               # スクリプトを実行
Rscript -e 'summary(mtcars$mpg)' # 1 行だけ実行
R                                # 対話コンソール（q() で終了）
```

コマンドライン引数を受け取る

```r
args <- commandArgs(trailingOnly = TRUE)
```

### パッケージ管理（CRAN と renv）

CRAN からインストールして読み込む

```r
install.packages("ggplot2")
library(ggplot2)
update.packages(ask = FALSE)
```

renv でプロジェクトごとにバージョンを固定する

```r
renv::init()      # プロジェクト専用のライブラリを作る
renv::snapshot()  # renv.lock に記録
renv::restore()   # 別の環境で同じバージョンを入れる
```

### レポートとグラフの書き出し

Quarto / R Markdown で、コードと結果を含むレポートを生成

```sh
quarto render report.qmd --to html
Rscript -e 'rmarkdown::render("report.Rmd")'
```

グラフを画像として保存

```r
png("plot.png", width = 800, height = 600)
plot(mtcars$wt, mtcars$mpg)
dev.off()
```
