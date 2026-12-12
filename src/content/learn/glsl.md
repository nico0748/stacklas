---
intro: GLSL の基本文法を、ブラウザの WebGL 2（GLSL ES 3.00）で小さなシェーダーを書きながら上から順に読めるようにまとめています。シェーダーは単体では動かないので、JavaScript 側でシェーダーをコンパイルしてデータを渡す最小限のコードも一緒に載せています。後半ではデスクトップの OpenGL 4.6 と Vulkan 向けの GLSL（コンピュートシェーダーと SPIR-V）も扱います。
requires: WebGL 2 に対応したブラウザ（GLSL ES 3.00）。デスクトップ向けの例は OpenGL 4.3 以降または Vulkan と、構文チェック用の glslang（glslangValidator 14 以降）
playground: https://www.shadertoy.com/new
resources:
  - { label: WebGL チュートリアル（MDN 日本語）, url: https://developer.mozilla.org/ja/docs/Web/API/WebGL_API/Tutorial }
  - { label: The OpenGL Shading Language 4.60 仕様, url: https://registry.khronos.org/OpenGL/specs/gl/GLSLangSpec.4.60.html }
  - { label: LearnOpenGL - Shaders, url: https://learnopengl.com/Getting-started/Shaders }
---

### はじめの一歩

GLSL（OpenGL Shading Language）は GPU の上で動く小さなプログラム（シェーダー）を書くための、C に似た言語です。シェーダーは単体では実行できず、ホスト側のプログラム（ブラウザなら JavaScript の WebGL、ネイティブなら C++ の OpenGL や Vulkan）がソースをコンパイルし、頂点データやパラメーターを渡して描画を指示します。

最小の構成は、頂点の位置を決める**頂点シェーダー**と、画素の色を決める**フラグメントシェーダー**の 2 つです。画面全体に三角形を 1 枚描き、座標に応じたグラデーションで塗ります。

```js
// main.js（<canvas id="c" width="300" height="300"></canvas> のあるページで読み込む）
const gl = document.getElementById("c").getContext("webgl2");

// 頂点シェーダー: 頂点ごとに 1 回呼ばれ、位置 gl_Position を決める
const vsSource = `#version 300 es
in vec2 aPos;          // 頂点属性（JavaScript から渡す）
out vec2 vUv;          // フラグメントシェーダーへ渡す値
void main() {
  vUv = aPos * 0.5 + 0.5;               // -1〜1 を 0〜1 に変換
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

// フラグメントシェーダー: 画素ごとに 1 回呼ばれ、色を決める
const fsSource = `#version 300 es
precision highp float;
in vec2 vUv;           // 3 頂点の値が補間されて届く
out vec4 outColor;
void main() {
  outColor = vec4(vUv, 0.5, 1.0);       // RGBA（0.0〜1.0）
}`;

function compile(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader));   // コンパイルエラーの内容
  }
  return shader;
}

const program = gl.createProgram();
gl.attachShader(program, compile(gl.VERTEX_SHADER, vsSource));
gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fsSource));
gl.linkProgram(program);                 // 2 つをつないで 1 つのプログラムにする

// 画面全体を覆う大きな三角形（x, y を 3 頂点分）
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
const loc = gl.getAttribLocation(program, "aPos");
gl.enableVertexAttribArray(loc);
gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);   // 2 要素ずつ float で読む

gl.useProgram(program);
gl.drawArrays(gl.TRIANGLES, 0, 3);       // 左下が紺色、右上が薄い黄色のグラデーションになる
```

シェーダーのソースはただの文字列で、実行時に GPU のドライバーがコンパイルします。すべての画素について `main` が並列に呼ばれ、ある画素の計算から別の画素の値は読めない、というのが GPU プログラミングの基本の考え方です。

### バージョン指定とシェーダーの種類

ソースの先頭には `#version` を書き、どの GLSL を使うかを指定します。GLSL ES（WebGL）では**必ず 1 行目**に書く必要があり、前に空行やコメントがあるだけでエラーになります。実行環境によって書く値が変わります。

| `#version` | 使う場面 |
| --- | --- |
| `#version 300 es` | WebGL 2、OpenGL ES 3.0（スマートフォン） |
| `#version 310 es` / `320 es` | OpenGL ES 3.1 / 3.2（コンピュートシェーダーが使える） |
| `#version 330 core` | OpenGL 3.3（古い環境も含めて動かしたいデスクトップ向け） |
| `#version 460 core` | OpenGL 4.6（デスクトップの最新版） |
| `#version 460` | Vulkan（glslang で SPIR-V にコンパイルして使う） |

シェーダーにはステージ（種類）があり、glslang などのツールはファイルの拡張子でステージを判断します。

| ステージ | 拡張子 | 役割 |
| --- | --- | --- |
| 頂点 | `.vert` | 頂点の位置を変換する |
| フラグメント | `.frag` | 画素の色を決める |
| コンピュート | `.comp` | 描画と関係ない汎用の並列計算（WebGL 2 にはない） |
| ジオメトリ・テッセレーション | `.geom` / `.tesc` / `.tese` | 図形の追加・分割（デスクトップのみ） |

Khronos の glslang（`glslangValidator`）を使うと、ブラウザで動かす前に手元で構文をチェックできます。

```sh
glslangValidator --version
glslangValidator gradient.frag                  # 構文チェック（拡張子でステージを判断）
glslangValidator -S frag shader.glsl            # 拡張子が違うときはステージを指定
glslangValidator -V double.comp -o double.spv   # Vulkan 向けの SPIR-V を出力
```

### 変数と基本の型

スカラー型は `float`・`int`・`uint`・`bool` の 4 つです。GLSL ES では**暗黙の型変換がない**ので、`1` と書くと `int`、`1.0` と書くと `float` になり、混ぜて計算するとエラーになります。変換は型名をコンストラクタとして呼んで行います。

```glsl
#version 300 es
// types.frag
precision highp float;     // float の精度（フラグメントシェーダーでは指定が必須）
out vec4 outColor;

const float PI = 3.14159265;   // const はコンパイル時定数

void main() {
  float f = 1.0;           // 1 と書くと int なので float 変数に入れられない
  int i = 3;
  uint u = 7u;             // 符号なし整数は末尾に u
  bool b = i > 2;

  float g = float(i) * f;  // float(i) で明示的に変換（f * i はエラー）
  int j = int(2.9);        // 2（0 方向に切り捨て）
  uint bits = u << 2u;     // ビット演算は整数型だけ（28u）
  float angle = PI / 4.0;

  outColor = vec4(g / 10.0, float(j) / 10.0, float(bits) / 255.0, b ? 1.0 : 0.0);
}
```

`precision` には `highp`（32 ビット）・`mediump`・`lowp` があり、モバイル GPU では低い精度ほど速く動くことがあります。デスクトップの GLSL 4.x では `int` から `float` への暗黙の変換が許され、`precision` も書かなくて構いません。ポインターや文字列型はなく、`char` も使えません。

### ベクトルとスウィズル

GPU の計算は位置や色のような 2〜4 要素のベクトルが中心で、`vec2`・`vec3`・`vec4`（float）、`ivec`（int）、`uvec`（uint）、`bvec`（bool）が組み込みです。成分は `xyzw`・`rgba`・`stpq` のどの名前でも読め、複数並べて取り出す書き方を**スウィズル**と呼びます。

```glsl
#version 300 es
// swizzle.frag
precision highp float;
out vec4 outColor;

void main() {
  vec3 color = vec3(1.0, 0.5, 0.25);
  vec4 a = vec4(color, 1.0);        // 小さいベクトルとスカラーを組み合わせて作る
  vec4 white = vec4(1.0);           // 引数 1 つで全成分が同じ値になる

  vec2 rg = a.rg;                   // (1.0, 0.5)
  vec3 bgr = a.bgr;                 // (0.25, 0.5, 1.0) 並べ替え
  vec4 gray = a.ggga;               // 同じ成分を繰り返してもよい
  a.xy = vec2(0.0);                 // 一部の成分だけ書き換える（a は (0, 0, 0.25, 1)）

  vec3 sum = color + 0.5;           // スカラーとの演算は全成分に効く
  vec3 prod = color * vec3(2.0, 1.0, 0.0);   // ベクトル同士は成分ごとの掛け算
  bool same = all(equal(bgr, vec3(0.25, 0.5, 1.0)));   // 成分ごとの比較は関数で

  outColor = same ? vec4(prod, 1.0) : white;
}
```

1 つのスウィズルで `xyzw` と `rgba` を混ぜることはできません（`a.xg` はエラー）。`ivec2 cell = ivec2(3, 4);` のように整数ベクトルも同じ書き方です。

### 行列と座標変換

行列は `mat2`・`mat3`・`mat4`（2×3 などの `mat2x3` もある）で、**列優先**です。`m[0]` は 1 列目のベクトルで、`行列 * ベクトル` で座標を変換します。頂点シェーダーで回転し、JavaScript から角度と投影行列を渡します。

```glsl
#version 300 es
// rotate.vert
in vec2 aPos;
uniform float uAngle;      // 回転角（ラジアン）。JavaScript から渡す
uniform mat4 uProjection;  // 投影行列

mat2 rotate2d(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, s,     // 1 列目
              -s, c);   // 2 列目（列ごとに並べる）
}

void main() {
  vec2 p = rotate2d(uAngle) * aPos;   // 反時計回りに回す
  gl_Position = uProjection * vec4(p, 0.0, 1.0);
}
```

```js
// プログラムを useProgram してから値を設定する
gl.useProgram(program);
gl.uniform1f(gl.getUniformLocation(program, "uAngle"), Math.PI / 4);
// 単位行列。配列は列優先で並べ、WebGL では transpose 引数は常に false
gl.uniformMatrix4fv(gl.getUniformLocation(program, "uProjection"), false,
  new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
```

3D の透視投影やカメラの行列は、JavaScript 側で gl-matrix などのライブラリを使って作り、まとめて `uniform` で渡すのが一般的です。

### 頂点属性と in / out

頂点ごとに違う値（位置・色・法線・UV）は**頂点属性**として `in` 変数で受け取ります。頂点シェーダーの `out` に書いた値は、三角形の内側で補間されてフラグメントシェーダーの同じ名前の `in` に届きます。`layout(location = N)` で属性の番号を固定しておくと、JavaScript 側で番号を問い合わせなくて済みます。

```glsl
#version 300 es
// color.vert
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec3 aColor;
out vec3 vColor;          // 補間される（smooth が既定）
flat out int vCorner;     // flat は補間しない。int を渡すときは必須

void main() {
  vColor = aColor;
  vCorner = gl_VertexID;  // 何番目の頂点か（組み込み変数）
  gl_Position = vec4(aPos, 0.0, 1.0);
}
```

```glsl
#version 300 es
// color.frag
precision highp float;
in vec3 vColor;
flat in int vCorner;
out vec4 outColor;

void main() {
  outColor = vec4(vColor, 1.0);
}
```

JavaScript では位置と色を 1 つのバッファーに交互に詰め（インターリーブ）、属性ごとに読み方を設定します。設定は VAO（Vertex Array Object）にまとめて覚えさせます。

```js
// x, y, r, g, b を 1 頂点分として 3 頂点
const vertices = new Float32Array([
  -0.8, -0.8,  1, 0, 0,
   0.8, -0.8,  0, 1, 0,
   0.0,  0.8,  0, 0, 1,
]);
const vao = gl.createVertexArray();
gl.bindVertexArray(vao);                    // 以下の設定を vao に記録する
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
const stride = 5 * 4;                       // 1 頂点 = float 5 個 = 20 バイト
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0);       // location 0: aPos
gl.enableVertexAttribArray(1);
gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 2 * 4);   // location 1: aColor

gl.useProgram(program);
gl.bindVertexArray(vao);
gl.drawArrays(gl.TRIANGLES, 0, 3);          // 頂点ごとの色が混ざった三角形
```

### uniform でパラメーターを渡す

`uniform` は 1 回の描画の間すべての頂点・画素で共通の値で、時刻・画面サイズ・行列・色などを渡します。Shadertoy のような「全画面に 1 枚の三角形を描き、フラグメントシェーダーだけで絵を作る」書き方でよく使います。

```glsl
#version 300 es
// circle.frag
precision highp float;
uniform vec2 uResolution;   // キャンバスの大きさ（ピクセル）
uniform float uTime;        // 経過時間（秒）
out vec4 outColor;

void main() {
  // gl_FragCoord.xy はこの画素の座標（左下が原点、画素の中心は 0.5 刻み）
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float r = 0.3 + 0.05 * sin(uTime * 3.0);           // 半径を時間で揺らす
  float d = length(uv);                               // 中心からの距離
  float circle = 1.0 - smoothstep(r - 0.01, r, d);    // 円の内側 1、外側 0（縁をぼかす）
  outColor = vec4(mix(vec3(0.1), vec3(1.0, 0.6, 0.2), circle), 1.0);
}
```

```js
const uRes = gl.getUniformLocation(program, "uResolution");
const uTime = gl.getUniformLocation(program, "uTime");

function frame(ms) {
  gl.useProgram(program);
  gl.uniform2f(uRes, gl.canvas.width, gl.canvas.height);
  gl.uniform1f(uTime, ms / 1000);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  requestAnimationFrame(frame);               // 毎フレーム描き直す
}
requestAnimationFrame(frame);
```

`uniform` の型に合わせて `uniform1f`・`uniform2f`・`uniform3fv`・`uniform1i`・`uniformMatrix4fv` などを使い分けます。シェーダーで使われていない `uniform` はコンパイラが消すため、`getUniformLocation` が `null` を返すことがあります。

### 条件分岐とループ

`if`・`switch`・`for`・`while`・`do-while` は C と同じ書き方です。フラグメントシェーダーの `discard` は、その画素を描かずに終わります。

```glsl
#version 300 es
// branches.frag
precision highp float;
uniform vec2 uResolution;
out vec4 outColor;

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;   // 0〜1
  vec3 color;

  int band = int(uv.y * 3.0);                // 下から 0, 1, 2 の帯
  switch (band) {
    case 0:  color = vec3(1.0, 0.3, 0.3); break;
    case 1:  color = vec3(0.3, 1.0, 0.3); break;
    default: color = vec3(0.3, 0.3, 1.0); break;
  }

  float wave = 0.0;
  for (int i = 1; i <= 4; i++) {             // ループ回数は定数にしておくと速い
    wave += sin(uv.x * float(i) * 20.0) / float(i);
  }
  if (wave < -1.0) {
    discard;                                 // この画素は描かない（背景が残る）
  }

  // 分岐の代わりに step / mix を使う書き方（GPU ではこちらが好まれる）
  float right = step(0.5, uv.x);             // uv.x >= 0.5 なら 1.0、それ以外は 0.0
  color = mix(color, color * 0.5, right);    // 右半分だけ暗くする
  outColor = vec4(color, 1.0);
}
```

GPU は近くの画素をまとめて同じ命令で処理するため、隣り合う画素で `if` の行き先が分かれると両方の処理を実行して待ち合わせることになります。単純な場合分けは `step`・`mix`・`clamp` のような組み込み関数で書くと、分岐がなくなり速くなることがあります。

### 関数と引数の修飾子

関数は C と同じく「戻り値の型 名前(引数)」で定義し、使う場所より前に書くか、プロトタイプを宣言します。引数は値渡しで、書き戻したいときは `out`（出力のみ）か `inout`（入出力）を付けます。**再帰呼び出しはできません**。

```glsl
#version 300 es
// functions.frag
precision highp float;
uniform vec2 uResolution;
out vec4 outColor;

// 円までの符号付き距離（内側が負）
float sdCircle(vec2 p, float r) {
  return length(p) - r;
}

// out 引数で 2 つの値を返す
void toPolar(in vec2 p, out float radius, out float angle) {
  radius = length(p);
  angle = atan(p.y, p.x);   // -π〜π
}

// inout 引数は呼び出し元の変数を書き換える
void clampColor(inout vec3 c) {
  c = clamp(c, 0.0, 1.0);
}

// 引数の型が違えば同じ名前で定義できる（オーバーロード）
float luminance(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float luminance(vec4 c) { return luminance(c.rgb); }

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float radius, angle;
  toPolar(p, radius, angle);

  vec3 color = vec3(0.5 + 0.5 * cos(angle), radius, 0.8);
  if (sdCircle(p, 0.4) > 0.0) color *= 0.2;   // 円の外側を暗くする
  color *= 1.2;
  clampColor(color);
  outColor = vec4(color, luminance(vec4(color, 1.0)) > 0.1 ? 1.0 : 0.5);
}
```

### 構造体・配列・uniform ブロック

`struct` で型を定義でき、配列は `float[3](...)` のようにコンストラクタで初期化します。配列の長さは `.length()` で取れます。たくさんの `uniform` をまとめて渡すときは **uniform ブロック**を使い、JavaScript からは 1 つのバッファー（UBO）として送ります。

```glsl
#version 300 es
// lights.frag
precision highp float;

struct Light {
  vec3 position;
  vec3 color;
};

layout(std140) uniform Lights {   // uniform ブロック（std140 はメモリ配置の規則）
  Light uLights[2];
  float uAmbient;
};

in vec3 vNormal;
in vec3 vWorldPos;
out vec4 outColor;

void main() {
  vec3 n = normalize(vNormal);
  vec3 total = vec3(uAmbient);
  for (int i = 0; i < uLights.length(); i++) {
    vec3 toLight = normalize(uLights[i].position - vWorldPos);
    total += uLights[i].color * max(dot(n, toLight), 0.0);   // 拡散反射
  }
  float weights[3] = float[3](0.25, 0.5, 0.25);   // 配列のコンストラクタ
  outColor = vec4(total * (weights[0] + weights[1] + weights[2]), 1.0);
}
```

std140 では `vec3` や構造体が 16 バイト境界に揃えられるので、JavaScript 側の配列にはすき間を空けて詰めます。

```js
// Light は position(0〜11) + すき間 + color(16〜27) + すき間 = 32 バイト
const data = new Float32Array(20);                       // 80 バイト（ブロック全体の 68 バイト以上）
data.set([0, 2, 2], 0);  data.set([1.0, 0.9, 0.8], 4);   // uLights[0]
data.set([-2, 1, 0], 8); data.set([0.2, 0.3, 1.0], 12);  // uLights[1]
data[16] = 0.1;                                          // uAmbient（64 バイト目）

const ubo = gl.createBuffer();
gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
gl.bufferData(gl.UNIFORM_BUFFER, data, gl.DYNAMIC_DRAW);
const blockIndex = gl.getUniformBlockIndex(program, "Lights");
gl.uniformBlockBinding(program, blockIndex, 0);   // ブロックを結合ポイント 0 番に
gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo);      // 0 番にバッファーをつなぐ
```

配置に自信がないときは `gl.getActiveUniforms(program, indices, gl.UNIFORM_OFFSET)` で各メンバーのオフセットを確認できます。

### テクスチャとサンプラー

画像は `sampler2D` 型の `uniform` で受け取り、`texture()` で読みます。UV 座標は 0.0〜1.0 で、間の値は設定に応じて補間（フィルタリング）されます。`texelFetch()` は整数の画素座標で 1 テクセルをそのまま読みます。

```glsl
#version 300 es
// grayscale.frag
precision highp float;
uniform sampler2D uImage;   // テクスチャユニットの番号を JavaScript から設定する
in vec2 vUv;
out vec4 outColor;

void main() {
  vec4 c = texture(uImage, vUv);                     // フィルタリングされた色
  vec4 corner = texelFetch(uImage, ivec2(0, 0), 0);  // 0 番目のミップレベルの (0, 0)
  ivec2 size = textureSize(uImage, 0);               // テクスチャの幅と高さ
  float gray = dot(c.rgb, vec3(0.299, 0.587, 0.114));
  outColor = size.x > 1 ? vec4(vec3(gray), c.a) : corner;
}
```

```js
const tex = gl.createTexture();
gl.activeTexture(gl.TEXTURE0);              // ユニット 0 番を使う
gl.bindTexture(gl.TEXTURE_2D, tex);
// 2×2 の画像（赤・緑・青・白）。<img> 要素を渡すこともできる
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 2, 2, 0, gl.RGBA, gl.UNSIGNED_BYTE,
  new Uint8Array([255, 0, 0, 255,  0, 255, 0, 255,  0, 0, 255, 255,  255, 255, 255, 255]));
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);   // 補間しない
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

gl.useProgram(program);
gl.uniform1i(gl.getUniformLocation(program, "uImage"), 0);   // sampler にはユニット番号を渡す
```

テクスチャはミップマップを作らない限り `TEXTURE_MIN_FILTER` を `LINEAR` か `NEAREST` にしておく必要があります（既定値のままだと黒く表示されます）。

### コンパイルエラーの確認

GLSL には例外がなく、間違いはほとんどがコンパイル時とリンク時に見つかります。ホスト側でステータスを確認し、ログを表示するのがエラー処理の基本です。

```js
const bad = gl.createShader(gl.FRAGMENT_SHADER);
gl.shaderSource(bad, `#version 300 es
precision highp float;
out vec4 outColor;
void main() {
  float x = 1;               // int を float に入れようとしている
  outColor = vec4(x);
}`);
gl.compileShader(bad);
if (!gl.getShaderParameter(bad, gl.COMPILE_STATUS)) {
  console.log(gl.getShaderInfoLog(bad));
  // ERROR: 0:5: '=' : cannot convert from 'const int' to 'highp float'
}

// リンクのエラー（頂点の out とフラグメントの in の型違いなど）は別に確認する
if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
  console.log(gl.getProgramInfoLog(program));
}
```

`0:5` は「0 番目のソースの 5 行目」です。メッセージの文面はブラウザや GPU ドライバーによって違います。手元では glslangValidator で同じソースをチェックすると、ドライバーに依存しないエラーが出ます。

```sh
glslangValidator bad.frag
# ERROR: 0:5: '=' :  cannot convert from ' const int' to ' temp highp float'
# ERROR: 0:5: '' : compilation terminated
```

実行時には、ゼロ除算や `sqrt` の負の引数は例外にならず、未定義の値や NaN になって画面が黒くなったりちらついたりします。シェーダーの中は `print` もできないので、怪しい値を `outColor = vec4(value, 0.0, 0.0, 1.0);` のように色にして画面で確かめるのが定番のデバッグ方法です。

### プリプロセッサとシェーダーの組み立て

GLSL には C と同じプリプロセッサ（`#define`・`#if`・`#ifdef`）があります。標準の GLSL には `#include` もモジュールの仕組みもないため、共通の関数や機能の切り替えはホスト側で文字列を組み立てて行うのが一般的です。

```glsl
#version 300 es
// fog.frag
precision highp float;

#define FOG_COLOR vec3(0.7, 0.8, 0.9)
#define SQUARE(x) ((x) * (x))

in float vDepth;
out vec4 outColor;

void main() {
  vec3 color = vec3(0.2, 0.5, 0.3);
#ifdef USE_FOG
  float fog = clamp(SQUARE(vDepth / 50.0), 0.0, 1.0);
  color = mix(color, FOG_COLOR, fog);
#endif
  outColor = vec4(color, 1.0);
}
```

```js
// #version の直後に #define を差し込んでから compile する
function withDefines(source, defines) {
  const lines = Object.entries(defines).map(([k, v]) => `#define ${k} ${v}`).join("\n");
  return source.replace(/^(#version .*)$/m, `$1\n${lines}`);
}
const fogWithDefine = withDefines(fogSource, { USE_FOG: 1 });   // fogSource は fog.frag の文字列
```

three.js の `#include <common>` は、このように JavaScript 側でコード片を差し込む独自の仕組みです。Vulkan 向けに glslang でコンパイルする場合は、拡張機能 `GL_GOOGLE_include_directive` で `#include "common.glsl"` が使えます。コマンドラインからは `glslangValidator -l -DUSE_FOG fog.frag` のように定義を渡せます（`-D` はリンクまで行う `-l` と一緒に使います）。

### コンピュートシェーダーと Vulkan

OpenGL 4.3 以降と Vulkan では、描画と関係のない並列計算を**コンピュートシェーダー**で書けます。読み書きできる大きなバッファーは SSBO（Shader Storage Buffer Object）として `buffer` ブロックで宣言します。配列の各要素を 2 倍にする例です。

```glsl
#version 460
// double.comp
layout(local_size_x = 64) in;              // 1 ワークグループあたり 64 スレッド

layout(std430, binding = 0) buffer Data {  // SSBO（std430 は詰めて並べる配置規則）
  float values[];                          // 長さは実行時に決まる
};

void main() {
  uint i = gl_GlobalInvocationID.x;        // 全体で何番目のスレッドか
  if (i < uint(values.length())) {         // はみ出したスレッドは何もしない
    values[i] *= 2.0;
  }
}
```

C/C++ の OpenGL ではバッファーを `binding` の番号につなぎ、必要なワークグループ数を指定して起動します。

```c
// OpenGL 4.3 以降（コンテキストの作成とプログラムのリンクは済んでいるものとする）
float data[1000];                            // 入力データ
GLuint ssbo;
glGenBuffers(1, &ssbo);
glBindBuffer(GL_SHADER_STORAGE_BUFFER, ssbo);
glBufferData(GL_SHADER_STORAGE_BUFFER, sizeof data, data, GL_DYNAMIC_COPY);
glBindBufferBase(GL_SHADER_STORAGE_BUFFER, 0, ssbo);   // binding = 0 につなぐ

glUseProgram(computeProgram);
glDispatchCompute((1000 + 63) / 64, 1, 1);             // 64 スレッド × 16 グループ
glMemoryBarrier(GL_BUFFER_UPDATE_BARRIER_BIT);         // 書き込みの完了を待つ
glGetBufferSubData(GL_SHADER_STORAGE_BUFFER, 0, sizeof data, data);   // 結果を読み戻す
```

ワークグループ内のスレッドは `shared` 変数でデータを共有し、`barrier()` で足並みを揃えられます。WebGL 2 にはコンピュートシェーダーがないので、ブラウザで GPU の汎用計算をするときは WebGPU（WGSL）を使います。

Vulkan はシェーダーをテキストではなく中間表現の **SPIR-V** で受け取るため、GLSL を事前にコンパイルしておきます。リソースは `set`（ディスクリプターセット）と `binding` の 2 つの番号で指定し、小さな値は `push_constant` で渡せます。

```glsl
#version 460
// scale.comp
layout(local_size_x = 64) in;

layout(set = 0, binding = 0) readonly buffer Input  { float src[]; };
layout(set = 0, binding = 1) writeonly buffer Output { float dst[]; };

layout(push_constant) uniform Params {   // コマンドバッファーから直接渡す小さな値
  float scale;
  uint count;
} params;

void main() {
  uint i = gl_GlobalInvocationID.x;
  if (i >= params.count) return;
  dst[i] = src[i] * params.scale;
}
```

```sh
glslangValidator -V scale.comp -o scale.spv     # Vulkan 1.0 向けの SPIR-V
glslangValidator -V --target-env vulkan1.3 scale.comp -o scale.spv
glslc -O scale.comp -o scale.spv                # Vulkan SDK の glslc（shaderc）でも同じ
spirv-dis scale.spv | head                      # SPIR-V をテキストで確認する
```

できた `.spv` を `vkCreateShaderModule` に渡してパイプラインを作ります。SPIRV-Cross を使うと、SPIR-V を HLSL や Metal Shading Language に変換して他の API でも同じシェーダーを使えます。

### よく使う組み込み関数

GLSL には数学・ベクトル・テクスチャの関数が多数組み込まれていて、ほとんどがベクトルにも成分ごとに使えます。

| 関数 | 内容 |
| --- | --- |
| `mix(a, b, t)` | 線形補間 `a * (1 - t) + b * t` |
| `clamp(x, lo, hi)` | 範囲に収める |
| `step(edge, x)` | `x < edge` なら 0.0、それ以外は 1.0 |
| `smoothstep(e0, e1, x)` | e0〜e1 の間をなめらかに 0→1 |
| `fract(x)` / `floor(x)` / `mod(x, y)` | 小数部・切り捨て・剰余（繰り返し模様に使う） |
| `abs` / `sign` / `min` / `max` / `pow` / `sqrt` / `exp` / `log` | 基本の数学関数 |
| `sin` / `cos` / `atan(y, x)` | 三角関数（引数はラジアン） |
| `length(v)` / `distance(a, b)` / `dot(a, b)` / `cross(a, b)` | ベクトルの長さ・距離・内積・外積 |
| `normalize(v)` / `reflect(i, n)` | 単位ベクトル化・反射ベクトル |
| `texture(s, uv)` / `texelFetch(s, p, lod)` / `textureSize(s, lod)` | テクスチャの読み出し・大きさ |
| `dFdx` / `dFdy` / `fwidth` | 隣の画素との差（フラグメントシェーダーのみ） |
| `all` / `any` / `equal` / `lessThan` | ベクトルの成分ごとの比較 |

```glsl
#version 300 es
// rings.frag
precision highp float;
uniform vec2 uResolution;
out vec4 outColor;

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float d = length(uv);
  float rings = fract(d * 10.0);                       // 0〜1 を繰り返す
  float aa = fwidth(d * 10.0);                         // 1 画素あたりの変化量
  float line = smoothstep(0.5 - aa, 0.5 + aa, rings);  // 縁のギザギザを抑える
  vec3 color = mix(vec3(0.1, 0.2, 0.4), vec3(0.9, 0.9, 1.0), line);
  outColor = vec4(color * clamp(1.2 - d, 0.0, 1.0), 1.0);
}
```

### 練習問題

画面を 8×8 マスの白黒の市松模様に塗るフラグメントシェーダーを書いてみましょう。キャンバスの大きさは `uniform vec2 uResolution` で受け取り、左下のマスを黒にします。ホスト側は「はじめの一歩」の JavaScript に `uniform2f` を 1 行足して使います。

<details>
<summary>解答例</summary>

```glsl
#version 300 es
// checker.frag
precision highp float;
uniform vec2 uResolution;
out vec4 outColor;

void main() {
  vec2 cell = floor(gl_FragCoord.xy / uResolution * 8.0);   // 0〜7 のマス番号
  float white = mod(cell.x + cell.y, 2.0);                   // 偶数マスは 0、奇数マスは 1
  outColor = vec4(vec3(white), 1.0);
}
```

```js
// useProgram の後、drawArrays の前に追加する
gl.uniform2f(gl.getUniformLocation(program, "uResolution"), gl.canvas.width, gl.canvas.height);
```

</details>
