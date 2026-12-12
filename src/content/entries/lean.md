---
name:
  en: Lean
aliases:
  - Lean 4
  - Lean Prover
  - Mathlib
category:
  main: languages
  sub: language
tags:
  - oss
summary:
  ja: Microsoft Researchで生まれ、現在は非営利のLean FROが開発する、関数型プログラミング言語と定理証明支援系を兼ねた言語。数学の定理を形式化する巨大ライブラリMathlibや、AIが生成した証明の検証、AWSのCedarなどソフトウェアの正しさの証明に使われている。ほぼ毎月新しい版が出ており、2026年11月にv4.36が公開された。
  en: A dependently typed functional programming language and interactive theorem prover.
useCases:
  - 数学の定理をコンピューターで形式化して証明したいとき
  - ソフトウェアが仕様どおりであることを証明したいとき
  - Mathlibを使って形式数学の研究や学習をしたいとき
links:
  website: https://lean-lang.org/
  repo: https://github.com/leanprover/lean4
  docs: https://lean-lang.org/documentation/
sources:
  github: leanprover/lean4
  versionFrom: github
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - lean
relations:
  pairs:
    - vscode
  alternatives:
    - haskell
    - rocq
---

### elan で入れる

Lean のバージョン管理ツール elan を入れる（VS Code の Lean 4 拡張機能からも導入できる）

```sh
curl https://elan.lean-lang.org/elan-init.sh -sSf | sh
elan show                     # 入っているツールチェーン
elan default stable           # 既定を最新の安定版にする
lean --version
```

### プロジェクトとビルド

Lake（Lean 付属のビルドツール）でプロジェクトを作って実行

```sh
lake new hello                # 実行ファイル用のテンプレート
cd hello
lake build
lake exe hello
lake env lean Scratch.lean    # 依存関係を読み込んだ状態で 1 ファイルを検査
```

### Mathlib を使う

Mathlib を使う数学用プロジェクトを作り、ビルド済みのキャッシュを取得する

```sh
lake new mymath math          # Mathlib を依存に入れたテンプレート
cd mymath
lake exe cache get            # ビルド済みの .olean をダウンロード
lake update                   # 依存関係を更新（lean-toolchain も合わせる）
```
