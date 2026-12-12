---
intro: CSS でページの見た目とレイアウトを整えるための基本を、上から順に読めるようにまとめています。コードは HTML ファイルの <style> か別の .css ファイルに書けば、ブラウザでそのまま確かめられます。
requires: 最新版の Chrome / Edge / Firefox / Safari のいずれか（2024 年以降のバージョンを想定）
playground: https://developer.mozilla.org/en-US/play
resources:
  - { label: MDN「CSS によるスタイル設定の基本」（日本語）, url: https://developer.mozilla.org/ja/docs/Learn_web_development/Core/Styling_basics }
  - { label: web.dev Learn CSS（英語）, url: https://web.dev/learn/css }
---

### はじめの一歩

CSS は HTML の `<head>` で `<link>` を使って読み込むのが基本です。ちょっと試すだけなら `<style>` に直接書いても構いません。

```html
<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>CSS の練習</title>
    <link rel="stylesheet" href="style.css">
    <style>
      h1 { color: tomato; }
    </style>
  </head>
  <body>
    <h1>Hello, CSS!</h1>
    <p class="lead">CSS で見た目を変えてみます。</p>
  </body>
</html>
```

1 つのルールは「セレクター（どこに）」と「宣言ブロック（何を）」でできています。宣言は `プロパティ: 値;` の形で、`;` で区切って並べます。

```css
/* style.css */
p {
  color: #333;          /* 文字色 */
  line-height: 1.8;     /* 行の高さ（文字サイズの 1.8 倍） */
}

.lead {
  font-size: 1.25rem;
  font-weight: bold;
}
```

ブラウザの開発者ツール（F12）で要素を選ぶと、適用されているルールの確認や、その場での値の書き換えができます。

### セレクターと詳細度

```css
p { }                       /* 要素名 */
.card { }                   /* クラス */
#main { }                   /* id */
a[href^="https"] { }        /* 属性（https で始まるリンク） */
nav a { }                   /* 子孫（nav の中のすべての a） */
ul > li { }                 /* 直下の子だけ */
h2 + p { }                  /* h2 の直後の p */
a:hover, a:focus-visible { } /* 状態（疑似クラス）。カンマで複数指定 */
li:first-child { }          /* 最初の子 */
li:nth-child(odd) { }       /* 奇数番目 */
p::first-line { }           /* 疑似要素 */
```

同じ要素に複数のルールが当たったときは、次の順で勝ち負けが決まります（カスケード）。

1. `!important` の有無（多用はしない）
2. カスケードレイヤー（後述の `@layer`）
3. 詳細度: id の数 → クラス・属性・疑似クラスの数 → 要素名の数、の順に比べる
4. 詳細度が同じなら、後に書いたほうが勝つ

```css
#main p { color: red; }     /* 詳細度 (1, 0, 1) */
.content p { color: blue; } /* 詳細度 (0, 1, 1) → id がある上のルールが勝ち、赤になる */
```

`:is()` と `:where()` はセレクターをまとめて書くための疑似クラスです。`:is()` は中で一番強いセレクターの詳細度になり、`:where()` は詳細度が常に 0 なので、後から上書きしやすい既定のスタイルに向いています。

```css
:is(h1, h2, h3) a { color: inherit; }   /* h1 a, h2 a, h3 a と同じ */
:where(ul, ol) { padding-left: 1.5em; } /* 詳細度 0 */
```

`:has()` は「中に〜を含む要素」を選べる疑似クラスで、親を条件で選べます（2023 年末から主要ブラウザで対応）。

```css
.card:has(img) { padding: 0; }               /* 画像を含むカード */
label:has(input:checked) { font-weight: bold; } /* チェックされた入力を含むラベル */
form:has(:invalid) button { opacity: 0.5; }  /* 不正な入力があるフォームのボタン */
```

### ボックスモデル

すべての要素は、内側から「内容（content）→ 内側の余白（padding）→ 枠線（border）→ 外側の余白（margin）」の箱として描かれます。

```css
.box {
  width: 300px;
  padding: 16px;              /* 上下左右 */
  border: 2px solid #888;
  margin: 24px auto;          /* 上下 24px、左右 auto で中央寄せ */
}
```

初期設定（`box-sizing: content-box`）では `width` は内容だけの幅なので、上の `.box` の見た目の幅は 300 + 16×2 + 2×2 = 336px になります。`border-box` にすると padding と border を含めて 300px になり、計算が楽になるため、最初に全体へ指定しておくのが定番です。

```css
*, *::before, *::after {
  box-sizing: border-box;
}
```

- 値を 4 つ書くと「上 右 下 左」の時計回り、2 つなら「上下 左右」です（`padding: 8px 16px`）。
- 上下に並んだブロック要素の margin は重なり、大きいほうだけが使われます（マージンの相殺）。
- `display: block` は横幅いっぱいに広がって縦に積まれ、`inline` は文中に流れて `width` / `height` が効きません。`inline-block` は文中に並びつつ大きさを指定できます。

### 単位と clamp()

| 単位 | 基準 | 主な用途 |
| --- | --- | --- |
| `px` | 画面上のピクセル | 枠線、細かい調整 |
| `rem` | ルート（`html`）の文字サイズ（通常 16px） | 文字サイズ、余白 |
| `em` | その要素の文字サイズ | 文字に合わせた余白 |
| `%` | 親要素の大きさ | 幅 |
| `vw` / `vh` | ビューポート（表示領域）の幅・高さの 1% | 画面いっぱいの要素 |
| `dvh` | アドレスバーの伸び縮みを考慮した高さ | スマートフォンの全画面表示 |
| `ch` | 「0」の文字幅 | 1 行の長さの制限 |

```css
html { font-size: 100%; }                /* ユーザーのブラウザ設定を尊重する */
h1   { font-size: 2rem; }                /* 通常は 32px */
.btn { padding: 0.5em 1em; }             /* ボタンの文字サイズに比例 */
.hero { min-height: 100dvh; }
article { max-width: 65ch; }             /* 読みやすい行の長さ */

/* 最小 1.5rem、最大 3rem、その間は画面幅に合わせて伸び縮み */
h1 { font-size: clamp(1.5rem, 1rem + 2vw, 3rem); }

/* calc() で単位を混ぜて計算できる */
.sidebar { width: calc(100% - 240px); }
```

文字サイズを `rem` で指定しておくと、ユーザーがブラウザの文字サイズを大きくしたときにも追従します。

### 色とカスタムプロパティ

```css
.sample {
  color: #1e90ff;                 /* 16 進数 */
  color: rgb(30 144 255);         /* RGB（空白区切り） */
  color: rgb(30 144 255 / 50%);   /* 半透明 */
  color: hsl(210 100% 56%);       /* 色相・彩度・明度 */
  color: oklch(65% 0.18 250);     /* 人の目に均等な明るさで指定できる */
  background: linear-gradient(135deg, #667eea, #764ba2);
}
```

同じ宣言を 2 回書くと後のものが勝ちます。古いブラウザが対応しない値は無視されるので、この性質を使って「新しい書き方 + 古い書き方」の順で書き分けることもできます。

カスタムプロパティ（CSS 変数）は `--名前` で定義し、`var()` で使います。`:root` に書くとページ全体から参照でき、子孫に引き継がれるので、一部だけ値を上書きすることもできます。

```css
:root {
  --color-primary: #2563eb;
  --color-text: #1f2937;
  --radius: 8px;
  --space: 1rem;
}

.button {
  background: var(--color-primary);
  color: white;
  border-radius: var(--radius);
  padding: calc(var(--space) / 2) var(--space);
}

.button.danger {
  --color-primary: #dc2626;   /* このボタンの中だけ色を差し替える */
}

.note {
  color: var(--color-note, gray);  /* 未定義なら gray を使う */
  /* color-mix() で 2 色を混ぜる（ここでは主色を 20% 混ぜた淡い背景） */
  background: color-mix(in srgb, var(--color-primary) 20%, white);
}
```

### 文字とテキストの装飾

```css
body {
  font-family: system-ui, "Hiragino Sans", "Noto Sans JP", sans-serif;
  font-size: 1rem;
  line-height: 1.7;              /* 単位なしで書くと子要素の文字サイズに合わせて計算される */
  color: #222;
}

h1, h2 {
  font-weight: 700;
  line-height: 1.3;
  text-wrap: balance;            /* 見出しの各行の長さをそろえる */
}

.small    { font-size: 0.875rem; letter-spacing: 0.02em; }
.center   { text-align: center; }
.ellipsis {                      /* 1 行に収まらない分を「…」で省略 */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

a { text-decoration-thickness: 2px; text-underline-offset: 3px; }
```

`font-family` は左から順に、使えるフォントが選ばれます。最後には `sans-serif` や `serif` などの総称名を書いておきます。Web フォントは `@font-face` で読み込むか、Google Fonts などが提供する `<link>` を使います。`text-wrap: balance` は 2024 年から主要ブラウザで使えます。

### Flexbox で横に並べる

Flexbox は、要素を 1 方向（横または縦）に並べて、すき間や揃え位置を調整するためのレイアウトです。親に `display: flex` を指定すると、直下の子が並びます。

```html
<header class="bar">
  <a class="logo" href="/">Logo</a>
  <nav class="links">
    <a href="/a">A</a>
    <a href="/b">B</a>
    <a href="/c">C</a>
  </nav>
</header>
```

```css
.bar {
  display: flex;
  justify-content: space-between;  /* 主軸（横）方向: ロゴを左端、ナビを右端へ */
  align-items: center;             /* 交差軸（縦）方向: 中央揃え */
  padding: 1rem;
}

.links {
  display: flex;
  gap: 1rem;                       /* 子どうしのすき間 */
}
```

よく組み合わせる指定です。

```css
.column   { display: flex; flex-direction: column; } /* 縦に並べる */
.wrap     { display: flex; flex-wrap: wrap; gap: 8px; } /* 入りきらなければ折り返す */
.center   { display: flex; justify-content: center; align-items: center; } /* 上下左右中央 */

.grow     { flex: 1; }            /* 残りの幅を埋める（同じ指定の子どうしで等分） */
.no-shrink { flex-shrink: 0; }    /* 縮ませない（アイコンなど） */
.push-right { margin-left: auto; } /* これ以降を右に寄せる */
```

`justify-content` は主軸（`flex-direction` の方向）、`align-items` はそれと直交する方向の揃え方です。`flex-direction: column` にすると両者の向きが入れ替わる点に注意します。

### Grid で格子状に並べる

Grid は、行と列の 2 方向で配置を決めるレイアウトです。カード一覧やページ全体の骨組みに向いています。

```css
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);   /* 等幅の 3 列 */
  gap: 1rem;
}

/* 幅 200px 以上のカードを、入るだけ並べる（列数は画面幅で自動的に変わる） */
.cards-auto {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}
```

`fr` は「残りの領域を分ける比率」です。`1fr 2fr` なら 1:2 で分けます。`auto-fit` と `minmax()` を組み合わせると、メディアクエリなしで画面幅に応じて列数が変わります（たとえばコンテナ幅 900px なら 4 列、400px なら 1 列）。

`grid-template-areas` を使うと、領域に名前を付けて図のように配置できます。

```html
<div class="layout">
  <header>ヘッダー</header>
  <nav>サイドバー</nav>
  <main>本文</main>
  <footer>フッター</footer>
</div>
```

```css
.layout {
  display: grid;
  grid-template-columns: 200px 1fr;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "header header"
    "nav    main"
    "footer footer";
  min-height: 100dvh;
}

.layout > header { grid-area: header; }
.layout > nav    { grid-area: nav; }
.layout > main   { grid-area: main; }
.layout > footer { grid-area: footer; }
```

1 つの要素を複数のマスにまたがせるには `grid-column: 1 / 3`（1 本目から 3 本目の線まで）や `grid-column: span 2` と書きます。1 方向に並べるだけなら Flexbox、行と列の両方をそろえたいなら Grid、と使い分けます。

### 位置指定と重なり順

```css
.card {
  position: relative;      /* 子の absolute の基準にする */
}

.badge {
  position: absolute;      /* 通常の配置から外し、基準からの位置で置く */
  top: 8px;
  right: 8px;
}

.site-header {
  position: sticky;        /* スクロールして上端に来たらそこで止まる */
  top: 0;
  z-index: 10;
}

.overlay {
  position: fixed;         /* 画面（ビューポート）に固定 */
  inset: 0;                /* top/right/bottom/left をすべて 0 = 全画面 */
  background: rgb(0 0 0 / 60%);
  z-index: 100;
}
```

- `absolute` の要素は、`position` が `static` 以外の一番近い祖先を基準にします。基準がなければページ全体が基準になってしまうので、親に `position: relative` を付けておきます。
- `z-index` は大きいほど手前に表示されます。ただし比べられるのは同じ「重ね合わせコンテキスト」の中だけで、親に `z-index` や `opacity`、`transform` などがあると、その中で完結します。値を大きくしても前に出ないときは、親の重なりを確認します。

### レスポンシブデザイン

まずスマートフォン向けのスタイルを書き、画面が広いときだけ上書きする「モバイルファースト」で組むのが一般的です。

```css
.grid {
  display: grid;
  gap: 1rem;
}

@media (width >= 768px) {        /* 画面幅 768px 以上 */
  .grid { grid-template-columns: 1fr 1fr; }
}

@media (width >= 1200px) {
  .grid { grid-template-columns: repeat(3, 1fr); }
}

@media (hover: hover) {          /* マウスなどホバーできる環境だけ */
  .card:hover { transform: translateY(-2px); }
}

@media (prefers-reduced-motion: reduce) {  /* 動きを減らす設定の人には動きを止める */
  * { animation: none !important; transition: none !important; }
}
```

`(width >= 768px)` は `(min-width: 768px)` の新しい書き方で、2023 年から主要ブラウザで使えます。

コンテナクエリを使うと、画面ではなく「親要素の幅」に応じてスタイルを変えられます。同じカード部品を、広いメイン欄と狭いサイドバーのどちらに置いても適切に表示できます（2023 年から主要ブラウザで対応）。

```css
.card-wrapper {
  container-type: inline-size;   /* この要素の幅を問い合わせ対象にする */
}

.card {
  display: grid;
  gap: 0.5rem;
}

@container (width >= 400px) {    /* 親が 400px 以上なら画像と本文を横並びに */
  .card { grid-template-columns: 120px 1fr; }
}
```

### トランジションとアニメーション

`transition` は値が変わるときの変化を滑らかにします。

```css
.button {
  background: #2563eb;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.button:hover {
  background: #1d4ed8;
  transform: scale(1.05);
}
```

自動で動かしたいときは `@keyframes` で途中の状態を定義し、`animation` で適用します。

```css
@keyframes fade-in {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

.toast {
  animation: fade-in 0.4s ease-out;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.spinner {
  width: 24px;
  height: 24px;
  border: 3px solid #ddd;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 1s linear infinite;  /* 1 秒で 1 回転を無限に繰り返す */
}
```

`transform` と `opacity` の変化は描画の負荷が軽く、滑らかに動きます。`width` や `top` などをアニメーションさせるとレイアウトの再計算が毎フレーム起きるため、できるだけ `transform` で代用します。

### ネストとカスケードレイヤー

CSS 本体だけで、Sass のようにルールを入れ子に書けます（2023 年末から主要ブラウザで対応）。`&` は親セレクターを表します。

```css
.card {
  padding: 1rem;
  border: 1px solid #ddd;

  & h2 {                  /* .card h2 */
    margin-top: 0;
  }

  &:hover {               /* .card:hover */
    border-color: #999;
  }

  &.featured {            /* .card.featured */
    border-width: 2px;
  }

  @media (width >= 768px) {   /* メディアクエリも中に書ける */
    padding: 2rem;
  }
}
```

`@layer` を使うと、詳細度よりも先に「どのレイヤーのルールか」で優先順位が決まります。最初に順番を宣言しておけば、後のレイヤーほど強くなります。

```css
@layer reset, base, components, utilities;

@layer base {
  a { color: #2563eb; }
}

@layer components {
  .nav a { color: #111; }
}

@layer utilities {
  .text-red { color: red; }   /* 詳細度は低いが、後のレイヤーなので .nav a に勝つ */
}

/* どのレイヤーにも入れていないルールは、すべてのレイヤーより強い */
```

外部のライブラリの CSS を低いレイヤーに入れておくと（`@import url("lib.css") layer(reset);`）、自分のスタイルで詳細度を気にせず上書きできます。

### ダークモード

OS の設定がダークかどうかは `prefers-color-scheme` で分かります。色をカスタムプロパティにまとめておけば、切り替えは変数の上書きだけで済みます。

```css
:root {
  color-scheme: light dark;   /* フォーム部品やスクロールバーもテーマに合わせる */
  --bg: #ffffff;
  --text: #1f2937;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #111827;
    --text: #e5e7eb;
  }
}

body {
  background: var(--bg);
  color: var(--text);
}
```

`light-dark()` を使うと、ライト用とダーク用の値を 1 か所に並べて書けます（2024 年から主要ブラウザで対応）。`color-scheme` の指定が必要です。

```css
:root {
  color-scheme: light dark;
}

body {
  background: light-dark(#ffffff, #111827);
  color: light-dark(#1f2937, #e5e7eb);
}

/* ユーザーが手動でテーマを選べるようにする場合 */
:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"]  { color-scheme: dark; }
```

`<html data-theme="dark">` のように属性を JavaScript で切り替えると、OS の設定に関係なくダークの色になります。

### 練習問題

次の HTML に CSS を書いて、カード一覧を作ってみましょう。

- カードは幅 220px 以上を保ちつつ、画面幅に応じて 1 行に入るだけ並ぶ
- カードの角を丸め、ホバーすると少し浮き上がる（影が付く）
- 色はカスタムプロパティで定義し、ダークモードにも対応する

```html
<ul class="tools">
  <li class="tool"><h2>Vite</h2><p>高速なビルドツール</p></li>
  <li class="tool"><h2>Astro</h2><p>コンテンツ中心のサイト向けフレームワーク</p></li>
  <li class="tool"><h2>Biome</h2><p>フォーマッターとリンター</p></li>
</ul>
```

<details>
<summary>解答例</summary>

```css
:root {
  color-scheme: light dark;
  --card-bg: light-dark(#ffffff, #1f2937);
  --card-border: light-dark(#e5e7eb, #374151);
  --shadow: 0 8px 20px rgb(0 0 0 / 15%);
}

.tools {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.tool {
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 12px;
  padding: 1rem 1.25rem;
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  & h2 {
    margin: 0 0 0.25rem;
    font-size: 1.125rem;
  }

  & p {
    margin: 0;
  }

  &:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow);
  }
}
```

</details>
