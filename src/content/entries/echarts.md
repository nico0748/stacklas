---
name:
  en: Apache ECharts
aliases:
  - echarts
  - vue-echarts
  - echarts-for-react
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: si:apacheecharts
summary:
  ja: Apacheソフトウェア財団のチャート・可視化ライブラリ。設定オブジェクト（option）を渡すだけで折れ線・棒・地図・ヒートマップ・関係グラフなど多彩なグラフを描け、Canvas/SVGの切り替えや大量データ描画に強い。ダッシュボード用途で広く使われる。
  en: An open source JavaScript visualization library.
useCases:
  - 大量データを扱うダッシュボードのグラフを描きたいとき
  - 地図やヒートマップなど多彩なグラフを設定だけで作りたいとき
  - D3 ほど作り込まずにリッチな可視化をしたいとき
links:
  website: https://echarts.apache.org/
  repo: https://github.com/apache/echarts
  docs: https://echarts.apache.org/handbook/en/get-started/
sources:
  github: apache/echarts
  npm: echarts
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  alternatives:
    - d3
---

### インストール

```sh
npm install echarts
```

### 棒グラフ

```js
import * as echarts from 'echarts';

const chart = echarts.init(document.getElementById('main'));
chart.setOption({
  tooltip: {},
  xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed'] },
  yAxis: { type: 'value' },
  series: [{ type: 'bar', data: [120, 200, 150] }],
});

window.addEventListener('resize', () => chart.resize());
```

### SVG で描画

```js
const chart = echarts.init(dom, null, { renderer: 'svg' });
```
