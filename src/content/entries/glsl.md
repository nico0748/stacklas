---
name:
  en: GLSL
aliases:
  - OpenGL Shading Language
  - GLSL ES
  - シェーダー言語
category:
  main: languages
  sub: language
tags:
  - spec
icon: devicon:opengl/opengl-original.svg
summary:
  ja: OpenGL・OpenGL ES・WebGL・Vulkan で使う、C に似た構文の GPU 向けシェーダー言語。three.js や Shadertoy などブラウザの 3D 表現、モバイルゲーム、glslang で SPIR-V に変換して使う Vulkan アプリで書かれている。言語の版は 2017 年の GLSL 4.60 が最新で、メッシュシェーダーやレイトレーシングなどの新機能は GL_EXT_ で始まる拡張として追加されている。
  en: C-like shading language for OpenGL, OpenGL ES, WebGL and Vulkan.
useCases:
  - WebGLやthree.jsでブラウザの3D表現やビジュアルエフェクトを作りたいとき
  - Shadertoyのようにフラグメントシェーダーで絵を描きたいとき
  - OpenGLやVulkanアプリのGPU処理を書きたいとき
links:
  website: https://www.khronos.org/opengl/wiki/OpenGL_Shading_Language
  repo: https://github.com/KhronosGroup/GLSL
  docs: https://registry.khronos.org/OpenGL/specs/gl/GLSLangSpec.4.60.html
sources:
  github: KhronosGroup/GLSL
  versionFrom: none
version: "4.60"
platforms:
  - linux
  - macos
  - windows
  - ios
  - android
  - web
languages:
  - glsl
relations:
  alternatives:
    - hlsl
    - wgsl
  pairs:
    - threejs
    - javascript
    - cpp
---

### glslang で検証とコンパイル

Khronos の参照コンパイラ glslang でシェーダーを検証する（拡張子 .vert / .frag / .comp でステージを判断）

```sh
glslangValidator --version
glslangValidator shader.frag
glslangValidator -S frag shader.glsl      # 拡張子でステージが分からないとき
```

Vulkan 向けに SPIR-V を出力する

```sh
glslangValidator -V --target-env vulkan1.3 shader.comp -o shader.spv
glslc -O shader.frag -o frag.spv          # Vulkan SDK の glslc（shaderc）
```

### SPIR-V の確認と変換

SPIR-V を検証・逆アセンブルする（SPIRV-Tools）

```sh
spirv-val shader.spv
spirv-dis shader.spv | less
```

SPIRV-Cross で SPIR-V を GLSL ES・HLSL・Metal Shading Language に変換する

```sh
spirv-cross shader.spv --es --version 300           # WebGL 2 向けの GLSL ES 3.00
spirv-cross shader.spv --hlsl --shader-model 60     # HLSL
spirv-cross shader.spv --msl                        # Metal
```

### WebGL 2 でのコンパイル

ブラウザでは JavaScript から文字列としてコンパイルし、失敗したらログを見る

```js
const shader = gl.createShader(gl.FRAGMENT_SHADER);
gl.shaderSource(shader, source);   // source の 1 行目は "#version 300 es"
gl.compileShader(shader);
if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
```
