---
intro: WGSL（WebGPU Shading Language）の基本文法を、ブラウザの WebGPU で小さなシェーダーを動かしながら上から順に読めるようにまとめています。シェーダーは単体では動かないので、JavaScript 側でバッファーを用意してシェーダーを起動し、結果を読み戻すところまでのコードも載せています。コードはブラウザの開発者ツールのコンソールや、`<script type="module">` の中にそのまま貼って試せます。
requires: WebGPU に対応したブラウザ（Chrome・Edge 113 以降、Firefox 141 以降、Safari 26 以降）。手元での構文チェックには naga-cli か Dawn の Tint を使う
playground: https://google.github.io/tour-of-wgsl/
resources:
  - { label: WebGPU Fundamentals（日本語訳あり）, url: https://webgpufundamentals.org/webgpu/lessons/ja/webgpu-wgsl.html }
  - { label: WebGPU Shading Language（W3C 仕様）, url: https://www.w3.org/TR/WGSL/ }
  - { label: WebGPU API（MDN 日本語）, url: https://developer.mozilla.org/ja/docs/Web/API/WebGPU_API }
---

### はじめの一歩

WGSL は WebGPU のために作られたシェーダー言語で、Rust に似た構文を持ちます。シェーダーは GPU の上で動くので単体では実行できず、JavaScript（ブラウザ）や Rust の wgpu などのホスト側がデバイスを取得し、バッファーを結び付けてから実行を指示します。

まずは描画を使わない**コンピュートシェーダー**で、配列の各要素を 2 倍にしてみます。

```js
// double.js（<script type="module"> の中か、開発者ツールのコンソールで実行）
const adapter = await navigator.gpu.requestAdapter();   // GPU を選ぶ
const device = await adapter.requestDevice();           // GPU を使うための窓口

const module = device.createShaderModule({
  code: /* wgsl */ `
    @group(0) @binding(0) var<storage, read_write> data: array<f32>;

    @compute @workgroup_size(64)          // 1 ワークグループ 64 スレッド
    fn main(@builtin(global_invocation_id) id: vec3u) {
      if (id.x < arrayLength(&data)) {    // はみ出したスレッドは何もしない
        data[id.x] = data[id.x] * 2.0;
      }
    }
  `,
});

const input = new Float32Array([1, 2, 3, 4]);
// GPU 側のバッファーと、結果を CPU に読み戻すためのバッファーを作る
const buffer = device.createBuffer({
  size: input.byteLength,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST,
});
const readback = device.createBuffer({
  size: input.byteLength,
  usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
});
device.queue.writeBuffer(buffer, 0, input);

const pipeline = device.createComputePipeline({ layout: "auto", compute: { module } });
const bindGroup = device.createBindGroup({           // @group(0) @binding(0) に buffer をつなぐ
  layout: pipeline.getBindGroupLayout(0),
  entries: [{ binding: 0, resource: { buffer } }],
});

const encoder = device.createCommandEncoder();
const pass = encoder.beginComputePass();
pass.setPipeline(pipeline);
pass.setBindGroup(0, bindGroup);
pass.dispatchWorkgroups(1);                          // 64 スレッドのグループを 1 つ起動
pass.end();
encoder.copyBufferToBuffer(buffer, 0, readback, 0, input.byteLength);
device.queue.submit([encoder.finish()]);             // GPU に送って実行

await readback.mapAsync(GPUMapMode.READ);            // 実行が終わるのを待って読む
console.log([...new Float32Array(readback.getMappedRange())]); // [2, 4, 6, 8]
```

すべてのスレッドで `main` が並列に実行され、`global_invocation_id` で自分が何番目かを知ります。WebGPU に対応したブラウザなら、追加のインストールなしで動きます。

### 以降の例で使う補助関数

ここからの例では、上の手順をまとめた関数 `runCompute` を使って、WGSL の結果をコンソールに出します。binding 0 のバッファーに入力を書き込み、実行後の中身を同じ型の配列で返します。

```js
// compute-helper.js（上の device を使う）
async function runCompute(code, input, workgroups = 1) {
  const module = device.createShaderModule({ code });
  const usage = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST;
  const buffer = device.createBuffer({ size: input.byteLength, usage });
  const readback = device.createBuffer({
    size: input.byteLength,
    usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(buffer, 0, input);

  const pipeline = device.createComputePipeline({ layout: "auto", compute: { module } });
  const bindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer } }],
  });
  const encoder = device.createCommandEncoder();
  const pass = encoder.beginComputePass();
  pass.setPipeline(pipeline);
  pass.setBindGroup(0, bindGroup);
  pass.dispatchWorkgroups(workgroups);
  pass.end();
  encoder.copyBufferToBuffer(buffer, 0, readback, 0, input.byteLength);
  device.queue.submit([encoder.finish()]);

  await readback.mapAsync(GPUMapMode.READ);
  const result = [...new input.constructor(readback.getMappedRange())];
  readback.unmap();
  return result;
}
```

手元で WGSL の構文だけを確かめたいときは、wgpu プロジェクトの naga-cli が便利です。

```sh
cargo install naga-cli
naga shader.wgsl                  # 構文と型をチェック（問題がなければ Validation successful）
naga shader.wgsl shader.spv       # SPIR-V に変換（.metal / .hlsl / .comp などの拡張子でも出力できる）
```

### 変数と基本の型

変数は `let`（再代入できない）と `var`（再代入できる）で宣言し、コンパイル時に決まる定数は `const` にします。型は `: f32` のように名前の後ろに書き、省略すると初期値から推論されます。

基本の型は `f32`・`i32`・`u32`・`bool` で、`f16` は拡張機能を有効にしたときだけ使えます。**型が違う値どうしは暗黙に変換されない**ので、`f32(i)` のように型名を関数として呼んで変換します。

```wgsl
// types.wgsl
@group(0) @binding(0) var<storage, read_write> out: array<f32>;

const PI = 3.14159265;            // 型を書かない const は「抽象的な数値」として扱われる

@compute @workgroup_size(1)
fn main() {
  let a = 3;                      // i32（整数リテラルの既定）
  let b = 2.5;                    // f32
  let c = 7u;                     // u32（u を付ける）。i32 は 7i、f32 は 7f とも書ける
  var count: i32 = 0;             // var は再代入できる
  count += 1;

  let sum = f32(a) * b;           // f32 と i32 は混ぜられないので変換する（7.5）
  let truncated = i32(2.9);       // 2（0 方向に切り捨て）
  let bits = c << 2u;             // 28u（シフト量は u32）
  let isBig = sum > 5.0;          // bool
  let half_pi = PI / 2;           // const どうしは型を合わせなくても計算できる

  out[0] = sum;
  out[1] = f32(truncated);
  out[2] = f32(bits);
  out[3] = select(0.0, 1.0, isBig);   // select(偽のとき, 真のとき, 条件)
  out[4] = half_pi;
  out[5] = f32(count);
}
```

```js
console.log(await runCompute(SOURCE, new Float32Array(6)));   // SOURCE は上の types.wgsl の文字列
// [7.5, 2, 28, 1, 1.5707963705062866, 1]
```

`select(f, t, cond)` は C の三項演算子 `cond ? t : f` にあたる組み込み関数で、引数の順番が逆なので注意します。

### ベクトルと行列

ベクトルは `vec2<f32>`・`vec3<i32>` のように書き、よく使う型には `vec3f`・`vec2i`・`vec4u` のような短い別名があります。成分は `xyzw` または `rgba` で読め、複数並べて取り出す書き方を**スウィズル**と呼びます。行列は列優先で、`*` 演算子がそのまま行列の積になります。

```wgsl
// vectors.wgsl
@group(0) @binding(0) var<storage, read_write> out: array<f32>;

@compute @workgroup_size(1)
fn main() {
  let color = vec3f(1.0, 0.5, 0.25);
  var v = vec4f(color, 1.0);          // 小さいベクトルとスカラーを組み合わせる
  let gray = vec3f(0.5);              // 引数 1 つで全成分が同じ値になる
  let bgr = v.bgr;                    // (0.25, 0.5, 1.0) 並べ替え
  v.x = 0.0;                          // 1 成分ずつ書き込める（v.xy = ... は後述の言語拡張が必要）

  let prod = color * vec3f(2.0, 1.0, 0.0);   // ベクトル同士は成分ごとの掛け算
  let d = dot(color, gray);                  // 内積 0.875

  let m = mat2x2f(1.0, 2.0,   // 1 列目
                  3.0, 4.0);  // 2 列目
  let p = vec2f(1.0, 1.0);
  let mv = m * p;             // 行列 × 列ベクトル（4, 6）
  let vm = p * m;             // 行ベクトル × 行列（3, 7）

  out[0] = bgr.x;  out[1] = prod.x;  out[2] = d;
  out[3] = mv.x;   out[4] = mv.y;    out[5] = vm.x;  out[6] = vm.y;
  out[7] = m[1].y;            // m[1] は 2 列目（3, 4）なので 4
}
```

```js
console.log(await runCompute(SOURCE, new Float32Array(8)));
// [0.25, 2, 0.875, 4, 6, 3, 7, 4]
```

成分ごとの比較（`a < b`）は `vec3<bool>` を返し、`all()`・`any()` でまとめて判定します。

### 制御フロー

`if`・`switch`・`for`・`while`・`loop` があります。条件の括弧は省略できますが、本体の `{ }` は 1 行でも省略できません。`switch` は次の `case` に流れ落ちず、`case 1, 2` のように複数の値をまとめられます。

```wgsl
// control.wgsl
@group(0) @binding(0) var<storage, read_write> out: array<i32>;

@compute @workgroup_size(1)
fn main() {
  var total = 0;
  for (var i = 0; i < 10; i++) {      // i++ は文として書ける
    if i % 2 == 0 {                   // 条件の () は省略できる
      continue;
    }
    total += i;                       // 1 + 3 + 5 + 7 + 9
  }
  out[0] = total;

  var kind = 0;
  switch total {
    case 0: { kind = 1; }
    case 25, 50: { kind = 2; }        // 複数の値をまとめられる。フォールスルーはしない
    default: { kind = 3; }
  }
  out[1] = kind;

  var n = 27;
  var steps = 0;
  while n != 1 {                      // コラッツの手順を数える
    n = select(n / 2, 3 * n + 1, n % 2 == 1);
    steps++;
  }
  out[2] = steps;

  var j = 0;
  loop {                              // 無限ループ。continuing の中で終了条件を書く
    j += 3;
    continuing {
      break if j >= 10;
    }
  }
  out[3] = j;
}
```

```js
console.log(await runCompute(SOURCE, new Int32Array(4)));   // [25, 2, 111, 12]
```

GPU は近くのスレッドをまとめて同じ命令で動かすので、スレッドごとに分岐の行き先が分かれると遅くなります。単純な場合分けは `select`・`clamp`・`step`・`mix` で書くと分岐がなくなります。

### 関数とポインター

関数は `fn 名前(引数: 型) -> 戻り値の型` で定義します。**オーバーロードと再帰呼び出しはできません**。引数は値渡しなので、呼び出し元の変数を書き換えたいときはポインター（`ptr<function, T>`）を渡し、`&` でアドレスを取って `*` で読み書きします。

```wgsl
// functions.wgsl
@group(0) @binding(0) var<storage, read_write> out: array<f32>;

fn sdCircle(p: vec2f, r: f32) -> f32 {
  return length(p) - r;               // 円の内側で負になる距離
}

struct Polar {
  radius: f32,
  angle: f32,
}

fn toPolar(p: vec2f) -> Polar {       // 複数の値は構造体で返す
  return Polar(length(p), atan2(p.y, p.x));
}

fn clampInPlace(c: ptr<function, vec3f>) {
  *c = clamp(*c, vec3f(0.0), vec3f(1.0));   // ポインターの先を書き換える
}

@compute @workgroup_size(1)
fn main() {
  let polar = toPolar(vec2f(0.0, 2.0));
  var color = vec3f(1.5, -0.5, 0.25);
  clampInPlace(&color);               // & でアドレスを渡す

  out[0] = sdCircle(vec2f(3.0, 4.0), 1.0);   // 4
  out[1] = polar.radius;                     // 2
  out[2] = polar.angle;                      // π/2
  out[3] = color.x + color.y + color.z;      // 1 + 0 + 0.25
}
```

```js
console.log(await runCompute(SOURCE, new Float32Array(4)));
// [4, 2, 1.5707963705062866, 1.25]
```

### 配列と構造体

固定長の配列は `array<f32, 4>`、長さが実行時に決まる配列は `array<f32>` と書きます（後者は storage バッファーの中だけで使え、長さは `arrayLength` で取ります）。構造体のメンバーは `,` で区切り、型名を関数のように呼んで値を作ります。

```wgsl
// structs.wgsl
struct Particle {
  pos: vec2f,
  vel: vec2f,
}

@group(0) @binding(0) var<storage, read_write> particles: array<Particle>;

const GRAVITY = vec2f(0.0, -9.8);

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x;
  if i >= arrayLength(&particles) {
    return;
  }
  var p = particles[i];               // 構造体はコピーされる
  let dt = 0.5;
  p.vel += GRAVITY * dt;
  p.pos += p.vel * dt;
  particles[i] = p;                   // 書き戻す

  let weights = array<f32, 3>(0.25, 0.5, 0.25);   // 固定長配列
  var local: array<i32, 4>;                       // var は 0 で初期化される
  local[1] = i32(weights[1] * 10.0);
}
```

```js
// Particle は vec2f が 2 つで 16 バイト。pos.x, pos.y, vel.x, vel.y の順に並ぶ
const particles = new Float32Array([0, 10, 1, 0,   5, 0, 0, 4]);
console.log(await runCompute(SOURCE, particles));
// [0.5, 7.550000190734863, 1, -4.900000095367432, 5, -0.4500000476837158, 0, -0.9000000953674316]
```

バッファーの中のメンバーは型ごとの境界に揃えて置かれます。たとえば `vec3f` は 12 バイトですが 16 バイト境界に置かれるので、JavaScript 側の配列にはすき間を空けて詰めます。迷ったら [WebGPU Offset Computer](https://webgpufundamentals.org/webgpu/lessons/resources/wgsl-offset-computer.html) のような計算ツールで確かめます。

### アドレス空間とリソースのバインド

`var` には置き場所（アドレス空間）があり、モジュールの外から受け取るリソースには `@group` と `@binding` で番号を付けます。JavaScript 側ではこの番号に合わせてバインドグループを作ります。

| 宣言 | 置き場所 |
| --- | --- |
| `var x: T`（関数の中） | `function`。そのスレッドだけの変数 |
| `var<private> x: T` | スレッドごとのモジュール変数 |
| `var<workgroup> x: T` | ワークグループで共有するメモリ |
| `var<uniform> x: T` | 読み取り専用の小さな定数バッファー |
| `var<storage, read> x: T` / `var<storage, read_write> x: T` | 大きなバッファー（書き込みもできる） |
| `var t: texture_2d<f32>` / `var s: sampler` | テクスチャとサンプラー |

```wgsl
// scale.wgsl
struct Params {
  scale: f32,
  offset: f32,
}

@group(0) @binding(0) var<storage, read> src: array<f32>;
@group(0) @binding(1) var<storage, read_write> dst: array<f32>;
@group(0) @binding(2) var<uniform> params: Params;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if id.x < arrayLength(&dst) {
    dst[id.x] = src[id.x] * params.scale + params.offset;
  }
}
```

```js
const usage = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST;
const src = device.createBuffer({ size: 16, usage });
const dst = device.createBuffer({ size: 16, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
const params = device.createBuffer({ size: 8, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
device.queue.writeBuffer(src, 0, new Float32Array([1, 2, 3, 4]));
device.queue.writeBuffer(params, 0, new Float32Array([10, 0.5]));   // scale, offset

const pipeline = device.createComputePipeline({
  layout: "auto",
  compute: { module: device.createShaderModule({ code: SOURCE }) },
});
const bindGroup = device.createBindGroup({
  layout: pipeline.getBindGroupLayout(0),
  entries: [                                  // @binding の番号ごとにリソースを渡す
    { binding: 0, resource: { buffer: src } },
    { binding: 1, resource: { buffer: dst } },
    { binding: 2, resource: { buffer: params } },
  ],
});
// あとは「はじめの一歩」と同じく dispatch して dst を読み戻す → [10.5, 20.5, 30.5, 40.5]
```

`layout: "auto"` はシェーダーから自動でレイアウトを作る簡単な方法です。複数のパイプラインで同じバインドグループを使い回すときは、`device.createBindGroupLayout` で明示的にレイアウトを作ります。

### 頂点・フラグメントシェーダー

描画には、頂点の位置を決める `@vertex` 関数と、画素の色を決める `@fragment` 関数を使います。ステージの間で受け渡す値には `@location(N)` を付け、GPU が使う特別な値は `@builtin(...)` で受け取ります。頂点バッファーを使わず、`vertex_index` から三角形の 3 頂点を作る例です。

```wgsl
// triangle.wgsl
struct VertexOut {
  @builtin(position) position: vec4f,   // クリップ空間の位置（必須）
  @location(0) color: vec3f,            // 補間されてフラグメントシェーダーに届く
}

@vertex
fn vs(@builtin(vertex_index) i: u32) -> VertexOut {
  let positions = array(vec2f(0.0, 0.8), vec2f(-0.8, -0.8), vec2f(0.8, -0.8));
  let colors = array(vec3f(1, 0, 0), vec3f(0, 1, 0), vec3f(0, 0, 1));
  var out: VertexOut;
  out.position = vec4f(positions[i], 0.0, 1.0);
  out.color = colors[i];
  return out;
}

@fragment
fn fs(in: VertexOut) -> @location(0) vec4f {   // カラーアタッチメント 0 番に書く色
  return vec4f(in.color, 1.0);
}
```

```js
// <canvas id="c" width="300" height="300"></canvas> に描く
const context = document.getElementById("c").getContext("webgpu");
const format = navigator.gpu.getPreferredCanvasFormat();
context.configure({ device, format });

const module = device.createShaderModule({ code: SOURCE });
const pipeline = device.createRenderPipeline({
  layout: "auto",
  vertex: { module, entryPoint: "vs" },
  fragment: { module, entryPoint: "fs", targets: [{ format }] },
});

const encoder = device.createCommandEncoder();
const pass = encoder.beginRenderPass({
  colorAttachments: [{
    view: context.getCurrentTexture().createView(),
    clearValue: [0.1, 0.1, 0.1, 1],    // 背景色
    loadOp: "clear",
    storeOp: "store",
  }],
});
pass.setPipeline(pipeline);
pass.draw(3);                          // 頂点シェーダーを 3 回呼ぶ
pass.end();
device.queue.submit([encoder.finish()]);   // 頂点ごとの色が混ざった三角形が描かれる
```

頂点バッファーを使う場合は、`@location(0) pos: vec2f` のような引数で受け取り、パイプラインの `vertex.buffers` に `arrayStride` と `attributes`（`shaderLocation`・`offset`・`format`）を指定します。

### テクスチャとサンプラー

テクスチャは `texture_2d<f32>`、サンプラーは `sampler` 型の変数で受け取ります。`textureSample` は UV 座標（0〜1）で補間しながら読み、`textureLoad` は整数の座標で 1 テクセルをそのまま読みます。コンピュートシェーダーからはストレージテクスチャに `textureStore` で書き込めます。

```wgsl
// grayscale.wgsl
@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var dst: texture_storage_2d<rgba8unorm, write>;

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let size = textureDimensions(src);              // vec2u（幅, 高さ）
  if any(id.xy >= size) {
    return;
  }
  let c = textureLoad(src, id.xy, 0);             // ミップレベル 0 の 1 テクセル
  let gray = dot(c.rgb, vec3f(0.299, 0.587, 0.114));
  textureStore(dst, id.xy, vec4f(vec3f(gray), c.a));
}
```

```wgsl
// textured.wgsl（フラグメントシェーダーでの読み方）
@group(0) @binding(0) var tex: texture_2d<f32>;
@group(0) @binding(1) var smp: sampler;

@fragment
fn fs(@location(0) uv: vec2f) -> @location(0) vec4f {
  return textureSample(tex, smp, uv);            // フィルタリングされた色
}
```

```js
// 2×2 の画像（赤・緑・青・白）をテクスチャにする
const texture = device.createTexture({
  size: [2, 2],
  format: "rgba8unorm",
  usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
});
device.queue.writeTexture({ texture },
  new Uint8Array([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 255, 255, 255, 255]),
  { bytesPerRow: 2 * 4 }, [2, 2]);
const sampler = device.createSampler({ magFilter: "linear", minFilter: "linear" });
// バインドグループには { binding: 0, resource: texture.createView() } と
// { binding: 1, resource: sampler } を渡す
```

画像ファイルは `createImageBitmap` で読み込み、`device.queue.copyExternalImageToTexture` でテクスチャに転送します。

### ワークグループとアトミック

`@workgroup_size` で指定した 1 グループのスレッドは、`var<workgroup>` の高速なメモリを共有できます。全員の書き込みを待つには `workgroupBarrier()` を呼びます。複数のスレッドが同じ場所に足し込むときは、`atomic<u32>` 型と `atomicAdd` などのアトミック関数を使います。

```wgsl
// reduce.wgsl
struct Data {
  total: atomic<u32>,                 // 全体の合計（先頭 4 バイト）
  values: array<u32>,                 // 入力
}
@group(0) @binding(0) var<storage, read_write> data: Data;

var<workgroup> partial: array<u32, 64>;   // グループ内で共有する配列

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3u,
        @builtin(local_invocation_index) li: u32) {
  partial[li] = select(0u, data.values[gid.x], gid.x < arrayLength(&data.values));
  workgroupBarrier();                 // 64 スレッド全員が書き終わるまで待つ

  for (var s = 32u; s > 0u; s >>= 1u) {   // 半分ずつ足し合わせる
    if li < s {
      partial[li] += partial[li + s];
    }
    workgroupBarrier();
  }
  if li == 0u {
    atomicAdd(&data.total, partial[0]);   // ほかのグループと衝突しないように足す
  }
}
```

```js
const input = new Uint32Array(257);                  // 先頭は total、残り 256 個が入力
for (let i = 1; i <= 256; i++) input[i] = i;
const [total] = await runCompute(SOURCE, input, 4);  // 64 × 4 グループ
console.log(total);                                  // 32896
```

`workgroupBarrier()` は、ワークグループの全スレッドが同じように通る場所（均一な制御フロー）で呼ぶ必要があります。一部のスレッドしか通らない `if` の中に置くと、コンパイルエラーになります。

### エラーの確認

シェーダーには例外がなく、間違いの多くはシェーダーモジュールやパイプラインを作るときに見つかります。WebGPU はエラーを非同期に報告するので、`getCompilationInfo` でコンパイル結果を、エラースコープでパイプライン作成などの検証エラーを受け取ります。

```js
const bad = device.createShaderModule({
  code: `
@compute @workgroup_size(1)
fn main() {
  let x: f32 = 1;
  let y = x + 1i;
}`,
});
const info = await bad.getCompilationInfo();
for (const m of info.messages) {
  console.log(`${m.lineNum}:${m.linePos} ${m.type}: ${m.message}`);
}
// 5:11 error: no matching overload for 'operator + (f32, i32)'
// （この後に候補の一覧が続く。文面はブラウザによって違う）

device.pushErrorScope("validation");               // この間の検証エラーを集める
device.createComputePipeline({ layout: "auto", compute: { module: bad } });
const error = await device.popErrorScope();
if (error) console.log("パイプラインを作れませんでした");
```

`let x: f32 = 1;` は通ります。型を書かない整数リテラルは「抽象的な数値」で、必要な型に自動で合わせられるからです。一方、型が決まった `f32` と `i32` を足すとエラーになります。

実行時のエラーも例外になりません。整数のゼロ除算は左の値をそのまま返し、配列の範囲外アクセスはどこかの有効な要素に置き換えられるか読み取りが 0 になるなど、GPU を壊さない動作に決められています。

```wgsl
// runtime.wgsl
@group(0) @binding(0) var<storage, read_write> data: array<i32>;

@compute @workgroup_size(1)
fn main() {
  let zero = data[0];                 // 実行時に 0 が入っている
  data[1] = 7 / zero;                 // 例外にならず 7 が入る
  data[2] = 7 % zero;                 // 0 が入る
}
```

```js
console.log(await runCompute(SOURCE, new Int32Array(3)));   // [0, 7, 0]
```

`7 / 0` のように定数どうしのゼロ除算は、コンパイル時にエラーになります。

### override 定数と拡張機能

`override` で宣言した定数は、パイプラインを作るときに JavaScript から値を差し替えられます。ワークグループの大きさや機能の切り替えを、シェーダーのソースを書き換えずに変えられます。

```wgsl
// override.wgsl
override blockSize: u32 = 64;         // 既定値つき
override scale: f32 = 1.0;

@group(0) @binding(0) var<storage, read_write> data: array<f32>;

@compute @workgroup_size(blockSize)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if id.x < arrayLength(&data) {
    data[id.x] *= scale;
  }
}
```

```js
const pipeline = device.createComputePipeline({
  layout: "auto",
  compute: {
    module: device.createShaderModule({ code: SOURCE }),
    constants: { blockSize: 128, scale: 3 },   // override の値を差し替える
  },
});
```

WGSL にはモジュールや `#include` の仕組みがないので、共通の関数は JavaScript でソース文字列をつなげて使い回します。オプションの機能は、ソースの先頭で `enable` を書いて有効にします。たとえば 16 ビット浮動小数点数の `f16` は、アダプターが `shader-f16` に対応していれば使えます。

```wgsl
// f16.wgsl
enable f16;                           // デバイス作成時に "shader-f16" を要求しておく

@group(0) @binding(0) var<storage, read_write> data: array<f16>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if id.x < arrayLength(&data) {
    data[id.x] = data[id.x] * 0.5h;   // h が f16 のリテラル
  }
}
```

```js
if (adapter.features.has("shader-f16")) {
  const device16 = await adapter.requestDevice({ requiredFeatures: ["shader-f16"] });
  // device16 で f16.wgsl を使う
}
console.log([...navigator.gpu.wgslLanguageFeatures]);   // ブラウザが対応する言語拡張の一覧
```

`pointer_composite_access` や `swizzle_assignment`（`v.xy = ...` の書き込み）のような**言語拡張**は、ブラウザが対応していれば宣言なしで使えます。ソースの先頭に `requires swizzle_assignment;` と書いておくと、対応していない環境ではシェーダーの作成時にはっきりエラーになります。

### よく使う組み込み関数

WGSL の組み込み関数はベクトルにも成分ごとに使えます。GLSL や HLSL と名前が少しずつ違うので、移植するときの対応表としても使えます。

| WGSL | 内容 | GLSL / HLSL |
| --- | --- | --- |
| `mix(a, b, t)` | 線形補間 | `mix` / `lerp` |
| `clamp(x, lo, hi)` / `saturate(x)` | 範囲に収める | `clamp` / `saturate` |
| `step(edge, x)` / `smoothstep(e0, e1, x)` | しきい値・なめらかな 0→1 | 同じ |
| `fract(x)` / `floor(x)` / `x % y` | 小数部・切り捨て・剰余 | `fract`・`mod` / `frac`・`fmod` |
| `select(f, t, cond)` | 条件で選ぶ | `cond ? t : f` |
| `dot` / `cross` / `length` / `distance` / `normalize` | ベクトル演算 | 同じ |
| `atan2(y, x)` | 角度 | `atan(y, x)` / `atan2` |
| `inverseSqrt(x)` | 1 / √x | `inversesqrt` / `rsqrt` |
| `textureSample` / `textureLoad` / `textureStore` | テクスチャの読み書き | `texture`・`texelFetch` / `Sample`・`Load` |
| `dpdx` / `dpdy` / `fwidth` | 隣の画素との差（フラグメントのみ） | `dFdx` / `ddx` |
| `pack4x8unorm` / `unpack4x8unorm` | 4 つの 0〜1 の値と u32 の変換 | `packUnorm4x8` |
| `countOneBits` / `firstLeadingBit` / `reverseBits` | ビット演算 | `bitCount` / `countbits` |

```wgsl
// builtins.wgsl
@group(0) @binding(0) var<storage, read_write> out: array<f32>;

@compute @workgroup_size(1)
fn main() {
  let t = 0.25;                                          // f32
  out[0] = mix(10.0, 20.0, t);                           // 12.5
  out[1] = smoothstep(0.0, 1.0, t * 2.0);                // 0.5
  out[2] = fract(3.75f);                                 // 0.75（f を付けて f32 にする）
  out[3] = length(vec2f(3.0, 4.0));                      // 5
  out[4] = f32(countOneBits(0xF0u));                     // 4
  out[5] = unpack4x8unorm(pack4x8unorm(vec4f(1.0, 0.5, 0.0, 0.0))).y;   // 0.5 に近い値
}
```

```js
console.log(await runCompute(SOURCE, new Float32Array(6)));
// [12.5, 0.5, 0.75, 5, 4, 0.501960813999176]
```

`pack4x8unorm` は 0〜1 の値を 8 ビット（0〜255）に丸めて詰めるので、`0.5` は 128 / 255 になります。

### 練習問題

`array<u32>` の各要素を 2 乗して書き戻し、同時に 2 乗した値の合計をバッファーの先頭（`atomic<u32>`）に足し込むコンピュートシェーダーを書いてみましょう。「ワークグループとアトミック」と同じく、先頭 4 バイトが合計、残りが入力の構造体を使い、`runCompute` で `[0, 1, 2, 3, 4]`（先頭は合計用の 0）を渡して確かめます。

<details>
<summary>解答例</summary>

```wgsl
// squares.wgsl
struct Data {
  total: atomic<u32>,
  values: array<u32>,
}
@group(0) @binding(0) var<storage, read_write> data: Data;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x;
  if i >= arrayLength(&data.values) {
    return;
  }
  let sq = data.values[i] * data.values[i];
  data.values[i] = sq;
  atomicAdd(&data.total, sq);         // 全スレッドの 2 乗を合計する
}
```

```js
console.log(await runCompute(SOURCE, new Uint32Array([0, 1, 2, 3, 4])));
// [30, 1, 4, 9, 16]
```

</details>
