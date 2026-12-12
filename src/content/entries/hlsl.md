---
name:
  en: HLSL
aliases:
  - High-Level Shading Language
  - DirectX Shader Compiler
  - DXC
  - シェーダー言語
category:
  main: languages
  sub: language
tags:
  - oss
summary:
  ja: Microsoft が Direct3D 用に開発した、C に似た構文の GPU 向けシェーダー言語。Windows や Xbox のゲーム、Unity・Unreal Engine のシェーダーで標準的に使われ、DirectX Shader Compiler（DXC）を使えば Vulkan 向けの SPIR-V にもコンパイルできる。2026 年 2 月に Shader Model 6.9 が正式版になり、最大 1024 要素の長いベクトルや DXR 1.2 のレイトレーシング機能が使えるようになった。
  en: Microsoft's C-like shading language for Direct3D, also compiled to SPIR-V for Vulkan.
useCases:
  - DirectXを使ったWindowsやXboxのゲームでシェーダーを書きたいとき
  - UnityやUnreal Engineでカスタムシェーダーを作りたいとき
  - DXCでSPIR-Vに変換してVulkanでも同じシェーダーを使いたいとき
links:
  website: https://learn.microsoft.com/ja-jp/windows/win32/direct3dhlsl/dx-graphics-hlsl
  repo: https://github.com/microsoft/DirectXShaderCompiler
  docs: https://microsoft.github.io/hlsl-specs/
sources:
  github: microsoft/DirectXShaderCompiler
  versionFrom: none
version: Shader Model 6.9
platforms:
  - windows
  - linux
  - macos
languages:
  - hlsl
relations:
  alternatives:
    - wgsl
  pairs:
    - cpp
    - visual-studio
    - msbuild
---

### DXC でコンパイル

`-T` にステージと Shader Model、`-E` に入口の関数を指定して DXIL（.cso）を出力する

```sh
dxc --version
dxc -T ps_6_6 -E PSMain shader.hlsl -Fo shader.ps.cso
dxc -T cs_6_0 -E main compute.hlsl -Fo compute.cso
```

インクルードパス・マクロ・最適化・警告の扱い

```sh
dxc -T vs_6_0 -E VSMain -I shaders -D USE_FOG=1 -O3 -WX shaders/scene.hlsl -Fo scene.vs.cso
```

### Vulkan 向けの出力

SPIR-V を出力する（`[[vk::binding]]` がないリソースは register の番号がそのまま使われる）

```sh
dxc -spirv -T ps_6_0 -E PSMain -fspv-target-env=vulkan1.3 shader.hlsl -Fo shader.spv
dxc -spirv -T cs_6_0 -E main -fvk-b-shift 10 0 -fvk-t-shift 20 0 compute.hlsl -Fo compute.spv
```

### 中身の確認とデバッグ

DXIL の逆アセンブルを表示し、定数バッファーのレイアウト（オフセット）を確かめる

```sh
dxc -T ps_6_0 -E PSMain shader.hlsl -Fc shader.txt
dxc -dumpbin shader.ps.cso
```

PIX や RenderDoc でシェーダーをデバッグするための情報を埋め込む

```sh
dxc -T ps_6_0 -E PSMain -Zi -Qembed_debug -Od shader.hlsl -Fo shader.ps.cso
```
