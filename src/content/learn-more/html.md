---
can:
  - { text: 開閉する画面や確認ダイアログを、JavaScript なしの属性だけで動かせる, see: 属性だけでダイアログを開く }
  - { text: 日付や時刻の入力欄と、送信前の検査を、ブラウザの部品のまま使える, see: 送信前に検査する会議室の予約フォーム }
  - { text: 見た目と動きを閉じ込めた、自分用のタグを作れる, see: 自作タグをフォームの入力欄にする }
  - { text: ファイル 1 つを開くだけの、書き換えて印刷できる書類を作れる, see: 書き換えて印刷できる請求書 }
  - { text: 遅いデータを待たずに、届いた部分から画面に出せる, see: 届いた順に埋まるダッシュボード }
checked: Chrome 159 で実行（サーバーは Node.js 22.24）。htmx 2.0.11、Alpine.js 3.17、Lit 3.3、React 19.3。対応ブラウザは web-features 3.51 で確認
note: "`<!doctype html>` のないコードは、その行と `<meta charset=\"utf-8\">` を先頭に足して動かします。`console.log` の結果は、開発者ツールのコンソールに出ます。"
---

## この言語ならではの書き方

### 書いていないタグが現れる DOM

> 書いた HTML と、ブラウザの中にできた構造が食い違う理由を読み解く。

```html
<ul>
  <li>Vite
  <li>Astro
</ul>
<table>
  <p>表の中の段落</p>
  <tr><td>本</td></tr>
</table>
<div class="space" />
<p>本文</p>

<script>
  const show = (el) => console.log(el.outerHTML.replace(/\s*\n\s*/g, ""));
  show(document.querySelector("ul"));     // <ul><li>Vite</li><li>Astro</li></ul>
  show(document.querySelector("table"));  // <table><tbody><tr><td>本</td></tr></tbody></table>
  console.log(document.querySelector("table").previousElementSibling.textContent); // 表の中の段落
  console.log(document.querySelectorAll("table > tr").length);                     // 0
  console.log(document.querySelector(".space > p").textContent);                   // 本文
</script>
```

HTML には構文エラーで止まるという動作がありません。どんな入力からも同じ構造ができるように、直し方まで仕様で決まっています。`</li>` は省略してよいタグで、`<tbody>` は書かなくても作られます。表の中に置けない `<p>` は、表の前へ追い出されます。開発者ツールの「要素」に出るのは、この直したあとの構造（DOM）です。

`table > tr` が何も選ばないのは、間に `<tbody>` が入るためです。`<div />` の `/` は無視されるので、`<div>` は閉じず、後ろの段落がその中に入ります。JSX や SVG の書き方に慣れていると間違えやすい点で、空の `<div>` は `<div></div>` と書きます。

### 役割は要素と置き場所で決まる

> 読み上げソフトやテストが「ボタン」「案内」とみなす条件を知り、`role` を書かずに済ませる。

```html
<header>Stacklas</header>
<article>
  <header>12 月 1 日</header>
  <section>名前のない区画</section>
  <section aria-labelledby="price"><h2 id="price">料金</h2></section>
</article>
<a>準備中</a>
<a href="/docs">資料</a>
<input type="search" aria-label="検索">
<input type="search" aria-label="言語" list="langs">
<datalist id="langs"><option>Go</option></datalist>
<button aria-label="閉じる">キャンセル</button>
```

開発者ツールの「アクセシビリティ」で各要素を選ぶと、次の役割と名前が出ます。

```text
ページ直下の <header>          banner
<article> の中の <header>      （ランドマークではない）
名前のない <section>           （ランドマークではない）
見出しで名前を付けた <section>  region "料金"
<a>                            （リンクではない）
<a href>                       link "資料"
<input type="search">          searchbox "検索"
list を付けた同じ要素           combobox "言語"
<button aria-label>            button "閉じる"
```

要素には役割（ロール）が最初から付いていて、属性と置き場所で変わります。同じ `<header>` でも、`<article>` の中ではその記事の見出し部分にすぎません。`<section>` は、名前を付けて初めてランドマーク（読み上げソフトで直接移動できる区画）になります。Playwright や Testing Library の `getByRole("button", { name: "閉じる" })` も、この役割と名前で要素を探します。

`aria-label` は中の文字を上書きします。上のボタンは画面に「キャンセル」と出ているのに、「閉じる」と読み上げられます。文字が見えているボタンには付けません。

### 属性は初期値、プロパティは今の値

> `getAttribute` で読んだ値と、画面に出ている値が違う理由を知る。

```html
<form>
  <input name="user" value="Ann">
  <input name="when" type="datetiem">
  <button name="save" disabled="false">保存</button>
</form>
<a href="/docs">資料</a>

<script type="module">
  const form = document.querySelector("form");
  const { user, when, save } = form.elements;

  user.value = "Bob";                                      // 入力欄に打ち込んだのと同じ
  console.log(user.value, user.getAttribute("value"));     // Bob Ann
  form.reset();
  console.log(user.value);                                 // Ann

  console.log(when.getAttribute("type"), when.type);       // datetiem text
  console.log(save.disabled);                              // true

  const link = document.querySelector("a");
  console.log(link.getAttribute("href"), link.href);       // /docs http://localhost:3000/docs
</script>
```

HTML に書いた `value="Ann"` は「最初の値」で、入力しても変わりません。今の値はプロパティの `value` にあり、`form.reset()` は属性の値へ戻します。ほかの属性でも、プロパティは書かれた文字列をそのまま返すとは限らず、`href` なら完全な URL に、知らない `type` なら `text` に直して返します。新しい種類の `type` を古いブラウザで開いても入力欄として使えるのは、この決まりのためです。

`disabled="false"` のボタンは押せません。`disabled` や `checked` は、値が何であっても「書いてあれば有効」です。無効をやめるには、属性ごと消すか `save.disabled = false` とします。`aria-expanded` や `draggable` は別で、`"true"` / `"false"` という文字列を見ます。

### 1 つのフォームに複数の送信先

> 「公開」「下書き」「プレビュー」を、入力欄を共有した 1 つのフォームで済ませる。

```html
<form id="post" action="/publish" method="post">
  <input name="title" required placeholder="題名">
  <button name="action" value="publish">公開</button>
  <button name="action" value="draft" formaction="/drafts" formnovalidate>下書き</button>
</form>
<button form="post" formaction="/preview" formtarget="_blank">プレビュー</button>

<script type="module">
  const form = document.querySelector("#post");
  form.addEventListener("submit", (event) => {
    event.preventDefault();                              // 確かめるだけなので送らない
    const button = event.submitter;
    const data = new FormData(form, button);
    console.log(button.getAttribute("formaction"), JSON.stringify([...data]));
  });
  console.log(form.action.length);                       // 2
</script>
```

題名を空のまま 3 つのボタンを順に押し、「公開」は題名を入れてからもう一度押した結果です。

```text
公開          （「このフィールドを入力してください」と出て、送信されない）
下書き        /drafts [["title",""],["action","draft"]]
プレビュー    （同じく送信されない）
公開（再）    null [["title","秋の旅"],["action","publish"]]
```

送信先、検査の有無、開く場所は、ボタンの `form…` 属性で上書きできます。送られる `name` と `value` は押したボタンのものだけなので、サーバーはどれが押されたかを区別できます。`form="post"` を付けたボタンは、フォームの外にあっても送信ボタンになります。

入力欄で Enter を押すと、HTML で最初に書いた送信ボタンが押されたことになります。「削除」を先頭に置くと Enter で削除されるので、見た目の順は CSS で変えます。`name="action"` の部品があると、`form.action` は送信先ではなくその部品（上では 2 つのボタン）を返します。送信先は `getAttribute("action")` で読みます。

### 属性だけでダイアログを開く

> 「どの部品に、何をさせるか」をボタンの属性に書き、クリックの処理をなくす。

`command` と `commandfor` は、2025 年 12 月から主要ブラウザで使えます。

```html
<button commandfor="help" command="show-modal">使い方</button>
<dialog id="help" closedby="any">
  <p>項目を選ぶと、かごに入ります。</p>
  <button commandfor="help" command="close" value="ok">閉じる</button>
</dialog>

<ul id="cart"><li>本</li><li>ペン</li></ul>
<button commandfor="cart" command="--clear">空にする</button>

<script type="module">
  const help = document.querySelector("#help");
  help.addEventListener("close", () => console.log(`閉じた: ${help.returnValue}`));

  const cart = document.querySelector("#cart");
  cart.addEventListener("command", (event) => {
    if (event.command === "--clear") cart.replaceChildren();
    console.log(event.command, event.source.textContent, cart.children.length);
  });
</script>
```

```text
「使い方」→「閉じる」    閉じた: ok
「空にする」             --clear 空にする 0
```

`commandfor` に相手の `id`、`command` に命令を書きます。`show-modal` のように最初から決まった命令は、スクリプトがなくても動きます。`--` で始まる名前は自分で決める命令で、相手の要素に `command` イベントとして届きます。ボタンごとに `addEventListener` を書く代わりに、受ける側に 1 つ書けば済みます。似た属性の `popovertarget` で開け閉めできるのは、`popover` を付けた要素だけです。

`closedby="any"` を付けると、ダイアログの外側を押しても閉じます（2026 年 12 月から主要ブラウザで対応）。`command="clear"` のように `--` を忘れると、エラーも出ずに何も起きません。

### ルビと、折り返してよい場所

> 漢字に読みを付け、長い単語や向きの違う文字が並んでも行を崩さない。

```html
<p><ruby>檸檬<rp>（</rp><rt>れもん</rt><rp>）</rp></ruby>を買う。</p>
<p><ruby>東<rt>とう</rt>京<rt>きょう</rt></ruby></p>

<p style="width: 9em; border: 1px solid">Application<wbr>Configuration<wbr>Properties</p>

<p>1 位: <span>أحمد</span> - 3 件</p>
<p>2 位: <bdi>أحمد</bdi> - 3 件</p>

<script>
  console.log(document.querySelector("p").textContent);                  // 檸檬（れもん）を買う。
  console.log(document.querySelector("wbr").parentElement.textContent);
  // ApplicationConfigurationProperties
</script>
```

`<rt>` の文字は、直前の漢字の上に小さく並びます。`東<rt>とう</rt>京<rt>きょう</rt>` と 1 字ずつ分けると、読みがそれぞれの漢字に付きます。`<rp>` のかっこは画面に出ず、`textContent` のように文字だけを取り出したときに残ります。

`<wbr>` は「ここなら折り返してよい」という印で、長いクラス名は枠の中で 3 行に分かれます。ハイフンも空白も足さないので、コピーした文字列は元のままです。

アラビア文字は右から左へ書くため、`<span>` のままだと後ろの「3」が名前の左側へ動きます。`<bdi>` は中の文字の向きを外へ影響させない要素です。ユーザー名のように、どの言語が入るか分からない場所に使います。

## 一歩進んだ記法

### template に部品をためておく

> 表示もダウンロードもされない HTML を置いておき、必要な数だけ複製する。

```html
<table><tbody id="rows"></tbody></table>

<template id="row">
  <tr>
    <td class="name"></td>
    <td><img src="/icon.png" alt=""></td>
  </tr>
</template>

<script type="module">
  const row = document.querySelector("#row");
  console.log(document.querySelector(".name"));             // null
  console.log(row.children.length, row.content.children.length);  // 0 1

  for (const name of ["Vite", "<b>Astro</b>"]) {
    const copy = row.content.cloneNode(true);
    copy.querySelector(".name").textContent = name;         // タグも文字として入る
    document.querySelector("#rows").append(copy);
  }
  console.log(document.querySelectorAll(".name").length);   // 2

  const div = document.createElement("div");
  div.innerHTML = "<tr><td>行</td></tr>";
  console.log(div.innerHTML);                               // 行
</script>
```

`<template>` の中身は解析されますが、ページとは別の入れ物（`content`）に入ります。`querySelector` では見つからず、中の画像は複製してページに入れるまで取りに行きません。取り出すのは要素の子ではなく `content` なので、`row.children` は空です。

最後の行では `<tr>` と `<td>` が消えました。`innerHTML` は、入れる先の要素で許されないタグを捨てるためです。`<template>` の中には、`<tr>` や `<option>` も単独で書けます。1、2 個の要素を足すだけなら `createElement` で足ります。

### 宣言的 Shadow DOM

> ページの CSS が届かない区画を、JavaScript なしで HTML に書く。

```html
<style>p { color: red; font-weight: bold; }</style>

<p>ページの段落</p>
<user-card style="color: navy">
  <template shadowrootmode="open">
    <style>p { border: 1px solid; } ::slotted(strong) { font-size: 2em; }</style>
    <p>担当: <slot name="who">未定</slot></p>
    <slot></slot>
  </template>
  <strong slot="who">Ann</strong>
  <p>枠の外から渡した段落</p>
</user-card>

<script type="module">
  const card = document.querySelector("user-card");
  const inner = card.shadowRoot.querySelector("p");
  const style = getComputedStyle(inner);
  console.log(style.color, style.fontWeight);                // rgb(0, 0, 128) 400
  console.log(document.querySelectorAll("p").length);        // 2
  console.log(card.querySelector("template"));               // null

  const box = document.createElement("div");
  const markup = `<user-card><template shadowrootmode="open">中身</template></user-card>`;
  box.innerHTML = markup;
  console.log(box.firstChild.shadowRoot);                    // null
  box.setHTMLUnsafe(markup);
  console.log(box.firstChild.shadowRoot.textContent);        // 中身
</script>
```

`shadowrootmode` を付けた `<template>` は、読み込みの途中で親要素の Shadow DOM（外と切り離された構造）に変わり、`<template>` 自体は残りません。ページの `p { color: red }` は中の段落に届かず、中の枠線も外へ漏れません。ただし `color` やフォントのような受け継がれる値と、`--` で始まるカスタムプロパティは中へ伝わります。

`<slot>` は、外に書いた子要素を映す場所です。`slot="who"` の付いた子がなければ「未定」が出ます。映しているだけなので、「枠の外から渡した段落」にはページの CSS が効きます。

`innerHTML` で入れた場合は、ただの `<template>` のままです。Shadow DOM にするには `setHTMLUnsafe()` を使います（2025 年 9 月から主要ブラウザで対応）。どちらも中のタグをそのまま信用するので、利用者が書いた文字列は渡しません。

### 自作タグをフォームの入力欄にする

> `<input>` と同じように、送信、必須の検査、リセットに参加するタグを作る。

```html
<form>
  <star-rating name="score" required></star-rating>
  <button>送信</button> <button type="reset">消す</button>
</form>

<script type="module">
  customElements.define("star-rating", class extends HTMLElement {
    static formAssociated = true;
    #form = this.attachInternals();

    connectedCallback() {
      this.replaceChildren(...[1, 2, 3, 4, 5].map((n) => {
        const star = Object.assign(document.createElement("button"), { type: "button" });
        star.ariaLabel = `星 ${n}`;
        star.onclick = () => this.#set(n);
        return star;
      }));
      this.#set(0);
    }
    formResetCallback() { this.#set(0); }

    #set(value) {
      [...this.children].forEach((star, i) => { star.textContent = i < value ? "★" : "☆"; });
      this.#form.setFormValue(value || null);
      const missing = this.hasAttribute("required") && !value;
      this.#form.setValidity(missing ? { valueMissing: true } : {}, "星を選んでください", this.children[0]);
    }
  });

  const form = document.querySelector("form");
  form.onsubmit = (e) => {
    e.preventDefault();
    console.log(JSON.stringify([...new FormData(form)]));
  };
</script>
```

```text
何も選ばず「送信」    星 1 のボタンに「星を選んでください」と出て、送信されない
星 4 →「送信」       [["score","4"]]
「消す」             ☆☆☆☆☆ に戻る
```

ハイフンを含む名前のタグは、`customElements.define` でクラスと結び付くと動き出します（カスタム要素）。`connectedCallback` は、要素がページに入ったときに呼ばれます。`formAssociated` を付けて `attachInternals()` を呼ぶと、フォームへ渡す値と検査の結果を自分で決められます。隠した `<input>` に値を写す必要はありません。

ここでは中身を普通の子要素にしているので、ページの CSS で飾れます。外の CSS から守りたいときは Shadow DOM を使います。ハイフンのない名前を登録しようとすると `SyntaxError` になります。将来 HTML に増えるタグとぶつからないようにするためです。

### sandbox で埋め込んだページを制限する

> 他人が書いた HTML を、Cookie も親のページも触れない状態で動かす。

```html
<iframe id="box" sandbox="allow-scripts" srcdoc="
  <p>利用者が書いた HTML</p>
  <script>
    const tryIt = (name, fn) => {
      try { fn(); send(name + ': できた'); } catch (e) { send(name + ': ' + e.name); }
    };
    const send = (text) => parent.postMessage(text, '*');
    tryIt('親の DOM', () => parent.document.title);
    tryIt('Cookie', () => document.cookie);
    tryIt('保存領域', () => localStorage.length);
    tryIt('計算', () => 1 + 1);
  </script>
"></iframe>

<script>
  window.addEventListener("message", (event) => {
    if (event.source !== document.querySelector("#box").contentWindow) return;
    console.log(event.origin, event.data);
  });
</script>
```

```text
null 親の DOM: SecurityError
null Cookie: SecurityError
null 保存領域: SecurityError
null 計算: できた
```

`sandbox` は、書くだけですべてを禁じ、値に並べたものだけを許します。上では `allow-scripts` だけを許したので、スクリプトは動きますが、フォームの送信、新しいタブを開くこと、親のページの移動はできません。埋め込んだページは、どのサイトにも属さない `null` というオリジン（サイトの身元）になります。やり取りは `postMessage` に限られ、受け取る側は `event.source` で相手を確かめます。

`allow-scripts` に `allow-same-origin` を足すと、同じサイトのページを埋め込んだ場合は制限が意味を失います。中のスクリプトが親をたどり、`sandbox` 属性を消して読み込み直せるためです。`srcdoc` の中の `"` は、属性の終わりとぶつかるので `&quot;` と書くか、上のように `'` を使います。

### script を設定とデータの入れ物に使う

> サーバーが作ったデータや、`import` の名前の対応表を、HTML に埋め込んで渡す。

```html
<script type="importmap">
  { "imports": { "greet": "data:text/javascript,export default (n) => `Hi, ${n}`" } }
</script>

<script type="application/json" id="boot">
  { "user": "Ann", "bio": "\u003c/script>\u003cb>太字\u003c/b>" }
</script>

<script type="module">
  import greet from "greet";

  const boot = JSON.parse(document.querySelector("#boot").textContent);
  console.log(greet(boot.user), boot.bio);  // Hi, Ann </script><b>太字</b>
</script>
```

ブラウザは、知らない `type` の `<script>` を実行も表示もしません。それを利用して、最初の画面に使うデータを JSON のまま置けます。検索エンジン向けの `application/ld+json` も同じ形です。`importmap` は、`import "greet"` のような名前を実際の URL に結び付ける表で、ビルドなしでパッケージ名を使えます。

`<script>` の中では、HTML のタグもエスケープ（`&lt;`）も読まれず、最初の `</script>` で終わります。JSON の文字列に `</script>` が入っていると、残りがページの HTML として扱われ、攻撃に使われます。サーバー側では、書き出すときに `<` を JSON の書き方 `\u003c` に直します。

```js
const boot = { user: "Ann", bio: "</script><b>太字</b>" };
const json = JSON.stringify(boot).replaceAll("<", "\\u003c");
console.log(json);  // {"user":"Ann","bio":"\u003c/script>\u003cb>太字\u003c/b>"}
```

## 小さな実装例

### 送信前に検査する会議室の予約フォーム

> 候補の一覧、カレンダー、範囲と形の検査を、要素と属性だけで用意する。

会議室、日付、時間を選んで予約を送るページです。`booking.html` として保存し、ブラウザで開きます。

```html
<!doctype html>
<html lang="ja">
<meta charset="utf-8">
<title>会議室の予約</title>
<style>
  form { display: grid; gap: 12px; max-width: 300px; }
  label { display: grid; }
  :user-invalid { outline: 2px solid crimson; }
</style>

<form action="/book">
  <label>会議室
    <input name="room" list="rooms" required pattern="[A-C]-\d{3}" title="A-101 の形"></label>
  <datalist id="rooms">
    <option value="A-101">6 人まで</option>
    <option value="B-203">12 人まで</option>
  </datalist>

  <label>日付 <input name="day" type="date" required></label>
  <label>開始 <input name="start" type="time" min="09:00" max="18:00" step="1800" required></label>
  <label>終了 <input name="end" type="time" min="09:00" max="18:00" step="1800" required></label>
  <label>人数 <input name="people" type="range" min="1" max="12" value="4"></label>
  <output name="count" for="people">4 人</output>
  <button>予約する</button>
</form>

<script type="module">
  const form = document.querySelector("form");
  const { day, start, end, people, count } = form.elements;
  day.min = new Date().toLocaleDateString("sv-SE");   // 今日（2026-12-25 の形）

  form.addEventListener("input", () => {
    count.value = `${people.value} 人`;
    const reversed = start.value && end.value && end.value <= start.value;
    end.setCustomValidity(reversed ? "終了は開始より後にしてください" : "");
  });
</script>
</html>
```

順に入力したときの動きです。

```text
会議室に「D-1」      「指定されている形式で入力してください。」に「A-101 の形」が添えて出る
開始に 09:10         「有効な値を入力してください」と出て止まる（30 分きざみのため）
開始 14:00・終了 13:00   「終了は開始より後にしてください」と出て止まる
終了を 15:30 に直す   /book?room=B-203&day=2026-12-28&start=14%3A00&end=15%3A30&people=4 へ移動
```

カレンダーや時刻の選択画面、候補の一覧、エラーの文はブラウザが用意し、文は利用者の言語で出ます。属性で書けるのは欄ごとの条件だけなので、「終了は開始より後」のように欄をまたぐ条件だけをスクリプトに書きました。`setCustomValidity` に空でない文字列を渡すと、その欄は不正とみなされます。直ったら空文字列に戻さないと、いつまでも送信できません。

`:user-invalid` は、入力し終えた欄と、送信しようとしたあとの欄だけに当たります。`:invalid` だと、開いた直後から必須の欄が赤くなります。`<output>` は計算結果を出す要素で、`name` があっても送信されません。

### 書き換えて印刷できる請求書

> 画面で直接書き換え、合計を計算し、PDF にして渡せる書類を 1 ファイルで作る。

品名や単価を画面の上で直すと、合計が変わる請求書です。`invoice.html` として保存し、ブラウザで開きます。

```html
<!doctype html>
<html lang="ja">
<meta charset="utf-8">
<title>請求書 2026-012</title>
<style>
  body { max-width: 560px; margin: 2em auto; font-family: sans-serif; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border-bottom: 1px solid #999; padding: 6px; text-align: right; }
  :is(th, td):first-child { text-align: left; }
  @media print { button { display: none; } }
</style>

<h1>請求書</h1>
<p contenteditable="plaintext-only">株式会社サンプル 御中</p>

<table>
  <thead><tr><th>品名<th>数量<th>単価<th>金額</thead>
  <tbody contenteditable="plaintext-only">
    <tr><td>サイト制作<td>1<td>300000<td>
    <tr><td>写真の加工<td>12<td>2500<td>
  </tbody>
  <tfoot>
    <tr><th colspan="3">消費税（10%）<td><output id="tax"></output>
    <tr><th colspan="3">合計<td><output id="total"></output>
  </tfoot>
</table>
<p>支払期限: <time datetime="2027-01-31">2027 年 1 月 31 日</time></p>
<button onclick="print()">印刷 / PDF に保存</button>

<script type="module">
  const body = document.querySelector("tbody");
  const yen = (n) => n.toLocaleString("ja-JP", { style: "currency", currency: "JPY" });

  function update() {
    let sum = 0;
    for (const { cells: [, count, price, amount] } of body.rows) {
      const num = (cell) => Number(cell.textContent.normalize("NFKC").replaceAll(",", ""));
      const value = num(count) * num(price);
      amount.textContent = yen(value);
      sum += value;
    }
    document.querySelector("#tax").value = yen(Math.floor(sum * 0.1));
    document.querySelector("#total").value = yen(sum + Math.floor(sum * 0.1));
  }
  body.addEventListener("input", update);
  update();
</script>
</html>
```

開いた直後と、写真の数量を 20 に書き換えたあとの下 2 行です。

```text
開いた直後          消費税（10%） ￥33,000 / 合計 ￥363,000
数量を 20 にする    消費税（10%） ￥35,000 / 合計 ￥385,000
```

`contenteditable` を付けた要素は、その場で文字を編集できます。`plaintext-only` にすると、貼り付けた文字の色や太字は捨てられます（2025 年 3 月から主要ブラウザで対応）。表は `rows` と `cells` で行と列をたどれるので、`class` や `id` を付けずに計算できます。`2,500` のような桁区切りは取り除いて読みます。数値にできない文字があると金額が `￥NaN` になるので、印刷前に気づけます。空欄は 0 として計算します。`<td>` や `<tr>` の終了タグは省略できる場所なので省きました。

書き換えた内容はどこにも保存されず、読み込み直すと元に戻ります。残すには PDF にするか、`localStorage` やサーバーへ書き出す処理を足します。

### 届いた順に埋まるダッシュボード

> 応答を最後まで待たず、用意できた部分から正しい場所に表示する。

時間のかかる 3 つの集計を並べて始め、終わったものから画面に出すサーバーです。ブラウザ側の JavaScript はありません。`stream.js` として保存します（ES モジュール）。

```js
import { createServer } from "node:http";

const wait = (ms, value) => new Promise((resolve) => setTimeout(resolve, ms, value));
const panels = {                                   // 本来はデータベースや API に聞く
  sales: () => wait(3000, "<b>￥1,240,000</b>"),
  visits: () => wait(1000, "<b>8,312 人</b>"),
  stock: () => wait(2000, "<b>残り 14 点</b>"),
};

const shell = `<!doctype html>
<html lang="ja"><meta charset="utf-8"><title>今日の数字</title>
<main>
  <template shadowrootmode="open">
    <h1>今日の数字</h1>
    <p>売上: <slot name="sales">集計中…</slot></p>
    <p>訪問: <slot name="visits">集計中…</slot></p>
    <p>在庫: <slot name="stock">集計中…</slot></p>
  </template>`;

createServer(async (req, res) => {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.write(shell);                                // ここまでで骨組みが表示される
  await Promise.all(Object.entries(panels).map(async ([name, load]) => {
    res.write(`<span slot="${name}">${await load()}</span>`);
  }));
  res.end("</main></html>");
}).listen(3000, "127.0.0.1", () => console.log("http://localhost:3000"));
```

```sh
node stream.js
```

```text
0 秒    売上: 集計中…        訪問: 集計中…    在庫: 集計中…
1 秒    売上: 集計中…        訪問: 8,312 人   在庫: 集計中…
2 秒    売上: 集計中…        訪問: 8,312 人   在庫: 残り 14 点
3 秒    売上: ￥1,240,000    訪問: 8,312 人   在庫: 残り 14 点
```

ブラウザは HTML を全部受け取る前から、届いたところまでを解析して表示します。普通は届いた順に上から並びますが、ここでは先に `<slot>` を並べておき、あとから届いた要素を `slot` の名前で該当する場所に映しています。`<main>` を閉じずに待つので、あとの `<span>` はすべて `<main>` の子になります。

途中に入るサーバーが応答をためると、最後に一度に表示されます。たとえば nginx は、応答に `X-Accel-Buffering: no` を付けるとためなくなります。書き始めたあとはステータスコードを変えられないので、失敗したときは `<span>` の中にエラーの文を書きます。

## ライブラリと組み合わせる

### htmx 2 でページの一部だけ入れ替える

> `<form>` と `<a>` に限られた通信を、どの要素からでも、どのメソッドでも出せるようにする。

```sh
npm install htmx.org
```

`tasks.js` として保存し、`node tasks.js` で動かします（ES モジュール）。サーバーが返すのは JSON ではなく、HTML の断片です。

```js
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";

const tasks = new Map([["1", "牛乳を買う"], ["2", "本を返す"]]);
const item = ([id, title]) => `<li>${title}
  <button hx-delete="/tasks/${id}" hx-target="closest li" hx-swap="delete">完了</button></li>`;

const page = () => `<!doctype html><html lang="ja"><meta charset="utf-8"><title>やること</title>
<script src="/htmx.js"></script>
<ul id="list">${[...tasks].map(item).join("")}</ul>
<form hx-post="/tasks" hx-target="#list" hx-swap="beforeend" hx-on::after-request="this.reset()">
  <input name="title" required> <button>追加</button>
</form></html>`;

createServer(async (req, res) => {
  if (req.url === "/htmx.js") {
    return res.end(await readFile("node_modules/htmx.org/dist/htmx.min.js"));
  }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  if (req.method === "DELETE") {
    tasks.delete(req.url.split("/").at(-1));
    return res.end();
  }
  if (req.method === "POST") {
    let body = "";
    for await (const chunk of req) body += chunk;
    const title = new URLSearchParams(body).get("title")
      .replaceAll("&", "&amp;").replaceAll("<", "&lt;");   // 入力をタグにしない
    const id = String(Date.now());
    tasks.set(id, title);
    return res.end(item([id, title]));            // 増えた 1 行だけを返す
  }
  res.end(page());
}).listen(3000, "127.0.0.1");
```

素の HTML で、ユーザーの操作をサーバーへ送る部品は主にリンクとフォームで、メソッドは GET と POST に限られ、返ってきた HTML はページ全体を置き換えます。[htmx](/entries/htmx/) は `hx-` で始まる属性を読み、返ってきた断片を `hx-target` の場所へ `hx-swap` の方法で入れます。「完了」を押すと `DELETE /tasks/1` が送られ、`closest li` でたどった自分の行だけが消えます。一覧の組み立てはサーバーの `item` 1 つで済み、ブラウザ側に同じ表示の処理を書きません。返した文字はそのまま HTML として読まれるので、ユーザーの入力は必ずエスケープします。

応答のステータスが 400 や 500 だと、htmx 2 は本文を画面に入れません。入力エラーの文を返しても何も変わらないように見えるので、`hx-on::response-error` で扱うか、エラーの文も 200 で返します。次の版の htmx 4 は `next` タグで公開されていて、エラー応答も画面に入れ、イベント名も変わります（2026 年 12 月時点）。

### Alpine.js 3 で HTML に状態を持たせる

> 数量を変えると合計が動く、という程度の画面を、ビルドせずに属性で書く。

```sh
npm install alpinejs
```

```html
<!doctype html>
<html lang="ja">
<meta charset="utf-8">
<title>かご</title>
<style>[x-cloak] { display: none; }</style>
<script defer src="node_modules/alpinejs/dist/cdn.min.js"></script>

<main x-cloak x-data="{
  items: [{ name: '本', price: 1200, count: 1 }, { name: 'ペン', price: 150, count: 4 }],
  get total() { return this.items.reduce((sum, i) => sum + i.price * i.count, 0); },
}">
  <template x-for="item in items" :key="item.name">
    <p>
      <span x-text="item.name"></span>
      <input type="number" min="0" x-model.number="item.count" :aria-label="`${item.name}の数`">
    </p>
  </template>
  <p>合計 <output x-text="total.toLocaleString()"></output> 円</p>
  <button :disabled="total === 0" @click="items.forEach((i) => i.count = 0)">空にする</button>
</main>
</html>
```

```text
開いた直後         合計 1,800 円
ペンを 10 にする   合計 2,700 円
「空にする」       合計 0 円、ボタンは押せなくなる
```

`x-data` に書いたオブジェクトが、その要素の中で使える状態になります。`:` で始まる属性は値を式で決め、`@` で始まる属性はイベントを受け取ります。`:disabled` は式が `false` なら属性ごと消すので、素の HTML で `disabled="false"` と書いたときの問題は起きません。素の書き方では `input` イベントのたびに合計を計算し、書き込む要素を自分で探しますが、[Alpine.js](/entries/alpinejs/) では使っている値が変わった場所だけが書き直されます。

`x-for` は `<template>` に付け、中の要素は 1 つだけにします。上の `<p>` を外して `<span>` と `<input>` を並べると、2 つ目の要素である `<input>` は表示されません。状態がいくつもの画面で共有されるようになったら、[Vue](/entries/vue/) などへ移します。

### Lit 3 でカスタム要素を短く書く

> 値を変えたら表示も変わるタグを、書き換えの手順なしで定義する。

```sh
npm install lit
```

ビルドせずに確かめるため、`importmap` で Lit の場所を教えます。ブラウザは `import` を `file://` で読めないので、`npx serve` などでサーバーを立てて開きます。

```html
<!doctype html>
<html lang="ja">
<meta charset="utf-8">
<script type="importmap">
  { "imports": {
    "lit": "/node_modules/lit/index.js",
    "lit/": "/node_modules/lit/",
    "lit-html": "/node_modules/lit-html/lit-html.js",
    "lit-html/": "/node_modules/lit-html/",
    "lit-element/lit-element.js": "/node_modules/lit-element/lit-element.js",
    "@lit/reactive-element": "/node_modules/@lit/reactive-element/reactive-element.js"
  } }
</script>
<script type="module">
  import { LitElement, css, html } from "lit";

  customElements.define("tag-input", class extends LitElement {
    static properties = { tags: { type: Array }, max: { type: Number } };
    static styles = css`button { border-radius: 99px; } :host([hidden]) { display: none; }`;
    constructor() { super(); this.tags = []; this.max = 3; }

    #change(tags) {
      this.tags = tags;                             // 入れ直すと描き直される
      this.dispatchEvent(new CustomEvent("change", { detail: tags }));
    }
    #add(event) {
      if (event.key !== "Enter" || !event.target.value) return;
      this.#change([...this.tags, event.target.value]);
      event.target.value = "";
    }
    render() {
      return html`
        ${this.tags.map((tag) => html`
          <button @click=${() => this.#change(this.tags.filter((t) => t !== tag))}>
            ${tag} ×</button>`)}
        <input ?disabled=${this.tags.length >= this.max}
          @keydown=${this.#add} aria-label="タグを追加">`;
    }
  });
  document.querySelector("tag-input")
    .addEventListener("change", (e) => console.log(e.detail.join()));
</script>

<tag-input tags='["html"]' max="3"></tag-input>
</html>
```

「css」「lit」と入れて Enter を押すと、ボタンが 3 つになり、入力欄は使えなくなります。「html ×」を押すと消えて、また入力できます。

```text
html,css
html,css,lit
css,lit
```

素のカスタム要素では、属性の文字列を配列や数値に直す処理も、変わった場所を書き換える処理も自分で書きます。[Lit](/entries/lit/) は `properties` に書いた型で属性を変換し、値が入れ替わると `render` を呼んで、変わった `${}` の部分だけを書き換えます。テンプレートの中では、`?disabled` が属性の有無、`@click` がイベント、`.value` がプロパティを表します。できあがるのは普通の HTML のタグなので、React や [Vue](/entries/vue/) のページにもそのまま置けます。

`this.tags.push("css")` では画面が変わりません。Lit が見ているのは代入で、配列の中身ではないためです。

### React 19 の JSX と HTML の違い

> HTML を JSX に貼り付けたときに、直す必要がある場所と、黙って変わる場所を知る。

```sh
npm install react react-dom esbuild
```

JSX は JavaScript の中に書くタグの記法です。`page.jsx` として保存し、HTML の文字列に変えて出力を比べます。

```jsx
import { renderToStaticMarkup as render } from "react-dom/server";

console.log(render(
  <label className="field" htmlFor="q" style={{ marginTop: 8, lineHeight: 1.5 }}>検索</label>
)); // <label class="field" for="q" style="margin-top:8px;line-height:1.5">検索</label>

console.log(render(<input defaultValue="vite" disabled={false} aria-busy={false} tabIndex={0} />));
// <input aria-busy="false" tabindex="0" value="vite"/>

console.log(render(<p>{"<b>太字</b>"} &amp; {null}{false}{0}</p>));
// <p>&lt;b&gt;太字&lt;/b&gt; &amp; 0</p>

console.log(render(
  <p>
    <a href="/a">前へ</a>
    <a href="/b">次へ</a>
  </p>
)); // <p><a href="/a">前へ</a><a href="/b">次へ</a></p>
```

```sh
npx esbuild page.jsx --bundle --platform=node --jsx=automatic --outfile=page.cjs && node page.cjs
```

`class` と `for` は JavaScript の予約語なので `className` と `htmlFor` になり、`tabIndex` のように大文字を挟む名前もあります。`disabled={false}` は属性ごと消え、`aria-busy={false}` は `"false"` という文字列になります。`{}` に入れた文字列は必ずエスケープされ、`<br>` のような空要素も `<br />` と閉じます。`<div />` は `<div></div>` と同じ意味で、HTML のように後ろを飲み込みません。

黙って変わるのは空白です。HTML では、改行をはさんだ 2 つのリンクの間に空白が 1 つ入りますが、JSX は改行を含む空白を捨てます。`前へ次へ` とくっつくので、空けたいところに `{" "}` と書きます。[React](/entries/react/) の `value` は「今の値」を決めるもので、`onChange` なしで書くと入力しても変わりません。HTML の `value` と同じ「最初の値」がほしいときは `defaultValue` を使います。
