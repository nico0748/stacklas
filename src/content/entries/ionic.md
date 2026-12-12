---
name:
  en: Ionic Framework
aliases:
  - ionic
  - '@ionic/core'
  - '@ionic/react'
  - '@ionic/angular'
  - '@ionic/vue'
category:
  main: web
  sub: ui
tags:
  - oss
  - library
  - cli
icon: devicon:ionic/ionic-original.svg
summary:
  ja: Web Componentsで作られたモバイル向けUIツールキット。iOS・Android風の見た目に自動で切り替わるコンポーネントを持ち、Angular・React・Vueから使える。ネイティブアプリ化はCapacitorと組み合わせて行う。
  en: A powerful cross-platform UI toolkit for building native-quality iOS, Android, and Progressive Web Apps with HTML, CSS, and JavaScript.
useCases:
  - Web 技術でモバイルアプリの UI を作りたいとき
  - iOS と Android で自然な見た目の画面を 1 つのコードで作りたいとき
  - Capacitor と組み合わせてネイティブアプリ化したいとき
links:
  website: https://ionicframework.com/
  repo: https://github.com/ionic-team/ionic-framework
  docs: https://ionicframework.com/docs
sources:
  github: ionic-team/ionic-framework
  npm: '@ionic/core'
platforms:
  - web
  - ios
  - android
languages:
  - typescript
relations:
  pairs:
    - angular
    - react
    - vue
  alternatives:
    - react-native
    - flutter
---

### プロジェクト作成

```sh
npm install -g @ionic/cli
ionic start myApp tabs --type=react
cd myApp
ionic serve
```

### ネイティブアプリ化（Capacitor）

```sh
ionic capacitor add ios
ionic capacitor run android
```

### コンポーネント

```tsx
import { IonButton, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';

<IonPage>
  <IonHeader><IonToolbar><IonTitle>Home</IonTitle></IonToolbar></IonHeader>
  <IonContent className="ion-padding">
    <IonButton expand="block">Start</IonButton>
  </IonContent>
</IonPage>;
```
