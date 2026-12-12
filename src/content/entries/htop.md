---
name:
  en: htop
aliases:
  - htop-dev
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - cli
icon: si:htop
summary:
  ja: ターミナルで動く対話型のプロセスビューア。CPU・メモリ・スワップの使用率をメーターで表示し、プロセスの並べ替え・検索・ツリー表示・kill・nice 値の変更をキー操作で行える。top の定番の代替で、多くの Linux ディストリビューションに標準パッケージがある。GPLv2。
  en: An interactive process viewer.
useCases:
  - サーバーで重いプロセスを見つけてその場で kill したいとき
  - top より見やすくプロセスをツリー表示・検索したいとき
  - SSH 先の Linux で手早く CPU とメモリの使用状況を確認したいとき
links:
  website: https://htop.dev/
  repo: https://github.com/htop-dev/htop
sources:
  github: htop-dev/htop
platforms:
  - linux
  - macos
languages:
  - c
---

### 起動オプション

```sh
htop                  # 起動
htop -u www-data      # ユーザーで絞り込み
htop -p 1234,5678     # PID を指定して表示
htop -t               # ツリー表示で起動
htop -d 50            # 更新間隔 5 秒（単位は 1/10 秒）
```

### キー操作

```text
F2 / S     設定（表示する列・メーター）
F3 / /     プロセス名で検索
F4 / \     フィルタ
F5 / t     ツリー表示の切り替え
F6 / > / < 並べ替えの列を選ぶ（P=CPU, M=メモリ, T=時間）
F7 / F8    nice 値を下げる / 上げる
F9 / k     シグナルを送る（kill）
Space      プロセスにタグ付け（まとめて kill など）
H          ユーザースレッドの表示切り替え
q / F10    終了
```
