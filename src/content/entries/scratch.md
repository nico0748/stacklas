---
name:
  en: Scratch
aliases:
  - Scratch 3.0
  - スクラッチ
category:
  main: languages
  sub: language
tags:
  - oss
icon: si:scratch
summary:
  ja: MIT メディアラボで生まれ、いまは非営利の Scratch 財団が運営する、ブロックを組み合わせてプログラムを作るビジュアル言語。ブラウザだけで動き、小学校のプログラミング教育や micro:bit などの電子工作の入門で世界中で使われている。現行の Scratch 3.0 の次の段階として、2026年4月にサイトの基盤を作り直す「次世代プラットフォーム」への移行が発表された。
  en: A free block-based visual programming language and online community for young learners.
useCases:
  - ブロックを組み合わせて、初めてプログラミングを体験したいとき
  - 子どもと一緒にゲームやアニメーションを作りたいとき
  - 学校の授業で順次・分岐・繰り返しの考え方を教えたいとき
links:
  website: https://scratch.mit.edu/
  repo: https://github.com/scratchfoundation/scratch-editor
  docs: https://en.scratch-wiki.info/
sources:
  github: scratchfoundation/scratch-editor
  versionFrom: none
version: "3.0"
license: AGPL-3.0-only
platforms:
  - web
  - windows
  - macos
  - android
languages:
  - scratch
relations:
  alternatives:
    - python
---

### エディターを開く

ブラウザで開くだけで使える（アカウントなしでも作れるが、保存と共有にはアカウントが必要）

```text
https://scratch.mit.edu/projects/editor/
```

オフライン版の Scratch アプリ（Windows・macOS・ChromeOS・Android タブレット）

```text
https://scratch.mit.edu/download
```

### プロジェクトファイル

作品は `.sb3` ファイル（中身は project.json と画像・音声をまとめた ZIP）として保存・読み込みできる

```text
ファイル → コンピューターに保存する       … 作品.sb3 をダウンロード
ファイル → コンピューターから読み込む     … .sb3 を開く
```

### よく使う操作

```text
緑の旗          … プログラムを開始（「緑の旗が押されたとき」のブロックが動く）
赤い停止ボタン  … すべてのスクリプトを止める
ブロックを右クリック → 複製 / 削除 / コメントを追加
スクリプトエリアを右クリック → きれいにする（ブロックを整列）
左下の「拡張機能を追加」 … ペン・音楽・micro:bit・翻訳などのブロックを追加
```
