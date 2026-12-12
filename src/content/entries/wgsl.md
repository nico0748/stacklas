---
name:
  en: WGSL
aliases:
  - WebGPU Shading Language
  - WebGPU
  - シェーダー言語
category:
  main: languages
  sub: language
tags:
  - spec
icon: devicon:webgpu/webgpu-original.svg
summary:
  ja: WebGPU のために W3C で策定された、Rust に似た構文の GPU 向けシェーダー言語。ブラウザでの 3D 描画や GPU 計算（three.js の WebGPU レンダラー、ブラウザ内での機械学習の推論など）に使われ、Rust の wgpu や Google の Dawn を通じてネイティブアプリでも動く。2025 年 11 月までに Chrome・Edge・Firefox・Safari のすべてで WebGPU が使えるようになり、仕様は W3C の勧告候補（Candidate Recommendation）の段階で更新が続いている。
  en: The shading language of WebGPU, with a Rust-like syntax.
useCases:
  - WebGPUでブラウザ上の3D描画を書きたいとき
  - ブラウザのGPUで機械学習などの計算を動かしたいとき
  - three.jsのWebGPUレンダラー向けにシェーダーを書きたいとき
links:
  website: https://www.w3.org/TR/WGSL/
  repo: https://github.com/gpuweb/gpuweb
  docs: https://google.github.io/tour-of-wgsl/
sources:
  github: gpuweb/gpuweb
  versionFrom: none
version: W3C CRD 2026-11-28
platforms:
  - web
  - linux
  - macos
  - windows
  - android
  - ios
languages:
  - wgsl
relations:
  pairs:
    - javascript
    - typescript
    - rust
    - threejs
---

### naga で検証と変換

wgpu プロジェクトの naga-cli で構文と型をチェックし、ほかのシェーダー言語に変換する

```sh
cargo install naga-cli
naga shader.wgsl                      # 問題がなければ Validation successful
naga shader.wgsl shader.spv           # SPIR-V（Vulkan）
naga shader.wgsl shader.metal         # Metal Shading Language
naga shader.wgsl shader.hlsl          # HLSL
```

GLSL（Vulkan 向けの #version 450 など）や SPIR-V から WGSL に変換する

```sh
naga shader.frag.glsl shader.wgsl     # ステージは .frag.glsl / .vert.glsl / .comp.glsl で判断
naga --input-kind glsl --shader-stage frag shader.frag shader.wgsl
naga shader.spv shader.wgsl
```

### ブラウザでのコンパイル結果

シェーダーモジュールを作り、エラーと警告を行番号つきで取り出す

```js
const module = device.createShaderModule({ code });
const { messages } = await module.getCompilationInfo();
for (const m of messages) console.log(`${m.lineNum}:${m.linePos} ${m.type}: ${m.message}`);
```

ブラウザが対応する WGSL の言語拡張を確かめる

```js
console.log([...navigator.gpu.wgslLanguageFeatures]);
```
