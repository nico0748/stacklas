---
intro: HLSL の基本文法を、DirectX Shader Compiler（DXC）でコンパイルできる小さなシェーダーを書きながら上から順に読めるようにまとめています。シェーダーは単体では動かないので、Direct3D 12 のホスト側（C++）でシェーダーにデータを渡して起動する最小限のコードも載せています。後半では同じ HLSL を Vulkan 向けの SPIR-V にコンパイルする方法も扱います。
requires: DirectX Shader Compiler（dxc）1.8 以降（HLSL 2021 が既定の言語版）、Shader Model 6.0 以降。ホスト側の例は Windows 10/11 の Direct3D 12
playground: https://godbolt.org/
resources:
  - { label: 高レベル シェーダー言語 HLSL（Microsoft Learn 日本語）, url: https://learn.microsoft.com/ja-jp/windows/win32/direct3dhlsl/dx-graphics-hlsl }
  - { label: HLSL Specifications（言語仕様と機能提案）, url: https://microsoft.github.io/hlsl-specs/ }
  - { label: HLSL in Vulkan（Vulkan Guide）, url: https://docs.vulkan.org/guide/latest/hlsl.html }
---

### はじめの一歩

HLSL（High-Level Shading Language）は Microsoft の Direct3D 用に作られた、C に似たシェーダー言語です。Unity や Unreal Engine のシェーダーもほぼ HLSL で書かれ、DXC を使えば Vulkan 向けにもコンパイルできます。シェーダーは単体では実行できず、ホスト側のプログラムがコンパイル済みのシェーダーを読み込み、バッファーなどのリソースを結び付けてから GPU に実行を指示します。

まずは描画を使わない**コンピュートシェーダー**で、配列の各要素を 2 倍にします。

```hlsl
// double.hlsl
RWStructuredBuffer<float> data : register(u0);   // 読み書きできるバッファー（u0 番）
cbuffer Params : register(b0) {                  // 定数バッファー（b0 番）
    uint count;                                  // 要素数
};

[numthreads(64, 1, 1)]                           // 1 グループ 64 スレッド
void main(uint3 id : SV_DispatchThreadID)        // 全体で何番目のスレッドか
{
    if (id.x < count)                            // はみ出したスレッドは何もしない
        data[id.x] *= 2.0;
}
```

DXC でコンパイルします。`-T` でシェーダーの種類と Shader Model、`-E` で入口の関数名を指定し、DXIL という中間表現のバイナリ（`.cso`）ができます。

```sh
dxc --version
dxc -T cs_6_0 -E main double.hlsl -Fo double.cso   # DXIL を出力
dxc -T cs_6_0 -E main double.hlsl                  # -Fo を省くと逆アセンブル結果を表示
```

Direct3D 12 のホスト側では、`.cso` からパイプラインを作り、`u0`・`b0` にあたる場所へバッファーと定数を設定して `Dispatch` で起動します。

```cpp
// C++ / Direct3D 12（デバイス・ルートシグネチャ・コマンドリストは作成済みとする）
D3D12_COMPUTE_PIPELINE_STATE_DESC desc = {};
desc.pRootSignature = rootSignature;                       // u0 と b0 の場所を決めた表
desc.CS = { csoBytes.data(), csoBytes.size() };            // double.cso の中身
device->CreateComputePipelineState(&desc, IID_PPV_ARGS(&pipeline));

cmdList->SetComputeRootSignature(rootSignature);
cmdList->SetPipelineState(pipeline);
cmdList->SetComputeRootUnorderedAccessView(0, buffer->GetGPUVirtualAddress());  // u0
cmdList->SetComputeRoot32BitConstant(1, count, 0);                              // b0 の count
cmdList->Dispatch((count + 63) / 64, 1, 1);                // 64 スレッドのグループを必要な数だけ
```

GPU はすべてのスレッドで `main` を並列に実行します。スレッドどうしの実行順は決まっていないので、ほかのスレッドが書いた値に頼らない書き方が基本です。

### シェーダーステージとプロファイル

1 つの `.hlsl` ファイルに複数のステージの入口関数を書けます。コンパイル時の `-T` に「ステージ_メジャー_マイナー」の形でプロファイルを指定し、Shader Model（SM）の版によって使える機能が決まります。

| プロファイル | ステージ | 役割 |
| --- | --- | --- |
| `vs_6_0` | 頂点シェーダー | 頂点の位置を変換する |
| `ps_6_0` | ピクセルシェーダー | 画素の色を決める（GLSL のフラグメントシェーダー） |
| `cs_6_0` | コンピュートシェーダー | 汎用の並列計算 |
| `gs_6_0` / `hs_6_0` / `ds_6_0` | ジオメトリ・ハル・ドメイン | 図形の追加・テッセレーション |
| `ms_6_5` / `as_6_5` | メッシュ・増幅シェーダー | 頂点処理を置き換える新しいパイプライン |
| `lib_6_3` | ライブラリ | レイトレーシング（DXR）のシェーダー群 |

| Shader Model | 主な追加機能 |
| --- | --- |
| 6.0 | DXIL への移行、Wave 演算、64 ビット整数 |
| 6.2 | 16 ビットの数値型（`-enable-16bit-types`） |
| 6.5 | メッシュシェーダー、DXR 1.1 |
| 6.6 | `ResourceDescriptorHeap` による直接インデックス、64 ビットアトミック |
| 6.9 | 長いベクトル（最大 1024 要素）、DXR 1.2 |

古い `fxc`（`vs_5_0` などの SM 5.x まで）も残っていますが、新しく書くなら DXC と SM 6.x を使います。

```sh
dxc -T ps_6_6 -E PSMain shader.hlsl -Fo shader.ps.cso
dxc -T vs_6_6 -E VSMain shader.hlsl -Fo shader.vs.cso
dxc -HV 2021 -T cs_6_0 -E main shader.hlsl        # 言語の版を明示する（既定は 2021）
```

### スカラー・ベクトル・行列の型

スカラー型は `float`・`int`・`uint`・`bool`・`double`・`half` などで、ベクトルは `float3`、行列は `float4x4` のように要素数を型名に付けて書きます。成分は `xyzw` または `rgba` で読み書きでき、複数並べる書き方を**スウィズル**と呼びます。C と同じく、`int` から `float` などの数値の暗黙の変換が行われます。

```hlsl
// types.hlsl
RWStructuredBuffer<float4> output : register(u0);

[numthreads(1, 1, 1)]
void main()
{
    float f = 1.5;
    int   i = -3;
    uint  u = 7u;                 // 符号なし整数は末尾に u
    bool  b = f > 1.0;
    half  h = 0.5h;               // -enable-16bit-types なしでは 32 ビットとして扱われる

    float3 v = float3(1, 2, 3);   // 整数は float に変換される
    float4 c = float4(v, 1.0);    // 小さいベクトルとスカラーを組み合わせて作る
    float3 one = 1.0;             // スカラーを入れると全成分が同じ値になる
    vector<float, 2> xy = c.xy;   // float2 と同じ型
    float3 bgr = c.bgr;           // (3, 2, 1) 並べ替え

    int t = (int)2.9;             // C と同じキャスト（2。0 方向に切り捨て）
    uint bits = u << 2;           // 28

    output[0] = float4(f * i, t, bits, b ? 1 : 0);   // (-4.5, 2, 28, 1)
    output[1] = float4(bgr + one, h);                // (4, 3, 2, 0.5)
}
```

`float4` を `float3` の変数に入れると、余った成分が切り捨てられ「implicit truncation」の警告が出ます。意図したものなら `.xyz` で明示しておくのが安全です。

### 頂点・ピクセルシェーダーとセマンティクス

シェーダーの入出力には**セマンティクス**（`: POSITION` のような名前）を付け、ホスト側の頂点データやステージ間の受け渡しと対応づけます。`SV_` で始まるものはシステム値で、`SV_Position` はラスタライザーへ渡す位置、`SV_Target` はレンダーターゲットへの出力です。

```hlsl
// triangle.hlsl
struct VSInput {
    float2 position : POSITION;   // 頂点バッファーの "POSITION" 要素
    float3 color    : COLOR;
};

struct VSOutput {
    float4 position : SV_Position;   // クリップ空間の位置（必須）
    float3 color    : COLOR;         // 三角形の内側で補間されてピクセルシェーダーに届く
};

VSOutput VSMain(VSInput input)
{
    VSOutput output;
    output.position = float4(input.position, 0.0, 1.0);
    output.color = input.color;
    return output;
}

float4 PSMain(VSOutput input) : SV_Target   // レンダーターゲット 0 番に書く色
{
    return float4(input.color, 1.0);
}
```

```sh
dxc -T vs_6_0 -E VSMain triangle.hlsl -Fo triangle.vs.cso
dxc -T ps_6_0 -E PSMain triangle.hlsl -Fo triangle.ps.cso
```

ホスト側では、頂点バッファーのどこに何が入っているかを**入力レイアウト**としてセマンティクスの名前で指定します。

```cpp
// 1 頂点 = float2 の位置 + float3 の色 = 20 バイト
D3D12_INPUT_ELEMENT_DESC inputLayout[] = {
    { "POSITION", 0, DXGI_FORMAT_R32G32_FLOAT,    0, 0, D3D12_INPUT_CLASSIFICATION_PER_VERTEX_DATA, 0 },
    { "COLOR",    0, DXGI_FORMAT_R32G32B32_FLOAT, 0, 8, D3D12_INPUT_CLASSIFICATION_PER_VERTEX_DATA, 0 },
};
D3D12_GRAPHICS_PIPELINE_STATE_DESC pso = {};
pso.InputLayout = { inputLayout, 2 };
pso.VS = { vsBytes.data(), vsBytes.size() };   // triangle.vs.cso
pso.PS = { psBytes.data(), psBytes.size() };   // triangle.ps.cso
// ラスタライザー・ブレンド・レンダーターゲットの形式なども設定して CreateGraphicsPipelineState
```

`TEXCOORD0`・`TEXCOORD1` のように末尾の数字（セマンティクスのインデックス）で同じ名前を複数使えます。`SV_VertexID`（頂点番号）や `SV_InstanceID` を引数に付けると、頂点バッファーなしでもその値を受け取れます。

### 定数バッファーとパッキング規則

1 回の描画で共通の値（行列・時刻・ライトの向きなど）は**定数バッファー**で渡します。`cbuffer` の中の変数はグローバル変数のように使え、`ConstantBuffer<T>` を使うと構造体としてまとめて受け取れます。

```hlsl
// constants.hlsl
cbuffer Scene : register(b0) {
    float4x4 viewProj;     // オフセット 0（64 バイト）
    float3   lightDir;     // 64
    float    time;         // 76（float3 の後ろの 4 バイトに詰められる）
    float2   resolution;   // 80
    float    weights[2];   // 96 と 112（配列の要素は 16 バイトずつ）
};

struct Material {
    float4 baseColor;
    float  roughness;
};
ConstantBuffer<Material> material : register(b1);   // 構造体として受け取る

float4 VSMain(float3 pos : POSITION) : SV_Position
{
    return mul(viewProj, float4(pos, 1.0));
}

float4 PSMain(float4 pos : SV_Position) : SV_Target
{
    float2 uv = pos.xy / resolution;     // SV_Position.xy は画素の座標（左上が原点）
    float light = saturate(dot(normalize(lightDir), float3(0, 0, -1)));
    float pulse = 0.5 + 0.5 * sin(time);
    return material.baseColor * light * pulse * (weights[0] + weights[1] * uv.x)
           * (1.0 - material.roughness * 0.5);
}
```

定数バッファーは 16 バイト（`float4` 1 つ分）単位で並び、**1 つの変数が 16 バイトの境界をまたがない**ように配置されます。`float3` の後ろの `float` は同じ 16 バイトに詰められますが、配列の要素は 1 つずつ 16 バイト境界から始まります。C++ 側の構造体を合わせるときは、すき間に埋め草のメンバーを入れます。DXC の `-Fc` で出力される逆アセンブルの先頭に、各メンバーのオフセットが表示されます。

```sh
dxc -T ps_6_0 -E PSMain constants.hlsl -Fc constants.txt   # 先頭のコメントにレイアウトが載る
```

### 制御フローと属性

`if`・`switch`・`for`・`while`・`do-while` は C と同じです。`[unroll]`・`[loop]`・`[branch]`・`[flatten]` などの属性で、ループの展開や分岐の仕方をコンパイラに指示できます。

```hlsl
// flow.hlsl
float4 PSMain(float4 pos : SV_Position) : SV_Target
{
    float2 uv = pos.xy / 256.0;
    float3 color = 0;

    [unroll]                                     // ループを展開する（回数は定数にする）
    for (int i = 1; i <= 4; i++)
        color.r += sin(uv.x * i * 20.0) / i;

    [branch]                                     // 実際に分岐させる（[flatten] は両方実行して選ぶ）
    if (uv.y > 0.5)
        color.g = 1.0;
    else
        color.b = 1.0;

    switch (int(uv.x * 3.0)) {
        case 0:  color *= 0.5; break;
        default: break;
    }

    bool3 mask = uv.xyx > 0.5;                   // ベクトルの比較は成分ごとに bool3 を返す
    float3 picked = select(mask, float3(1, 0, 0), float3(0, 0, 1));   // 成分ごとに選ぶ
    if (any(mask) && color.r < -1.0)
        discard;                                 // この画素を描かない
    return float4(color + picked * 0.1, 1.0);
}
```

HLSL 2021 では `&&`・`||`・`?:` はスカラーにしか使えず、ベクトルには `and()`・`or()`・`select()` を使います（`&&` と `||` は C と同じく短絡評価になりました）。GPU は近くのスレッドをまとめて同じ命令で動かすので、隣り合う画素で分岐の行き先が分かれると両方を実行して待つことになり、遅くなります。

### 関数と引数の修飾子

関数は C と同じ形で定義します。引数は値渡しで、書き戻すときは `out`（出力のみ）か `inout`（入出力）を付けます。**再帰呼び出しはできません**。HLSL 2021 からは関数テンプレートも書けます。

```hlsl
// functions.hlsl
// out 引数で 2 つの値を返す
void ToPolar(float2 p, out float radius, out float angle)
{
    radius = length(p);
    angle = atan2(p.y, p.x);   // GLSL の atan(y, x) にあたる
}

// inout 引数は呼び出し元の変数を書き換える
void Clamp01(inout float3 c)
{
    c = saturate(c);           // 0〜1 に収める
}

// 引数の型が違えば同じ名前で定義できる（オーバーロード）
float Luminance(float3 c) { return dot(c, float3(0.2126, 0.7152, 0.0722)); }
float Luminance(float4 c) { return Luminance(c.rgb); }

// 関数テンプレート（HLSL 2021 以降）
template <typename T>
T Square(T x) { return x * x; }

RWStructuredBuffer<float4> output : register(u0);

[numthreads(1, 1, 1)]
void main()
{
    float r, a;
    ToPolar(float2(0.0, 2.0), r, a);
    float3 c = float3(1.5, -0.5, 0.25);
    Clamp01(c);
    output[0] = float4(r, a, Square(3.0), Square(2));   // (2, 1.5708, 9, 4)
    output[1] = float4(c, Luminance(float4(c, 1.0)));   // (1, 0, 0.25, 0.23)
}
```

### 構造体と配列

`struct` で型を定義し、`{ ... }` の初期化子リストで値を入れられます。HLSL 2021 からは構造体にメンバー関数も書けます。関数の外の配列は `static const` を付けると、シェーダーの中の定数表になります。

```hlsl
// struct.hlsl
struct Ray {
    float3 origin;
    float3 dir;
    float3 At(float t) { return origin + dir * t; }   // メンバー関数
};

struct Sphere {
    float3 center;
    float  radius;
};

static const float kWeights[3] = { 0.25, 0.5, 0.25 };   // 定数の配列

// 光線と球が交わる最初の距離 t を求める
bool Hit(Ray ray, Sphere s, out float t)
{
    float3 oc = ray.origin - s.center;
    float b = dot(oc, ray.dir);
    float c = dot(oc, oc) - s.radius * s.radius;
    float disc = b * b - c;
    t = -b - sqrt(max(disc, 0.0));
    return disc >= 0.0 && t > 0.0;
}

RWStructuredBuffer<float4> output : register(u0);

[numthreads(1, 1, 1)]
void main()
{
    Ray ray = { float3(0, 0, 0), float3(0, 0, 1) };   // メンバーの順に初期化
    Sphere s = { float3(0, 0, 5), 1.0 };
    float t;
    output[0] = Hit(ray, s, t) ? float4(ray.At(t), t) : 0;   // (0, 0, 4, 4)
    output[1] = float4(kWeights[0], kWeights[1], kWeights[2], 0);
}
```

### リソースとレジスター

テクスチャやバッファーは型付きのリソース変数として宣言し、`register` でホスト側から見た番号を付けます。番号の頭文字はリソースの種類を表し、`space` で番号の名前空間を分けられます。

| 頭文字 | 種類 | 例 |
| --- | --- | --- |
| `t` | 読み取り専用（SRV） | `Texture2D`、`StructuredBuffer<T>`、`ByteAddressBuffer` |
| `u` | 読み書き（UAV） | `RWTexture2D<T>`、`RWStructuredBuffer<T>` |
| `b` | 定数バッファー（CBV） | `cbuffer`、`ConstantBuffer<T>` |
| `s` | サンプラー | `SamplerState`、`SamplerComparisonState` |

```hlsl
// resources.hlsl
Texture2D<float4>       albedo    : register(t0);
StructuredBuffer<float> weights   : register(t1);
SamplerState            linearSmp : register(s0);
RWTexture2D<float4>     output    : register(u0);
Texture2D<float4>       extra     : register(t0, space1);   // space が違えば同じ t0 でもよい

[numthreads(8, 8, 1)]
void main(uint3 id : SV_DispatchThreadID)
{
    uint width, height;
    output.GetDimensions(width, height);
    if (id.x >= width || id.y >= height) return;

    float2 uv = (id.xy + 0.5) / float2(width, height);
    float4 filtered = albedo.SampleLevel(linearSmp, uv, 0);   // ミップレベルを指定して補間読み
    float4 texel = albedo.Load(int3(id.xy, 0));               // 整数座標で 1 テクセル読む
    output[id.xy] = lerp(filtered, texel, weights[0]) + extra.Load(int3(0, 0, 0)) * 0.1;
}
```

ピクセルシェーダーでは `albedo.Sample(linearSmp, uv)` で、画面上の変化量から自動でミップレベルを選んで読みます。SM 6.6 以降は `ResourceDescriptorHeap[index]` でディスクリプターヒープから直接リソースを取り出す書き方（バインドレス）もでき、多数のテクスチャを扱うエンジンで使われています。

### グループ共有メモリと同期

`[numthreads]` で指定した 1 グループのスレッドは、`groupshared` 変数で高速なメモリを共有できます。全員の書き込みを待つには `GroupMemoryBarrierWithGroupSync()` を呼びます。グループ内で合計を求め、グループごとの結果をアトミック演算で足し込む例です。

```hlsl
// reduce.hlsl
StructuredBuffer<uint>   input : register(t0);
RWStructuredBuffer<uint> total : register(u0);   // total[0] に全体の合計を足し込む

groupshared uint partial[64];                    // グループ内で共有する配列

[numthreads(64, 1, 1)]
void main(uint3 dtid : SV_DispatchThreadID, uint gi : SV_GroupIndex)
{
    partial[gi] = input[dtid.x];
    GroupMemoryBarrierWithGroupSync();           // 64 スレッド全員が書き終わるまで待つ

    for (uint s = 32; s > 0; s >>= 1) {          // 半分ずつ足し合わせる
        if (gi < s)
            partial[gi] += partial[gi + s];
        GroupMemoryBarrierWithGroupSync();
    }

    if (gi == 0)
        InterlockedAdd(total[0], partial[0]);    // ほかのグループと衝突しないよう原子的に足す
}
```

入力が 1〜256 の 256 個なら、4 グループが起動して `total[0]` は 32896 になります。`GroupMemoryBarrierWithGroupSync` を `if` の中など一部のスレッドしか通らない場所に置くと、動作が未定義になるので注意します。

### Wave 演算

GPU は 32 個や 64 個などのスレッドを**ウェーブ**（NVIDIA ではワープ）という単位でまとめて実行します。SM 6.0 の Wave 演算を使うと、共有メモリやバリアなしで同じウェーブ内の値を集計できます。

```hlsl
// wave.hlsl
StructuredBuffer<uint>   input  : register(t0);
RWStructuredBuffer<uint> total  : register(u0);
RWStructuredBuffer<uint> prefix : register(u1);

[numthreads(64, 1, 1)]
void main(uint3 dtid : SV_DispatchThreadID)
{
    uint v = input[dtid.x];
    uint waveTotal = WaveActiveSum(v);      // 同じウェーブの全レーンの合計
    prefix[dtid.x] = WavePrefixSum(v);      // 自分より前のレーンの合計
    if (WaveIsFirstLane())                  // ウェーブの代表 1 レーンだけが書く
        InterlockedAdd(total[0], waveTotal);
}
```

ウェーブの幅は GPU によって 4〜128 と違うので、`WaveGetLaneCount()` で確かめ、特定の幅を前提にしない書き方にします。`WaveActiveMax`・`WaveActiveBallot`・`WaveReadLaneAt` などもあります。

### 組み込み関数と mul の向き

HLSL の組み込み関数はベクトルにも成分ごとに使えます。GLSL と名前が違うものがあるので、移植のときに気をつけます。

| HLSL | GLSL | 内容 |
| --- | --- | --- |
| `lerp(a, b, t)` | `mix` | 線形補間 |
| `saturate(x)` | `clamp(x, 0.0, 1.0)` | 0〜1 に収める |
| `frac(x)` | `fract` | 小数部 |
| `fmod(x, y)` | `mod`（符号の扱いが違う） | 剰余 |
| `atan2(y, x)` | `atan(y, x)` | 角度 |
| `rsqrt(x)` | `inversesqrt` | 1 / √x |
| `ddx` / `ddy` | `dFdx` / `dFdy` | 隣の画素との差 |
| `mul(a, b)` | `a * b` | 行列の積 |

`*` は行列どうしでも**成分ごとの積**になるので、行列の積は必ず `mul` を使います。`mul(M, v)` は `v` を列ベクトル、`mul(v, M)` は行ベクトルとして扱い、結果が変わります。

```hlsl
// matrix.hlsl
RWStructuredBuffer<float4> output : register(u0);

[numthreads(1, 1, 1)]
void main()
{
    float2x2 m = { 1, 2,     // 1 行目（HLSL の初期化子は行ごとに並べる）
                   3, 4 };   // 2 行目
    float2 v = float2(1, 1);
    output[0] = float4(mul(m, v), mul(v, m));   // (3, 7, 4, 6)
    output[1] = float4(m[1], m._m01, determinant(m));   // m[1] は 2 行目: (3, 4, 2, -2)
}
```

定数バッファーの行列は既定で列ごとに並べたもの（`column_major`）として読まれます。C++ 側の DirectXMath は行ベクトル（`v * M`）の流儀なので、行列を転置して送るか、HLSL 側で `row_major float4x4` と宣言して `mul(v, M)` で使うかのどちらかに揃えます。

### コンパイルエラーと診断

シェーダーには例外がなく、間違いはほとんどがコンパイル時に見つかります。DXC は Clang がもとになっているので、エラーの形式も Clang と同じです。

```hlsl
// broken.hlsl
float4 PSMain(float4 pos : SV_Position) : SV_Target
{
    float3 c = float4(1, 0, 0, 1);   // float4 を float3 に入れている
    return float4(c, colr);           // colr は未定義
}
```

```sh
dxc -T ps_6_0 -E PSMain broken.hlsl
# broken.hlsl:4:12: warning: implicit truncation of vector type [-Wconversion]
# broken.hlsl:5:22: error: use of undeclared identifier 'colr'
dxc -T ps_6_0 -E PSMain -WX shader.hlsl        # 警告もエラーとして扱う
dxc -T ps_6_0 -E PSMain -Zi -Qembed_debug shader.hlsl -Fo shader.cso   # PIX 用のデバッグ情報を埋め込む
```

実行時のゼロ除算や NaN は例外にならず、そのまま値が伝わって画面が黒くなったりちらついたりします。原因を探すときは、値を色に置き換えて表示するか、Windows の PIX や RenderDoc でフレームをキャプチャし、画素ごとにシェーダーの実行をステップ実行します。ホスト側では D3D12 のデバッグレイヤーを有効にすると、リソースの結び付け忘れなどが出力ウィンドウに報告されます。

### #include とプリプロセッサ

HLSL にはモジュールの仕組みがなく、共通コードは C と同じ `#include` で取り込みます。インクルード用のファイルは慣習で `.hlsli` という拡張子にします。`#define`・`#if` で機能を切り替え、コマンドラインの `-D` から値を渡せます。

```hlsl
// common.hlsli
#pragma once
#define PI 3.14159265

float3 LinearToSrgb(float3 c)
{
    return pow(saturate(c), 1.0 / 2.2);   // 簡易的なガンマ補正
}
```

```hlsl
// post.hlsl
#include "common.hlsli"

Texture2D<float4> scene : register(t0);

float4 PSMain(float4 pos : SV_Position) : SV_Target
{
    float3 c = scene.Load(int3(pos.xy, 0)).rgb;
#if USE_TONEMAP
    c = c / (1.0 + c);                    // Reinhard トーンマッピング
#endif
    return float4(LinearToSrgb(c), 1.0);
}
```

```sh
dxc -T ps_6_0 -E PSMain -I shaders -D USE_TONEMAP=1 shaders/post.hlsl -Fo post.cso
```

ゲームエンジンでは、このような `#define` の組み合わせごとに別々のシェーダーをコンパイルします（シェーダーバリアント）。組み合わせが増えすぎるとビルド時間とサイズが膨らむのが悩みどころです。

### Vulkan 向けの SPIR-V にコンパイルする

DXC に `-spirv` を付けると、同じ HLSL から Vulkan 用の SPIR-V を出力できます。Vulkan のリソースは「セット」と「バインディング」の番号で指定するため、`[[vk::binding(バインディング, セット)]]` 属性で明示します（付けない場合は `register` の番号と `space` がそのまま使われます）。

```hlsl
// vulkan.hlsl
struct Params {
    float scale;
    uint  count;
};
[[vk::push_constant]] Params params;            // Vulkan のプッシュ定数で渡す

[[vk::binding(0, 0)]] RWStructuredBuffer<float> data : register(u0);

[numthreads(64, 1, 1)]
void main(uint3 id : SV_DispatchThreadID)
{
    if (id.x < params.count)
        data[id.x] *= params.scale;
}
```

```sh
dxc -spirv -T cs_6_0 -E main -fspv-target-env=vulkan1.3 vulkan.hlsl -Fo vulkan.spv
spirv-val vulkan.spv
# register の種類ごとに番号をずらす（b0 と u0 が同じバインディング 0 番にならないように）
dxc -spirv -T cs_6_0 -E main -fvk-b-shift 10 0 double.hlsl -Fo double.spv
```

`register(u0)` と `register(b0)` は Direct3D では別の番号ですが、Vulkan ではどちらもバインディング 0 番になってしまいます。上の `-fvk-b-shift 10 0` は「セット 0 の `b` レジスターを 10 ずらす」という指定です。D3D12 と Vulkan の両方に対応するエンジンでは、このように 1 つの HLSL から DXIL と SPIR-V の両方を作ります。

### 練習問題

`StructuredBuffer<float> input`（t0）の各要素を、定数バッファー（b0）で渡した `minValue`・`maxValue` を使って 0〜1 に正規化し、`RWStructuredBuffer<float> output`（u0）に書き込むコンピュートシェーダーを書いてみましょう。範囲外の値は 0〜1 に収め、要素数も定数バッファーで渡します。

<details>
<summary>解答例</summary>

```hlsl
// normalize.hlsl
StructuredBuffer<float>   input  : register(t0);
RWStructuredBuffer<float> output : register(u0);

cbuffer Params : register(b0) {
    float minValue;
    float maxValue;
    uint  count;
};

[numthreads(64, 1, 1)]
void main(uint3 id : SV_DispatchThreadID)
{
    if (id.x >= count)
        return;
    float t = (input[id.x] - minValue) / (maxValue - minValue);
    output[id.x] = saturate(t);   // 0 未満は 0、1 を超えたら 1
}
```

```sh
dxc -T cs_6_0 -E main normalize.hlsl -Fo normalize.cso
```

`minValue = 10`、`maxValue = 20` で `[5, 10, 15, 20, 25]` を渡すと、結果は `[0, 0, 0.5, 1, 1]` になります。

</details>
