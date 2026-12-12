---
intro: HTML でページの骨組みを作るための基本を、上から順に読めるようにまとめています。コードは .html ファイルに保存してブラウザで開けば、そのまま表示を確かめられます。
requires: 最新版の Chrome / Edge / Firefox / Safari のいずれか（ビルドやインストールは不要）
playground: https://developer.mozilla.org/en-US/play
resources:
  - { label: MDN「HTML によるコンテンツの構造化」（日本語）, url: https://developer.mozilla.org/ja/docs/Learn_web_development/Core/Structuring_content }
  - { label: web.dev Learn HTML（英語）, url: https://web.dev/learn/html }
---

### はじめの一歩

`index.html` を作って次の内容を保存し、ファイルをブラウザにドラッグ＆ドロップすると表示されます。エディタの拡張機能（VS Code の Live Server など）を使うと、保存のたびに自動で再読み込みされて便利です。

```html
<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>はじめてのページ</title>
  </head>
  <body>
    <h1>Hello, World!</h1>
    <p>HTML で書いた最初のページです。</p>
  </body>
</html>
```

- `<!doctype html>` は「最新の HTML として解釈して」という宣言です。省略すると互換モードになり、レイアウトが崩れることがあります。
- `lang="ja"` は読み上げソフトや翻訳、フォント選択の手がかりになります。
- `meta charset` は文字化け防止、`meta viewport` はスマートフォンで縮小表示されないようにするための指定です。この 4 点はどのページにも必ず書きます。

### 要素・属性・入れ子

HTML は「開始タグ + 中身 + 終了タグ」でできた要素の組み合わせです。開始タグには `名前="値"` の形で属性を付けられます。

```html
<p class="note" id="first">これは<strong>重要な</strong>段落です。</p>

<!-- 中身を持たない空要素（終了タグは不要） -->
<br>
<img src="logo.png" alt="Stacklas のロゴ">
<input type="checkbox" checked>  <!-- 値のない属性（真偽属性） -->
```

- 要素は正しく入れ子にします。`<p><strong>…</p></strong>` のように交差させてはいけません。
- `id` はページ内で一意、`class` は複数の要素に同じ名前を付けられ、空白区切りで複数指定できます（`class="note warning"`）。
- `<!-- -->` はコメントで、画面には表示されません。
- `<p>` の中に `<div>` や `<ul>` のようなブロック要素は入れられません。入れるとブラウザが自動で `<p>` を閉じてしまいます。

### 見出し・段落・リスト

見出しは `<h1>`〜`<h6>` で、文書の階層を表します。文字の大きさで選ばず、レベルを飛ばさずに使います（大きさは CSS で変えます）。

```html
<h1>プログラミング言語</h1>
<p>よく使われる言語を紹介します。<em>強調</em>や<code>inline code</code>も書けます。</p>

<h2>スクリプト言語</h2>
<ul>
  <li>Python</li>
  <li>Ruby</li>
</ul>

<h2>学ぶ順番</h2>
<ol>
  <li>HTML</li>
  <li>CSS</li>
  <li>JavaScript</li>
</ol>

<dl>
  <dt>HTML</dt>
  <dd>ページの構造を書く言語</dd>
  <dt>CSS</dt>
  <dd>見た目を指定する言語</dd>
</dl>

<blockquote cite="https://example.com/">
  <p>引用した文章はここに書きます。</p>
</blockquote>

<pre><code>整形済みテキスト
  空白や改行が  そのまま表示される</code></pre>
```

`<ul>` は順序なし、`<ol>` は番号付き、`<dl>` は用語と説明の組です。`<li>` の中にさらに `<ul>` を入れると入れ子のリストになります。HTML では連続した空白や改行は 1 つの空白にまとめられるので、改行したいときは段落を分けるか `<br>` を使います。

### リンクと画像

```html
<a href="https://developer.mozilla.org/ja/">MDN（外部サイト）</a>
<a href="/about.html">サイト内のページ</a>
<a href="#faq">同じページの id="faq" へ移動</a>
<a href="mailto:info@example.com">メールを送る</a>
<a href="https://example.com/" target="_blank">新しいタブで開く</a>

<img src="images/cat.jpg" alt="窓辺で眠る三毛猫" width="640" height="480">
<img src="images/divider.png" alt="">  <!-- 装飾だけの画像は空の alt -->

<figure>
  <img src="chart.png" alt="2026 年の利用者数は前年比 1.5 倍" width="600" height="400">
  <figcaption>図 1: 利用者数の推移</figcaption>
</figure>
```

- `alt` は画像が見えない人や読み込めなかったときの代わりの文章です。内容を伝える画像には中身を説明する文を、飾りの画像には `alt=""` を書きます。`alt` 属性そのものは省略しません。
- `width` と `height` を書いておくと、読み込み前に場所が確保され、表示中にレイアウトがずれません（CSS で大きさを変えても縦横比の計算に使われます）。
- リンクの文字は「こちら」ではなく、行き先が分かる言葉にします。`target="_blank"` には今のブラウザでは自動で `rel="noopener"` 相当の保護がかかります。

### セマンティックなレイアウト

`<div>` だけで組むのではなく、役割に合った要素を使うと、検索エンジンや支援技術がページの構造を理解できます。見た目は `<div>` と変わりません。

```html
<body>
  <header>
    <a href="/">Stacklas</a>
    <nav aria-label="メイン">
      <ul>
        <li><a href="/tools/">ツール</a></li>
        <li><a href="/langs/">言語</a></li>
      </ul>
    </nav>
  </header>

  <main>
    <article>
      <h1>HTML 入門</h1>
      <p>公開日: <time datetime="2026-12-01">2026年12月1日</time></p>
      <section>
        <h2>HTML とは</h2>
        <p>…</p>
      </section>
      <section>
        <h2>書き方</h2>
        <p>…</p>
      </section>
    </article>
    <aside>
      <h2>関連記事</h2>
      <p>…</p>
    </aside>
  </main>

  <footer>
    <small>&copy; 2026 Stacklas</small>
  </footer>
</body>
```

| 要素 | 役割 |
| --- | --- |
| `<header>` / `<footer>` | ページや記事の先頭・末尾の情報 |
| `<nav>` | 主要なナビゲーション |
| `<main>` | ページの主な内容（1 ページに 1 つ） |
| `<article>` | それだけで完結する内容（記事、投稿、カード） |
| `<section>` | 見出しを持つ内容のまとまり |
| `<aside>` | 本文と関連が薄い補足 |

意味を持たないただの入れ物が欲しいとき（CSS のためのグループ化など）は、今でも `<div>`（ブロック）や `<span>`（インライン）を使います。

### 表

表は表形式のデータにだけ使い、レイアウト目的では使いません。

```html
<table>
  <caption>言語ごとの登場年</caption>
  <thead>
    <tr>
      <th scope="col">言語</th>
      <th scope="col">登場年</th>
      <th scope="col">型付け</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Python</th>
      <td>1991</td>
      <td>動的</td>
    </tr>
    <tr>
      <th scope="row">Go</th>
      <td>2009</td>
      <td>静的</td>
    </tr>
    <tr>
      <td colspan="3">※ 2 列分以上をまとめるには colspan / rowspan を使う</td>
    </tr>
  </tbody>
</table>
```

`<caption>` は表のタイトル、`<th>` は見出しセルです。`scope` で列見出しか行見出しかを示すと、読み上げソフトがセルと見出しを正しく対応付けられます。

### フォーム

入力欄には必ず `<label>` を対応させます。`for` と `id` を揃えるか、`<label>` で入力欄を囲みます。ラベルをクリックすると入力欄にフォーカスが移ります。

```html
<form action="/signup" method="post">
  <label for="name">お名前</label>
  <input id="name" name="name" type="text" required autocomplete="name">

  <label for="email">メールアドレス</label>
  <input id="email" name="email" type="email" required autocomplete="email">

  <label for="zip">郵便番号（ハイフンなし 7 桁）</label>
  <input id="zip" name="zip" type="text" inputmode="numeric" pattern="[0-9]{7}" placeholder="1000001">

  <label for="age">年齢</label>
  <input id="age" name="age" type="number" min="0" max="120">

  <label for="lang">好きな言語</label>
  <select id="lang" name="lang">
    <option value="">選んでください</option>
    <option value="py">Python</option>
    <option value="js" selected>JavaScript</option>
  </select>

  <fieldset>
    <legend>連絡方法</legend>
    <label><input type="radio" name="contact" value="mail" checked> メール</label>
    <label><input type="radio" name="contact" value="tel"> 電話</label>
  </fieldset>

  <label><input type="checkbox" name="agree" required> 利用規約に同意する</label>

  <label for="msg">メッセージ</label>
  <textarea id="msg" name="msg" rows="4" maxlength="500"></textarea>

  <button type="submit">送信</button>
</form>
```

- `name` 属性が送信されるデータのキーになります。`name` がない入力欄の値は送られません。
- `type` には `text` `email` `url` `tel` `number` `password` `date` `color` `range` `file` などがあり、スマートフォンでは種類に合ったキーボードが出ます。
- `required`（必須）、`pattern`（正規表現）、`min` / `max` / `maxlength` を書くと、送信時にブラウザが自動でチェックしてメッセージを表示します。ただしサーバー側でも必ず検証します。
- 同じ `name` のラジオボタンは 1 つだけ選べます。`<fieldset>` と `<legend>` でグループに名前を付けます。

### 動画・音声・レスポンシブ画像

```html
<video controls width="640" poster="thumb.jpg">
  <source src="intro.webm" type="video/webm">
  <source src="intro.mp4" type="video/mp4">
  <track kind="captions" src="intro.ja.vtt" srclang="ja" label="日本語">
  お使いのブラウザは video 要素に対応していません。
</video>

<audio controls src="podcast.mp3"></audio>

<!-- 画面幅に応じてブラウザが適切なサイズを選ぶ -->
<img
  src="photo-800.jpg"
  srcset="photo-400.jpg 400w, photo-800.jpg 800w, photo-1600.jpg 1600w"
  sizes="(min-width: 800px) 800px, 100vw"
  alt="夕暮れの港"
  width="800" height="533"
  loading="lazy">

<!-- 形式や画面に応じて画像そのものを切り替える -->
<picture>
  <source srcset="hero.avif" type="image/avif">
  <source srcset="hero-wide.jpg" media="(min-width: 1000px)">
  <img src="hero.jpg" alt="新製品の写真" width="1200" height="600">
</picture>
```

- `<source>` は上から順に、ブラウザが再生・表示できる最初のものが使われます。
- `loading="lazy"` を付けた画像は、画面に近づくまで読み込まれません。最初に見える大きな画像（ヒーロー画像）には付けないほうが表示が速くなります。
- 自動再生は `autoplay muted playsinline` のように音を消した状態でないと、多くのブラウザで止められます。

### メタデータと OGP

`<head>` の中には、画面には出ないページの情報を書きます。SNS でシェアされたときのカード表示は OGP（`og:` で始まる meta）で決まります。

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>HTML 入門 | Stacklas</title>
  <meta name="description" content="HTML の基本を 10 分で学べるガイドです。">
  <link rel="canonical" href="https://example.com/learn/html/">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">

  <meta property="og:type" content="article">
  <meta property="og:title" content="HTML 入門">
  <meta property="og:description" content="HTML の基本を 10 分で学べるガイドです。">
  <meta property="og:url" content="https://example.com/learn/html/">
  <meta property="og:image" content="https://example.com/og/html.png">
  <meta name="twitter:card" content="summary_large_image">
</head>
```

`<title>` はタブや検索結果に表示されるので、ページごとに内容が分かる名前にします。`og:image` は絶対 URL で、1200×630 ピクセル程度の画像がよく使われます。

### アクセシビリティの要点

まずは正しい要素を選ぶことが一番の対策です。ARIA 属性は、HTML だけでは意味を表せないときの補助として使います。

```html
<!-- ✕ クリックはできるが、キーボードで操作できず、ボタンだと伝わらない -->
<div class="btn" onclick="save()">保存</div>

<!-- ○ Tab で移動でき、Enter / Space で押せて、「ボタン」と読み上げられる -->
<button type="button" onclick="save()">保存</button>

<!-- アイコンだけのボタンには読み上げ用の名前を付ける -->
<button type="button" aria-label="メニューを閉じる">✕</button>

<!-- 動的に変わるメッセージを読み上げてもらう -->
<p role="status">保存しました</p>

<!-- 本文へ直接飛べるスキップリンク -->
<a href="#content">本文へスキップ</a>
<main id="content">…</main>
```

- ページ移動は `<a href>`、その場の操作は `<button>` と使い分けます。
- `<header>` `<nav>` `<main>` `<footer>` はランドマークとして扱われ、支援技術ではここへ直接移動できます。
- 色だけで情報を伝えない、文字と背景のコントラストを十分にとる、`alt` と `<label>` を欠かさない、が基本の 3 点です。
- 確認するときは、マウスを使わず Tab キーだけでページを操作してみるのが手軽です。

### 開閉パネルとダイアログ

`<details>` と `<summary>` を使うと、JavaScript なしで開閉できる部品が作れます。同じ `name` を付けると、1 つ開くと他が閉じるアコーディオンになります（2024 年以降の主要ブラウザで対応）。

```html
<details open>
  <summary>HTML とは？</summary>
  <p>Web ページの構造を書くためのマークアップ言語です。</p>
</details>

<details name="faq">
  <summary>料金はかかりますか？</summary>
  <p>無料です。</p>
</details>
<details name="faq">
  <summary>会員登録は必要ですか？</summary>
  <p>不要です。</p>
</details>
```

モーダルダイアログは `<dialog>` で作ります。`showModal()` で開くと背景が操作できなくなり、Esc キーで閉じられます。`method="dialog"` のフォームを送信すると自動で閉じます。

```html
<button type="button" id="open">設定を開く</button>

<dialog id="settings" aria-labelledby="settings-title">
  <h2 id="settings-title">設定</h2>
  <form method="dialog">
    <label><input type="checkbox" name="dark"> ダークモード</label>
    <button type="submit" value="ok">閉じる</button>
  </form>
</dialog>

<script>
  const dialog = document.querySelector("#settings");
  document.querySelector("#open").addEventListener("click", () => dialog.showModal());
  dialog.addEventListener("close", () => console.log("閉じた:", dialog.returnValue)); // "ok"
</script>
```

### CSS と JavaScript の読み込み

CSS は `<head>` の `<link>` で読み込みます。JavaScript は `defer` か `type="module"` を付けて `<head>` に書くと、HTML の解析を止めずに読み込み、解析が終わってから実行されます。

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>読み込みの例</title>

  <link rel="stylesheet" href="/css/style.css">
  <link rel="preload" href="/fonts/main.woff2" as="font" type="font/woff2" crossorigin>

  <!-- HTML の解析後に、書いた順で実行される -->
  <script src="/js/app.js" defer></script>

  <!-- ES モジュール。import / export が使え、自動で defer 扱いになる -->
  <script type="module" src="/js/main.js"></script>

  <!-- 他と依存関係のない計測タグなどは async（読み込めた順にすぐ実行） -->
  <script src="https://example.com/analytics.js" async></script>
</head>
```

何も付けない `<script src>` を `<head>` に置くと、ダウンロードと実行が終わるまで画面の表示が止まります。また、その時点ではまだ `<body>` の要素がないので `document.querySelector` が `null` を返します。

`type="module"` のスクリプトは、ファイルをダブルクリックで開いた状態（`file://`）では読み込めません。`npx serve` や Live Server などでローカルサーバーを立てて `http://localhost` から開きます。

### 練習問題

自己紹介ページを作ってみましょう。条件は次の 4 つです。

- `header`（名前）・`main`・`footer` の構造にする
- `main` の中に、好きな言語 3 つの番号付きリストと、プロフィール画像（`alt` 付き）を置く
- お問い合わせフォーム（名前は必須、メールアドレスは `type="email"`、送信ボタン）を置く
- すべての入力欄にラベルを付ける

<details>
<summary>解答例</summary>

```html
<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Nico の自己紹介</title>
  </head>
  <body>
    <header>
      <h1>Nico</h1>
    </header>

    <main>
      <img src="me.jpg" alt="ノートパソコンに向かう Nico" width="200" height="200">

      <section>
        <h2>好きな言語</h2>
        <ol>
          <li>HTML</li>
          <li>CSS</li>
          <li>Python</li>
        </ol>
      </section>

      <section>
        <h2>お問い合わせ</h2>
        <form action="/contact" method="post">
          <label for="name">お名前</label>
          <input id="name" name="name" type="text" required>

          <label for="email">メールアドレス</label>
          <input id="email" name="email" type="email">

          <button type="submit">送信</button>
        </form>
      </section>
    </main>

    <footer>
      <small>&copy; 2026 Nico</small>
    </footer>
  </body>
</html>
```

</details>
