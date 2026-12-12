---
name:
  en: Kakoune
aliases:
  - kak
category:
  main: devtools
  sub: editor
tags:
  - oss
  - cli
summary:
  ja: 「選択してから操作する」方式のモーダルテキストエディタ（C++製、Unlicense）。複数選択（マルチカーソル）を中心に据え、正規表現で選択を分割・絞り込んで一括編集でき、操作結果が常に見えるのが特徴。HelixはKakouneの操作体系から影響を受けている。クライアント・サーバー構成で複数ウィンドウから同じセッションを扱え、外部ツールとの連携はシェル経由で行う（LSPはkakoune-lspで追加）。
  en: Modal editor — Faster as in fewer keystrokes.
useCases:
  - 正規表現で選択を分割して一括編集する操作を使いたいとき
  - シェルのコマンドと組み合わせてテキストを加工したいとき
  - 複数ウィンドウから同じ編集セッションを扱いたいとき
links:
  website: https://kakoune.org/
  repo: https://github.com/mawww/kakoune
sources:
  github: mawww/kakoune
license: Unlicense
platforms:
  - linux
  - macos
languages:
  - cpp
relations:
  alternatives:
    - helix
    - vim
---

### インストールと起動

```sh
brew install kakoune
kak file.txt
```

### 選択してから操作する

単語を選択して削除 / 行を選択して変更 / バッファ全体を選択

```text
w d / x c / %
```

選択範囲内を正規表現で複数選択に分割（例: 全体から foo をすべて選んで置き換え）

```text
% s foo <ret> c bar <esc>
```

保存 / 終了

```text
:w / :q
```
