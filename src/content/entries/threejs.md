---
name:
  en: Three.js
aliases:
  - three
  - threejs
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: devicon:threejs/threejs-original.svg
summary:
  ja: ブラウザで3Dグラフィックスを描くためのJavaScriptライブラリ。シーン・カメラ・ライト・マテリアル・glTF読み込みなどを高水準APIで扱え、WebGLに加えてWebGPUレンダラーも持つ。ReactからはReact Three Fiberで使われることが多い。
  en: JavaScript 3D library.
useCases:
  - ブラウザで 3D のシーンやモデルを表示したいとき
  - glTF の 3D モデルを Web ページに読み込みたいとき
  - React Three Fiber で 3D 表現を React に組み込みたいとき
links:
  website: https://threejs.org/
  repo: https://github.com/mrdoob/three.js
  docs: https://threejs.org/docs/
sources:
  github: mrdoob/three.js
  npm: three
platforms:
  - web
languages:
  - javascript
relations:
  pairs:
    - vite
---

### インストール

```sh
npm install three
```

### 回転する立方体

```js
import * as THREE from 'three';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 1000);
camera.position.z = 3;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

const cube = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshNormalMaterial());
scene.add(cube);

renderer.setAnimationLoop(() => {
  cube.rotation.y += 0.01;
  renderer.render(scene, camera);
});
```

### マウスで視点操作

```js
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const controls = new OrbitControls(camera, renderer.domElement);
```
