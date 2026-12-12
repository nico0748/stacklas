---
name:
  en: BAML
aliases:
  - baml-py
  - "@boundaryml/baml"
  - baml-cli
  - Basically A Made-up Language
  - BoundaryML
category:
  main: ai
  sub: framework
tags:
  - oss
  - cli
  - library
summary:
  ja: Boundary製の、LLM関数を型付きで定義するDSLとツールチェーン。.bamlファイルにクラスとプロンプト付き関数を書き、baml-cli generate でPython・TypeScript・Go・Rubyなどの型付きクライアントを生成する。崩れたJSONも型に合わせて直すパーサ、テスト、エディタ拡張のプレイグラウンドを備える。v1系で単体実行できる言語へ拡張中（従来版は「BAML v0」として継続）。Apache-2.0。
  en: The programming language for agents.
links:
  website: https://www.boundaryml.com/
  repo: https://github.com/BoundaryML/baml
  docs: https://docs.boundaryml.com/
sources:
  github: BoundaryML/baml
  pypi: baml-py
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - python
  - typescript
  - go
  - ruby
relations:
  alternatives:
    - pydantic-ai
---

### セットアップ（Python, BAML v0）

インストール → baml_src の雛形作成 → クライアント生成

```sh
pip install baml-py
baml-cli init
baml-cli generate
```

### BAML 関数を定義（baml_src/resume.baml）

出力の型とプロンプトを1か所に書く

```text
class Resume {
  name string
  skills string[]
}

function ExtractResume(resume: string) -> Resume {
  client "openai/gpt-4o"
  prompt #"
    Extract from this content:
    {{ resume }}

    {{ ctx.output_format }}
  "#
}
```

### 生成されたクライアントから呼ぶ

戻り値は Pydantic モデル

```python
from baml_client.sync_client import b

resume = b.ExtractResume("John Doe, Python and Rust developer")
print(resume.skills)
```

### 新しい単体ツールチェーン（v1 系）

```sh
brew install baml
baml init
```
