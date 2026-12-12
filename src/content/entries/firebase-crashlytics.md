---
name:
  en: Firebase Crashlytics
aliases:
  - Crashlytics
  - firebase_crashlytics
category:
  main: observability
  sub: error-tracking
tags:
  - saas
summary:
  ja: Google の Firebase に含まれるモバイルアプリ向けクラッシュレポート。iOS・Android・Flutter・Unity のクラッシュと非致命的エラーを自動収集し、影響ユーザー数やバージョン別に優先度付けできる。無料で使え、Google Analytics と連携するとクラッシュ直前の操作ログも見られる。モバイルのクラッシュ収集では事実上の定番。
  en: Crash reporting for Apple, Android, Flutter and Unity apps.
useCases:
  - モバイルアプリのクラッシュを無料で収集したいとき
  - 影響ユーザー数の多いクラッシュから優先して直したいとき
  - Google Analyticsと連携してクラッシュ直前の操作を確認したいとき
links:
  website: https://firebase.google.com/products/crashlytics
  docs: https://firebase.google.com/docs/crashlytics
license: Proprietary (free)
platforms:
  - ios
  - android
languages:
  - kotlin
  - swift
  - dart
relations:
  alternatives:
    - sentry
    - bugsnag
  pairs:
    - flutter
---

### Android（Gradle Kotlin DSL）

`google-services.json` を app/ に置いたうえで、Google Services と Crashlytics の Gradle プラグインを適用する

```kotlin
// app/build.gradle.kts
plugins {
    id("com.android.application")
    id("com.google.gms.google-services")
    id("com.google.firebase.crashlytics")
}

dependencies {
    implementation(platform("com.google.firebase:firebase-bom:<version>"))
    implementation("com.google.firebase:firebase-crashlytics")
}
```

```kotlin
Firebase.crashlytics.log("checkout started")
Firebase.crashlytics.setCustomKey("plan", "pro")
Firebase.crashlytics.recordException(e)   // 非致命的エラーとして記録
```

### Flutter

```sh
flutter pub add firebase_core firebase_crashlytics
flutterfire configure
```

```dart
FlutterError.onError = FirebaseCrashlytics.instance.recordFlutterFatalError;
PlatformDispatcher.instance.onError = (error, stack) {
  FirebaseCrashlytics.instance.recordError(error, stack, fatal: true);
  return true;
};
```
