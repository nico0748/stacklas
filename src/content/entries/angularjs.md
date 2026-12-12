---
name:
  en: AngularJS
aliases:
  - angular.js
  - Angular 1.x
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
icon: devicon:angularjs/angularjs-original.svg
summary:
  ja: Googleが開発した初代Angular（1.x系）。双方向データバインディングとディレクティブでSPAを作る。2021年末で公式サポートが終了（EOL）しており新規採用は非推奨。後継のAngular（2以降）とは別物で、移行は実質的に作り直しになる。
  en: AngularJS — HTML enhanced for web apps (end of life).
useCases:
  - 既存の AngularJS アプリを保守・延命したいとき
  - AngularJS から Angular や他フレームワークへの移行を計画したいとき
links:
  repo: https://github.com/angular/angular.js
  docs: https://docs.angularjs.org/
sources:
  github: angular/angular.js
  npm: angular
platforms:
  - web
languages:
  - javascript
relations:
  alternatives:
    - angular
---

### 読み込み

```html
<script src="https://ajax.googleapis.com/ajax/libs/angularjs/1.8.3/angular.min.js"></script>
```

### モジュールとコントローラー

```html
<div ng-app="app" ng-controller="TodoCtrl as vm">
  <input ng-model="vm.text">
  <button ng-click="vm.add()">Add</button>
  <li ng-repeat="t in vm.todos">{{ t }}</li>
</div>
```

```js
angular.module('app', []).controller('TodoCtrl', function () {
  this.todos = [];
  this.add = () => { this.todos.push(this.text); this.text = ''; };
});
```
