---
name:
  en: CSpell
aliases:
  - cspell
  - Code Spell Checker
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: ソースコード向けのスペルチェッカー。camelCaseやsnake_caseの識別子を単語に分解して検査し、プログラミング用語の辞書を多数備える。VS Code拡張「Code Spell Checker」として非常に広く使われ、同じ設定をCLIでCIに組み込める。
  en: A spell checker for code.
useCases:
  - camelCase の識別子を含めてコードのスペルミスを検出したいとき
  - VS Code でタイポをリアルタイムに見つけたいとき
  - エディタと同じスペルチェック設定を CI でも使いたいとき
links:
  website: https://cspell.org/
  repo: https://github.com/streetsidesoftware/cspell
sources:
  github: streetsidesoftware/cspell
  npm: cspell
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  depends:
    - nodejs
  pairs:
    - vscode
---

### よく使うコマンド

全ファイルを検査

```sh
npx cspell .
```

対象を絞って検査（進捗表示なし）

```sh
npx cspell lint --no-progress "src/**/*.ts" "docs/**/*.md"
```

Git で変更したファイルだけ検査

```sh
git diff --name-only | npx cspell --file-list stdin
```

### 設定（cspell.json）

```json
{
  "version": "0.2",
  "language": "en",
  "words": ["stacklas", "pnpm", "vitest"],
  "ignorePaths": ["node_modules", "dist"]
}
```
