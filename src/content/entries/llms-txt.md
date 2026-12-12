---
name:
  en: llms.txt
aliases:
  - llms-txt
  - llms-full.txt
  - /llms.txt
category:
  main: ai
  sub: protocol
tags:
  - oss
  - spec
summary:
  ja: WebサイトがLLM向けに要点とMarkdown版ドキュメントへのリンクをまとめるファイル形式の提案。ルートに /llms.txt を置き、H1のサイト名、引用ブロックの概要、H2ごとのリンク一覧を書く。Answer.AIのJeremy Howardが2024年に提案。正式な標準ではないが開発者向けドキュメントで広く採用されている。Apache-2.0。
  en: The /llms.txt file, helping language models use your website.
useCases:
  - 自社の開発者向けドキュメントをLLMに読みやすくしたいとき
  - AIツールにサイトの要点とリンクをまとめて渡したいとき
links:
  website: https://llmstxt.org/
  repo: https://github.com/AnswerDotAI/llms-txt
sources:
  github: AnswerDotAI/llms-txt
  pypi: llms-txt
platforms:
  - web
languages:
  - python
relations:
  pairs:
    - context7
---

### 書式

H1（必須）→ 概要の引用ブロック → H2 ごとのリンク一覧。`## Optional` は省略可能な情報

```markdown
# Stacklas

> 開発で使う技術スタックを分野横断で一覧・検索するリファレンスサイト。

## Docs

- [エントリの追加](https://example.com/docs/add-entry.md): フロントマターの書き方
- [分類体系](https://example.com/docs/taxonomy.md): カテゴリ・タグの一覧

## Optional

- [変更履歴](https://example.com/changelog.md)
```

### Python でパースする

llms-txt パッケージで見出し・概要・リンク一覧を取り出す

```sh
pip install llms-txt
```

```python
from pathlib import Path
from llms_txt import parse_llms_file

d = parse_llms_file(Path("llms.txt").read_text())
print(d.title, d.summary)
print(list(d.sections))
```

### ページ側からの参照

各ページの Markdown 版と、それをまとめる llms.txt をリンクで示す（HTML の link 要素か HTTP の Link ヘッダー）

```html
<link rel="alternate" type="text/markdown" href="/docs/add-entry.md">
<link rel="describedby" href="/docs/llms.txt">
```
