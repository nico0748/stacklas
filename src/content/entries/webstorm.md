---
name:
  en: WebStorm
category:
  main: devtools
  sub: editor
tags:
  - gui
  - freemium
icon: devicon:webstorm/webstorm-original.svg
summary:
  ja: JetBrainsのJavaScript・TypeScript向け統合開発環境。React・Vue・Angular・Node.jsなどの補完とリファクタリング、ESLint・Prettier連携、npmスクリプトの実行、ブラウザ・Node.jsのデバッガ、テストランナー（Jest・Vitestなど）を設定なしで使える。2024年から非商用利用は無料で、商用はサブスクリプション。JetBrains AIを統合。プロプライエタリ。
  en: The JavaScript and TypeScript IDE.
useCases:
  - React や Vue のフロントエンドを設定なしの IDE で開発したいとき
  - Node.js やブラウザの JavaScript をデバッガで追いたいとき
  - TypeScript の大規模なコードを安全にリファクタリングしたいとき
links:
  website: https://www.jetbrains.com/webstorm/
  docs: https://www.jetbrains.com/help/webstorm/
license: Proprietary（非商用は無料）
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  alternatives:
    - vscode
  pairs:
    - typescript
    - nodejs
    - eslint
    - prettier
---

### 共通ショートカット（Windows/Linux。macOS は括弧内）

どこでも検索 / アクションを検索 / 修正候補（インテンション）

```text
Shift Shift / Ctrl+Shift+A (Cmd+Shift+A) / Alt+Enter (Option+Enter)
```

宣言へ移動 / 名前の変更 / コードの整形

```text
Ctrl+B (Cmd+B) / Shift+F6 / Ctrl+Alt+L (Cmd+Option+L)
```

### JavaScript 向けの操作

package.json の npm スクリプトを実行（ガターの再生ボタンでも可）/ 関連するテストへ移動

```text
npm ツールウィンドウ → スクリプトをダブルクリック / Ctrl+Shift+T (Cmd+Shift+T)
```

### シェルから開く

Toolbox App の「シェルスクリプト」設定などでコマンドを用意したあと

```sh
webstorm .
webstorm diff old.txt new.txt
```
