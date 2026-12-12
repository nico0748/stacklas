---
intro: TypeScript の型の書き方を、JavaScript の基本を知っている前提で上から順に読めるようにまとめています。コードは .ts ファイルに貼って、型チェックと実行がそのまま試せます。
requires: TypeScript 7.x と Node.js 22.18 以降（.ts ファイルを直接実行するため）
playground: https://www.typescriptlang.org/play
resources:
  - { label: 公式ハンドブック, url: https://www.typescriptlang.org/docs/handbook/intro.html }
  - { label: サバイバルTypeScript, url: https://typescriptbook.jp/ }
---

### はじめの一歩

TypeScript は JavaScript に型を足した言語で、文法の土台は JavaScript と同じです。変数・関数・配列・クラス・async/await などの基本は [JavaScript のページ](/entries/javascript/)の学習ガイドを先に読んでおくとスムーズです。

`hello.ts` を作り、`tsc` で型チェックをしてから Node.js で実行します。

```ts
const name: string = "Nico";
const year: number = 2026;
console.log(`こんにちは、${name} さん（${year} 年）`);
```

```sh
npm install -D typescript   # プロジェクトに TypeScript を入れる
npx tsc --noEmit hello.ts   # 型チェックだけ行う（JS ファイルは出力しない）
node hello.ts               # Node.js 22.18 以降は型を取り除いてそのまま実行できる
```

型は実行前のチェックのためだけにあり、実行時には消えます。Node.js は型エラーがあっても気にせず実行するので、`tsc` での確認を習慣にしましょう。

### 型注釈と型推論

`変数名: 型` で型を書きます（型注釈）。ただし初期値から型が分かる場合は TypeScript が自動で推論するので、毎回書く必要はありません。

```ts
let count = 3;              // number と推論される
const title = "Stacklas";   // const なので "Stacklas" というリテラル型になる
let price: number = 1.5;    // 明示的な型注釈
let id: string | number = 42;
let note: string | undefined;  // 代入前は undefined

count += 1;
// count = "three";         // エラー: Type 'string' is not assignable to type 'number'.
```

基本の型は `string`、`number`、`boolean`、`bigint`、`null`、`undefined` です。何も返さない関数の戻り値は `void` と書きます。

### 配列・タプル・オブジェクトの型

```ts
const nums: number[] = [1, 2, 3];
const names: Array<string> = ["Ann", "Bob"];      // number[] と同じ意味の別の書き方
const pair: [string, number] = ["age", 20];       // タプル: 位置ごとに型が決まった配列
const scores: readonly number[] = [80, 95];
// scores.push(100);   // エラー: Property 'push' does not exist on type 'readonly number[]'.

const user: { name: string; age?: number } = { name: "Ann" };  // ? は省略可能なプロパティ
console.log(user.age?.toFixed(0) ?? "年齢不明");  // 年齢不明

const stars: { [name: string]: number } = { vite: 70000 };  // キーが任意の文字列の辞書
stars.eslint = 26000;
```

### 関数の型

引数には型注釈がほぼ必須です。戻り値は推論されますが、公開する関数には書いておくと意図がはっきりします。

```ts
function greet(name: string, greeting = "こんにちは"): string {
  return `${greeting}、${name}`;
}

const add = (a: number, b: number): number => a + b;

function log(message: string, level?: "info" | "warn"): void {  // ? は省略可能な引数
  console.log(`[${level ?? "info"}] ${message}`);
}

type Formatter = (value: number) => string;              // 関数そのものの型
const yen: Formatter = (v) => `${v.toLocaleString("ja-JP")} 円`;  // v は number と推論される

function connect({ host, port = 80 }: { host: string; port?: number }): string {
  return `${host}:${port}`;
}

console.log(greet("Nico"), add(1, 2), yen(1500));  // こんにちは、Nico 3 1,500 円
console.log(connect({ host: "localhost" }));        // localhost:80
log("起動しました");                                // [info] 起動しました
// greet(42);   // エラー: Argument of type 'number' is not assignable to parameter of type 'string'.
```

### interface と type エイリアス

オブジェクトの形には名前を付けて使い回します。`interface` と `type` のどちらでも書けます。

```ts
interface User {
  readonly id: number;     // 読み取り専用
  name: string;
  email?: string;
}

interface Admin extends User {      // extends で拡張
  permissions: string[];
}

type Point = { x: number; y: number };     // type でも同じように書ける
type Id = string | number;                 // ユニオンなどは type でしか書けない
type Named = User & { nickname: string };  // & で 2 つの型を合成（交差型）

const admin: Admin = { id: 1, name: "Ann", permissions: ["write"] };
// admin.id = 2;   // エラー: Cannot assign to 'id' because it is a read-only property.
// const u: User = { id: 2, name: "Bob", age: 30 };  // エラー: 定義にないプロパティ age は書けない
```

使い分けに厳密な決まりはありません。オブジェクトの形は `interface`、ユニオンや後述のユーティリティ型を使った組み立ては `type`、のようにプロジェクト内で揃えておけば十分です。

### ユニオン型とリテラル型

`A | B` は「A または B」を表します。`"draft"` のような具体的な値そのものも型として使えるので、組み合わせると取りうる値を限定できます。

```ts
type Status = "draft" | "published" | "archived";
let status: Status = "draft";
// status = "deleted";  // エラー: Type '"deleted"' is not assignable to type 'Status'.

function setAlign(align: "left" | "center" | "right"): string {
  return `text-align: ${align}`;
}

const sizes = ["S", "M", "L"] as const;  // as const: readonly ["S", "M", "L"] として扱う
type Size = (typeof sizes)[number];      // 配列の要素から型を作る → "S" | "M" | "L"
const size: Size = "M";
console.log(setAlign("center"), status, size);  // text-align: center draft M
```

### 型の絞り込み（narrowing）

ユニオン型の値は、`typeof`・`in`・`instanceof`・`===` などで調べると、その分岐の中では型が絞り込まれます。

```ts
function format(value: string | number | null): string {
  if (value === null) return "なし";
  if (typeof value === "number") {
    return value.toFixed(1);       // ここでは number
  }
  return value.toUpperCase();      // ここでは string
}
console.log(format(3), format("ok"), format(null));  // 3.0 OK なし

function area(shape: { w: number; h: number } | { r: number }): number {
  if ("r" in shape) return Math.PI * shape.r ** 2;   // r を持つほうに絞り込まれる
  return shape.w * shape.h;
}

function toDate(input: Date | string): Date {
  return input instanceof Date ? input : new Date(input);
}

function isString(x: unknown): x is string {   // 型述語: 自作の判定関数で絞り込む
  return typeof x === "string";
}
const mixed: unknown[] = ["a", 1, "b"];
console.log(mixed.filter(isString).map((s) => s.toUpperCase()));  // [ 'A', 'B' ]
console.log(area({ w: 2, h: 3 }), toDate("2026-01-01").getFullYear());  // 6 2026
```

### 判別可能なユニオン

共通のプロパティ（ここでは `kind`）にリテラル型を持たせたユニオンは、`switch` で安全に分岐できます。状態やメッセージの種類を表すときの定番の書き方です。

```ts
type Result =
  | { kind: "ok"; value: number }
  | { kind: "error"; message: string };

function show(r: Result): string {
  switch (r.kind) {
    case "ok":
      return `成功: ${r.value}`;      // ここでは value が使える
    case "error":
      return `失敗: ${r.message}`;    // ここでは message が使える
    default: {
      const unreachable: never = r;   // case を書き忘れるとここで型エラーになる
      return unreachable;
    }
  }
}

console.log(show({ kind: "ok", value: 42 }));          // 成功: 42
console.log(show({ kind: "error", message: "404" }));  // 失敗: 404
```

### ジェネリクス

型を引数のように受け取る仕組みです。「何の配列でも受け取れるが、返す値は受け取った要素と同じ型」のような関係を表せます。

```ts
function first<T>(items: T[]): T | undefined {
  return items[0];
}
const n = first([1, 2, 3]);    // T は number → n は number | undefined
const s = first(["a", "b"]);   // T は string → s は string | undefined

interface ApiResponse<T> {
  data: T;
  error: string | null;
}
const res: ApiResponse<{ id: number }[]> = { data: [{ id: 1 }], error: null };

function longest<T extends { length: number }>(a: T, b: T): T {  // length を持つ型に制約
  return a.length >= b.length ? a : b;
}

function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {   // K は T のキーのどれか
  return obj[key];
}

console.log(n, s, res.data.length);                       // 1 a 1
console.log(longest("abc", "de"), longest([1, 2], [3, 4, 5]));  // abc [ 3, 4, 5 ]
console.log(getProp({ name: "Ann", age: 20 }, "age"));    // 20
// getProp({ name: "Ann" }, "email");  // エラー: "email" は name のキーではない
```

### ユーティリティ型

既存の型から別の型を作る組み込みの型です。同じような型を何度も書かずに済みます。

```ts
interface Tool {
  id: number;
  name: string;
  stars: number;
  url?: string;
}

type ToolDraft = Partial<Tool>;               // 全プロパティを省略可能に
type ToolFull = Required<Tool>;               // 全プロパティを必須に
type ToolSummary = Pick<Tool, "id" | "name">; // 一部だけ取り出す
type NewTool = Omit<Tool, "id">;              // 一部を取り除く
type FrozenTool = Readonly<Tool>;             // 全プロパティを readonly に

function update(tool: Tool, patch: Partial<Omit<Tool, "id">>): Tool {
  return { ...tool, ...patch };               // id 以外を部分的に更新
}
console.log(update({ id: 1, name: "vite", stars: 0 }, { stars: 70000 }));
// { id: 1, name: 'vite', stars: 70000 }

type Lang = "js" | "ts" | "py";
const labels: Record<Lang, string> = {        // キーの書き漏れもエラーになる
  js: "JavaScript",
  ts: "TypeScript",
  py: "Python",
};

type WebLang = Exclude<Lang, "py">;           // "js" | "ts"
type UpdateResult = ReturnType<typeof update>; // Tool
type Body = Awaited<Promise<string>>;         // string
```

### keyof・typeof・satisfies

値から型を取り出したり、型からキーの一覧を作ったりできます。`satisfies` は「この型に合っているか検査するが、推論された細かい型はそのまま残す」ための演算子です。

```ts
const config = { port: 3000, host: "localhost" };
type Config = typeof config;    // { port: number; host: string }
type ConfigKey = keyof Config;  // "port" | "host"

type Flags<T> = { [K in keyof T]: boolean };  // マップ型: 各キーの型を置き換える
const enabled: Flags<Config> = { port: true, host: false };

type Color = string | [number, number, number];
const theme = {
  primary: "#3178c6",
  accent: [255, 128, 0],
} satisfies Record<"primary" | "accent", Color>;

console.log(theme.primary.toUpperCase());  // #3178C6
// : Record<...> と型注釈した場合は primary が string | [...] になり、toUpperCase() はエラーになる
```

### クラスと型

JavaScript のクラスに、フィールドの型、`private`・`protected` といったアクセス修飾子、`abstract`（抽象クラス）、`implements`（interface を満たすことの宣言）が加わります。

```ts
interface Shape {
  area(): number;
}

abstract class Base implements Shape {
  abstract area(): number;            // 子クラスで必ず実装する
  describe(): string {
    return `面積 ${this.area().toFixed(2)}`;
  }
}

class Rect extends Base {
  private readonly w: number;         // private は型チェック上の制限
  protected h: number;

  constructor(w: number, h: number) {
    super();
    this.w = w;
    this.h = h;
  }

  area(): number {
    return this.w * this.h;
  }
}

class Stack<T> {
  #items: T[] = [];                   // 実行時にも隠したいなら JS の # フィールド
  push(item: T): this {
    this.#items.push(item);
    return this;
  }
  get size(): number {
    return this.#items.length;
  }
}

console.log(new Rect(2, 3).describe());                    // 面積 6.00
console.log(new Stack<string>().push("a").push("b").size); // 2
```

`constructor(private w: number)` と書いてフィールド宣言を省く書き方（パラメータプロパティ）や `enum` は、Node.js の型の取り除きでは実行できません。Node.js で直接動かすコードでは避け、`enum` の代わりにリテラル型のユニオンや `as const` のオブジェクトを使います。

### unknown と型アサーション

`JSON.parse` や `fetch` で外から来たデータは、中身が本当にその形かどうか TypeScript には分かりません。`any` はすべての検査を止めてしまうので避け、`unknown` で受けて確かめてから使います。

```ts
const raw: unknown = JSON.parse('{"name":"Ann","age":20}');
// console.log(raw.name);  // エラー: 'raw' is of type 'unknown'.

interface Person {
  name: string;
  age: number;
}

function isPerson(x: unknown): x is Person {
  return (
    typeof x === "object" && x !== null &&
    "name" in x && typeof x.name === "string" &&
    "age" in x && typeof x.age === "number"
  );
}

if (isPerson(raw)) console.log(raw.name, raw.age);  // Ann 20

const cache = new Map<string, number>([["a", 1]]);
const a = cache.get("a")!;          // ! : undefined ではないと断言する（外れると実行時エラーのもと）
const b = raw as Person;            // as : この型とみなす（中身は検査されない）
console.log(a, b.name);             // 1 Ann
```

`fetch` の `res.json()` も型が付かないので、戻り値の型を書いて受け取ります。本格的に検証したいときは Zod などのスキーマライブラリを使います。

```ts
interface Repo {
  full_name: string;
  stargazers_count: number;
}

async function getRepo(name: string): Promise<Repo> {
  const res = await fetch(`https://api.github.com/repos/${name}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as Repo;
}
```

### モジュールと型の import

`export` / `import` は JavaScript と同じです。型だけを読み込むときは `import type` と書くと、実行時のコードから確実に消えます。Node.js で直接実行する場合、相対パスの拡張子は `.ts` まで書きます。

```ts
// types.ts
export interface Tool {
  name: string;
  stars: number;
}

export const DEFAULT_STARS = 0;
```

```ts
// main.ts
import type { Tool } from "./types.ts";   // 型だけの import
import { DEFAULT_STARS } from "./types.ts";

const tool: Tool = { name: "tsx", stars: DEFAULT_STARS };
console.log(tool);  // { name: 'tsx', stars: 0 }
```

npm のライブラリの多くは型定義を同梱しています。同梱していないものは `npm install -D @types/ライブラリ名` で型定義を追加します。Node.js の API（`node:fs` など）の型は `@types/node` です。

### tsconfig.json と strict

プロジェクトの設定は `tsconfig.json` に書き、`npx tsc` だけで全体をチェック・変換できるようにします。`strict` は `null` の扱いや暗黙の `any` などをまとめて厳しく検査する設定で、TypeScript 6.0 以降は既定で有効です。

```json
{
  "compilerOptions": {
    "target": "es2023",
    "module": "nodenext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "verbatimModuleSyntax": true,
    "erasableSyntaxOnly": true,
    "rewriteRelativeImportExtensions": true,
    "rootDir": "src",
    "outDir": "dist",
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

- `noUncheckedIndexedAccess`: `arr[i]` や辞書の参照結果に `| undefined` を付け、存在しない要素へのアクセスに気づけるようにする
- `verbatimModuleSyntax`: 型だけの import に `import type` を書くことを強制する
- `erasableSyntaxOnly`: `enum` など Node.js で直接実行できない構文をエラーにする
- `rewriteRelativeImportExtensions`: `tsc` で JS に変換するとき、import の `.ts` を `.js` に書き換える

`strict` が特に効くのは、`null` や `undefined` の可能性を見落とす場面です。

```ts
const tools = ["vite", "eslint"];
const found = tools.find((t) => t.startsWith("v"));  // string | undefined
// found.toUpperCase();   // エラー: 'found' is possibly 'undefined'.
console.log(found?.toUpperCase() ?? "なし");          // VITE
```

### 練習問題

配列の要素をキー関数でグループ分けする関数 `groupBy(items, getKey)` を、ジェネリクスを使って書いてみましょう。戻り値のキーは `getKey` が返す型（例: `"ts" | "rust" | "go"`）になるようにします。

<details>
<summary>解答例</summary>

```ts
function groupBy<T, K extends PropertyKey>(
  items: readonly T[],
  getKey: (item: T) => K,
): Partial<Record<K, T[]>> {
  const result: Partial<Record<K, T[]>> = {};
  for (const item of items) {
    const key = getKey(item);
    (result[key] ??= []).push(item);
  }
  return result;
}

interface Tool {
  name: string;
  lang: "ts" | "rust" | "go";
}

const tools: Tool[] = [
  { name: "vite", lang: "ts" },
  { name: "biome", lang: "rust" },
  { name: "esbuild", lang: "go" },
  { name: "oxc", lang: "rust" },
];

const byLang = groupBy(tools, (t) => t.lang);
console.log(byLang.rust?.map((t) => t.name));  // [ 'biome', 'oxc' ]
// byLang.python;  // エラー: キーは "ts" | "rust" | "go" だけ
```

</details>
