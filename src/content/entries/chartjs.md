---
name:
  en: Chart.js
aliases:
  - chart.js
  - chartjs
  - react-chartjs-2
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: devicon:chartjs/chartjs-original.svg
summary:
  ja: Canvasに描画するシンプルなチャートライブラリ。棒・折れ線・円・レーダーなど8種類の基本グラフを少ない設定で描け、アニメーションとレスポンシブ対応が標準。手軽さから管理画面やブログで広く使われている。
  en: Simple yet flexible JavaScript charting library for the modern web.
useCases:
  - 管理画面に棒グラフや折れ線グラフを手軽に表示したいとき
  - 少ない設定でアニメーション付きのグラフを描きたいとき
  - ブログ記事にシンプルなグラフを埋め込みたいとき
links:
  website: https://www.chartjs.org/
  repo: https://github.com/chartjs/Chart.js
  docs: https://www.chartjs.org/docs/latest/
sources:
  github: chartjs/Chart.js
  npm: chart.js
platforms:
  - web
languages:
  - javascript
  - typescript
relations:
  alternatives:
    - echarts
---

### インストール

```sh
npm install chart.js
```

### 棒グラフ

```html
<canvas id="myChart"></canvas>
```

```js
import Chart from 'chart.js/auto';

const chart = new Chart(document.getElementById('myChart'), {
  type: 'bar',
  data: {
    labels: ['Red', 'Blue', 'Yellow'],
    datasets: [{ label: '# of Votes', data: [12, 19, 3] }],
  },
  options: { scales: { y: { beginAtZero: true } } },
});
```

### 更新

```js
chart.data.datasets[0].data = [5, 10, 15];
chart.update();
```
