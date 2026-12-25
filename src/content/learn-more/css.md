---
can:
  - { text: 色を 1 つ決めるだけで、文字、枠、ホバーの色までそろえられる, see: 1 色から作るボタンの配色 }
  - { text: 数字の表を、画像もスクリプトも使わずにグラフとして見せられる, see: 表をそのまま棒グラフにする }
  - { text: スクロールに合わせて動く画面を、JavaScript なしで作れる, see: 横にめくるカードと進み具合の線 }
  - { text: 中身の量や画面の端に合わせて、置き方が自動で変わる部品を作れる, see: 相手に付いていくアンカー配置 }
  - { text: 横書きと縦書きの両方で崩れないレイアウトを組める, see: 縦書きにも付いてくる論理プロパティ }
checked: Chrome 159 で実行し、計算後の値と画面を確認。Tailwind CSS 4.3、Sass 2.3（Sass の例は 1.109 でも確認）、Vite 8.4、Motion 15.0。対応ブラウザは web-features 3.51 で確認
note: "HTML のコードは `<!doctype html>` を先頭に足して動かします。「→」のコメントは、開発者ツールの「計算済み」に出る値か、画面上の大きさです。"
---

## この言語ならではの書き方

### 子の margin が親の外へ出る

> 見出しの上にできる謎のすき間の正体を知り、`flow-root` で止める。

```html
<style>
  body { margin: 0; }
  h2 { margin: 24px 0; font-size: 20px; line-height: 30px; }
  .plain, .fixed { background: gold; }
  .fixed { display: flow-root; }
</style>

<div class="plain"><h2>そのまま</h2></div>
<div class="fixed"><h2>flow-root</h2></div>
```

```text
.plain  高さ 30px。金色は文字の行だけで、上に 24px の白い帯ができる
.fixed  高さ 78px。金色が見出しの上下 24px まで広がる
```

ブロックの上端と、その最初の子の上端がくっついていると、2 つの `margin` は 1 つにまとまり、親の外側に出ます。文章を続けて並べる用途から始まった決まりで、段落を何重に囲んでも行間が増えません。背景色を付けた箱では、見出しの余白が箱の外へ抜けたように見えます。

`display: flow-root` は、中の配置を外から切り離す指定です。親に `padding` や `border` が 1px でもあるとき、親が Flexbox や Grid のときも、くっつかないので外へ出ません。Flexbox と Grid の子どうしでは `margin` の相殺も起きないため、`margin` で付けた間隔は足し算になります。並べた要素の間隔には `gap` を使います。

### 値を元に戻す 4 つのキーワード

> 打ち消しの数値を探さずに、「親と同じ」「ブラウザの既定」へ戻す。

```html
<style>
  .card { color: navy; }
  .card a { color: inherit; }
  .link { all: unset; cursor: pointer; text-decoration: underline; }
  .link:focus-visible { outline: revert; }

  .a { display: initial; }
  .b { display: revert; }
  .c { color: initial; }
  .d { color: unset; }
</style>

<section class="card">
  <a href="/">リンク</a> <button class="link">ボタン</button>
  <div class="a">initial</div>   <!-- display → inline -->
  <div class="b">revert</div>    <!-- display → block -->
  <div class="c">initial</div>   <!-- color → rgb(0, 0, 0) -->
  <div class="d">unset</div>     <!-- color → rgb(0, 0, 128) -->
</section>
```

`color` やフォントのように親から受け継ぐプロパティと、`margin` や `display` のように受け継がないプロパティがあります。`inherit` はどちらでも親の値を使い、`unset` は受け継ぐものだけ親の値、ほかは仕様の初期値にします。`revert` は、自分の CSS を書かなかったときの値（ブラウザの既定）です。

`display` の仕様上の初期値は `inline` なので、`<div>` に `display: initial` と書くとブロックではなくなります。`<div>` がブロックなのは、ブラウザの既定のスタイルがそう指定しているからで、戻すなら `revert` です。

`all` は、ほぼすべてのプロパティをまとめて指定します。`all: unset` でボタンの見た目を消すと、フォーカスの枠線も消えます。上のように `outline: revert` で戻さないと、キーボードで操作する人が今の位置を見失います。

### カスタムプロパティの値が決まる時

> `--size` を上書きしたのに、それを使った計算が変わらない理由を知る。

```html
<style>
  :root { --size: 16px; --double: calc(var(--size) * 2); }
  .big { --size: 40px; }
  .box { width: var(--double); }                       /* → 32px */
  .live { width: calc(var(--size) * 2); }              /* → 80px */

  .note { color: green; }
  .typo { color: blue; color: 12px; }                  /* → rgb(0, 0, 255) */
  .late { --c: 12px; color: blue; color: var(--c); }   /* → rgb(0, 128, 0) */
</style>

<div class="big">
  <div class="box">box</div>
  <div class="live">live</div>
</div>
<div class="note">
  <p class="typo">typo</p>
  <p class="late">late</p>
</div>
```

`:root` の `--double` は、`:root` の `--size` を使ってその場で計算され、`32px` という結果が子孫へ受け継がれます。`.big` で `--size` を変えても、計算はもう終わっています。上書きに追従させたい計算は、`.live` のように使う場所に書くか、`.big` で `--double` も定義し直します。Sass の変数と違い、値は行の順番ではなく要素の親子で決まります。

`color: 12px` のような間違いは、読み込みのときに捨てられ、1 つ前の `blue` が残ります。`var()` を含む行は、要素ごとに値が決まるまで正しいか分かりません。間違いと分かったときには `blue` は捨てられたあとなので、`unset` と同じ扱いになり、ここでは親の緑になります。`var(--c, blue)` の `blue` が使われるのは `--c` が未定義のときだけで、この場合には効きません。

### 縦書きにも付いてくる論理プロパティ

> 左右上下ではなく「行の始まり側」と書いて、横書き、縦書き、右から左の言語に対応する。

```html
<style>
  blockquote {
    inline-size: 12em;                  /* 行の長さ。横書きなら幅、縦書きなら高さ */
    margin: 0;
    padding-inline-start: 1em;          /* 行の始まり側の余白 */
    border-block-start: 4px solid teal; /* 1 行目の側の線 */
  }
  .tate { writing-mode: vertical-rl; }
  .tate b { text-combine-upright: all; } /* 2 桁の数字を 1 文字分に収める */
</style>

<blockquote>吾輩は猫である。名前はまだ無い。</blockquote>
<blockquote class="tate">明治 <b>38</b> 年、吾輩は猫である。名前はまだ無い。</blockquote>
<blockquote dir="rtl">مرحبا بالعالم</blockquote>
```

```text
                padding の位置   線の位置   12em になる向き
横書き          左               上         幅
.tate           上               右         高さ
dir="rtl"       右               上         幅
```

`inline` は文字が進む向き、`block` は行が積まれる向きです。縦書きでは `inline` が上から下、`block` が右から左になるので、同じ指定が 90 度回って当てはまります。`margin-inline: auto` や `inset-inline-end: 0` も同じ考え方です。Flexbox と Grid の `start` / `end` も、この向きに従います。

`writing-mode` を変えても、`width` や `padding-left` は画面の横と左のままです。縦書きや右から左の言語に対応する部品では、大きさも余白も論理プロパティにそろえます。写真の大きさのように、文字の向きと関係のないものは `width` と `height` で指定します。

### 番号を CSS に数えさせる

> 章番号やチェックした数を、HTML に書かずに表示する。

```html
<style>
  body { counter-reset: chapter; }
  h2 { counter-increment: chapter; }
  h2::before { content: "第" counter(chapter, cjk-decimal) "章 "; }

  .steps { list-style: none; counter-reset: step; }
  .steps li { counter-increment: step; }
  .steps li::before { content: counters(step, "-") " "; }

  .todo { counter-reset: done; }
  .todo :checked { counter-increment: done; }
  .todo output::after { content: counter(done) " 件が完了"; }
</style>

<h2>準備</h2>
<ol class="steps"><li>入れる<ol class="steps"><li>Node.js<li>Git</ol><li>試す</ol>
<h2>実践</h2>
<div class="todo">
  <input type="checkbox" checked aria-label="設計"> <input type="checkbox" checked aria-label="実装">
  <input type="checkbox" aria-label="公開"> <output></output>
</div>
```

```text
第一章 準備
  1 入れる
    1-1 Node.js
    1-2 Git
  2 試す
第二章 実践
  ☑ ☑ ☐ 2 件が完了
```

`counter-reset` でカウンターを作り、`counter-increment` を持つ要素が出てくるたびに 1 増やします。見出しを入れ替えても番号は付け直されます。`counters()` は、入れ子になった同名のカウンターを区切り文字でつないで返します。`:checked` にだけ `counter-increment` を付けると、選んだ数の表示になります。

数えるのは HTML に書いた順なので、件数の表示はチェックボックスより後ろに置きます。前に置くと `0 件が完了` です。`display: none` の要素は数えられません。`content` の文字はページの内容ではないので、コピーしても付いてこず、JavaScript の `textContent` にも入りません。参照番号のように文章の一部として必要な番号は、HTML に書きます。

### 中身の大きさで決まる幅

> 長い文字が枠を押し広げる原因を知り、縮める、包む、折り返すを選ぶ。

```html
<style>
  .row { display: flex; width: 300px; }
  .icon { flex: none; width: 40px; background: silver; }
  .file { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .shrink { min-width: 0; }

  .tag { width: fit-content; background: gold; }
  figure { width: min-content; margin: 0; }
</style>

<div class="row"><i class="icon"></i>
  <div><p class="file">とても長い名前のとても長いレポート最終版.pdf</p></div>
</div>
<div class="row"><i class="icon"></i>
  <div class="shrink"><p class="file">とても長い名前のとても長いレポート最終版.pdf</p></div>
</div>

<p class="tag">文字の幅だけの背景</p>
<figure>
  <img src="photo.jpg" width="240" height="120" alt="">
  <figcaption>説明文は、写真の幅で折り返されます。</figcaption>
</figure>
```

```text
1 行目    省略されず、300px の枠から右へはみ出す
2 行目    「…」で省略され、枠に収まる（右の箱は 260px）
.tag      背景は文字の幅だけ
figure    240px。説明文は 2 行になる
```

Flexbox の子は縮みますが、最初の設定では中身の最小の幅（`min-content`）より小さくなりません。折り返さない文字列では、その最小の幅が文字列全体の長さになり、`text-overflow` の出番が来ません。省略したい文字の親に `min-width: 0` を付けると、箱が縮んで「…」が出ます。Grid の `1fr` も同じ理由で広がるので、`minmax(0, 1fr)` と書きます。

幅には、中身から決まる値も書けます。`min-content` は折り返せるだけ折り返したときの幅、`max-content` は一度も折り返さない幅です。`fit-content` は `max-content` を使い、親より広くなるときだけ親の幅に収めます。`figure` に `min-content` を付けると、縮められない写真の幅で止まり、説明文がそれに合わせて折り返します。

## 一歩進んだ記法

### @property で変数に型を付ける

> そのままでは滑らかに動かない変数を、数値や角度として動かす。

2024 年 7 月から主要ブラウザで使えます。

```html
<style>
  @property --value {
    syntax: "<number>";
    inherits: true;
    initial-value: 0;
  }
  .ring {
    width: 120px; aspect-ratio: 1; border-radius: 50%;
    display: grid; place-items: center;
    background:
      radial-gradient(white 55%, transparent 0),
      conic-gradient(teal calc(var(--value) * 1%), lightgray 0);
    animation: fill 2s linear forwards;
  }
  .ring::after {
    counter-reset: n round(var(--value), 1);
    content: counter(n) "%";
  }
  @keyframes fill { to { --value: 72; } }
</style>

<div class="ring"></div>
```

```text
経過          0.5 秒   0.9 秒   1.1 秒   2 秒
@property あり  18%      32%      40%      72%
@property なし   0%       0%      72%      72%
```

型のない変数の中身は、ただの文字の並びとして扱われます。ブラウザは `0` と `72` の間を計算できないので、途中で一度に切り替わります。`syntax` で数値だと伝えると、間の値が作られ、それを使う円グラフと数字も一緒に動きます。型には `<color>`、`<angle>`、`<length>`、`<percentage>` などがあります。

グラデーションは画像の仲間なので、`transition` に `background` と書いても色の間を補いません。グラデーションの中で使う色や角度を `@property` で登録し、変数のほうを動かします。`inherits: false` にすると、親で変えた値が子に伝わらなくなり、子では `initial-value` が使われます。

### subgrid でカードの中身をそろえる

> 題名の行数が違うカードを並べても、本文とボタンの位置を横一列にする。

```html
<style>
  .plans { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0 16px; }
  .plan {
    display: grid;
    grid-row: span 3;                 /* 題名、説明、ボタンの 3 行を使う */
    grid-template-rows: subgrid;      /* 行の高さは .plans と共有する */
    row-gap: 8px;
    border: 1px solid silver; padding: 12px;
  }
  .plan > * { margin: 0; }
</style>

<div class="plans">
  <article class="plan"><h3>無料</h3><p>1 人で試す</p><button>始める</button></article>
  <article class="plan">
    <h3>チーム向けの共有プラン</h3><p>5 人まで使え、履歴を 30 日残す</p><button>申し込む</button>
  </article>
  <article class="plan"><h3>会社</h3><p>人数の制限なし</p><button>相談する</button></article>
</div>
```

幅 640px の画面では、真ん中のカードだけ題名と説明が 2 行になります。3 つのボタンの上端は、すべて 131px の位置にそろいます。

`subgrid` は 2023 年 9 月から主要ブラウザで使えます。普通の Grid では、カードごとに別の行ができるので、隣のカードの題名が 2 行でも高さは伝わりません。`subgrid` を指定した子は、自分で行を作らず、親の行をそのまま使います。1 つの行の高さは、そこに置かれた 3 つの題名のうち最も高いものになります。

`grid-row: span 3` を忘れると、カードは親の 1 行だけを使います。`subgrid` で借りられる行も 1 つしかなく、題名、説明、ボタンが同じ場所に重なります。項目の数がカードごとに違うときは、最も多いカードに合わせた数を書きます。

### 表示と同時に動かす @starting-style

> `display: none` から現れる要素を、出るときも消えるときも滑らかに動かす。

2024 年 8 月から主要ブラウザで使えます。

```html
<style>
  .menu {
    opacity: 0;
    translate: 0 -8px;
    transition: opacity 0.3s, translate 0.3s,
      display 0.3s allow-discrete, overlay 0.3s allow-discrete;
  }
  .menu:popover-open {
    opacity: 1;
    translate: 0 0;
    @starting-style {
      opacity: 0;
      translate: 0 -8px;
    }
  }
</style>

<button popovertarget="menu">メニュー</button>
<div class="menu" id="menu" popover>設定</div>
```

```text
開く     display: block のまま  opacity 0 → 1（0.3 秒）
閉じる   display: block のまま  opacity 1 → 0（0.3 秒）、そのあと display: none
```

`transition` は「前の値」と「今の値」の間を動かします。`display: none` だった要素には前の値がないので、そのままでは最後の状態がいきなり出ます。`@starting-style` に書くのは、現れた瞬間の「前の値」です。閉じるときの行き先は、`@starting-style` ではなく `.menu` に書いた `opacity: 0` です。

`display` には中間の値がありません。`allow-discrete` を付けると、消えるときに切り替えが最後まで遅れ、薄くなっていく間も見えています。`overlay` は、ポップオーバーやダイアログを一番手前に保つための指定で、対応は Chrome と Edge だけです。ほかのブラウザでは、この行の `overlay` の部分だけが効きません。

`@starting-style` で囲んでも、詳細度は上がりません。`.menu:popover-open` の指定より前に書くと、あとから書かれた `opacity: 1` に負け、出るときの動きが消えます。

### 相手に付いていくアンカー配置

> 吹き出しやメニューをボタンの横に出し、はみ出すときは反対側へ回す。

2026 年 12 月から主要ブラウザで使えます。

```html
<style>
  .tip {
    position: absolute;
    position-area: top;                     /* 相手の上、中央 */
    position-try-fallbacks: flip-block;     /* 入らなければ下 */
    margin: 6px; padding: 4px 8px;
    background: black; color: white;
  }
  #save { anchor-name: --save; }
  #share { anchor-name: --share; }
  .for-save { position-anchor: --save; }
  .for-share { position-anchor: --share; }
</style>

<button id="save">保存</button>
<div class="tip for-save">上に入らないので下</div>

<p style="height: 120px"></p>
<button id="share">共有する</button>
<div class="tip for-share">上に出る</div>
```

`anchor-name` で相手に名前を付け、`position-anchor` でその名前を指すと、相手を基準に置けます。基準になるのは親ではないので、`position: relative` の親で囲む必要はありません。`position-area` は、相手を中央に置いた 3 × 3 のマスのどこに入れるかを指定します。`top` のほかに `right` や `block-end span-inline-end` などと書きます。

上の「保存」はページの上端にあり、吹き出しは入らないので下に出ました。スクロールで場所が足りなくなったときも、自動で切り替わります。以前は JavaScript で両方の位置を測り、スクロールのたびに計算し直していた処理です。`popovertarget` で開くポップオーバーでは、押したボタンが最初から相手になるので、`anchor-name` を書かずに `position-area` を使えます。その場合は `margin: 0; inset: auto` を足し、画面の中央に置く既定の指定を消します。

一覧の各行に同じ `anchor-name` を付けると、すべての吹き出しが最後の行に集まります。行の要素に `anchor-scope: --row` のように書き、名前の届く範囲を行の中に限ります。

### 子の数や並び方で変える

> 「5 個以上なら 2 列」「見えている行だけ縞模様」を、クラスを付けずに書く。

```html
<style>
  .tags { display: grid; gap: 4px; padding: 0; list-style: none; }
  .tags:has(> :nth-child(5)) { grid-template-columns: 1fr 1fr; }
  .tags:has(> :nth-child(5)) > :last-child:nth-child(odd) { grid-column: span 2; }

  .plain :nth-child(even) { color: tomato; }
  .shown :nth-child(even of :not([hidden])) { color: tomato; }
</style>

<ul class="tags"><li>HTML<li>CSS<li>Go</ul>            <!-- 1 列 -->
<ul class="tags"><li>HTML<li>CSS<li>Go<li>Ruby<li>Zig</ul>  <!-- 2 列。Zig は横いっぱい -->

<ol class="plain"><li>A<li hidden>B<li>C<li>D</ol>     <!-- 赤くなるのは D -->
<ol class="shown"><li>A<li hidden>B<li>C<li>D</ol>     <!-- 赤くなるのは C -->
```

`:nth-child(5)` に当たる子がいるなら、子は 5 個以上あります。それを `:has()` に入れると、「子が 5 個以上の親」という条件になります。`:last-child:nth-child(odd)` は、最後の子が奇数番目、つまり全体が奇数個のときだけ当たります。

`li.on:nth-child(even)` と書いても、「`.on` の中で偶数番目」にはなりません。`:nth-child()` は、クラスに関係なくすべての兄弟を数えるためです。`of` のあとにセレクターを書くと、それに当たる兄弟だけを数えます。絞り込みで行を隠す表の縞模様は、こちらで書きます。

## 小さな実装例

### 1 色から作るボタンの配色

> ブランドの色を 1 か所変えるだけで、ホバー、枠線、淡い背景、文字の色が決まる。

色を選ぶと、3 種類のボタンの配色がすべて変わるページです。`theme.html` として保存し、ブラウザで開きます。

```html
<!doctype html>
<html lang="ja">
<meta charset="utf-8">
<title>1 色から作る配色</title>
<style>
  body { font-family: sans-serif; display: grid; gap: 16px; justify-content: start; }
  .theme { display: flex; gap: 8px; }

  .btn {
    --bg: var(--brand);
    padding: 0.5em 1.2em;
    border: 1px solid oklch(from var(--bg) calc(l - 0.1) c h);
    border-radius: 8px;
    background: var(--bg);
    color: contrast-color(var(--bg));                          /* 黒か白の、読みやすいほう */
    font: inherit;

    &:hover { background: oklch(from var(--bg) calc(l - 0.08) c h); }
    &:disabled { background: oklch(from var(--bg) l calc(c * 0.2) h); }
  }
  .soft { --bg: oklch(from var(--brand) 0.95 calc(c * 0.3) h); }
  .pair { --bg: oklch(from var(--brand) l c calc(h + 180)); }  /* 反対側の色 */
</style>

<label>ブランドの色 <input type="color" value="#0f766e"></label>

<div class="theme" style="--brand: #0f766e">
  <button class="btn">保存</button>
  <button class="btn soft">下書き</button>
  <button class="btn pair">公開</button>
  <button class="btn" disabled>送信中</button>
</div>

<div class="theme" style="--brand: #fde047">
  <button class="btn">保存</button>
  <button class="btn soft">下書き</button>
  <button class="btn pair">公開</button>
</div>

<script>
  const theme = document.querySelector(".theme");
  document.querySelector("input").oninput = (e) =>
    theme.style.setProperty("--brand", e.target.value);
</script>
</html>
```

```text
--brand      ボタン   背景      枠線      文字
#0f766e      保存     #0f766e   #005952   白
             下書き   #dcf5f1   #bcd4d0   黒
             公開     #90505e   #713543   白
#fde047      保存     #fde047   #dcbf06   黒
             公開     #c7d3ff   #a8b2ff   黒
```

`oklch(from 元の色 l c h)` は、元の色を明るさ（`l`）、鮮やかさ（`c`）、色合い（`h`）に分け、書き換えた値で新しい色を作ります（2024 年 9 月から主要ブラウザで対応）。`calc(l - 0.08)` なら、同じ色合いのまま少し暗くなります。Sass の色の関数はビルドのときに計算しますが、これはブラウザが計算するので、スクリプトで `--brand` を 1 つ変えると全部が変わります。

`contrast-color()` は、背景に対して読みやすいほうの黒か白を返します（2026 年 4 月から主要ブラウザで対応）。`--bg` をボタン自身に定義しているのは、`.soft` で差し替えたときに、枠線と文字の色もその背景から計算させるためです。

### 表をそのまま棒グラフにする

> 読み上げもコピーもできる `<table>` のまま、背景だけで棒と目盛りを描く。

調査結果の表に、CSS だけで棒グラフを重ねるページです。`chart.html` として保存し、ブラウザで開きます。

```html
<!doctype html>
<html lang="ja">
<meta charset="utf-8">
<title>使っている言語</title>
<style>
  table { width: min(100%, 480px); border-collapse: collapse; font-family: sans-serif; }
  caption { text-align: start; font-weight: bold; }
  th { width: 7em; text-align: start; font-weight: normal; }

  td {
    --size: calc(var(--v) * 1%);
    padding: 6px 0;
    background:
      linear-gradient(var(--bar, steelblue) 0 0) left / var(--size) 60% no-repeat,
      repeating-linear-gradient(to right, silver 0 1px, transparent 1px 25%);
    text-indent: calc(var(--size) + 8px);     /* 数字を棒の先に置く */
  }
  td::after { content: "%"; }
  tr:hover td { --bar: tomato; }

  @media print { td { print-color-adjust: exact; } }   /* 背景も印刷する */
</style>

<table>
  <caption>使っている言語（複数回答）</caption>
  <tr><th scope="row">JavaScript<td style="--v: 66">66</td>
  <tr><th scope="row">HTML / CSS<td style="--v: 62">62</td>
  <tr><th scope="row">Python<td style="--v: 58">58</td>
  <tr><th scope="row">Rust<td style="--v: 15">15</td>
</table>
</html>
```

表示を文字で描くと、次のようになります。

```text
JavaScript  ████████████████ 66%
HTML / CSS  ███████████████ 62%
Python      ██████████████ 58%
Rust        ████ 15%
```

背景は何枚でも重ねられ、先に書いたものが手前に来ます。1 枚目は 1 色だけのグラデーションで、`background-size` の幅を値に合わせて棒にしています。2 枚目は、25% ごとに 1px の線を引く目盛りです。`display` を変えていないので、表としての構造はそのまま残り、読み上げソフトは「Rust、15」と行の見出しを付けて読みます。

印刷では、ブラウザがインクを節約するために背景を消します。`print-color-adjust: exact` を付けた要素は、背景も印刷されます。値が 90 くらいになると数字がセルからはみ出すので、大きな値がある表では `text-indent` をやめて左端に置きます。

### 横にめくるカードと進み具合の線

> 指でめくるカード、進み具合の線、現れる動きを、スクリプトなしで作る。

1 枚ずつ止まる横スクロールのカードと、その進み具合を示す線です。`cards.html` として保存し、ブラウザで開きます。

```html
<!doctype html>
<html lang="ja">
<meta charset="utf-8">
<title>使い方</title>
<style>
  body { margin: 0; font-family: sans-serif; }
  .deck { timeline-scope: --deck; max-width: 480px; }

  .cards {
    scroll-timeline: --deck inline;
    display: flex; gap: 16px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    padding: 16px 48px;
  }
  .card {
    flex: 0 0 100%; box-sizing: border-box;
    scroll-snap-align: center; scroll-snap-stop: always;
    padding: 48px 24px; border-radius: 12px; background: lightcyan;
  }
  .bar { height: 4px; background: teal; transform-origin: left; }

  @media (prefers-reduced-motion: no-preference) {
    .card { animation: focus linear both; animation-timeline: view(inline); }
  }
  @supports (animation-timeline: scroll()) {
    .bar { animation: grow linear both; animation-timeline: --deck; }
  }
  @keyframes focus { 0%, 100% { opacity: 0.2; scale: 0.8; } 50% { opacity: 1; scale: 1; } }
  @keyframes grow { from { scale: 0 1; } }
</style>

<section class="deck" aria-label="使い方">
  <div class="cards" tabindex="0">
    <article class="card">1. 道具を選ぶ</article>
    <article class="card">2. 比べる</article>
    <article class="card">3. 組み合わせる</article>
  </div>
  <div class="bar"></div>
</section>
</html>
```

幅 640px の画面で測った値です。200px は、指でめくっている途中の値です。

```text
スクロール量   線の長さ   カードの opacity
0px            0          1.0 / 0.26 / 0.2
200px          4 分の 1   0.63 / 0.63 / 0.2
400px          半分       0.26 / 1.0 / 0.26    （2 枚目が中央で止まる位置）
```

`scroll-snap-type` を付けた箱は、手を離すと一番近い `scroll-snap-align` の位置で止まります。`scroll-snap-stop: always` は、勢いよくめくっても 1 枚ずつ止めます。`animation-timeline` は、`@keyframes` を時間ではなくスクロールの位置で進めます（2026 年 10 月から主要ブラウザで対応）。`view()` は「その要素が見えている割合」、名前の付いたタイムラインは「スクロールした割合」です。

カードを `scroll-snap-align: start` でそろえると、左の `padding` の分だけずれ、最初は 0px ではなく 48px の位置で止まります。前後のカードののぞき方が偏り、中央のカードも少し薄くなります。ここでは `center` でそろえます。

線は `.cards` の外にあるので、そのままでは `--deck` という名前が見えません。両方を囲む `.deck` に `timeline-scope` を書いて、名前の届く範囲を広げています。`animation` の一括指定は `animation-timeline` を最初の値に戻すため、必ず `animation` のあとに書きます。逆にすると、0 秒のアニメーションとして終わった状態になります。

## ライブラリと組み合わせる

### Tailwind CSS 4 で HTML に書く

> セレクターを考えずに、状態や画面幅ごとの見た目を `class` の中で済ませる。

```sh
npm install tailwindcss @tailwindcss/cli
```

設定は JavaScript ではなく CSS に書きます。

```css
/* input.css */
@import "tailwindcss";

@theme {
  --color-brand: oklch(55% 0.15 200);   /* bg-brand、text-brand などができる */
}

@utility card {                         /* 自分のクラス。hover:card や max-sm:card でも使える */
  border-radius: --spacing(3);
  padding: --spacing(4);
}
```

```html
<!-- index.html -->
<link rel="stylesheet" href="output.css">

<article class="card group flex gap-4 bg-brand/10 max-sm:flex-col">
  <h2 class="text-brand group-hover:underline">Vite</h2>
  <p class="has-[a]:pr-8">ビルドツール <a href="#">詳細</a></p>
  <button aria-pressed="true" class="ml-auto aria-pressed:bg-brand">★</button>
</article>
```

```sh
npx @tailwindcss/cli -i input.css -o output.css
```

`output.css` には、HTML に出てきたクラスだけが入ります。その一部です。

```css
.card { border-radius: calc(var(--spacing) * 3); padding: calc(var(--spacing) * 4); }
.has-\[a\]\:pr-8:has(:is(a)) { padding-right: calc(var(--spacing) * 8); }
.aria-pressed\:bg-brand[aria-pressed="true"] { background-color: var(--color-brand); }
@media (width < 40rem) {
  .max-sm\:flex-col { flex-direction: column; }
}
```

素の CSS では、要素に名前を付け、別の場所にその見た目を書きます。[Tailwind CSS](/entries/tailwindcss/) では 1 つの宣言に 1 つのクラスが対応し、`:hover` や `@media` にあたる条件を `hover:` や `max-sm:` として前に付けます。`@theme` の値は CSS の変数としても出力されるので、自分で書く CSS からも `var(--color-brand)` で使えます。

クラスは、ファイルの文字を探して見つけます。`` `bg-${color}-500` `` のように組み立てた名前は見つからず、エラーもなく見た目が付きません。条件で変えるときは、`ok ? "bg-green-500" : "bg-red-500"` と完全な名前を書きます。また `class="p-4 p-2"` は、後ろに書いた `p-2` ではなく `p-4` が効きます。勝ち負けを決めるのは `class` の順ではなく、`output.css` に並んだ順です。

### Sass 2 で繰り返しと条件をまとめる

> 似たクラスの組と、同じ `@media` の繰り返しを、ビルド時に作り出す。

```sh
npm install -D sass
```

```scss
// style.scss
@use "sass:color";
@use "sass:map";

$gap: 8px;
$screens: (md: 768px, lg: 1024px);
$status: (ok: #15803d, ng: #b91c1c);

@mixin from($name) {
  @if not map.has-key($screens, $name) { @error "#{$name} は $screens にありません"; }
  @media (width >= #{map.get($screens, $name)}) { @content; }
}

@each $name, $base in $status {
  .badge-#{$name} {
    color: $base;
    background: color.scale($base, $lightness: 90%);
  }
}

.cards {
  --gap: #{$gap * 2};
  --wrong: $gap * 2;
  @include from(lg) { columns: 3; }
}
```

```sh
npx sass style.scss
```

```css
.badge-ok {
  color: #15803d;
  background: rgb(87.8383997894%, 98.0047374655%, 91.6388998552%);
}

.badge-ng {
  color: #b91c1c;
  background: rgb(98.4689312345%, 89.884009942%, 89.884009942%);
}

.cards {
  --gap: 16px;
  --wrong: $gap * 2;
}
@media (width >= 1024px) {
  .cards {
    columns: 3;
  }
}
```

[Sass](/entries/sass/) の `$gap` や `@each` は、CSS に変換するときにすべて計算され、出力には残りません。ブラウザの中で変わる値、たとえばテーマの切り替えには CSS の `var()` を使い、クラスの組を作る繰り返しや、設定の書き間違いを止める検査には Sass を使います。`from(xl)` と書くと `Error: "xl は $screens にありません"` と出て、ビルドが止まります。

[Vite](/entries/vite/) 8.4 が対応する Sass は 1.x なので、Vite を使うプロジェクトで入れると 1.x が入ります（2026 年 12 月時点）。上の `style.scss` は、1.x でも同じ出力になります。

`--` で始まる変数の値は、Sass が計算せずそのまま出力します。`--wrong` は `$gap * 2` という文字のままなので、使った先で無効になります。Sass の値を渡すには `#{}` で囲みます。Sass 1 の時代の例にも注意が要ります。`darken(red, 10%)` や `10px/2` は、Sass 2 では計算されず、そのまま CSS に出ます。`color.adjust()` と `math.div()` に直します。

### CSS Modules でクラス名の衝突を防ぐ

> `.title` のような短い名前を、ほかのファイルと重なる心配なしに使う。

[Vite](/entries/vite/) に同梱されていて、ファイル名を `.module.css` にするだけで有効になります。

```sh
npm create vite@latest my-app -- --template react
```

```css
/* src/Card.module.css */
.card {
  padding: 1rem;
  animation: appear 0.3s;

  :global(.dark) & { background: #222; }
}
.isOpen { composes: card; border: 2px solid teal; }
.sub-title { color: gray; }

@keyframes appear { from { opacity: 0; } }
```

```jsx
// src/Card.jsx
import styles from "./Card.module.css";

export function Card({ open, title, children }) {
  return (
    <section className={open ? styles.isOpen : styles.card}>
      <h2 className={styles["sub-title"]}>{title}</h2>
      {children}
    </section>
  );
}
```

`open` を付けて表示すると、次の HTML になります。`x7rzc` の部分はファイルごとに変わります。

```html
<section class="_isOpen_x7rzc_8 _card_x7rzc_2"><h2 class="_sub-title_x7rzc_9">Vite</h2>…</section>
```

素の CSS のクラス名はページ全体で 1 つの名前空間なので、別のファイルの `.card` にも効いてしまいます。CSS Modules は、ビルドのときにファイルごとの名前へ書き換え、元の名前との対応表を JavaScript に渡します。`@keyframes` の名前も書き換わります。`composes` は宣言を写すのではなく、2 つのクラス名を並べて返します。書き換えたくない名前は `:global()` で囲みます。

`styles.crad` と書き間違えても `undefined` になるだけで、エラーは出ず、見た目が付きません。[TypeScript](/entries/typescript/) で間違いを止めたいなら、スタイルを `.css.ts` に書く [vanilla-extract](/entries/vanilla-extract/) が選択肢になります。書き換わるのはクラス名だけなので、`h2 { }` のような要素名の指定はページ全体に効きます。

### Motion 15 でばねの動きを付ける

> 途中で向きを変えても勢いが続く動きと、順番に現れる動きを作る。

```sh
npm install motion
```

ビルドせずに試せるよう、`<script>` で読み込みます。`motion` を JavaScript のファイルで使うときは、`import { animate, stagger } from "motion"` と書きます。

```html
<!doctype html>
<html lang="ja">
<meta charset="utf-8">
<style>
  .box { width: 60px; height: 60px; background: teal; }
  li { opacity: 0; }
</style>
<script src="node_modules/motion/dist/motion.js"></script>

<button id="move">動かす</button>
<div class="box"></div>
<ul><li>Vite</li><li>Astro</li><li>Biome</li></ul>

<script>
  const { animate, spring, stagger } = Motion;

  animate("li", { opacity: [0, 1], y: [20, 0] }, { delay: stagger(0.1), duration: 0.4 });

  let right = false;
  document.querySelector("#move").onclick = () => {
    right = !right;
    animate(".box", { x: right ? 300 : 0 }, { type: "spring", visualDuration: 0.4, bounce: 0.3 });
  };

  console.log(`${spring(0.4, 0.3)}`);  // 650ms linear(0, 0.0676, 0.2212, …, 0.9986, 1)
</script>
</html>
```

右へ動いている途中（約 150px）でもう一度押したときの、箱の位置です。素の CSS は `transition: translate 0.65s ease` で比べました。

```text
Motion   124 → 153 → [押す] → 175 → 184 → 183 → 176 → 163 → … → -8 → … → 0
CSS      143 → 158 → [押す] → 154 → 144 → 131 → 114 → …              → 0
```

位置は実行のたびに少し変わります。CSS の `transition` は、今の位置から新しい動きを始めるので、押した瞬間に向きが変わります。[Motion](/entries/motion/) のばねは速度も引き継ぐため、少し行き過ぎてから戻ります。`stagger(0.1)` は、要素ごとに開始を 0.1 秒ずつ遅らせます。素の CSS では `animation-delay` を順番ごとに書くところです。

`spring()` は、ばねの動きを CSS の `linear()` という形の文字列にも直せます。ホバーで大きくなる程度の、途中で向きを変えない動きなら、この結果を CSS の `transition` に貼れば、JavaScript を読み込まずに済みます。Motion の動きには `prefers-reduced-motion` の指定が自動では効かないので、`matchMedia` で調べて `duration: 0` に切り替えます。
