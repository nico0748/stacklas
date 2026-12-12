---
name:
  en: Angular Material
aliases:
  - '@angular/material'
  - Angular CDK
  - '@angular/cdk'
category:
  main: web
  sub: ui
tags:
  - oss
  - library
icon: devicon:angularmaterial/angularmaterial-original.svg
summary:
  ja: Angularチームが開発するMaterial Design（M3）準拠の公式UIコンポーネントライブラリ。アクセシビリティ・国際化・テーマ機能を備え、振る舞いだけを提供するComponent Dev Kit（CDK）も含む。Angularアプリの標準的な選択肢。
  en: Material Design components for Angular.
useCases:
  - Angular アプリに公式の UI コンポーネントを使いたいとき
  - Material Design に沿った画面を作りたいとき
  - CDK で見た目を持たない振る舞いだけを使いたいとき
links:
  website: https://material.angular.dev/
  repo: https://github.com/angular/components
  docs: https://material.angular.dev/guide/getting-started
sources:
  github: angular/components
  npm: '@angular/material'
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - angular
  alternatives:
    - primeng
---

### 導入

テーマ・フォント・アニメーションの設定まで自動で行う

```sh
ng add @angular/material
```

### ボタン

```ts
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-save-button',
  imports: [MatButtonModule],
  template: `<button matButton="filled" (click)="save()">Save</button>`,
})
export class SaveButton {}
```

`matButton` の外観は `text` / `filled` / `tonal` / `outlined` / `elevated`

### フォーム

```html
<mat-form-field>
  <mat-label>Name</mat-label>
  <input matInput [(ngModel)]="name">
</mat-form-field>
```
