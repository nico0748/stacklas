---
can:
  - { text: 頂点データを用意せずに、GPU の中で草や地形の三角形を作って描ける, see: メッシュシェーダーで草原を生やす }
  - { text: レイトレーシングのハードウェアに、影や反射の光線をコード数行で飛ばせる, see: RayQuery で影の光線を飛ばす }
  - { text: 画面全体を GPU で集計し、目が慣れるような自動露出を作れる, see: 画面の明るさから露出を決める }
  - { text: 数万個の物から見えるものだけを選び、描く数まで GPU に決めさせられる, see: 残すものだけを Append で詰める }
  - { text: Unity や Unreal Engine で、標準の機能にない質感や演出を自分で作れる, see: Unity 6 の URP で溶けて消える素材 }
note: 小さなコンピュートシェーダーは、`output` などのバッファーを渡して `Dispatch(1, 1, 1)` で起動した結果をコメントに書いています。
checked: DXC 1.10（2611）で DXIL と SPIR-V にコンパイル。結果と絵は、SPIR-V を Mesa 25.2 の lavapipe（CPU の Vulkan）で動かして確認。Python の例は SlangPy 0.43。Unity の例は URP 17.3 の実物のヘッダーで、Unreal の例は同じ形の関数に包んでコンパイルと描画を確認。Direct3D 12、Unity、Unreal Engine 本体では動かしていない
---

## この言語ならではの書き方

### 名前ではなくセマンティクスでつなぐ

> 変数名の後ろの `: NORMAL` が何を決めているかを、コンパイル結果から読み取る。

```hlsl
// link.hlsl
struct Varyings {
    float4 pos : SV_Position;
    float3 normal : NORMAL;
    float2 uv : TEXCOORD0;
    nointerpolation uint material : MATERIAL;      // 補間しない。名前は自由に付けてよい
};

Varyings VSMain(float3 p : POSITION, float3 n : NORMAL, float2 t : TEXCOORD0,
                uint id : SV_InstanceID)
{
    Varyings o = { float4(p, 1), n, t, id };
    return o;
}

float4 PSMain(Varyings v, bool front : SV_IsFrontFace,
              out float depth : SV_Depth) : SV_Target
{
    depth = v.pos.z;                               // 引数にも out にも戻り値にも付けられる
    return float4(front ? v.normal : -v.normal, v.uv.x + v.material);
}

float4 PSUvOnly(float2 coord : TEXCOORD0) : SV_Target { return coord.xyxy; }
```

`dxc -T vs_6_0 -E VSMain link.hlsl` で出る逆アセンブルの先頭に、出力の一覧があります。変数名は消え、セマンティクスとレジスターの番号だけが残ります。

```text
; Name                 Index   Mask Register SysValue  Format   Used
; SV_Position              0   xyzw        0      POS   float   xyzw
; NORMAL                   0   xyz         1     NONE   float   xyz 
; TEXCOORD                 0   xy          2     NONE   float   xy  
; MATERIAL                 0   x           3     NONE    uint   x   
```

`SV_` で始まる名前は GPU の決まった機能とつながり、同じ名前でもステージで意味が変わります。`SV_Position` は、頂点シェーダーではクリップ空間の位置、ピクセルシェーダーでは画素の座標です。

使わない値を省いた `PSUvOnly` のような入力は、正しく見えて壊れます。`TEXCOORD` が 0 番になり、頂点側の 2 番と食い違うためで、Direct3D 12 ではパイプラインを作れません。Vulkan 向けの SPIR-V では宣言の順に番号が付くので、エラーにならずに `coord` へ法線が届きます。両方のステージで同じ構造体を使えば、どちらも起きません。

### static のないグローバル変数

> `float speed = 2.0;` の 2.0 が捨てられる理由と、3 種類のグローバル変数の使い分け。

```hlsl
// globals.hlsl
float speed = 2.0;                       // static がない: 外から渡される値
static const float kStep = 0.5;          // シェーダーの中の定数
static uint calls = 0;                   // スレッドごとの変数

RWStructuredBuffer<float> output : register(u0);

float Advance(float x) { calls++; return x + speed * kStep; }

[numthreads(1, 1, 1)]
void main()
{
    output[0] = Advance(Advance(1.0));   // 1（speed は 0 のまま。外から 2 を渡すと 3）
    output[1] = calls;                   // 2
}
```

```text
globals.hlsl:2:15: warning: initializer for a variable in a cbuffer will be ignored [-Whlsl-buffer-initializer]
```

関数の外で `static` を付けずに書いた変数は、`$Globals` という名前の定数バッファーに自動で入ります。値を決めるのは CPU 側なので、初期値は警告だけで捨てられます。`speed += 1` のような代入は `cannot assign to variable 'speed' with const-qualified type` というエラーです。C の感覚で `const float speed = 2.0;` と書いても同じ扱いで、定数にするには `static const` が要ります。

Unity の組み込みレンダーパイプライン向けのシェーダーに `float4 _Color;` とだけ書いてあるのは、この仕組みでマテリアルの値を受け取っているからです。`static` だけを付けた変数は書き換えられますが、スレッドごとに別で、ほかのスレッドや次の起動には残りません。

### 同じ構造体でも並びが変わる

> C++ から送った値がずれる原因を、コンパイラが出すオフセットで突き止める。

```hlsl
// layout.hlsl
struct Light {
    float3 color;
    float3 position;
    float  range;
    float  falloff[2];
};
cbuffer Scene : register(b0) { Light sun; };         // 定数バッファーに 1 つ
StructuredBuffer<Light> lights : register(t0);       // 構造化バッファーに並べる

float4 PSMain(float4 pos : SV_Position) : SV_Target
{
    Light l = lights[uint(pos.x) % 8];
    return float4(sun.color + l.color, sun.range * l.falloff[1]);
}
```

`dxc -T ps_6_0 -E PSMain layout.hlsl` の出力から、2 か所のオフセットを並べたものです。

```text
                    cbuffer   StructuredBuffer
float3 color;             0                  0
float3 position;         16                 12
float  range;            28                 24
float  falloff[2];       32                 28
Size                     52                 36
```

定数バッファーは 16 バイトの箱に詰める規則なので、`position` は次の箱へ送られ、`falloff` は 1 要素ごとに箱を 1 つ使います。構造化バッファーは C の構造体と同じように、すき間なく並びます。C++ の同じ構造体をそのまま両方へ送ると、定数バッファーの側だけずれて、`position` の `x` に `y` の値が届きます。

`float3 color; float range; float3 position; float pad;` のように 16 バイトずつの組にしておくと、どちらでも同じ並びになります。小さくて全画素が読む値は定数バッファー、番号で引く長い配列は構造化バッファーに置きます。

### 残すものだけを Append で詰める

> 視界に入る物の番号だけを、すき間のない配列にして次の描画へ渡す。

```hlsl
// cull.hlsl
struct Object { float3 center; float radius; };

cbuffer Camera : register(b0) {
    float4 planes[6];                          // 視界を囲む 6 枚の面（内側が正）
    uint   objectCount;
};
StructuredBuffer<Object>     objects : register(t0);
AppendStructuredBuffer<uint> visible : register(u0);

[numthreads(64, 1, 1)]
void main(uint id : SV_DispatchThreadID)
{
    if (id >= objectCount) return;
    Object o = objects[id];
    for (uint i = 0; i < 6; i++)
        if (dot(planes[i].xyz, o.center) + planes[i].w < -o.radius)
            return;                            // 1 枚でも完全に外側なら描かない
    visible.Append(id);                        // 空いている次の場所へ書く
}
// 一辺 20 の箱を視界として 8 個を調べた結果
// visible = 0 1 3 5 7、個数 = 5
```

`AppendStructuredBuffer` は、要素の配列とは別に「何個入ったか」の数を持つ型です。`Append` はその数をほかのスレッドとぶつからないように 1 つ進め、得た番号の場所へ書きます。取り出す側の `ConsumeStructuredBuffer` もあります。

個数は GPU の中に残るので、CPU へ読み戻さずに、間接描画（Direct3D 12 の `ExecuteIndirect`）の描画数として使えます。見える数が毎フレーム変わっても、CPU は同じ命令を出すだけです。

書き込む順番は決まっていません。上の結果は番号順ですが、数が増えれば入れ替わります。また、描画のたびに個数を 0 へ戻すのは CPU 側の仕事で、忘れると前のフレームの続きから書き始めます。

## 一歩進んだ記法

### 演算子を定義して微分も計算する

> 式を 1 回書くだけで、値と傾きの両方を誤差なく求める。

HLSL 2021 からの機能です。構造体に `operator+` や `operator*` を定義でき、関数テンプレートと組み合わせると、同じ式を違う型で計算し直せます。

```hlsl
// dual.hlsl
struct Dual {                                        // 値と、その微分の組
    float value, slope;
    Dual operator+(Dual o) { Dual r = { value + o.value, slope + o.slope }; return r; }
    Dual operator*(Dual o) {
        Dual r = { value * o.value, slope * o.value + value * o.slope };   // 積の微分
        return r;
    }
};
float Sin(float a) { return sin(a); }
Dual Sin(Dual a) { Dual r = { sin(a.value), cos(a.value) * a.slope }; return r; }

template <typename T>
T Wave(T x) { return x * x + Sin(x * x); }           // 式を書くのは 1 回だけ

RWStructuredBuffer<float> output : register(u0);

[numthreads(1, 1, 1)]
void main()
{
    Dual x = { 1.5, 1 };                             // x を x で微分すると 1
    output[0] = Wave(1.5);                           // 3.02807  float で計算
    output[1] = Wave(x).slope;                       // 1.11548  Dual で計算
    output[2] = (Wave(1.501) - Wave(1.499)) / 0.002; // 1.11556  差から求めた近似値
}
```

波や地形の法線には、高さの式の傾きが要ります。微分を手で書くと式を変えるたびに直すことになり、近い 2 点の差で求めると `float` の丸め誤差が出ます。`Dual` を通すと、計算の順番どおりに傾きも運ばれます。

演算子はメンバー関数としてだけ定義できます。`2.0 * x` のように左がスカラーの式には使えないので、`x * x` の形に合わせるか、定数を `Dual` にして掛けます。GLSL と WGSL には、演算子を定義する機能がありません。

### 同じ素材のレーンだけで順に進める

> 番号がばらばらのスレッドを、同じ番号どうしに分けてまとめて処理する。

Shader Model 6.0 以降の機能です。`WaveReadLaneFirst` は、いま動いているレーン（まとめて実行されるスレッドの 1 本）のうち、先頭のレーンの値を全員に配ります。

```hlsl
// materials.hlsl
StructuredBuffer<uint>    materials : register(t0);
RWStructuredBuffer<uint2> output    : register(u0);

[numthreads(8, 1, 1)]
void main(uint id : SV_DispatchThreadID)
{
    uint mine = materials[id];
    bool done = false;
    for (uint turn = 1; !done; turn++) {
        uint first = WaveReadLaneFirst(mine);          // 残っている先頭レーンの番号
        if (first == mine) {
            uint together = WaveActiveCountBits(true); // いっしょに動いているレーンの数
            output[id] = uint2(turn, together);        // ここで素材 first の処理をする
            done = true;
        }
    }
}
// materials = 3 3 7 3 7 1 1 3 を、8 レーンの GPU で実行
// turn      = 1 1 2 1 2 3 3 1
// together  = 4 4 2 4 2 2 2 4
```

1 周ごとに 1 つの素材だけが処理され、済んだレーンは抜けます。素材が 1 種類なら 1 周で終わり、全部違えばレーンの数だけ回ります。中では `first` が全員同じ値なので、テクスチャの配列や重い分岐を、番号がそろっているものとして扱えます。配列の番号がばらばらなだけなら、`textures[NonUniformResourceIndex(mine)]` で足ります。

`done` を使わずに `break` で抜けるように書き、DXC で SPIR-V にして lavapipe（CPU の Vulkan）で動かすと、`together` が全部 8 になりました。出力された SPIR-V では、数える命令がループの外へ移されています。`-fspv-enable-maximal-reconvergence` を付けるか、上のように抜ける判断をループの条件へ移すと、正しい数に戻ります。

### RayQuery で影の光線を飛ばす

> 描画の途中で「この点から太陽が見えるか」を、三角形の当たり判定ごと GPU に聞く。

Shader Model 6.5 以降の機能です（`dxc -T cs_6_5`）。`scene` は、CPU 側で三角形から作っておく検索用の木です。

```hlsl
// shadow.hlsl
RaytracingAccelerationStructure scene  : register(t0);
RWTexture2D<float4>             output : register(u0);

[numthreads(8, 8, 1)]
void main(uint2 id : SV_DispatchThreadID)
{
    float2 size;
    output.GetDimensions(size.x, size.y);
    float2 uv = (id + 0.5 - size / 2) / size.y * float2(1, -1);

    RayDesc ray;
    ray.Origin = float3(0, 2.6, -4.2);                   // 目の位置
    ray.Direction = normalize(float3(uv.x, uv.y * 0.9 - 0.45, 0.9 + uv.y * 0.45));
    ray.TMin = 0.001;                                    // 出発点の面に当たらないように
    ray.TMax = 100;
    RayQuery<RAY_FLAG_FORCE_OPAQUE> eye;                 // 探し方は型の引数で決める
    eye.TraceRayInline(scene, RAY_FLAG_NONE, 0xFF, ray);
    eye.Proceed();
    if (eye.CommittedStatus() != COMMITTED_TRIANGLE_HIT) {
        output[id] = float4(0.6, 0.75, 0.9, 1);          // 何にも当たらなければ空の色
        return;
    }

    ray.Origin += ray.Direction * eye.CommittedRayT();   // 当たった点から太陽へ
    ray.Direction = normalize(float3(-1, 1.5, -0.7));
    RayQuery<RAY_FLAG_FORCE_OPAQUE | RAY_FLAG_ACCEPT_FIRST_HIT_AND_END_SEARCH> sun;
    sun.TraceRayInline(scene, RAY_FLAG_NONE, 0xFF, ray);
    sun.Proceed();
    float light = sun.CommittedStatus() == COMMITTED_TRIANGLE_HIT ? 0.35 : 1.0;

    uint object = eye.CommittedInstanceID();
    float3 color = object == 0 ? 0.8 : 0.5 + 0.4 * cos(float3(0, 2, 4) + object * 1.7);
    output[id] = float4(color * light, 1);
}
```

床の上に輪、円すい、球を置いて実行すると、それぞれの影が床に落ち、輪の内側にも自分の影が付いた絵になります。影のためだけに太陽から見た絵を描いておく「シャドウマップ」が要らないので、影の細かさがその絵の解像度に左右されません。

`RayQuery` は、フラグを型の引数に取るオブジェクトです。コンパイル時に決まるので、使わない処理を省けます。影は「何かに当たるか」だけ分かればよいので、最初の 1 つで探すのをやめるフラグを付けています。ピクセルシェーダーからも同じ書き方で飛ばせます。当たった物ごとに別のシェーダーを動かしたいときは、`TraceRay` を使う方式（DXR のパイプライン）を選びます。

## 小さな実装例

### 画面の明るさから露出を決める

> 1 画素ずつの明るさを GPU で度数分布にまとめ、暗い所に目が慣れる動きを作る。

描いた画面の明るさを 64 段に数え、中間の明るさに寄せる倍率を、少しずつ変えながら求めるプログラムです。`exposure.hlsl` として保存します。

```hlsl
Texture2D<float4>         scene;
RWStructuredBuffer<uint>  histogram;               // 画面全体の集計（64 段）
RWStructuredBuffer<float> exposure;                // 前のフレームの倍率が残っている
cbuffer Frame { uint2 size; float deltaTime; };

groupshared uint bins[64];                         // 16×16 画素のグループだけの集計

[shader("compute")] [numthreads(16, 16, 1)]
void Count(uint2 id : SV_DispatchThreadID, uint i : SV_GroupIndex)
{
    if (i < 64) bins[i] = 0;                       // groupshared の中身は不定で始まる
    GroupMemoryBarrierWithGroupSync();
    if (all(id < size)) {
        float luminance = dot(scene[id].rgb, float3(0.2126, 0.7152, 0.0722));
        float ev = log2(max(luminance, 1e-6));     // 明るさが 2 倍で 1 増える
        InterlockedAdd(bins[uint(saturate((ev + 10) / 16) * 63)], 1);
    }
    GroupMemoryBarrierWithGroupSync();
    if (i < 64) InterlockedAdd(histogram[i], bins[i]);
}

[shader("compute")] [numthreads(1, 1, 1)]
void Adapt()
{
    float total = size.x * size.y, seen = 0, sum = 0, weight = 0;
    for (uint i = 0; i < 64; i++) {
        float next = seen + histogram[i];          // 暗い 40% と、明るい 5% は数えない
        float n = max(min(next, total * 0.95) - max(seen, total * 0.4), 0);
        sum += n * (i / 63.0 * 16 - 10);
        weight += n;
        seen = next;
        histogram[i] = 0;                          // 次のフレームのために空にする
    }
    float target = 0.18 / exp2(sum / weight);      // 平均を中間の灰色にする倍率
    exposure[0] = lerp(exposure[0], target, 1 - exp(-deltaTime * 3));
}
```

HLSL を Python から起動できる SlangPy で、明るい屋外から暗いトンネルに入る 4 秒間を試します。`exposure.py` として同じフォルダーに保存します。

```python
from pathlib import Path
import numpy as np
import slangpy as spy

device = spy.create_device()
module = device.load_module_from_source("exposure", Path("exposure.hlsl").read_text())
count, adapt = (
    device.create_compute_kernel(device.link_program([module], [module.entry_point(name)]))
    for name in ("Count", "Adapt")
)
usage = spy.BufferUsage.unordered_access | spy.BufferUsage.shader_resource
histogram = device.create_buffer(data=np.zeros(64, np.uint32), struct_size=4, usage=usage)
exposure = device.create_buffer(data=np.ones(1, np.float32), struct_size=4, usage=usage)

W, H = 640, 360
for name, level in [("屋外", 8.0), ("トンネル", 0.05)]:
    image = np.full((H, W, 4), level) * np.linspace(0.2, 1.8, W)[None, :, None]
    scene = device.create_texture(data=image.astype(np.float32), width=W, height=H,
                                  format=spy.Format.rgba32_float,
                                  usage=spy.TextureUsage.shader_resource)
    shared = {"histogram": histogram,
              "Frame": {"size": spy.uint2(W, H), "deltaTime": 1 / 30}}
    for i in range(61):
        count.dispatch([W, H, 1], {"scene": scene, **shared})
        adapt.dispatch([1, 1, 1], {"exposure": exposure, **shared})
        if i % 20 == 0:
            print(name, i, exposure.to_numpy().view(np.float32)[0].round(3))
```

```sh
pip install slangpy numpy
python exposure.py
```

```text
屋外 0 0.907
屋外 20 0.14
屋外 40 0.036
屋外 60 0.022
トンネル 0 0.318
トンネル 20 2.75
トンネル 40 3.079
トンネル 60 3.124
```

全画素が画面全体の `histogram` へ直接足すと、同じ 64 か所を取り合います。先に 256 スレッドのグループの中で `bins` に数え、まとめて足すので、画面全体への書き込みは 1 グループで 64 回で済みます。`groupshared` は速い代わりに、グループが終わると消えます。

平均ではなく分布を取るのは、画面の隅の電球 1 つや真っ黒な壁に引きずられないようにするためです。求めた値は、ピクセルシェーダーで `color * exposure[0]` と掛けて使います。

### メッシュシェーダーで草原を生やす

> 頂点バッファーを使わず、GPU が三角形そのものを作り出して 6400 本の草を描く。

草 1 本を三角形 3 枚で作り、風になびく草原を描くプログラムです。Shader Model 6.5 以降の機能です。`grass.hlsl` として保存します。

```hlsl
cbuffer Frame { float4x4 viewProj; float time; };
struct Vertex { float4 pos : SV_Position; float height : HEIGHT; };   // 根元 0、葉先 1

float Hash(float2 p) { return frac(sin(dot(p, float2(12.9, 78.2))) * 43758.5); }

[shader("mesh")] [outputtopology("triangle")] [numthreads(16, 1, 1)]
void MSMain(uint2 group : SV_GroupID, uint blade : SV_GroupThreadID,
            out vertices Vertex verts[80], out indices uint3 tris[48])
{
    SetMeshOutputCounts(80, 48);                 // 草 16 本分。1 本は 5 頂点、3 三角形
    float2 cell = group * 4 + uint2(blade % 4, blade / 4);
    float2 root = (cell + float2(Hash(cell), Hash(cell + 7))) * 0.12;
    float angle = Hash(cell + 3) * 6.28, tall = 0.5 + 0.5 * Hash(cell + 5);
    float wind = 0.25 * sin(time * 2 + root.x * 1.5 + root.y);

    for (uint i = 0; i < 5; i++) {
        float h = i / 2 * 0.5;                   // 0, 0, 0.5, 0.5, 1
        float side = i == 4 ? 0 : (i % 2 == 1 ? 0.03 : -0.03) * (1 - h * 0.5);
        float3 p = float3(root.x + cos(angle) * side, h * tall, root.y + sin(angle) * side);
        p.xz += float2(wind + 0.2 * cos(angle), 0.2 * sin(angle)) * h * h;   // 葉先ほど曲がる
        Vertex v = { mul(viewProj, float4(p, 1)), h };
        verts[blade * 5 + i] = v;
    }
    tris[blade * 3 + 0] = blade * 5 + uint3(0, 1, 2);
    tris[blade * 3 + 1] = blade * 5 + uint3(1, 3, 2);
    tris[blade * 3 + 2] = blade * 5 + uint3(2, 3, 4);
}

[shader("pixel")]
float4 PSMain(Vertex v) : SV_Target
{
    return float4(lerp(float3(0.05, 0.2, 0.05), float3(0.6, 0.85, 0.3), v.height), 1);
}
```

Python の SlangPy から起動し、`grass.png` に書き出します。

```python
from pathlib import Path
import slangpy as spy

W, H = 640, 360
device = spy.create_device()
module = device.load_module_from_source("grass", Path("grass.hlsl").read_text())
entries = [module.entry_point("MSMain"), module.entry_point("PSMain")]
pipeline = device.create_render_pipeline(
    program=device.link_program([module], entries), input_layout=None,
    targets=[{"format": spy.Format.rgba8_unorm}],
    depth_stencil={"format": spy.Format.d32_float, "depth_test_enable": True,
                   "depth_write_enable": True, "depth_func": spy.ComparisonFunc.less},
)
color = device.create_texture(format=spy.Format.rgba8_unorm, width=W, height=H,
                              usage=spy.TextureUsage.render_target)
depth = device.create_texture(format=spy.Format.d32_float, width=W, height=H,
                              usage=spy.TextureUsage.depth_stencil)
camera = spy.math.matrix_from_look_at(
    spy.float3(4.8, 1.9, -1), spy.float3(4.8, 0.6, 3.5), spy.float3(0, 1, 0))

encoder = device.create_command_encoder()
with encoder.begin_render_pass({
    "color_attachments": [{"view": color.create_view(),
                           "clear_value": [0.6, 0.75, 0.9, 1]}],
    "depth_stencil_attachment": {"view": depth.create_view()},
}) as render:
    frame = spy.ShaderCursor(render.bind_pipeline(pipeline))["Frame"]
    frame["viewProj"] = spy.math.mul(spy.math.perspective(0.9, W / H, 0.1, 50), camera)
    frame["time"] = 0.5
    render.set_render_state({"viewports": [spy.Viewport.from_size(W, H)],
                             "scissor_rects": [spy.ScissorRect.from_size(W, H)]})
    render.draw_mesh_tasks([20, 20, 1])                 # 400 グループ × 16 本
device.submit_command_buffer(encoder.finish())
color.to_bitmap().write("grass.png")
```

```sh
pip install slangpy
python grass.py
```

水色の背景に、根元が濃く葉先が黄緑の草が一面に並びます。地面は描いていないので、すき間からは背景が見えます。引数の `out vertices` と `out indices` は、メッシュシェーダーだけの書き方です。スレッドは自分の担当分だけを書き、グループ全体で 1 つの小さなメッシュになります。1 グループが出せるのは 256 頂点、256 三角形までです。

頂点シェーダーは 1 回の呼び出しで 1 頂点しか返せず、三角形の数を変えられません。メッシュシェーダーでは `SetMeshOutputCounts` に渡す数を距離に応じて減らせるので、遠い草を粗くする処理もここに書けます。対応していない GPU もあるので、広く配るゲームでは頂点シェーダー版も用意します。

## ライブラリと組み合わせる

### Unity 6 の URP で溶けて消える素材

> Unity のマクロと HLSL の `clip` で、縁を光らせながら穴が広がる演出を作る。

URP は Unity の標準の描画の仕組みで、必要な HLSL ファイルは一緒に入ります。プロジェクトに `Dissolve.shader` として保存すると、マテリアルで選べるようになります。

```shaderlab
Shader "Custom/Dissolve" {
    Properties {
        [MainTexture] _BaseMap("Texture", 2D) = "white" {}
        _NoiseMap("Noise", 2D) = "gray" {}
        _Amount("Amount", Range(0, 1)) = 0.4
        [HDR] _EdgeColor("Edge Color", Color) = (2, 0.6, 0.1, 1)
    }
    SubShader {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "AlphaTest" }
        Pass {
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            struct Attributes { float4 positionOS : POSITION;    float2 uv : TEXCOORD0; };
            struct Varyings   { float4 positionCS : SV_POSITION; float2 uv : TEXCOORD0; };

            TEXTURE2D(_BaseMap);  SAMPLER(sampler_BaseMap);
            TEXTURE2D(_NoiseMap); SAMPLER(sampler_NoiseMap);
            CBUFFER_START(UnityPerMaterial)          // Properties の値はここに入る
                float4 _BaseMap_ST;
                half4 _EdgeColor;
                float _Amount;
            CBUFFER_END

            Varyings Vert(Attributes v) {
                Varyings o;
                o.positionCS = TransformObjectToHClip(v.positionOS.xyz);
                o.uv = TRANSFORM_TEX(v.uv, _BaseMap);
                return o;
            }

            half4 Frag(Varyings i) : SV_Target {
                half left = SAMPLE_TEXTURE2D(_NoiseMap, sampler_NoiseMap, i.uv).r - _Amount;
                clip(left);                          // 負ならこの画素を捨てる
                half4 color = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, i.uv);
                return left < 0.03 ? _EdgeColor : color;     // 消える直前の縁を光らせる
            }
            ENDHLSL
        }
    }
}
```

```csharp
using UnityEngine;

public class Dissolve : MonoBehaviour
{
    static readonly int Amount = Shader.PropertyToID("_Amount");
    Renderer target;

    void Start() => target = GetComponent<Renderer>();
    void Update() => target.material.SetFloat(Amount, Mathf.PingPong(Time.time * 0.3f, 1f));
}
```

`_NoiseMap` に雲のような白黒の画像を入れて `_Amount` を上げると、暗い所から順に穴があき、縁が橙色に縁取られます。外側の `Shader` や `Pass` は ShaderLab という Unity の記法で、HLSL は `HLSLPROGRAM` から `ENDHLSL` までです。

素の HLSL の `Texture2D` や `cbuffer` をマクロで書くのは、同じファイルをゲーム機やスマートフォン向けにも変換するためです。`register` の番号も Unity が決めるので書きません。マテリアルの値を `UnityPerMaterial` の外に 1 つでも書くと、描画をまとめて速くする SRP Batcher の対象から外れます。

### Unreal の Custom ノードに書く

> マテリアルのノードでは書きにくいループや場合分けを、HLSL のまま差し込む。

Unreal Engine 5 のマテリアルエディターにある Custom ノードは、Code 欄の HLSL を 1 つの関数の中身として使います。Inputs に `UV`、`Tiles`、`Time`、`Color` を追加し、Output Type を `CMOT Float 3` にして、次のコードを貼ります。

```hlsl
struct Hex                                       // 関数は構造体の中に書く
{
    float Edge(float2 p)                         // 六角形の縁で 0、中心で 0.5
    {
        p = abs(p);
        return 0.5 - max(p.x, dot(p, float2(0.5, 0.8660254)));
    }
};
Hex hex;
float2 grid = float2(1, 1.7320508);
float2 p = UV * Tiles;
float2 a = p - grid * round(p / grid);
float2 b = p - grid * (floor(p / grid) + 0.5);
float2 local = dot(a, a) < dot(b, b) ? a : b;    // 近いほうの六角形の中心から見た位置
float2 center = p - local;

float pulse = 0.5 + 0.5 * sin(Time * 3 - length(center - Tiles * 0.5) * 1.5);
float edge = 1 - smoothstep(0.02, 0.06, hex.Edge(local));
return Color * (edge + pulse * 0.4);
```

`UV` に TexCoord、`Time` に Time、`Tiles` に 6、`Color` に水色をつなぎ、出力を Emissive Color に入れると、六角形の網目のバリアが中央から外へ脈打って光ります。

中身がそのまま関数の本体になるので、`return` で値を返し、関数の定義は書けません。補助の関数は、上のように構造体のメンバーにして持ち込みます。入力はその関数の引数なので、構造体の中からは見えません。`Edge` の中で `Tiles` を使うと次のエラーになり、引数で渡し直す必要があります。

```text
error: reference to local variable 'Tiles' declared in enclosing function 'CustomExpression0'
```

Custom ノードの中は、エンジンによる定数の畳み込みの対象になりません。足し算や掛け算だけなら普通のノードで組み、ノードの数が増えすぎる計算やループだけをここに書きます。
