---
can:
  - { text: サーバーに送らずに、ブラウザの GPU で文章や画像の近さを計算できる, see: 文章の近さを GPU で調べる検索 }
  - { text: 画像の全画素を毎フレーム何度も計算し直す、動く模様や流れの表現を作れる, see: 模様が育つ反応拡散のページ }
  - { text: Three.js の画面に、数万個の粒を GPU だけで動かす処理を足せる, see: Three.js の TSL に WGSL を差し込む }
  - { text: ブラウザで動かしたシェーダーを、Rust で書いたコマンドやアプリでも使える, see: Rust の wgpu でブラウザの外へ出す }
  - { text: 桁あふれや表の間違いを、GPU で動かす前に見つけられる, see: const と const_assert で先に検算する }
note: コメントの結果は、基礎文法の「以降の例で使う補助関数」にある `runCompute(コード, 入力の配列)` で実行したものです。エラーの文面は Chrome のものです。
checked: Chrome 159（Tint と SwiftShader）の WebGPU で実行し、絵も確認。naga 31 で構文を検査。Three.js r188、TypeScript 7.1。Rust の例は wgpu 31 と Mesa lavapipe（CPU の Vulkan）で実行。実際の GPU、Firefox、Safari では動かしていない
---

## この言語ならではの書き方

### ポインターの型に置き場所が書いてある

> GPU のどのメモリを指すかまで型で区別し、バッファーの一部だけを関数に渡して書き換える。

`storage` や `workgroup` のポインターを引数に取るには、`unrestricted_pointer_parameters` という言語拡張が要ります。Chrome 159 では使えますが、Firefox と Rust の wgpu が使うコンパイラ naga（31 で確認）はまだ対応していません。

```wgsl
struct Slot { count: u32, total: u32 }
@group(0) @binding(0) var<storage, read_write> slots: array<Slot>;

fn record(slot: ptr<storage, Slot, read_write>, value: u32) {
  slot.count += 1;                              // (*slot).count の短い書き方
  slot.total += value;
}

fn largest(all: ptr<storage, array<Slot>, read_write>) -> u32 {
  var best = 0u;
  for (var i = 1u; i < arrayLength(all); i++) {
    if all[i].total > all[best].total { best = i; }
  }
  return best;
}

@compute @workgroup_size(1)
fn main() {
  record(&slots[1], 2);
  let last = &slots[arrayLength(&slots) - 1];   // 指す先に名前を付ける
  record(last, 4);
  let before = slots[1];                        // & がなければ、その時点のコピー
  record(&slots[1], 5);
  slots[0] = Slot(largest(&slots), before.total);
}
// await runCompute(SOURCE, new Uint32Array(6)) → [1, 2, 2, 7, 1, 4]
```

`ptr<storage, …>` を受け取る関数に、関数の中の変数（`function`）のポインターは渡せません。置き場所が違うと GPU の命令が変わるので、同じ処理でも関数を 2 つ書きます。

同じ変数を指すポインターを 2 つ渡し、片方でも書き込むと、エラーになります。番号が違っていても、元の変数が同じなら認められません。

```wgsl
fn swap(a: ptr<storage, Slot, read_write>, b: ptr<storage, Slot, read_write>) {
  let old = *a;
  *a = *b;
  *b = old;
}
// swap(&slots[0], &slots[2]) → error: invalid aliased pointer argument
```

入れ替えのような処理では、`fn swap(i: u32, j: u32)` と番号を渡し、関数の中で `slots[i]` を読み書きします。この書き方なら naga でも通ります。

### 足並みのそろわない読み方は通らない

> 画素ごとに分かれる `if` の中でテクスチャを読むと、動かす前に止められる理由。

```wgsl
@group(0) @binding(0) var photo: texture_2d<f32>;
@group(0) @binding(1) var smp: sampler;

@fragment
fn fs(@location(0) uv: vec2f) -> @location(0) vec4f {
  if uv.x > 0.5 {
    return textureSample(photo, smp, uv);
  }
  return vec4f(0);
}
```

```text
7:12 error: 'textureSample' must only be called from uniform control flow
6:3 info: control flow depends on possibly non-uniform value
6:6 info: user-defined input 'uv' of 'fs' may be non-uniform
```

`textureSample` は、隣の画素と座標を見比べて、読む画像の縮小の段を決めます。隣の画素が `if` の反対側に進むと、比べる相手がいません。GLSL ではそのまま動いて境目の色が不定になりますが、WGSL はコンパイラが「全員が必ず通る場所か」を値の出どころまでたどって調べます。

直し方は 2 つあります。分岐の前に読んでおくか、縮小の段を自分で指定します。

```wgsl
@group(0) @binding(0) var photo: texture_2d<f32>;
@group(0) @binding(1) var smp: sampler;

@fragment
fn fs(@location(0) uv: vec2f) -> @location(0) vec4f {
  let color = textureSample(photo, smp, uv);          // 全員が読んでから
  if uv.x > 0.5 {
    return color;                                     // 使うかどうかを分ける
  }
  return textureSampleLevel(photo, smp, uv * 0.1, 3); // 段が決まっていれば分岐の中でもよい
}
```

`uniform` バッファーの値だけで決まる `if` なら、全画素が同じ側へ進むので通ります。`storage` の `read_write` から読んだ値は、途中でほかのスレッドが書き換えるかもしれないため、そろっているとはみなされません。この検査は仕様で決まっていますが、naga 31 は上の間違いを通しました。Rust の wgpu 向けに書くときも、一度 Chrome で確かめます。

### const と const_assert で先に検算する

> 重みの表や上限の値をコンパイル時に計算させ、間違っていれば動く前に止める。

```wgsl
const SIGMA = 1.2;
const G1 = exp(-1 / (2 * SIGMA * SIGMA));          // exp や sin も、先に計算される
const G2 = exp(-4 / (2 * SIGMA * SIGMA));
const TOTAL = 1 + 2 * (G1 + G2);
const WEIGHTS = array<f32, 3>(1 / TOTAL, G1 / TOTAL, G2 / TOTAL);   // ぼかしの重み
const_assert abs(WEIGHTS[0] + 2 * (WEIGHTS[1] + WEIGHTS[2]) - 1) < 1e-6;

const LIMIT = 3 * 1024 * 1024 * 1024;              // i32 に入らない大きさでも計算できる
const HALF = 1 / 2;                                // 整数どうしなので 0

@group(0) @binding(0) var<storage, read_write> out: array<f32>;

@compute @workgroup_size(1)
fn main() {
  for (var i = 0; i < 3; i++) { out[i] = WEIGHTS[i]; }
  out[3] = f32(LIMIT / 1024 / 1024);
  out[4] = HALF;
}
// [0.34340646862983704, 0.24266760051250458, 0.0856291651725769, 3072, 0]
```

型を書かない `const` の数は、64 ビットの精度を持つ「抽象的な数値」のまま計算され、使うときに初めて `f32` や `u32` になります。途中で `f32` に丸められないので、手で計算した表を貼るより誤差が小さくなります。

型が決まる場所に入らない値を渡すと、桁あふれではなくエラーになります。定数の範囲外の添字やゼロ除算も同じです。

```text
const B: i32 = LIMIT;        → error: value 3221225472 cannot be represented as 'i32'
const X = array(1, 2, 3)[5]; → error: index 5 out of bounds [0..2]
const_assert SIGMA > 2;      → error: const assertion failed
```

`HALF` のように、小数のつもりの式を整数だけで書いた場合は止まりません。`1.0 / 2` とどちらかを小数にします。自分で書いた `fn` は `const` の中では呼べず、使えるのは組み込み関数だけです。

### 更新の頻度で @group を分ける

> 画面全体、素材、物ごとの値を別の組にして、描画のたびに変わる分だけをつなぎ替える。

```wgsl
struct Frame { time: f32, zoom: f32 }
@group(0) @binding(0) var<uniform> frame: Frame;     // 1 フレームに 1 回
@group(1) @binding(0) var<uniform> color: vec4f;     // 素材ごと
@group(2) @binding(0) var<uniform> center: vec2f;    // 物ごと

@vertex
fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  let corner = vec2f(vec2u(i & 1, i >> 1)) - 0.5;    // 0〜3 番 → 四角形の隅
  return vec4f((center + corner * 0.3) * frame.zoom, 0, 1);
}

@fragment
fn fs() -> @location(0) vec4f {
  return color;
}
```

```js
// pipeline は layout: "auto"、primitive: { topology: "triangle-strip" } で作る
function group(index, values) {
  const data = new Float32Array(values);
  const usage = GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST;
  const buffer = device.createBuffer({ size: data.byteLength, usage });
  device.queue.writeBuffer(buffer, 0, data);
  const layout = pipeline.getBindGroupLayout(index);
  return device.createBindGroup({ layout, entries: [{ binding: 0, resource: { buffer } }] });
}
const frame = group(0, [0, 1.2]);
const materials = [
  { color: group(1, [0.9, 0.3, 0.3, 1]), objects: [group(2, [-0.6, 0]), group(2, [-0.2, 0])] },
  { color: group(1, [0.2, 0.5, 0.9, 1]), objects: [group(2, [0.2, 0]), group(2, [0.6, 0])] },
];

// 描画パスの中: 赤 2 つ、青 2 つの四角が並ぶ
pass.setBindGroup(0, frame);
for (const { color, objects } of materials) {
  pass.setBindGroup(1, color);
  for (const object of objects) {
    pass.setBindGroup(2, object);
    pass.draw(4);
  }
}
```

WebGPU では、リソースを 1 つずつではなく組（バインドグループ）でつなぎます。つないだ組は次に替えるまで残ります。上の例では、4 つの四角を描く間に `frame` は 1 回、`color` は 2 回しかつないでいません。使える組は、既定で 4 つまでです。

`layout: "auto"` は、シェーダーが実際に使った変数だけでレイアウトを作ります。色の確認のために `return vec4f(1, 0, 0, 1);` と書き換えると、使われなくなった `color` が消え、JavaScript の側が次のエラーになります。

```text
In entries[0], binding index 0 not present in the bind group layout.
```

一時的に使わないだけなら `_ = color;` と 1 行書きます。値を捨てる代入ですが、使ったとみなされてレイアウトに残ります。

## 一歩進んだ記法

### override から配列の長さを決める

> 処理する区画の広さをパイプラインごとに変え、メモリの量も連動させる。

`override` どうしの計算でワークグループの大きさや `var<workgroup>` の配列の長さを決められます。8×8 の画像を `TILE` 四方の区画に分け、区画ごとに最大値を求める例です。

```wgsl
override TILE: u32;                        // 既定値なし。必ず外から渡す
override CELLS = TILE * TILE;              // 渡された値から計算する
@id(7) override DARKEST = false;           // 番号で渡すこともできる

struct Data { image: array<f32, 64>, tiles: array<f32> }
@group(0) @binding(0) var<storage, read_write> data: Data;
var<workgroup> tile: array<f32, CELLS>;    // 長さもパイプラインごとに変わる

@compute @workgroup_size(TILE, TILE)
fn main(@builtin(global_invocation_id) id: vec3u, @builtin(workgroup_id) group: vec3u,
        @builtin(local_invocation_index) i: u32) {
  tile[i] = data.image[id.y * 8 + id.x];
  workgroupBarrier();
  if i == 0 {
    var found = tile[0];
    for (var k = 1u; k < CELLS; k++) {
      found = select(max(found, tile[k]), min(found, tile[k]), DARKEST);
    }
    data.tiles[group.y * (8 / TILE) + group.x] = found;
  }
}
```

```js
const module = device.createShaderModule({ code });
const make = (constants) =>
  device.createComputePipeline({ layout: "auto", compute: { module, constants } });

const bright = make({ TILE: 4 });          // 画像が 0〜63 の連番なら [27, 31, 59, 63]
const dark = make({ TILE: 8, 7: true });   // 区画は 1 つだけになり [0]
```

`const` はソースを読んだ時点で決まり、`override` はパイプラインを作る時点で決まります。同じ `module` から設定違いのパイプラインを何本でも作れるので、`#define` を差し替えてソースを何度もコンパイルする必要がありません。長さが `override` で決まる配列を置けるのは `var<workgroup>` だけです。

値の確認もパイプラインを作るときに行われます。`@id(7)` を付けた定数は、名前では渡せません。

```text
make({})                      There are uninitialized pipeline overridable constants, their identifiers:[TILE]
make({ TILE: 32 })            The total number of workgroup invocations (1024) exceeds the maximum allowed (256).
make({ TILE: 4, DARKEST: 1 }) Pipeline overridable constant ""DARKEST"" not found in [ShaderModule (unlabeled)].
```

### 小数をアトミックに足し込む

> 整数しか扱えないアトミック変数で、多数のスレッドの `f32` を取りこぼさずに合計する。

`atomic<f32>` という型はありません。`bitcast` でビットの並びを `u32` と読み替え、「さっき見た値のままなら書き換える」という命令を、成功するまで繰り返します。1000 件の雨量を 4 つの地域に分けて合計する例です。

```wgsl
struct Data { totals: array<atomic<u32>, 4>, mm: array<f32> }
@group(0) @binding(0) var<storage, read_write> data: Data;

fn add(region: u32, value: f32) {
  let cell = &data.totals[region];           // 足し込む先を指すポインター
  var old = atomicLoad(cell);
  loop {
    let sum = bitcast<u32>(bitcast<f32>(old) + value);
    let result = atomicCompareExchangeWeak(cell, old, sum);
    if result.exchanged { break; }
    old = result.old_value;                  // 先に書かれていた。その値で計算し直す
  }
}

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if id.x < arrayLength(&data.mm) {
    add(id.x % 4, data.mm[id.x]);
  }
}
```

```js
const input = new Float32Array(4 + 1000).map((_, i) => (i < 4 ? 0 : (i % 4 + 1) * 0.25));
console.log((await runCompute(SOURCE, input, 16)).slice(0, 4));  // [62.5, 125, 187.5, 250]
```

`totals` を `array<f32, 4>` にして `+=` で足すと、エラーは出ず、`[56.25, 112.5, 168, 222]` のように足りない結果になりました。正しい値になる回もあり、実行のたびに変わります。読んでから書くまでの間に、ほかのスレッドの足し算が消えるからです。

`Weak` は、値が同じでも失敗することがあるという意味です。`old_value` が `old` と等しいかではなく、`exchanged` で判定します。同じ場所に集中するほどやり直しが増えるので、件数が多ければ、ワークグループの中で先に合計してから足します。範囲が決まっている値なら、1000 倍して整数にし、`atomicAdd` で足せば、やり直しそのものが要りません。

### そろったらグループ全員で抜ける

> 何回で終わるか分からない繰り返しを、64 スレッドの足並みを崩さずに途中で打ち切る。

隣どうしを比べて入れ替える並べ替えを、64 スレッドで同時に行う例です。入れ替えが 1 つも起きなければ、全員が同じ周で抜けます。

```wgsl
@group(0) @binding(0) var<storage, read_write> data: array<u32>;   // 64 個 + 周回数
var<workgroup> cell: array<u32, 64>;
var<workgroup> swapped: atomic<u32>;

@compute @workgroup_size(64)
fn main(@builtin(local_invocation_index) i: u32) {
  cell[i] = data[i];
  var rounds = 0u;
  loop {
    for (var odd = 0u; odd < 2; odd++) {            // 偶数番の組、奇数番の組の順
      workgroupBarrier();
      if i % 2 == odd && i < 63 && cell[i] > cell[i + 1] {
        let small = cell[i + 1];
        cell[i + 1] = cell[i];
        cell[i] = small;
        atomicStore(&swapped, 1);
      }
    }
    rounds++;
    if workgroupUniformLoad(&swapped) == 0 { break; }   // 全員が同じ値を受け取る
    atomicStore(&swapped, 0);
  }
  data[i] = cell[i];
  if i == 0 { data[64] = rounds; }
}
// 隣どうしが入れ替わっただけの列 → 2 周、逆順の列 → 33 周
```

`workgroupUniformLoad` は、全員がそろうのを待ってから 1 つの値を読み、全員に同じ値を配ります。戻り値は「そろっている」とコンパイラに認められるので、ループの先に `workgroupBarrier()` があってもかまいません。

`atomicLoad(&swapped)` で判定すると、抜けるスレッドと残るスレッドに分かれる可能性があるとみなされます。残った側はバリアで永久に待つことになるため、コンパイルの時点で止められます。

```text
error: 'workgroupBarrier' must only be called from uniform control flow
info: control flow depends on possibly non-uniform value
info: return value of 'atomicLoad' may be non-uniform
```

## 小さな実装例

### 文章の近さを GPU で調べる検索

> 文章を数の並びに直し、入力のたびに全件との近さをブラウザの中で計算する。

入力した文に近い説明文を、上から 3 件表示するページです。`search.wgsl` と `index.html` を同じフォルダーに置きます。

```wgsl
const ROW = 64;                                              // 1 件 = vec4f 64 個 = 256 次元

@group(0) @binding(0) var<storage, read> vectors: array<vec4f>;
@group(0) @binding(1) var<storage, read> query: array<vec4f, ROW>;
@group(0) @binding(2) var<storage, read_write> scores: array<f32>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if id.x >= arrayLength(&scores) { return; }
  var sum = 0.0;
  for (var i = 0u; i < ROW; i++) {
    sum += dot(vectors[id.x * ROW + i], query[i]);           // 4 次元ずつ掛けて足す
  }
  scores[id.x] = sum;
}
```

```html
<!doctype html>
<meta charset="utf-8">
<input id="q" placeholder="やりたいこと"> <pre id="out"></pre>
<script type="module">
  const docs = [
    "画面の部品を組み合わせて Web ページを作るライブラリ", "表形式のデータを SQL で調べるデータベース",
    "ブラウザを自動で操作して画面をテストするツール", "コンテナを何台ものサーバーに配置して動かす仕組み",
    "ソースコードの変更の履歴を記録するツール", "文章や画像を理解する機械学習のモデルを動かすライブラリ",
  ];
  function embed(text) {                       // 2 文字ずつの並びを 256 個の箱に数える
    const v = new Float32Array(256);
    for (let i = 0; i + 1 < text.length; i++) {
      v[(text.charCodeAt(i) * 31 + text.charCodeAt(i + 1)) % 256] += 1;
    }
    return v.map((x) => x / (Math.hypot(...v) || 1));       // 長さを 1 にそろえる
  }

  const device = await (await navigator.gpu.requestAdapter()).requestDevice();
  const { STORAGE, COPY_DST, COPY_SRC, MAP_READ } = GPUBufferUsage;
  const buffer = (size, usage) => device.createBuffer({ size, usage });
  const vectors = buffer(docs.length * 1024, STORAGE | COPY_DST);
  const query = buffer(1024, STORAGE | COPY_DST);
  const scores = buffer(docs.length * 4, STORAGE | COPY_SRC);
  docs.forEach((text, i) => device.queue.writeBuffer(vectors, i * 1024, embed(text)));

  const code = await (await fetch("search.wgsl")).text();
  const module = device.createShaderModule({ code });
  const pipeline = device.createComputePipeline({ layout: "auto", compute: { module } });
  const group = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [vectors, query, scores].map((buffer, i) => ({ binding: i, resource: { buffer } })),
  });
</script>
```

続けて、`</script>` の前に、入力のたびに計算して表示する部分を書きます。

```js
document.getElementById("q").oninput = async (event) => {
  device.queue.writeBuffer(query, 0, embed(event.target.value));
  const result = buffer(scores.size, MAP_READ | COPY_DST);
  const encoder = device.createCommandEncoder();
  const pass = encoder.beginComputePass();
  pass.setPipeline(pipeline);
  pass.setBindGroup(0, group);
  pass.dispatchWorkgroups(Math.ceil(docs.length / 64));
  pass.end();
  encoder.copyBufferToBuffer(scores, 0, result, 0, scores.size);
  device.queue.submit([encoder.finish()]);

  await result.mapAsync(GPUMapMode.READ);
  const list = [...new Float32Array(result.getMappedRange())].map((s, i) => [s, docs[i]]);
  list.sort((a, b) => b[0] - a[0]);
  document.getElementById("out").textContent =
    list.slice(0, 3).map(([s, text]) => `${s.toFixed(2)} ${text}`).join("\n");
};
```

`npx serve` などで開き、「画面をテストする」と入力した結果です。

```text
0.62 ブラウザを自動で操作して画面をテストするツール
0.14 画面の部品を組み合わせて Web ページを作るライブラリ
0.08 ソースコードの変更の履歴を記録するツール
```

長さを 1 にそろえた 2 つの並びは、掛けて足すだけで近さになります。1 件ずつが独立しているので、件数が増えても 64 件ずつ並べて計算できます。1 件が 1 KB なので、バッファーの既定の上限（128 MiB）には 131,072 件まで入ります。`embed` を機械学習のモデルの出力に替えれば、同じシェーダーで意味の近さも調べられます。

`array<f32>` ではなく `array<vec4f>` で受けるのは、`dot` で 4 つずつ計算するためです。JavaScript の側は `Float32Array` のまま変わりません。

### 模様が育つ反応拡散のページ

> 全画素を 1 フレームに 16 回計算し直し、サンゴのような模様が伸びていく様子を描く。

えさと模様の 2 つの濃さが、広がりながら反応する計算（Gray-Scott モデル）のページです。`coral.wgsl` と `index.html` を同じフォルダーに置きます。

```wgsl
@group(0) @binding(0) var now: texture_2d<f32>;                              // 読む側
@group(0) @binding(1) var next: texture_storage_2d<rgba16float, write>;      // 書く側
@group(0) @binding(2) var screen: texture_storage_2d<rgba8unorm, write>;     // 画面

@compute @workgroup_size(8, 8)
fn grow(@builtin(global_invocation_id) id: vec3u) {
  let size = vec2i(textureDimensions(now));
  let p = vec2i(id.xy);
  let here = textureLoad(now, p, 0).xy;                    // x: えさの濃さ、y: 模様の濃さ
  var around = vec2f(0);
  for (var y = -1; y <= 1; y++) {
    for (var x = -1; x <= 1; x++) {
      let weight = select(0.05, 0.2, x == 0 || y == 0);    // 斜めは 0.05、縦横は 0.2
      around += weight * textureLoad(now, (p + vec2i(x, y) + size) % size, 0).xy;
    }
  }
  let spread = around - 1.2 * here;                        // 周りの平均との差
  let eaten = here.x * here.y * here.y;                    // 模様がえさを食べて増える
  let grown = here + vec2f(spread.x - eaten + 0.055 * (1 - here.x),
                           spread.y * 0.5 + eaten - (0.055 + 0.062) * here.y);
  textureStore(next, p, vec4f(grown, 0, 1));
}

@compute @workgroup_size(8, 8)
fn paint(@builtin(global_invocation_id) id: vec3u) {
  let y = textureLoad(now, id.xy, 0).y;
  let color = mix(vec3f(0.02, 0.1, 0.2), vec3f(1, 0.75, 0.55), smoothstep(0.05, 0.35, y));
  textureStore(screen, id.xy, vec4f(color, 1));
}
```

```html
<!doctype html>
<canvas id="c" width="384" height="384"></canvas>
<script type="module">
  const N = 384;
  const { TEXTURE_BINDING, STORAGE_BINDING, COPY_DST } = GPUTextureUsage;
  const device = await (await navigator.gpu.requestAdapter()).requestDevice();
  const context = document.getElementById("c").getContext("webgpu");
  context.configure({ device, format: "rgba8unorm", usage: STORAGE_BINDING });

  const module = device.createShaderModule({ code: await (await fetch("coral.wgsl")).text() });
  const [grow, paint] = ["grow", "paint"].map((entryPoint) =>
    device.createComputePipeline({ layout: "auto", compute: { module, entryPoint } }));

  const start = new Float16Array(N * N * 4);
  for (let i = 0; i < N * N; i++) start.set([1, Math.random() < 0.05 ? 1 : 0], i * 4);
  const [a, b] = [0, 1].map(() => {
    const usage = TEXTURE_BINDING | STORAGE_BINDING | COPY_DST;
    const texture = device.createTexture({ size: [N, N], format: "rgba16float", usage });
    device.queue.writeTexture({ texture }, start, { bytesPerRow: N * 8 }, [N, N]);
    return texture.createView();
  });

  requestAnimationFrame(function frame() {
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginComputePass();
    const run = (pipeline, views) => {
      const layout = pipeline.getBindGroupLayout(0);
      const entries = Object.keys(views).map((k) => ({ binding: +k, resource: views[k] }));
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, device.createBindGroup({ layout, entries }));
      pass.dispatchWorkgroups(N / 8, N / 8);
    };
    for (let i = 0; i < 8; i++) {
      run(grow, { 0: a, 1: b });                    // a を読んで b に書く
      run(grow, { 0: b, 1: a });                    // 次は逆向き
    }
    run(paint, { 0: a, 2: context.getCurrentTexture().createView() });
    pass.end();
    device.queue.submit([encoder.finish()]);
    requestAnimationFrame(frame);
  });
</script>
```

`npx serve` などで開くと、紺色の地にまいた点が消えたりつながったりしながら、うす橙色の迷路のような模様になり、画面全体に広がります。0.062 を 0.065 にすると粒と短い棒が散らばり、0.055（2 か所）を 0.039、0.062 を 0.058 にすると穴の並ぶ模様になりました。値によっては、模様が全部消えます。

三角形も頂点シェーダーも使わず、`canvas` を書き込み用のテクスチャとして渡し、計算の結果をそのまま画面に置いています。書き込み用のテクスチャは、`<rgba16float, write>` のように画素の形式と向きを型に書きます。`now` に書こうとしたり `next` を読もうとしたりするとコンパイルエラーになるので、読む側と書く側を取り違えません。

ファイルに入口が 2 つあっても、`layout: "auto"` は `entryPoint` ごとに使う変数だけを見ます。`grow` は 0 番と 1 番、`paint` は 0 番と 2 番だけをつなぎます。

## ライブラリと組み合わせる

### Three.js の TSL に WGSL を差し込む

> バッファーやパイプラインの用意は任せ、点を動かす式だけを WGSL で書く。

```sh
npm install three
npm install -D @types/three @webgpu/types
```

[Three.js](/entries/threejs/) の `WebGPURenderer` では、TSL という [TypeScript](/entries/typescript/) や JavaScript の関数でシェーダーを組み立てます。`wgslFn` を使うと、手持ちの WGSL の関数を部品として混ぜられます。横一列の帯に並べた 2 万個の点を、中心ほど速く回す例です（r188）。

```ts
import * as THREE from "three/webgpu";
import { Fn, deltaTime, hash, instanceIndex, instancedArray, mix, vec3, wgslFn } from "three/tsl";

const COUNT = 20000;
const positions = instancedArray(COUNT, "vec3");        // storage バッファーになる

const place = Fn(() => {                                // 最初は x 軸にそった帯
  const random = (k: number) => hash(instanceIndex.add(COUNT * k)).sub(0.5);
  positions.element(instanceIndex).assign(
    vec3(random(0).mul(4), random(1).mul(0.15), random(2).mul(0.3)));
})().compute(COUNT);

const swirl = wgslFn(`
  fn swirl(p: vec3f, dt: f32) -> vec3f {
    let a = dt / (length(p.xz) + 0.2);                  // 中心に近いほど速く回る
    let turned = mat2x2f(cos(a), sin(a), -sin(a), cos(a)) * p.xz;
    return vec3f(turned.x, p.y, turned.y);
  }`);
const move = Fn(() => {
  const p = positions.element(instanceIndex);
  p.assign(swirl({ p, dt: deltaTime }));                // 引数は名前で渡す
})().compute(COUNT);
```

```ts
const material = new THREE.SpriteNodeMaterial({ depthWrite: false });
material.blending = THREE.AdditiveBlending;
material.positionNode = positions.toAttribute();        // 同じバッファーを頂点側で読む
const distance = positions.toAttribute().length().div(2);
material.colorNode = mix(vec3(1, 0.75, 0.4), vec3(0.25, 0.4, 1), distance);
material.scaleNode = distance.mul(0.01).add(0.01);
const stars = new THREE.Sprite(material);
stars.count = COUNT;
const scene = new THREE.Scene();
scene.add(stars);

const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 20);
camera.position.set(0, 1.8, 2.6);
camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGPURenderer();
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
await renderer.init();
renderer.compute(place);
renderer.setAnimationLoop(() => {
  renderer.compute(move);
  renderer.render(scene, camera);                       // 帯が巻かれて銀河のような渦になる
});
```

`move` から作られた WGSL の本体は次の 2 行でした。`@group` と `@binding` の番号、`Float32Array` の用意、はみ出しの確認は Three.js が書いています。

```wgsl
if ( instanceIndex >= object.nodeUniform2 ) { return; }
nodeUniform0.value[ instanceIndex ] = swirl( nodeUniform0.value[ instanceIndex ], render.nodeUniform1 );
```

`wgslFn` で書いた部分は、WebGPU がない環境へ自動で切り替わる WebGL 2 では動きません。広い環境に届けるなら、`swirl` も `p.xz.length()` のような TSL の式で書くと、GLSL にも変換されます。

### Rust の wgpu でブラウザの外へ出す

> 同じ WGSL を、ブラウザなしで動くコマンドやデスクトップアプリから起動する。

```sh
cargo add wgpu pollster bytemuck --features bytemuck/derive
```

東京から各都市までの距離を GPU で計算するコマンドです。`src/distance.wgsl` と `src/main.rs` に分けます。

```wgsl
struct Place { lat: f32, lon: f32 }                       // 度
@group(0) @binding(0) var<storage, read> places: array<Place>;
@group(0) @binding(1) var<storage, read_write> km: array<f32>;
override FROM_LAT: f32;
override FROM_LON: f32;

fn unit(p: Place) -> vec3f {                              // 地球の中心から見た向き
  let lat = radians(p.lat);
  let lon = radians(p.lon);
  return vec3f(cos(lat) * cos(lon), cos(lat) * sin(lon), sin(lat));
}

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if id.x >= arrayLength(&places) { return; }
  let here = unit(Place(FROM_LAT, FROM_LON));
  let there = unit(places[id.x]);
  km[id.x] = 6371 * atan2(length(cross(here, there)), dot(here, there));   // 向きの差の角度
}
```

```rust
use wgpu::util::DeviceExt;

#[repr(C)] // WGSL の struct Place と同じ並びにする
#[derive(Clone, Copy, bytemuck::Pod, bytemuck::Zeroable)]
struct Place { lat: f32, lon: f32 }

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let names = ["大阪", "札幌", "パリ"];
    let places = [(34.69, 135.50), (43.06, 141.35), (48.86, 2.35)]
        .map(|(lat, lon)| Place { lat, lon });

    let instance = wgpu::Instance::default(); // OS に合わせて Vulkan、Metal、DirectX 12 を選ぶ
    let adapter = pollster::block_on(instance.request_adapter(&Default::default()))?;
    let (device, queue) = pollster::block_on(adapter.request_device(&Default::default()))?;
    let module = device.create_shader_module(wgpu::include_wgsl!("distance.wgsl"));
    let pipeline = device.create_compute_pipeline(&wgpu::ComputePipelineDescriptor {
        label: None, layout: None, module: &module, entry_point: None, cache: None,
        compilation_options: wgpu::PipelineCompilationOptions {
            constants: &[("FROM_LAT", 35.68), ("FROM_LON", 139.77)], // 東京
            ..Default::default()
        },
    });
```

`main` の続きです。バッファーを作り、計算して読み戻します。

```rust
    let input = device.create_buffer_init(&wgpu::util::BufferInitDescriptor {
        label: None, contents: bytemuck::cast_slice(&places), usage: wgpu::BufferUsages::STORAGE,
    });
    let make = |usage| device.create_buffer(&wgpu::BufferDescriptor {
        label: None, size: 4 * places.len() as u64, usage, mapped_at_creation: false,
    });
    let km = make(wgpu::BufferUsages::STORAGE | wgpu::BufferUsages::COPY_SRC);
    let result = make(wgpu::BufferUsages::MAP_READ | wgpu::BufferUsages::COPY_DST);
    let group = device.create_bind_group(&wgpu::BindGroupDescriptor {
        label: None, layout: &pipeline.get_bind_group_layout(0),
        entries: &[
            wgpu::BindGroupEntry { binding: 0, resource: input.as_entire_binding() },
            wgpu::BindGroupEntry { binding: 1, resource: km.as_entire_binding() },
        ],
    });

    let mut encoder = device.create_command_encoder(&Default::default());
    let mut pass = encoder.begin_compute_pass(&Default::default());
    pass.set_pipeline(&pipeline);
    pass.set_bind_group(0, &group, &[]);
    pass.dispatch_workgroups(places.len().div_ceil(64) as u32, 1, 1);
    drop(pass); // パスを閉じてから次の命令を積む
    encoder.copy_buffer_to_buffer(&km, 0, &result, 0, km.size());
    queue.submit([encoder.finish()]);

    result.map_async(wgpu::MapMode::Read, .., |r| r.unwrap());
    device.poll(wgpu::PollType::wait_indefinitely())?;
    let bytes = result.get_mapped_range(..)?;
    for (name, km) in names.iter().zip(bytemuck::cast_slice::<u8, f32>(&bytes)) {
        println!("{name} {km:.0} km"); // 大阪 403 km、札幌 832 km、パリ 9716 km
    }
    Ok(())
}
```

手順の並びはブラウザの WebGPU と同じで、名前が Rust の書き方に変わるだけです。違うのは待ち方で、`mapAsync` を `await` する代わりに、`device.poll` で GPU の完了を待ちます。

`include_wgsl!` は、ファイルの中身を実行ファイルに埋め込みます。[Rust](/entries/rust/) のコンパイラは WGSL の中身までは調べないので、間違いは起動して `create_shader_module` を呼んだときに分かります。Rust の `[f32; 3]` は 12 バイトおきですが、WGSL の `array<vec3f>` は 16 バイトおきなので、構造体に `vec3f` を入れるときは詰め物の `f32` を足してそろえます。
