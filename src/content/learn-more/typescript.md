---
note: '例は package.json に "type": "module" を書いたフォルダーで動かします。「エラー:」の行は、// を外して tsc にかけるとその内容で止まります。'
can:
  - { text: 文字列の中身まで読み取って、キーや引数の書き間違いを実行前に見つけられる, see: 翻訳文のキーと差し込みを検査する }
  - { text: 今の状態で許されない操作を、書いた時点でエラーにできる, see: 許された操作だけ書ける記事の状態管理 }
  - { text: サーバーの関数の型を、生成ツールなしで画面側へそのまま届けられる, see: Hono 5 で API の型を画面側と共有する }
  - { text: 別スレッドの処理を、引数と戻り値の型を保ったまま普通の関数のように呼べる, see: 別スレッドの関数を型付きで呼ぶ }
  - { text: SQL の結合や列の選び方に合わせて、結果の型を自動で変えられる, see: Drizzle ORM で問い合わせ結果に型を付ける }
checked: TypeScript 7.1.2 と Node.js 22.24 で型検査と実行。React 19.3、Hono 5.0、Zod 4.6、Drizzle ORM 0.45
---

## この言語ならではの書き方

### 形が合えば通る構造的型付け

> 継承や宣言がなくても、必要な項目を持つ値なら何でも受け取れるようにする。

```ts
interface HasLength { length: number }
const total = (items: HasLength[]) => items.reduce((sum, x) => sum + x.length, 0);
console.log(total(["abc", [1, 2], new Uint8Array(4)]));    // 9

interface Options { retries: number; timeout?: number }
const send = (o: Options) => `${o.retries} 回, ${o.timeout ?? "時間は既定値"}`;

// send({ retries: 3, timeuot: 500 });   // エラー: 'timeuot' does not exist in type 'Options'
const options = { retries: 3, timeuot: 500 };
console.log(send(options));                                // 3 回, 時間は既定値

for (const key of Object.keys(options)) {
  // options[key];                       // エラー: No index signature with a parameter of type 'string'
  console.log(key);                      // retries と timeuot
}
```

Java や C# では `implements HasLength` と名乗ったクラスだけが通ります。TypeScript が見るのは名前ではなく形で、`length` という数値を持つものは、文字列でも配列でも `HasLength` です。すでにある JavaScript のコードに、あとから型を付けられるのはこの性質のおかげです。

型にある項目がそろっていれば、余分な項目があっても合格です。ただし `{ … }` をその場で渡したときだけは、打ち間違いの可能性が高いので余分な項目もエラーになります。いったん変数に入れるとこの検査は働かず、`timeuot` は見逃されます。変数にも `: Options` と書けば見つかります。

`Object.keys` の戻り値が `string[]` なのも同じ理由です。型に書いていない項目が実際には入っているかもしれないため、キーの一覧を `"retries" | "timeout"` とは言い切れません。

### 型と値に同じ名前を付ける

> `enum` を使わずに、選択肢の一覧と、その中のどれかという型を 1 組で用意する。

```ts
const Status = { Draft: "draft", Review: "review", Live: "live" } as const;
type Status = (typeof Status)[keyof typeof Status];        // "draft" | "review" | "live"

function badge(status: Status): string {                   // 型としての Status
  return status === Status.Live ? "公開中" : "準備中";       // 値としての Status
}
console.log(badge(Status.Live), badge("draft"));           // 公開中 準備中
console.log(Object.values(Status));                        // [ 'draft', 'review', 'live' ]
// badge("deleted");   // エラー: '"deleted"' is not assignable to parameter of type 'Status'
```

TypeScript の名前には、実行時に残る「値」と、検査のあとに消える「型」の 2 つの置き場所があります。別々の場所なので、同じ名前を両方に置けます。`:` の右や `<>` の中なら型、式の中なら値として読まれ、`export { Status }` は両方を一度に書き出します。

クラスは 1 回の宣言で両方を作ります。値のほうの型は `typeof クラス名` です。

```ts
class Csv { static ext = ".csv"; parse(s: string) { return s.split(","); } }
class Tsv { static ext = ".tsv"; parse(s: string) { return s.split("\t"); } }
interface Point { x: number }

function open(Format: typeof Csv, text: string): Csv {     // クラス自体を受け取り、実体を返す
  console.log(Format.ext);
  return new Format();
}
console.log(open(Tsv, "a\tb").parse("a\tb"));              // .tsv [ 'a', 'b' ]
// const isPoint = {} instanceof Point;   // エラー: 'Point' only refers to a type, but is being used as a value here.
```

`interface` と `type` は型しか作らないので、`instanceof` には使えません。実行時に見分けたいときは、クラスにするか、`kind` のような目印の項目を持たせます。

### キーの名前を作り変えるマップ型

> データの型から、`onNameChange` のような関連する名前の型をまとめて作る。

```ts
type Handlers<T> = {
  [K in keyof T & string as `on${Capitalize<K>}Change`]?: (value: T[K]) => void;
};

function watch<T extends object>(state: T, handlers: NoInfer<Handlers<T>>): T {
  const byName = handlers as Record<string, ((value: unknown) => void) | undefined>;
  return new Proxy(state, {
    set(obj, key, value) {
      const name = String(key);
      byName[`on${name[0]?.toUpperCase()}${name.slice(1)}Change`]?.(value);
      return Reflect.set(obj, key, value);
    },
  });
}

const form = watch({ name: "", age: 0 }, {
  onNameChange: (v) => console.log(v.toUpperCase()),       // v は string
  onAgeChange: (v) => console.log(v.toFixed(1)),           // v は number
  // onEmailChange: () => {},   // エラー: 'onEmailChange' does not exist in type 'Handlers<{ name: string; age: number; }>'
});
form.name = "ann";   // ANN
form.age = 20;       // 20.0
```

`[K in keyof T]` は、`T` のキーを 1 つずつ `K` に入れて項目を並べる書き方です。その後ろの `as` で、キーの名前を付け替えます。`Capitalize` は先頭を大文字にする組み込みの型で、文字列の加工が型の中で行われます。渡すデータに `email` を足せば、`onEmailChange` も書けるようになります。`NoInfer` は、`T` を 1 つめの引数だけから決めさせる指定です。外すと `T` が決まる前に `(v) => …` を読むことになり、`v` は `implicitly has an 'any' type` のエラーになります。

`as` の先を `never` にした項目は消えます。値の型でキーを選び分けるときに使います。

```ts
type KeysOf<T, V> = keyof { [K in keyof T as T[K] extends V ? K : never]: T[K] };

interface Tool { name: string; stars: number; forks: number }
const sumBy = (tools: Tool[], key: KeysOf<Tool, number>) => tools.reduce((n, t) => n + t[key], 0);

console.log(sumBy([{ name: "vite", stars: 5, forks: 2 }], "stars"));   // 5
// sumBy([], "name");   // エラー: '"name"' is not assignable to parameter of type '"forks" | "stars"'
```

型の中で組み立てた名前と、実行時に組み立てた名前が合っているかは検査されません。上の `as Record<…>` で検査を外しているので、2 か所の作り方をそろえるのは書く人の役目です。

### 文字列を分解するテンプレートリテラル型

> `/users/:id` という文字列から `id` を取り出し、渡し忘れをエラーにする。

```ts
type Params<P extends string> =
  P extends `${string}:${infer Name}/${infer Rest}` ? Name | Params<Rest>
  : P extends `${string}:${infer Name}` ? Name
  : never;

function link<P extends string>(path: P, params: Record<Params<P>, string | number>): string {
  return path.replace(/:(\w+)/g, (_, name: Params<P>) => encodeURIComponent(params[name]));
}

console.log(link("/users/:userId/posts/:postId", { userId: 7, postId: "a/b" }));  // /users/7/posts/a%2Fb
// link("/users/:userId", {});           // エラー: Property 'userId' is missing in type '{}'
// link("/users/:userId", { id: 7 });    // エラー: 'id' does not exist in type 'Record<"userId", string | number>'

const path: string = "/users/:userId";
console.log(link(path, {}));             // /users/undefined
```

型の中の `` `${string}:${infer Name}/${infer Rest}` `` は、文字列を区切りの位置で分ける型です。`infer` は、そこに当てはまった部分に名前を付けます。残りの `Rest` をもう一度 `Params` に渡して、`:` がなくなるまで繰り返します。Hono や [React Router](/entries/react-router/) が URL の書き方だけから引数の型を出せるのは、この組み合わせによります。

調べられるのは、中身がそのまま型になっている文字列だけです。`path` のように `string` 型にすると中身が分からないので、`Params` は `never` になり、何も渡さなくても通ります。URL の一覧を変数にするときは `as const` を付けます。

### オーバーロードで呼び方ごとに型を変える

> 同じ関数でも、渡した引数に応じて戻り値の型を切り替える。

```ts
function parse(text: string, as: "lines"): string[];
function parse(text: string, as: "json"): unknown;
function parse(text: string, as: "lines" | "json") {      // 実装。この行は呼ぶ側から見えない
  return as === "lines" ? text.split("\n") : JSON.parse(text);
}

console.log(parse("a\nb", "lines").length);               // 2
// parse("{}", "json").length;                            // エラー: Object is of type 'unknown'.

const as = process.argv.includes("--json") ? "json" : "lines";   // "json" | "lines"
// parse("a", as);                                               // エラー: No overload matches this call.
```

JavaScript に同名の関数を複数書く機能はないので、本体は 1 つだけです。その上に、呼び方の一覧を型だけで並べます。上から順に調べ、最初に合ったものが使われます。配列の `filter` が、型述語を渡したときだけ絞り込まれた型の配列を返すのも、このように呼び方を分けてあるからです。

一覧は 1 行ずつ調べられるため、`"lines" | "json"` のようにどちらか決まっていない値は、どの行にも合いません。引数の値と戻り値の型が 1 対 1 に対応するだけなら、対応表を引くほうが短く、この場合も通ります。

```ts
interface Formats { lines: string[]; json: unknown }
const parsers: { [K in keyof Formats]: (text: string) => Formats[K] } = {
  lines: (text) => text.split("\n"),
  json: (text) => JSON.parse(text),
};
const parse = <K extends keyof Formats>(text: string, as: K): Formats[K] => parsers[as](text);

console.log(parse("a\nb", "lines").length);               // 2
const as = process.argv.includes("--json") ? "json" : "lines";
console.log(parse("a\nb", as));                           // [ 'a', 'b' ]（型は unknown）
```

`document.createElement("a")` が `HTMLAnchorElement` を返すのも、タグ名と型の対応表 `HTMLElementTagNameMap` を引いているからです。オーバーロードは、引数の数や組み合わせまで変わるときに使います。

### 宣言のマージで既存の型に足す

> ライブラリや Node.js が持つ型に、手元の事情で増えた項目を外から書き足す。

```ts
declare global {
  namespace NodeJS {
    interface ProcessEnv { API_URL: string }       // もとの ProcessEnv に 1 項目足す
  }
  interface Array<T> { last(): T | undefined }
}
Array.prototype.last = function () { return this[this.length - 1]; };

console.log(["dev", "prod"].last()?.toUpperCase());         // PROD
try {
  console.log(process.env.API_URL.startsWith("https"));     // 型の上では string
} catch (e) {
  console.log((e as Error).message);       // Cannot read properties of undefined (reading 'startsWith')
}
export {};                                  // このファイルをモジュールにする
```

同じ名前の `interface` を 2 回書くと、エラーではなく 1 つに合わさります。`type` で同じことをすると `Duplicate identifier` です。ライブラリの作者がこの性質を見越して `interface` を公開していれば、使う側が `declare module "ライブラリ名" { … }` の中で項目を足せます。

足したのは型だけで、値は増えません。`API_URL` を設定せずに動かすと、上のように型と実際がずれて止まります。環境変数は起動時に中身を確かめ、確かめ終わった値のほうに型を付けるのが確実です。`Array.prototype` のような組み込みへの追加は、ほかのコードにも影響するので、仕組みを知るための例にとどめてください。

`import` も `export` もないファイルで `declare global` を書くと、`Augmentations for the global scope can only be directly nested in external modules` というエラーになります。最後の `export {}` はそれを避けるためのものです。

## 一歩進んだ記法

### 条件型と infer で型の中身を取り出す

> 手元にない型を、関数や配列の型から逆算して作る。

```ts
type DataOf<F> = F extends (...args: never[]) => Promise<{ data: infer D }> ? D : never;

async function fetchTool(id: number) {
  return { data: { id, name: "vite", tags: ["build"] }, cached: false };
}
type Tool = DataOf<typeof fetchTool>;      // { id: number; name: string; tags: string[] }

const label = (tool: Tool) => `${tool.name} (${tool.tags.join()})`;
console.log(label((await fetchTool(1)).data));             // vite (build)
```

`A extends B ? X : Y` は、型 `A` が `B` に当てはまるかで結果を選びます。`B` の中に `infer D` と書くと、その位置にあった型を `D` として取り出せます。`ReturnType` や `Awaited` も、この書き方で定義されています。

`T extends …` の `T` にユニオン型を渡すと、1 つずつ分けて判定し、結果をもう一度ユニオンにします。この性質が要るのは、ユニオン型から項目を除くときです。

```ts
type Block =
  | { id: string; type: "text"; body: string }
  | { id: string; type: "image"; src: string };

type OmitEach<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type NewBlock = OmitEach<Block, "id">;

const add = (block: NewBlock): Block => ({ ...block, id: crypto.randomUUID() });
console.log(add({ type: "image", src: "/a.png" }).type);   // image
// const lost: Omit<Block, "id"> = { type: "image", src: "/a.png" };   // エラー: 'src' does not exist in type 'Omit<Block, "id">'
```

組み込みの `Omit` は、ユニオン全体に共通するキーだけを残します。`body` も `src` も片方にしかないので消えてしまいます。`T extends unknown ? … : never` は条件としては必ず真ですが、1 つずつ分けるために書いています。逆に、分けずに全体で判定したいときは `[T] extends [U]` と角かっこで包みます。

### ブランド型で同じ string を区別する

> ユーザー ID と注文 ID の渡し間違いや、検査前の文字列の混入を防ぐ。

```ts
declare const brand: unique symbol;
type Brand<T, Name extends string> = T & { readonly [brand]: Name };

type UserId = Brand<string, "UserId">;
type OrderId = Brand<string, "OrderId">;
type Email = Brand<string, "Email">;

function toEmail(input: string): Email {
  if (!/^\S+@\S+$/.test(input)) throw new Error(`メールアドレスではありません: ${input}`);
  return input as Email;                                 // as を書くのはここだけ
}
const cancel = (user: UserId, order: OrderId) => `${user} が ${order} を取り消し`;
const invite = (to: Email) => `${to.toLowerCase()} へ送信`;

const user = "u_1" as UserId;
const order = "o_9" as OrderId;
console.log(cancel(user, order));                        // u_1 が o_9 を取り消し
console.log(invite(toEmail("Ann@example.com")), typeof user);   // ann@example.com へ送信 string
// cancel(order, user);          // エラー: 'OrderId' is not assignable to parameter of type 'UserId'
// invite("Ann@example.com");    // エラー: 'string' is not assignable to parameter of type 'Email'
```

形だけを比べる TypeScript では、`type UserId = string` と書いても `string` の別名にしかならず、取り違えは見つかりません。そこで、実際には存在しない目印の項目を型の上だけで足します。`declare const` は実行時に何も作らず、値はただの文字列のままなので、`toLowerCase` も `JSON.stringify` もそのまま使えます。

`Email` を作れる場所を `toEmail` だけにしておくと、引数が `Email` の関数は「検査済み」を前提にできます。目印が付くのは `as` と書いた瞬間なので、あちこちで `as Email` と書くと意味がなくなります。どの ID も 1 種類しか出てこない小さなプログラムなら、ただの `string` で足ります。

### 推論を導く const 型引数と NoInfer

> 自作の関数で、渡された配列の中身だけを選択肢として受け付ける。

```ts
function loose<T extends string>(names: T[], initial: T) {
  return { names, initial };
}
loose(["home", "settings"], "setings");      // 打ち間違いが通ってしまう

function tabs<const T extends readonly string[]>(names: T, initial: NoInfer<T[number]>) {
  let current: T[number] = initial;
  return {
    first: names[0] as T[0],
    open(name: T[number]) { current = name; return current; },
  };
}
const nav = tabs(["home", "settings"], "home");
const first: "home" = nav.first;             // 並び順まで型に残っている
console.log(first, nav.open("settings"));    // home settings
// tabs(["home", "settings"], "setings");    // エラー: '"setings"' is not assignable to parameter of type '"home" | "settings"'
// nav.open("about");                        // エラー: '"about"' is not assignable to parameter of type '"home" | "settings"'
```

`loose` では、`names` と `initial` の両方が `T` を決める材料になります。TypeScript は全部に合うように `T` を `"home" | "settings" | "setings"` と推論するので、エラーになりません。`NoInfer<…>` で包んだ引数は材料から外れ、決まった型と照らし合わせるだけになります。

`<const T>` は、呼ぶ側が `as const` を付けたときと同じ細かさで推論させる指定です。これがないと `T` はただの `string[]` と推論され、選択肢の名前が型に残らないので、`"setings"` も通ります。タプルの順番まで要らず、名前の一覧だけでよければ、`loose` の `initial` を `NoInfer<T>` にするだけで足ります。

### asserts で確認後の型を保証する

> `if` で囲まずに、確認の 1 行を書いたあとの行すべてで型を絞り込む。

```ts
function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

interface Row { name: string; stars: number }
function assertRow(x: unknown): asserts x is Row {
  assert(typeof x === "object" && x !== null, "オブジェクトではありません");
  assert("name" in x && typeof x.name === "string", "name がありません");
  assert("stars" in x && typeof x.stars === "number", "stars が数値ではありません");
}

const row: unknown = JSON.parse('{"name":"vite","stars":70000}');
assertRow(row);
console.log(row.name, row.stars.toLocaleString("en"));     // vite 70,000（ここから先は Row）
try {
  assertRow({ name: "swc", stars: "3万" });
} catch (e) {
  console.log((e as Error).message);                       // stars が数値ではありません
}
```

`asserts 条件` は「この関数が普通に戻ってきたなら、条件は真だった」という約束です。`x is Row` を返す型述語は `if` や `filter` に渡すとき、`asserts` は違っていたら先へ進ませたくないときに使います。Node.js の `node:assert` や Vitest の `assert` にも、この型が付いています。

アロー関数で書くと、呼んだところでエラーになります。変数の側に型を書けば通ります。

```ts
const check = (x: unknown): asserts x => { if (!x) throw new Error("空です"); };
const ok: (x: unknown) => asserts x = (x) => { if (!x) throw new Error("空です"); };

const token = new Map([["api", "t0ken"]]).get("api");      // string | undefined
// check(token);   // エラー: Assertions require every name in the call target to be declared with an explicit type annotation.
ok(token);
console.log(token.length);                                 // 5
```

関数の中身が約束どおりかは調べられません。`assertRow` から `stars` の行を消しても、型の上では `Row` になります。

### 型検査をすり抜ける代入と変性

> 検査に通ったのに実行時に落ちる代入を見分け、`readonly` と書き方で防ぐ。

```ts
class Animal { name = "?"; }
class Dog extends Animal { bark() { return "ワン"; } }

const dogs: Dog[] = [new Dog()];
const animals: Animal[] = dogs;              // 通る。同じ配列を別の型で見ているだけ
animals.push(new Animal());                  // これも通る
try {
  console.log(dogs.map((d) => d.bark()));
} catch (e) {
  console.log((e as Error).message);         // d.bark is not a function
}

const list = (xs: readonly Animal[]) => xs.map((x) => x.name);   // 読むだけなら安全
console.log(list(dogs));                     // [ '?', '?' ]
```

`Dog` が `Animal` の代わりになるとき、`Dog[]` も `Animal[]` の代わりになるか。この関係を変性と呼びます。読むだけなら問題ありませんが、書き込むと壊れます。TypeScript は、書き込みまで禁じると不便すぎるという理由で、配列ではこれを許しています。引数を `readonly` で受け取ると、書き込む側のコードがエラーになります。

関数の引数では向きが逆になります。`Animal` を受け取る関数は `Dog` も扱えますが、その逆はできません。

```ts
class Animal { name = "?"; }
class Dog extends Animal { bark() { return "ワン"; } }

interface MethodStyle<T> { handle(value: T): void }
interface PropertyStyle<T> { handle: (value: T) => void }

const dogOnly = { handle: (d: Dog) => console.log(d.bark()) };
const a: MethodStyle<Animal> = dogOnly;      // 通ってしまう
// const b: PropertyStyle<Animal> = dogOnly;   // エラー: Property 'bark' is missing in type 'Animal' but required in type 'Dog'.
try {
  a.handle(new Animal());
} catch (e) {
  console.log((e as Error).message);         // d.bark is not a function
}
```

違いは `handle(value: T): void` と `handle: (value: T) => void` の書き方だけです。引数の向きが厳しく調べられるのは後者だけなので、コールバックの型はプロパティの形で書きます。

## 小さな実装例

### 翻訳文のキーと差し込みを検査する

> 画面の文言を 1 か所にまとめ、キーの打ち間違いと値の渡し忘れをエラーにする。

入れ子の辞書から `"cart.items"` のようなキーで文を引き、`{count}` に値を入れるプログラムです。`i18n.ts` として保存します。

```ts
const ja = {
  nav: { home: "ホーム", help: "使い方" },
  cart: {
    items: "{count} 件の商品",
    total: "{name} さんの合計は {yen} 円です",
  },
} as const;

// 同じ形で、値だけが違う辞書
type Same<T> = { [K in keyof T]: T[K] extends string ? string : Same<T[K]> };
const en: Same<typeof ja> = {
  nav: { home: "Home", help: "Help" },
  cart: { items: "{count} items", total: "Total for {name}: {yen} yen" },
};

type Paths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${Paths<T[K]>}`;
}[keyof T & string];

type At<T, P> =
  P extends `${infer Head}.${infer Rest}` ? (Head extends keyof T ? At<T[Head], Rest> : never)
  : P extends keyof T ? T[P] : never;

type Slots<S> = S extends `${string}{${infer Name}}${infer Rest}` ? Name | Slots<Rest> : never;

type Key = Paths<typeof ja>;       // "nav.home" | "nav.help" | "cart.items" | "cart.total"
type SlotsOf<K> = Slots<At<typeof ja, K>>;
type Args<K extends Key> = K extends unknown
  ? [SlotsOf<K>] extends [never] ? [] : [values: Record<SlotsOf<K>, string | number>]
  : never;

function translator(dict: Same<typeof ja>) {
  return <K extends Key>(key: K, ...args: Args<K>): string => {
    const text = key.split(".").reduce<unknown>((node, k) => (node as Record<string, unknown>)[k], dict);
    const values: Record<string, string | number> = args[0] ?? {};
    return String(text).replace(/\{(\w+)\}/g, (_, name: string) => String(values[name]));
  };
}

const t = translator(ja);
console.log(t("nav.home"), "/", t("cart.items", { count: 3 }));
console.log(translator(en)("cart.total", { name: "Ann", yen: 1200 }));
// t("cart.item");                      // エラー: '"cart.item"' is not assignable to parameter of type
// t("cart.items");                     // エラー: Expected 2 arguments, but got 1.
// t("cart.total", { name: "Ann" });    // エラー: Property 'yen' is missing in type '{ name: string; }'
```

```sh
node i18n.ts
```

```text
ホーム / 3 件の商品
Total for Ann: 1200 yen
```

型の側では、`Paths` が辞書のキーを `.` でつなぎ、`At` がそのキーの文を引き、`Slots` が文の中の `{…}` を集めます。どれも自分自身を呼ぶ型で、実行時のコードには残りません。`...args: Args<K>` は、差し込みのない文では空のタプルになるので、2 つめの引数を書く必要がなくなります。

エディタで `t("` まで打つと、キーの一覧が候補に出ます。翻訳を消したときも、使っている場所がすべてエラーになります。`en` の文の中の `{count}` までは調べていないため、訳文で `{cuont}` と書くと画面に `undefined` が出ます。

### 許された操作だけ書ける記事の状態管理

> 「下書きをいきなり公開する」のような手順の抜けを、実行する前に見つける。

記事の状態を表に書き、その表にある操作だけを受け付けるプログラムです。`article.ts` として保存します。

```ts
const flow = {
  draft: { submit: "review" },
  review: { approve: "live", reject: "draft" },
  live: { unpublish: "draft" },
} as const;

type Flow = typeof flow;
type State = keyof Flow;
type Next<S extends State, A extends keyof Flow[S]> = Flow[S][A] & State;

interface Article<S extends State> { title: string; state: S; log: string[] }

const create = (title: string): Article<"draft"> => ({ title, state: "draft", log: [] });

function send<S extends State, A extends keyof Flow[S] & string>(
  article: Article<S>, action: A,
): Article<Next<S, A>> {
  const state = flow[article.state][action] as Next<S, A>;
  return { ...article, state, log: [...article.log, `${article.state} → ${state}`] };
}

const publicUrl = (article: Article<"live">) => `/articles/${encodeURIComponent(article.title)}`;

const draft = create("types");
const review = send(draft, "submit");
const live = send(review, "approve");
console.log(publicUrl(live), live.log);

// send(draft, "approve");   // エラー: '"approve"' is not assignable to parameter of type '"submit"'
// publicUrl(review);        // エラー: 'Article<"review">' is not assignable to parameter of type 'Article<"live">'

function restore(json: string): Article<State> {             // 保存した状態は実行時まで分からない
  return JSON.parse(json) as Article<State>;
}
const saved = restore(JSON.stringify(review));
if (saved.state === "review") {
  console.log(send({ ...saved, state: saved.state }, "reject").state);
}
```

```sh
node article.ts
```

```text
/articles/types [ 'draft → review', 'review → live' ]
draft
```

`send` を呼ぶたびに、戻り値の型が `Article<"review">`、`Article<"live">` と変わっていきます。使える操作は `keyof Flow[S]`、つまり今の状態の行にある名前だけです。表に `archived` の行を足せば、型も実行時の動きも同時に変わります。

型が追えるのは、コードの上で状態が決まっているときだけです。データベースから読んだ記事は `Article<State>` としか言えないので、`if` で状態を確かめてから `send` に渡します。`article` をその場で書き換える作りにすると、前の型のまま残った変数と中身がずれるため、毎回新しいオブジェクトを返しています。

### 別スレッドの関数を型付きで呼ぶ

> 重い計算を裏へ移しても、引数の検査と補完が効いたまま `await` で呼べる。

似た単語を総当たりで探す計算を別スレッドで動かし、その間も本体が動き続けるプログラムです。`closest.ts` として保存します。

```ts
import { isMainThread, parentPort, Worker } from "node:worker_threads";

const api = {
  closest(word: string, words: string[]) {
    return words.map((w) => ({ word: w, distance: distance(word, w) }))
      .sort((a, b) => a.distance - b.distance).slice(0, 2);
  },
  add: (a: number, b: number) => a + b,
};

function distance(a: string, b: string): number {            // 何文字直せば同じになるか
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (const [i, x] of [...a].entries()) {
    const next = [i + 1];
    for (const [j, y] of [...b].entries()) {
      next.push(Math.min(row[j]! + (x === y ? 0 : 1), row[j + 1]! + 1, next[j]! + 1));
    }
    row = next;
  }
  return row[b.length]!;
}

type Remote<T> = {
  [K in keyof T]: T[K] extends (...args: infer A) => infer R ? (...args: A) => Promise<Awaited<R>> : never;
};
type Call = { id: number; name: keyof typeof api; args: unknown[] };

function connect<T extends object>(worker: Worker): Remote<T> {
  const waiting = new Map<number, (value: unknown) => void>();
  worker.on("message", ({ id, result }) => { waiting.get(id)?.(result); waiting.delete(id); });
  let id = 0;
  return new Proxy({} as Remote<T>, {
    get: (_, name) => (...args: unknown[]) => new Promise((resolve) => {
      waiting.set(++id, resolve);
      worker.postMessage({ id, name, args });
    }),
  });
}

if (isMainThread) {
  const worker = new Worker(new URL(import.meta.url));
  const remote = connect<typeof api>(worker);
  const words = Array.from({ length: 200_000 }, (_, i) => `tool-${i}`).concat("typescript");

  let ticks = 0;
  const timer = setInterval(() => ticks++, 10);
  const found = await remote.closest("typescirpt", words);   // { word: string; distance: number }[]
  clearInterval(timer);
  console.log(found[0], ticks > 5 ? "待つ間も本体は動いていた" : "本体が止まっていた");
  console.log(await remote.add(1, 2));
  // remote.closest(1, words);   // エラー: 'number' is not assignable to parameter of type 'string'
  await worker.terminate();
} else {
  parentPort!.on("message", ({ id, name, args }: Call) => {
    const fn = api[name] as (...args: unknown[]) => unknown;
    parentPort!.postMessage({ id, result: fn(...args) });
  });
}
```

```sh
node closest.ts
```

```text
{ word: 'typescript', distance: 2 } 待つ間も本体は動いていた
3
```

`connect` の中身は、どんな名前で呼ばれても「名前と引数を送って返事を待つ」だけです。`api` の関数を 1 つも知りません。それでも `remote.closest` に補完と検査が効くのは、`typeof api` の各関数を `Remote` が「同じ引数で、`Promise` を返す関数」に書き換えているからです。型は実行時に消えるので、送るデータは増えません。

この「動く側の実装は 1 つ、呼ぶ側へは型だけ渡す」という形は、ブラウザとサーバーの間でも同じように使えます。`postMessage` で送れるのはコピーできる値だけなので、引数に関数を渡すと、型検査は通っても `DataCloneError` になります。例では、計算の側で起きた例外を送り返す処理も省いています。

## ライブラリと組み合わせる

### React 19 で行の型に合わせた表を作る

> 渡したデータの型から列の指定を決め、存在しない列や値の扱い違いを防ぐ。

```sh
npm create vite@latest my-app -- --template react-ts
```

ひな形の `src/App.tsx` を、次の内容に置き換えます。

```tsx
import type { Key, ReactNode } from "react";

type Column<T> = {
  [K in keyof T & string]: { key: K; label: string; render?: (value: T[K], row: T) => ReactNode };
}[keyof T & string];

interface TableProps<T> { rows: T[]; columns: Column<T>[]; onPick?: (row: T) => void }

function Table<T extends { id: Key }>({ rows, columns, onPick }: TableProps<T>) {
  return (
    <table>
      <thead><tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} onClick={() => onPick?.(row)}>
            {columns.map((c) => <td key={c.key}>{c.render ? c.render(row[c.key], row) : String(row[c.key])}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const tools = [
  { id: 1, name: "Vite", released: new Date("2020-04-20") },
  { id: 2, name: "Biome", released: new Date("2023-08-28") },
];

export default function App() {
  return (
    <Table
      rows={tools}
      columns={[
        { key: "name", label: "名前" },
        { key: "released", label: "公開", render: (date) => date.getFullYear() },   // date は Date
        // { key: "stars", label: "人気" },   // エラー: '"stars"' is not assignable to type '"id" | "name" | "released"'
      ]}
      onPick={(tool) => alert(tool.name)}
    />
  );
}
```

`rows={tools}` を渡した時点で `T` が決まり、`columns` の `key` に書ける名前も、`render` が受け取る値の型も、そこから決まります。`<Table<Tool> …>` と書く必要はありません。JavaScript の [React](/entries/react/) では、`key: "relesed"` と書き間違えても動き、列に `undefined` と並んだ画面を見て気づくことになります。

同時に渡せない props は、判別可能なユニオンで表します。すべてを `?` にすると、`href` と `onClick` の両方がないボタンも書けてしまいます。

```tsx
type ButtonProps = { label: string } & (
  | { href: string; onClick?: never }
  | { href?: never; onClick: () => void }
);

export function Button({ label, href, onClick }: ButtonProps) {
  return href !== undefined ? <a href={href}>{label}</a> : <button onClick={onClick}>{label}</button>;
}

export const ok = <Button label="使い方" href="/help" />;
// export const ng = <Button label="保存" />;   // エラー: Property 'onClick' is missing in type '{ label: string; }'
```

`.tsx` の中でアロー関数に型引数を付けるときは、`<T,>(x: T) => x` とカンマを入れます。`<T>` だけだとタグの始まりと読まれます。

### Hono 5 で API の型を画面側と共有する

> サーバーの処理を書き換えると、呼んでいる画面側のコードがすぐエラーになる。

```sh
npm install hono @hono/node-server @hono/zod-validator zod
```

```ts
// server.ts
import { serve } from "@hono/node-server";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";

const tools = [{ id: 1, name: "vite", tags: ["build"] }];

const app = new Hono()
  .get("/tools/:id", (c) => {
    const tool = tools.find((t) => t.id === Number(c.req.param("id")));
    return tool ? c.json(tool, 200) : c.json({ error: "見つかりません" }, 404);
  })
  .post("/tools", zValidator("json", z.object({ name: z.string().min(1) })), (c) => {
    const tool = { id: tools.length + 1, name: c.req.valid("json").name, tags: [] };
    tools.push(tool);
    return c.json(tool, 201);
  });

export type AppType = typeof app;
serve({ fetch: app.fetch, port: 3000 });
```

```ts
// client.ts
import { hc } from "hono/client";
import type { AppType } from "./server.ts";      // 型だけなので、サーバーのコードは混ざらない

const api = hc<AppType>("http://localhost:3000");

const created = await api.tools.$post({ json: { name: "hono" } });
console.log(created.status, await created.json());

const res = await api.tools[":id"].$get({ param: { id: "9" } });
if (res.status === 200) {
  console.log((await res.json()).tags.join());   // { id: number; name: string; tags: string[] }
} else {
  console.log((await res.json()).error);         // { error: string }
}
// api.tools.$post({ json: { title: "x" } });    // エラー: 'title' does not exist in type '{ name: string; }'
```

```sh
node server.ts    # 別の端末で node client.ts を実行する
```

```text
201 { id: 2, name: 'hono', tags: [] }
見つかりません
```

素の `fetch` では、`res.json()` の戻り値に自分で型を書きます。その型とサーバーの実際の応答がずれても、検査では分かりません。[Hono](/entries/hono/) では、URL、受け取る本文、状態コードごとの応答が、すべて `typeof app` の中に記録されています。`import type` で型だけを渡すので、コードの生成も、仕様書の受け渡しも要りません。

記録はメソッドの戻り値の型に積み重なります。そのため `new Hono().get(…).post(…)` とつなげて書きます。`const app = new Hono(); app.get(…);` と分けて書くと、`typeof app` は何も登録していないころの型のままで、`api.tools` は `'api' is of type 'unknown'` というエラーになります。

サーバーと画面の両方が TypeScript で、HTTP の URL を意識せずに関数として呼びたいなら [tRPC](/entries/trpc/) も選べます。ほかの言語で書かれた呼び出し側には型が届かないので、その場合は OpenAPI のような共通の仕様書を使います。

### Zod 4 で検査と型を 1 つにする

> 検査の規則を 1 回書き、そこから入力前と入力後の型を取り出す。

```sh
npm install zod
```

```ts
import { z } from "zod";

const Search = z.object({
  q: z.string().trim().min(1),
  limit: z.coerce.number<string>().int().default(20),
  since: z.iso.date().transform((s) => new Date(s)).optional(),
});

type SearchInput = z.input<typeof Search>;    // { q: string; limit?: string; since?: string }
type SearchQuery = z.output<typeof Search>;   // { q: string; limit: number; since?: Date }

const toUrl = (input: SearchInput) => `/search?${new URLSearchParams({ ...input })}`;
const describe = ({ q, limit, since }: SearchQuery) => `${q} を ${limit} 件, ${since?.getFullYear() ?? "全期間"}`;

const url = toUrl({ q: "zod", since: "2026-04-01" });
console.log(url);                                                // /search?q=zod&since=2026-04-01
const raw = Object.fromEntries(new URL(url, "http://localhost").searchParams);
console.log(describe(Search.parse(raw)));                        // zod を 20 件, 2026
// describe({ q: "zod" });   // エラー: Property 'limit' is missing in type '{ q: string; }'
```

TypeScript の型は実行時に消えるので、型から検査を作ることはできません。[Zod](/entries/zod/) は逆に、実行時に残る検査の側から型を取り出します。型と検査を別々に書いたときの、片方だけ直して食い違うという問題がなくなります。`z.infer` は `z.output` と同じもので、変換したあとの型です。既定値や変換があると送る側と受け取る側で型が変わるため、送る側には `z.input` を使います。

スキーマを引数で受け取る関数を作ると、戻り値の型は渡したスキーマで決まります。

```ts
import { z } from "zod";

async function getJson<S extends z.ZodType>(url: string, schema: S): Promise<z.output<S>> {
  const res = await fetch(url);
  return schema.parse(await res.json());
}

const Repo = z.object({ full_name: z.string(), license: z.object({ spdx_id: z.string() }).nullable() });
const url = "data:application/json," + JSON.stringify({ full_name: "colinhacks/zod", license: null, forks: 1 });
const repo = await getJson(url, Repo);
console.log(repo, repo.license?.spdx_id ?? "ライセンス不明");
// { full_name: 'colinhacks/zod', license: null } ライセンス不明
// repo.forks;   // エラー: Property 'forks' does not exist on type
```

`(await res.json()) as Repo` と書く方法は、応答が変わっても気づけません。この関数なら、合わない応答はその場で例外になります。外から来ない値、たとえば自分のコードの中だけで受け渡すオブジェクトには、普通の `interface` で足ります。

### Drizzle ORM で問い合わせ結果に型を付ける

> 選んだ列と結合の種類から、`null` になりうるかどうかまで含めて型が決まる。

```sh
npm install drizzle-orm @electric-sql/pglite
```

`@electric-sql/pglite` は、Node.js の中で動く PostgreSQL です。サーバーを用意せずに試せます。

```ts
import { PGlite } from "@electric-sql/pglite";
import { count, desc, eq } from "drizzle-orm";
import { integer, pgTable, serial, text } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/pglite";

const teams = pgTable("teams", { id: serial().primaryKey(), name: text().notNull() });
const users = pgTable("users", {
  id: serial().primaryKey(),
  name: text().notNull(),
  plan: text({ enum: ["free", "pro"] }).notNull().default("free"),
  teamId: integer("team_id").references(() => teams.id),
});

const client = new PGlite();
await client.exec(`
  CREATE TABLE teams (id serial PRIMARY KEY, name text NOT NULL);
  CREATE TABLE users (id serial PRIMARY KEY, name text NOT NULL,
    plan text NOT NULL DEFAULT 'free', team_id integer REFERENCES teams(id));`);
const db = drizzle({ client });

await db.insert(teams).values({ name: "web" });
await db.insert(users).values([{ name: "Ann", plan: "pro", teamId: 1 }, { name: "Bob" }]);
// await db.insert(users).values({ name: "Cid", plan: "gold" });   // エラー: No overload matches this call.

const rows = await db
  .select({ user: users.name, plan: users.plan, team: teams.name })
  .from(users)
  .leftJoin(teams, eq(users.teamId, teams.id))
  .orderBy(users.id);
// { user: string; plan: "free" | "pro"; team: string | null }[]

for (const row of rows) console.log(row.user, row.plan, row.team?.toUpperCase() ?? "所属なし");
// Ann pro WEB
// Bob free 所属なし
// rows[0]!.team.toUpperCase();   // エラー: Object is possibly 'null'.

const byPlan = db.select({ plan: users.plan, n: count() }).from(users).groupBy(users.plan).orderBy(desc(count()));
console.log(byPlan.toSQL().sql);
// select "plan", count(*) from "users" group by "users"."plan" order by count(*) desc
```

`teams.name` は `notNull()` なのに、結果の `team` は `string | null` です。`leftJoin` では相手のいない行が出るからで、`innerJoin` に変えると `string` になります。素のドライバーで `client.query("SELECT …")` と書いた場合、結果の型は自分で書くことになり、結合を変えても型は変わりません。

表の定義からは `typeof users.$inferSelect`（読むとき）と `typeof users.$inferInsert`（入れるとき）で行の型を取り出せます。後者では、既定値のある `id` と `plan` が省略可能になります。[Drizzle ORM](/entries/drizzle-orm/) が信じるのは TypeScript に書いた定義のほうで、実際のデータベースと合っているかは実行するまで分かりません。上では表を SQL で直接作りましたが、実際の開発では `drizzle-kit` で定義から SQL を作り、両者をそろえます。
