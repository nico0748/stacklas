---
can:
  - { text: 3D モデルも画像も使わずに、数式だけで影の付いた立体を描ける, see: 式だけでマグカップを描く }
  - { text: 選んだ写真を、サーバーへ送らずブラウザの中の GPU で加工できる, see: 写真を網点印刷風にするページ }
  - { text: どの大きさで描いても輪郭がぼやけない図形やアイコンを、式で作れる, see: 距離の式を足し引きして形を描く }
  - { text: Three.js の面を、頂点の 1 つずつ、画素の 1 つずつまで自分の式で動かせる, see: Three.js の旗を波打たせる }
  - { text: 画面のないサーバーで、NumPy の配列から陰影の付いた地図を作れる, see: ModernGL で標高データを地図にする }
note: GLSL だけの例は、画面全体を覆う三角形に描き、`uResolution` に画素数を渡して動かします。`link(vs, fs)` は、基礎文法の「はじめの一歩」の手順で 2 つのシェーダーをつなぐ関数です。
checked: Chrome 159（ANGLE と SwiftShader）の WebGL 2 で描画し、絵と数値を確認。glslang 15.1、Three.js r188、ModernGL 5.13（Mesa llvmpipe、OpenGL 4.5）。実際の GPU では動かしていない
---

## この言語ならではの書き方

### 距離の式を足し引きして形を描く

> 図形を「輪郭までの距離」を返す関数にして、`min` と `max` で合体やくり抜きをする。

フラグメントシェーダーには「円を描く」という命令がありません。画素ごとに輪郭までの距離を求め、内側（負の値）なら塗ります。

```glsl
#version 300 es
precision highp float;
uniform vec2 uResolution;
out vec4 outColor;

float box(vec2 p, vec2 b, float r) {      // 角の丸い長方形
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float lock(vec2 p) {
  float body = box(p + vec2(0.0, 0.15), vec2(0.30, 0.23), 0.05);
  float hole = min(length(p + vec2(0.0, 0.11)) - 0.06,             // 合体: 丸か棒の内側
                   box(p + vec2(0.0, 0.19), vec2(0.025, 0.08), 0.0));
  float ring = abs(length(p - vec2(0.0, 0.10)) - 0.19) - 0.045;    // 円周に太さを付ける
  ring = max(ring, 0.08 - p.y);                                    // 重なり: 上側だけ残す
  return min(max(body, -hole), ring);                              // くり抜き: 鍵穴を抜く
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float d = lock(p), px = 1.0 / uResolution.y;                     // px は 1 画素の幅
  vec3 color = vec3(0.95);
  color *= mix(0.65, 1.0, smoothstep(-0.02, 0.08, lock(p + vec2(-0.02, 0.03))));   // 影
  color = mix(vec3(0.15, 0.35, 0.75), color, smoothstep(-px, px, d));              // 中身
  color = mix(vec3(0.05, 0.1, 0.3), color, smoothstep(-px, px, abs(d) - 0.008));   // 輪郭
  outColor = vec4(color, 1.0);   // 紺の輪郭と、ぼけた影の付いた青い南京錠
}
```

距離が分かっているので、`abs(d) - 0.008` で輪郭線に、位置をずらしてなだらかに塗れば影になります。境目を 1 画素分だけ混ぜるため、大きく描いても縁は 1 画素のぼけで済みます。

合体の `min` を次の関数に替えると、つなぎ目が溶けたように丸くなります。画像と違って輪郭の情報が式なので、`k` を時間で動かせば形の変化もそのまま描けます。

```glsl
float smin(float a, float b, float k) {   // k は溶け合う幅
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
```

### 隣の画素との差から面の向きを知る

> 法線や微分の式を用意しなくても、`dFdx` と `dFdy` だけで凹凸に光を当てられる。

```glsl
#version 300 es
precision highp float;
uniform vec2 uResolution;
out vec4 outColor;

float height(vec2 p) {                      // 2 か所から広がる波の高さ
  float a = length(p - vec2(-0.35, 0.1)), b = length(p - vec2(0.3, -0.15));
  return 0.02 * (sin(a * 50.0) * exp(-a * 4.0) + sin(b * 50.0) * exp(-b * 4.0));
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  vec3 pos = vec3(p, height(p));            // この画素に見えている面の位置
  vec3 n = normalize(cross(dFdx(pos), dFdy(pos)));   // 右への変化 × 上への変化
  float light = max(dot(n, normalize(vec3(-0.5, 0.6, 0.5))), 0.0);
  outColor = vec4(vec3(0.15, 0.4, 0.6) * (0.4 + light), 1.0);   // 2 つの波紋が重なる水面
}
```

ほかの画素の変数は読めないはずなのに差が取れるのは、GPU が 2×2 画素を 1 組にして同時に実行し、組の中で引き算するからです。`x * x` の `dFdx` を横 6 画素分読み出すと、2 つずつ同じ値になります。

```text
x * x        0  1  4  9 16 25
dFdx(x * x)  1  1  5  5  9  9
```

`texture()` も同じ差を使い、変化が大きいほど縮小版の画像（ミップマップ）を読みます。そのため `fract` で繰り返した座標を渡すと、0.99 から 0 へ飛ぶところで「急に縮小された」とみなされ、タイルの境目に 2 画素幅の線が出ることがあります。

```glsl
outColor = texture(uTile, fract(vUv));                          // 境目に線が出る
outColor = textureGrad(uTile, fract(vUv), dFdx(vUv), dFdy(vUv));   // 飛ぶ前の差を渡すと消える
```

### 比較の結果で成分ごとに選ぶ mix

> 赤は明るい側の式、青は暗い側の式、というように成分ごとに計算を変える。

ベクトルを `c < 0.5` と比べると、`comparison operator only defined for scalars` というエラーになります。`lessThan` や `greaterThan` で `bvec` を作り、`mix` の 3 番目に渡すと、成分ごとにどちらかを選びます。

```glsl
#version 300 es
precision highp float;
uniform vec2 uResolution;
out vec4 outColor;

vec3 toLinear(vec3 c) {             // 画像の色（sRGB）→ 光の量
  vec3 curve = pow((c + 0.055) / 1.055, vec3(2.4));
  return mix(c / 12.92, curve, greaterThan(c, vec3(0.04045)));
}
vec3 toSrgb(vec3 c) {               // 光の量 → 画像の色
  vec3 curve = 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055;
  return mix(c * 12.92, curve, greaterThan(c, vec3(0.0031308)));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec3 a = vec3(1.0, 0.0, 0.0), b = vec3(0.0, 1.0, 0.0);
  vec3 naive = mix(a, b, uv.x);                                  // 下半分
  vec3 light = toSrgb(mix(toLinear(a), toLinear(b), uv.x));      // 上半分
  outColor = vec4(uv.y > 0.5 ? light : naive, 1.0);
}
// 中央の画素（0〜255）: naive は 128 128 0 の暗い黄土色、light は 188 188 0 の明るい黄色
```

画像の色の数値は光の量に比例していないので、そのまま混ぜたりぼかしたりすると中間が暗くなります。光の量に直してから計算し、最後に戻します。sRGB の変換式は暗い色だけ直線なので、成分ごとの選択が要ります。

`mix(x, y, bvec)` は選ぶだけで、両方の式は計算されます。`?:` は条件が `bool` 1 つのときだけ使えます。

### 頂点データなしで図形を並べる

> バッファーを 1 つも作らずに、番号から座標を計算して 60 本の目盛りを描く。

```glsl
#version 300 es
out vec3 vColor;

void main() {
  bool hour = gl_InstanceID % 5 == 0;                          // 5 本に 1 本は太く長く
  vec2 size = hour ? vec2(0.03, 0.18) : vec2(0.012, 0.08);
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);       // 0〜3 番 → 長方形の四隅
  vec2 p = vec2((corner.x - 0.5) * size.x, 0.9 - corner.y * size.y);

  float a = radians(6.0) * float(gl_InstanceID);
  p = mat2(cos(a), -sin(a), sin(a), cos(a)) * p;               // 時計回りに回す
  vColor = gl_InstanceID == 0 ? vec3(0.9, 0.2, 0.2) : vec3(0.2);
  gl_Position = vec4(p, 0.0, 1.0);
}
```

```js
const program = link(ticks, `#version 300 es
precision mediump float;
in vec3 vColor;
out vec4 outColor;
void main() { outColor = vec4(vColor, 1.0); }`);   // ticks は上の頂点シェーダー
gl.useProgram(program);
gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 60);   // 4 頂点を 60 組。時計の目盛りになる
```

`gl_VertexID` は 1 組の中の頂点の番号、`gl_InstanceID` は何組目かです。頂点シェーダーは「座標を受け取る」のではなく「座標を決める」関数なので、入力がなくても動きます。並び方が式で決まるグラフの棒、粒子、画面全体を覆う三角形に向き、形がばらばらなモデルには頂点バッファーを使います。

Vulkan 用の GLSL では名前が `gl_VertexIndex` と `gl_InstanceIndex` に変わります。`glslangValidator -V` に古い名前を渡すと、次のエラーになります。

```text
'gl_VertexID' : undeclared identifier (Did you mean gl_VertexIndex?)
```

## 一歩進んだ記法

### 1 つの uniform ブロックを分け合う

> カメラや時刻を 1 回書き込むだけで、使っているすべてのプログラムに届ける。

`uniform` の値はプログラムごとに別です。ブロックにすると値がバッファーに移り、同じバッファーを何本ものプログラムから読めます。

```js
const FRAME = `layout(std140) uniform Frame {
  mat4 viewProj;
  vec3 eye;
  float time;
  float weights[3];
  float exposure;
} frame;`;                                  // frame を付けると、使うときは frame.time と書く
const vs = `#version 300 es
${FRAME}
in vec3 aPos;
void main() { gl_Position = frame.viewProj * vec4(aPos, 1.0); }`;
const fs = `#version 300 es
precision highp float;
${FRAME}
out vec4 outColor;
void main() {
  outColor = vec4(frame.eye * frame.weights[1] * frame.exposure, frame.time);
}`;

const programs = [link(vs, fs), link(vs, fs.replace("frame.eye", "vec3(1.0)"))];
const names = ["viewProj", "eye", "time", "weights[0]", "exposure"];
const indices = gl.getUniformIndices(programs[0], names.map((n) => `Frame.${n}`));
const offsets = gl.getActiveUniforms(programs[0], indices, gl.UNIFORM_OFFSET);
console.log(names.map((n, i) => `${n}=${offsets[i]}`).join(" "));
// viewProj=0 eye=64 time=76 weights[0]=80 exposure=128
```

```js
gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, gl.createBuffer());
gl.bufferData(gl.UNIFORM_BUFFER, 144, gl.DYNAMIC_DRAW);
for (const p of programs) gl.uniformBlockBinding(p, gl.getUniformBlockIndex(p, "Frame"), 0);

gl.bufferSubData(gl.UNIFORM_BUFFER, 76, new Float32Array([1.5]));   // time だけ更新。全部に届く
```

`time` は `eye` のすぐ後ろの空き 4 バイトに入りますが、`weights` は要素が 16 バイトおきなので、`float` 3 個で 48 バイトを使います。JavaScript から探すときの名前は、`frame.time` ではなくブロック名の `Frame.time` です。

頂点側とフラグメント側で `precision` が食い違うと、リンクで止まります。頂点側の `float` は既定で `highp` なので、フラグメント側を `mediump` にした場合に起きます。

```text
Precisions of uniform block 'Frame' member 'Frame.viewProj' differ between VERTEX and FRAGMENT shaders.
```

### 頂点シェーダーの結果を読み戻す

> 描く代わりに `out` の値をバッファーへ書き、GPU で粒の動きを計算する。

WebGL 2 にはコンピュートシェーダーがありません。代わりに使うのが、頂点シェーダーの出力を保存する「変換フィードバック」です。

```js
const program = link(`#version 300 es
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec2 aVel;
out vec2 vPos;
out vec2 vVel;
void main() {
  vVel = aVel + vec2(0.0, -10.0) * 0.1;
  vPos = aPos + vVel * 0.1;
  if (vPos.y < 0.0) { vPos.y = 0.0; vVel.y *= -0.5; }   // 床で跳ね返る
}`, `#version 300 es
void main() {}`);
gl.transformFeedbackVaryings(program, ["vPos", "vVel"], gl.INTERLEAVED_ATTRIBS);
gl.linkProgram(program);                       // 保存する変数を決めてから、つなぎ直す
gl.useProgram(program);

const balls = new Float32Array([0, 1, 1, 0,   2, 0.05, 0, 0]);   // x, y, vx, vy が 2 個分
let [from, to] = [gl.createBuffer(), gl.createBuffer()];
for (const buffer of [to, from]) {
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, balls, gl.DYNAMIC_COPY);
}
```

```js
gl.enable(gl.RASTERIZER_DISCARD);              // 画素は塗らない
for (let step = 0; step < 3; step++) {
  gl.bindBuffer(gl.ARRAY_BUFFER, from);
  for (const loc of [0, 1]) {
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 16, loc * 8);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, to);
  gl.beginTransformFeedback(gl.POINTS);
  gl.drawArrays(gl.POINTS, 0, 2);
  gl.endTransformFeedback();
  gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER, 0, balls);
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
  console.log(Array.from(balls, (v) => +v.toFixed(2)).join(" "));
  [from, to] = [to, from];                     // 次は今の結果を入力にする
}
// 0.1 0.9 1 -1 2 0 0 0.5
// 0.2 0.7 1 -2 2 0 0 0.25
// 0.3 0.4 1 -3 2 0 0 0.38
```

同じバッファーを入力と出力に同時には使えないので、2 つを入れ替えながら進めます。表示にはこのバッファーをそのまま頂点として渡すので、`getBufferSubData` は要りません。`print` のない GLSL では、頂点シェーダーの途中の値を数値で確かめる方法にもなります。

### 色と番号を別々の画像に描く

> 1 回の描画で「見える絵」と「どの物か」を同時に残し、クリックされた物を当てる。

`out` を 2 つ宣言し、`layout(location = N)` で出力先の画像を決めます。2 つ目は整数の画像にします。

```js
const program = link(`#version 300 es
flat out uint vId;                           // 整数は補間できないので flat
void main() {                                // 3 列 × 2 行のタイル
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 0.8 + 0.1;
  vec2 cell = vec2(gl_InstanceID % 3, gl_InstanceID / 3);
  vId = uint(gl_InstanceID) + 1u;
  gl_Position = vec4((cell + corner) / vec2(3.0, 2.0) * 2.0 - 1.0, 0.0, 1.0);
}`, `#version 300 es
precision highp float;
flat in uint vId;
layout(location = 0) out vec4 outColor;      // 見える絵
layout(location = 1) out uint outId;         // 物の番号
void main() {
  outColor = vec4(0.5 + 0.5 * cos(vec3(0.0, 2.0, 4.0) + float(vId)), 1.0);
  outId = vId;
}`);
```

```js
const { width: w, height: h } = gl.canvas;                         // 300 × 200
gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
[gl.RGBA8, gl.R32UI].forEach((format, i) => {
  const image = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, image);
  gl.texStorage2D(gl.TEXTURE_2D, 1, format, w, h);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, image, 0);
});
gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
gl.clearBufferfv(gl.COLOR, 0, [1, 1, 1, 1]);
gl.clearBufferuiv(gl.COLOR, 1, [0, 0, 0, 0]);                      // 整数の画像は専用の関数で消す
gl.useProgram(program);
gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 6);

const pick = (x, y) => {
  const id = new Uint32Array(1);
  gl.readBuffer(gl.COLOR_ATTACHMENT1);
  gl.readPixels(x, h - 1 - y, 1, 1, gl.RED_INTEGER, gl.UNSIGNED_INT, id);
  return id[0];
};
console.log(pick(50, 50), pick(250, 150), pick(100, 100));         // 4 3 0（0 は背景）
```

当たり判定の計算を書かなくても、手前にある物の番号が画素単位で取れます。`flat` を忘れると `must use 'flat' interpolation here` というコンパイルエラーになります。

できた絵は `gl.blitFramebuffer` で画面へ写します。先に `gl.readBuffer(gl.COLOR_ATTACHMENT0)` で読み出し元を戻し、`gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null)` で行き先を画面にします。画面側にアンチエイリアスが付いていると `Invalid operation on multisampled framebuffer` で失敗するので、`getContext("webgl2", { antialias: false })` で作ります。

## 小さな実装例

### 式だけでマグカップを描く

> 3D モデルを読み込まずに、画素ごとに光線を進めて、影の付いた立体を描く。

机の上のマグカップを描き、ドラッグで周りを回って見るページです。`mug.frag` と `index.html` の 2 つを同じフォルダーに置きます。

```glsl
#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uAngle;
out vec4 outColor;

float cylinder(vec3 p, float r, float h) {
  vec2 d = vec2(length(p.xz) - r, abs(p.y) - h);
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.03;    // 角を 0.03 丸める
}
float scene(vec3 p) {                                             // 最も近い面までの距離
  float cup = max(cylinder(p, 0.5, 0.6), -cylinder(p - vec3(0.0, 0.15, 0.0), 0.42, 0.6));
  vec2 ring = vec2(length(p.xy - vec2(0.55, 0.0)) - 0.32, p.z);
  float handle = max(length(ring) - 0.07, 0.48 - length(p.xz));   // 中には出さない
  return min(min(cup, handle), p.y + 0.63);                       // 最後は机
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  mat3 turn = mat3(cos(uAngle), 0, sin(uAngle), 0, 1, 0, -sin(uAngle), 0, cos(uAngle));
  vec3 eye = turn * vec3(0.0, 1.8, 3.2);
  vec3 dir = turn * normalize(mat3(1, 0, 0, 0, 0.87, -0.5, 0, 0.5, 0.87) * vec3(uv, -1.6));

  float t = 0.0;                                  // ぶつからない距離だけ進むのを繰り返す
  for (int i = 0; i < 120; i++) t += scene(eye + dir * t);
  vec3 p = eye + dir * t;

  vec2 e = vec2(0.001, 0.0);                      // 距離が増える向き = 面の向き
  vec3 n = normalize(vec3(scene(p + e.xyy), scene(p + e.yxy), scene(p + e.yyx)) - scene(p));
  vec3 sun = normalize(vec3(-0.6, 1.0, 0.5));
  float lit = 1.0;                                // 太陽へ進み、物に近づくほど影を濃く
  for (float s = 0.02; s < 3.0; s += 0.03) lit = min(lit, 12.0 * scene(p + sun * s) / s);

  vec3 color = p.y < -0.62 ? vec3(0.75, 0.6, 0.45) : vec3(0.3, 0.6, 0.65);
  color *= 0.25 + 0.85 * max(dot(n, sun), 0.0) * clamp(lit, 0.0, 1.0);
  outColor = vec4(pow(color, vec3(1.0 / 2.2)), 1.0);
}
```

```html
<!doctype html>
<canvas id="c" width="480" height="480"></canvas>
<script type="module">
  const gl = document.getElementById("c").getContext("webgl2");
  const program = gl.createProgram();
  const sources = {
    VERTEX_SHADER: `#version 300 es
      void main() {                           // 頂点バッファーなしで画面全体を覆う
        vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0;
        gl_Position = vec4(p, 0.0, 1.0);
      }`,
    FRAGMENT_SHADER: await (await fetch("mug.frag")).text(),
  };
  for (const [type, source] of Object.entries(sources)) {
    const shader = gl.createShader(gl[type]);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderInfoLog(shader)) console.error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);

  const at = (name) => gl.getUniformLocation(program, name);
  const draw = (angle) => {
    gl.uniform2f(at("uResolution"), gl.canvas.width, gl.canvas.height);
    gl.uniform1f(at("uAngle"), angle);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  draw(0.6);
  gl.canvas.onpointermove = (event) => event.buttons && draw(event.offsetX / 80);
</script>
```

```sh
python3 -m http.server 8000    # http://localhost:8000 を開く
```

薄い茶色の机に、取っ手と内側の空洞がある青緑のカップが立ち、縁のぼけた影が伸びます。`scene` が返すのは最も近い面までの距離なので、その分だけ進めば何も突き抜けません。これを繰り返すと面のすぐ手前で止まります。この描き方をレイマーチングと呼びます。

`max(a, -b)` のくり抜きや `e.xyy` で軸を選ぶ書き方が、そのまま 3D の部品になります。画素ごとに `scene` を 200 回以上呼ぶので、重さは画面の面積に比例して増えます。

### 写真を網点印刷風にするページ

> 写真を 4 色のインクの点に分け、粗さをつまみで変えながら PNG に保存する。

選んだ写真を、シアン、マゼンタ、イエロー、黒の点の集まりに変えるページです。`halftone.frag` と `index.html` を同じフォルダーに置き、`python3 -m http.server` などで開きます。

```glsl
#version 300 es
precision highp float;
uniform sampler2D uPhoto;
uniform float uCell;                          // 網点の間隔（画素）
out vec4 outColor;

float dots(int ink, float degrees) {          // このインクが乗る画素なら 1
  float a = radians(degrees);
  mat2 turn = mat2(cos(a), sin(a), -sin(a), cos(a));
  vec2 grid = turn * gl_FragCoord.xy / uCell;
  vec2 center = floor(grid) + 0.5;            // いちばん近い網点の中心

  vec2 size = vec2(textureSize(uPhoto, 0));
  vec2 uv = center * turn * uCell / size;     // 右から掛けて逆回転
  vec3 cmy = 1.0 - textureLod(uPhoto, uv, log2(uCell)).rgb;   // 点 1 つ分の平均の色
  float k = pow(min(cmy.r, min(cmy.g, cmy.b)), 2.0);   // 3 色に共通する分の一部は黒で刷る
  vec4 cmyk = vec4(cmy - k, k);

  float radius = 0.75 * sqrt(cmyk[ink]);      // 濃さは面積で表すので平方根
  return 1.0 - smoothstep(-1.0, 1.0, (length(grid - center) - radius) * uCell);
}

void main() {
  vec3 paper = vec3(1.0, 0.99, 0.95);
  paper *= mix(vec3(1.0), vec3(0.0, 0.65, 0.9), dots(0, 15.0));    // シアン
  paper *= mix(vec3(1.0), vec3(0.9, 0.1, 0.5), dots(1, 75.0));     // マゼンタ
  paper *= mix(vec3(1.0), vec3(1.0, 0.9, 0.1), dots(2, 0.0));      // イエロー
  paper *= mix(vec3(1.0), vec3(0.1), dots(3, 45.0));               // 黒
  outColor = vec4(paper, 1.0);
}
```

```html
<!doctype html>
<meta charset="utf-8">
<input type="file" id="file" accept="image/*">
<input type="range" id="cell" min="4" max="24" value="8">
<a id="save" download="halftone.png">PNG で保存</a><br>
<canvas id="c"></canvas>
<script type="module">
  const $ = (id) => document.getElementById(id);
  const gl = $("c").getContext("webgl2", { preserveDrawingBuffer: true });
  const program = gl.createProgram();
  const cover = `#version 300 es
    void main() {
      gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0, 1);
    }`;
  const halftone = await (await fetch("halftone.frag")).text();
  for (const [type, source] of [["VERTEX_SHADER", cover], ["FRAGMENT_SHADER", halftone]]) {
    const shader = gl.createShader(gl[type]);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);

  $("file").onchange = async (event) => {
    const [file] = event.target.files;
    const photo = await createImageBitmap(file, { imageOrientation: "flipY" });
    Object.assign(gl.canvas, { width: photo.width, height: photo.height });
    gl.viewport(0, 0, photo.width, photo.height);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
    gl.generateMipmap(gl.TEXTURE_2D);
    draw();
  };
  const draw = $("cell").oninput = () => {
    gl.uniform1f(gl.getUniformLocation(program, "uCell"), Number($("cell").value));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    $("save").href = gl.canvas.toDataURL();
  };
</script>
```

`ベクトル * 行列` は、行列を転置して左から掛けるのと同じです。回転行列では転置が逆回転になるので、逆行列を作らずに網点の中心を写真の座標へ戻せます。`cmyk[ink]` のように、ベクトルは配列と同じ添字でも読めます。`textureLod` は縮小版の段を番号で指定するので、`floor` で座標が飛んでも選ばれる段が変わりません。

点を画素に置いていくのではなく、画素のほうから「自分はどの点に入るか」を調べています。角度を色ごとに変えるのは印刷と同じ工夫で、点が重なって縞に見えるのを防ぎます。

## ライブラリと組み合わせる

### Three.js の旗を波打たせる

> 行列や頂点の受け渡しは Three.js に任せ、形と色の式だけを GLSL で書く。

```sh
npm install three
```

```js
import * as THREE from "three";

const material = new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: { uTime: { value: 0 } },
  vertexShader: `
    uniform float uTime;
    varying vec3 vView;
    varying vec2 vUv;
    void main() {
      vUv = uv;                                     // position と uv は宣言なしで届く
      vec3 p = position;
      p.z += 0.15 * uv.x * sin(uv.x * 9.0 + uv.y * 2.0 - uTime * 5.0);   // 左端は動かさない
      vec4 view = modelViewMatrix * vec4(p, 1.0);   // 行列も Three.js が渡す
      vView = view.xyz;
      gl_Position = projectionMatrix * view;
    }`,
  fragmentShader: `
    varying vec3 vView;
    varying vec2 vUv;
    void main() {
      vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));   // 波打った後の面の向き
      float d = length((vUv - 0.5) * vec2(1.5, 1.0));
      vec3 color = mix(vec3(0.6, 0.0, 0.03), vec3(1.0), smoothstep(0.297, 0.303, d));
      float light = 0.45 + 0.55 * dot(n, normalize(vec3(-0.6, 0.4, 0.7)));
      gl_FragColor = vec4(color * light, 1.0);
      #include <colorspace_fragment>
    }`,
});
```

```js
const scene = new THREE.Scene();
scene.background = new THREE.Color("skyblue");
scene.add(new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1, 90, 60), material));   // 細かく分ける
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 10);
camera.position.set(0.5, 0.2, 2.2);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
renderer.setAnimationLoop((ms) => {
  material.uniforms.uTime.value = ms / 1000;
  renderer.render(scene, camera);              // 水色の空に、日の丸の旗がはためく
});
```

`#version` も `position` の宣言もないのは、[Three.js](/entries/threejs/) が先頭に数十行を足してからコンパイルするからです。足される中に `#define varying in` や `#define gl_FragColor pc_fragColor` があるので、`varying` という WebGL 1 の書き方でも GLSL ES 3.00 として通ります。`#include <colorspace_fragment>` は GLSL の機能ではなく、Three.js が置き換える目印で、色を画面用の sRGB に直します。

光や影の計算は標準のマテリアルに任せ、頂点だけ動かしたいときは `onBeforeCompile` で 1 か所を差し替えます。`flatShading` を付けると、法線は波打った後の面から計算されます。

```js
const time = { value: 0 };                     // 毎フレーム time.value を進める
const cloth = new THREE.MeshStandardMaterial({
  color: "crimson", flatShading: true, side: THREE.DoubleSide,
});
cloth.onBeforeCompile = (shader) => {
  shader.uniforms.uTime = time;
  shader.vertexShader = "uniform float uTime;\n" + shader.vertexShader.replace(
    "#include <begin_vertex>",
    `#include <begin_vertex>
     transformed.z += 0.15 * uv.x * sin(uv.x * 9.0 + uv.y * 2.0 - uTime * 5.0);`,
  );
};
```

どちらも `WebGLRenderer` 用です。`WebGPURenderer` に `ShaderMaterial` を渡すと、`Material "ShaderMaterial" is not compatible.` と出て描かれません。

### ModernGL で標高データを地図にする

> 画面もブラウザもないサーバーで、NumPy の配列を GLSL に渡して画像を作る。

```sh
pip install moderngl numpy pillow
```

標高の 2 次元配列から、北西の光で陰影を付け、100 m ごとの等高線を入れた地図を `map.png` に書き出します。

```python
import moderngl
import numpy as np
from PIL import Image

W, H = 480, 320
x, y = np.meshgrid(np.linspace(0, 3, W), np.linspace(0, 2, H))
hill = lambda cx, cy, r: np.exp(-((x - cx) ** 2 + (y - cy) ** 2) / r)
elevation = 900 * hill(1.0, 1.1, 0.25) + 600 * hill(2.2, 0.8, 0.12)
elevation += 60 * np.sin(5 * x) * np.cos(7 * y)

ctx = moderngl.create_context(standalone=True, backend="egl")    # Linux の画面なしの環境用
program = ctx.program(
    vertex_shader="""#version 330
    void main() {
        gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4 - 1, 0, 1);
    }""",
    fragment_shader=open("hillshade.frag").read(),
)
program["uMeters"] = 30
ctx.texture((W, H), 1, elevation.astype("f4").tobytes(), dtype="f4").use(0)
target = ctx.simple_framebuffer((W, H))
target.use()
ctx.vertex_array(program, []).render(moderngl.TRIANGLES, vertices=3)
image = Image.frombytes("RGB", (W, H), target.read())
image.transpose(Image.Transpose.FLIP_TOP_BOTTOM).save("map.png")   # 下の行から返るので反転
```

```glsl
#version 330
// hillshade.frag
uniform sampler2D uElevation;    // 1 画素に標高（m）が 1 つ
uniform float uMeters;           // 1 画素の幅（m）
out vec4 outColor;

float at(int dx, int dy) {
  ivec2 last = textureSize(uElevation, 0) - 1;
  ivec2 p = clamp(ivec2(gl_FragCoord.xy) + ivec2(dx, dy), ivec2(0), last);
  return texelFetch(uElevation, p, 0).r;
}

void main() {
  vec2 slope = vec2(at(1, 0) - at(-1, 0), at(0, 1) - at(0, -1)) / (2 * uMeters);
  float light = max(dot(normalize(vec3(-slope, 1)), normalize(vec3(-1, 1, 1))), 0);
  float h = at(0, 0);
  vec3 color = mix(vec3(0.45, 0.62, 0.4), vec3(0.93, 0.88, 0.78), smoothstep(0, 800, h));
  float line = abs(fract(h / 100 - 0.5) - 0.5) / fwidth(h / 100);   // 等高線までの画素数
  outColor = vec4(color * (0.3 + light) * mix(0.6, 1, clamp(line, 0, 1)), 1);
}
```

デスクトップの GLSL 330 なので、`precision` は要らず、`2 * uMeters` のように `int` と `float` を混ぜられます。同じ式を `#version 300 es` に写すと、`2 * uMeters` のところで `wrong operand types` になります。

[NumPy](/entries/numpy/) の `np.roll` と配列の引き算でも同じ陰影は作れますが、途中の値ごとに画像 1 枚分の配列ができます。GLSL では 1 画素の計算を上から順に書けて、縁の処理も `clamp` で済みます。GPU がない環境では、Mesa の llvmpipe が CPU で同じシェーダーを実行します。
