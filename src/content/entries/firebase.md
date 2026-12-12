---
name:
  en: Firebase
aliases:
  - firebase-tools
  - Cloud Firestore
  - Firebase Authentication
category:
  main: web
  sub: backend
tags:
  - saas
  - freemium
  - cli
icon: devicon:firebase/firebase-original.svg
summary:
  ja: GoogleのBaaS。認証・Firestore/Realtime Database・ストレージ・Hosting・Cloud Functions・プッシュ通知などをSDKから直接使え、サーバーを持たずにWeb・モバイルアプリを作れる。無料枠（Spark）と従量課金（Blaze）がある。
  en: Google's app development platform with backend services for web and mobile apps.
useCases:
  - サーバーを持たずにモバイルアプリに認証とデータベースを付けたいとき
  - Firestore でクライアントからリアルタイムにデータを同期したいとき
  - プッシュ通知や Hosting までまとめて Google のサービスで揃えたいとき
links:
  website: https://firebase.google.com/
  repo: https://github.com/firebase/firebase-tools
  docs: https://firebase.google.com/docs
sources:
  github: firebase/firebase-tools
  npm: firebase-tools
license: Proprietary
platforms:
  - web
  - ios
  - android
languages:
  - javascript
  - typescript
  - swift
  - kotlin
  - dart
relations:
  pairs:
    - flutter
---

### CLI

```sh
npm install -g firebase-tools
firebase login
firebase init
```

ローカルエミュレーター / デプロイ

```sh
firebase emulators:start
firebase deploy
firebase deploy --only hosting,functions
```

### Web SDK（Firestore）

```js
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs } from 'firebase/firestore';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

await addDoc(collection(db, 'users'), { name: 'Alice' });
const snapshot = await getDocs(collection(db, 'users'));
```
