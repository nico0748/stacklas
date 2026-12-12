---
name:
  en: Leaflet
aliases:
  - leaflet.js
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: si:leaflet
summary:
  ja: モバイル対応のインタラクティブな地図を作るための軽量JavaScriptライブラリ。OpenStreetMapなどのタイル地図にマーカー・ポップアップ・GeoJSONレイヤーを重ねられ、プラグインが豊富。Web地図ライブラリの定番。BSD-2-Clause。
  en: JavaScript library for mobile-friendly interactive maps.
useCases:
  - OpenStreetMap の地図にマーカーやポップアップを載せたいとき
  - GeoJSON のデータを Web 地図に重ねて表示したいとき
  - モバイル対応の軽量な地図をサイトに埋め込みたいとき
links:
  website: https://leafletjs.com/
  repo: https://github.com/Leaflet/Leaflet
  docs: https://leafletjs.com/reference.html
sources:
  github: Leaflet/Leaflet
  npm: leaflet
platforms:
  - web
languages:
  - javascript
---

### インストール

```sh
npm install leaflet
```

```html
<div id="map" style="height: 400px"></div>
```

### 地図とマーカー

```js
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const map = L.map('map').setView([35.681, 139.767], 13);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors',
}).addTo(map);

L.marker([35.681, 139.767]).addTo(map).bindPopup('Tokyo Station');
```

### GeoJSON を重ねる

```js
L.geoJSON(geojsonData, { style: { color: '#ff7800' } }).addTo(map);
```
