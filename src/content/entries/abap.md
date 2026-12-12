---
name:
  en: ABAP
aliases:
  - Advanced Business Application Programming
  - ABAP Cloud
  - ABAP Objects
category:
  main: languages
  sub: language
tags:
  - paid
icon: si:sap
summary:
  ja: SAP が開発した業務アプリケーション向けの言語で、S/4HANA などの SAP ERP の画面・帳票・業務ロジックやアドオン開発に使われる。データベースへの問い合わせ（ABAP SQL）を文として書け、いまは CDS ビューと RAP で Fiori アプリの OData サービスを作り、リリース済み API だけを使う「ABAP Cloud」が標準の開発モデル。2026年には Eclipse の ADT に加えて VS Code でも ABAP Cloud の開発ができるようになった。
  en: SAP's proprietary language for building business applications on SAP S/4HANA and SAP BTP.
useCases:
  - SAP S/4HANAの画面や帳票、業務ロジックをアドオンとして開発したいとき
  - Fioriアプリ向けのODataサービスをCDSビューとRAPで作りたいとき
  - SAP BTP上でリリース済みAPIだけを使うクリーンな拡張を書きたいとき
links:
  website: https://developers.sap.com/topics/abap-platform.html
  docs: https://help.sap.com/doc/abapdocu_latest_index_htm/latest/en-US/index.htm
version: ABAP Platform 2025
license: Proprietary
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - abap
relations:
  pairs:
    - eclipse
    - vscode
    - git
  alternatives:
    - java
    - cobol
---

### 開発環境の準備

ABAP のコードは SAP のシステム（SAP BTP ABAP 環境・S/4HANA など）の上で動き、手元ではエディターから接続して開発する。

- Eclipse に ABAP Development Tools（ADT）を追加する: 「Help → Install New Software」で `https://tools.hana.ondemand.com/latest` を指定
- VS Code では SAP の ABAP 拡張を入れて、ABAP Cloud のシステムに接続する
- 練習用には SAP BTP の無料トライアルで ABAP 環境を作れる

### ADT のショートカット

| 操作 | キー |
| --- | --- |
| オブジェクトを開く | Ctrl + Shift + A |
| 構文チェック | Ctrl + F2 |
| 有効化（アクティベート） | Ctrl + F3 |
| まとめて有効化 | Ctrl + Shift + F3 |
| コンソールアプリとして実行（`if_oo_adt_classrun`） | F9 |
| 整形（Pretty Printer） | Shift + F1 |
| ABAP Unit テストを実行 | Ctrl + Shift + F10 |

### abaplint で静的解析

abapGit などで Git に置いた ABAP のソースを、SAP のシステムなしで CI からチェックする（オープンソースのツール）

```sh
npm install --save-dev @abaplint/cli
npx abaplint --default > abaplint.json   # 既定の設定を書き出す
npx abaplint                             # src/ 以下をチェック
npx abaplint --fix                       # 自動修正できるものを直す
```

### よく使う構文

インライン宣言・文字列テンプレート・内部テーブル・コンストラクタ式

```abap
DATA(name) = `ABAP`.
out->write( |Hello, { name }!| ).

TYPES ty_ints TYPE STANDARD TABLE OF i WITH EMPTY KEY.
DATA(nums) = VALUE ty_ints( ( 3 ) ( 1 ) ( 2 ) ).
SORT nums.
DATA(total) = REDUCE i( INIT s = 0 FOR n IN nums NEXT s = s + n ).

LOOP AT nums INTO DATA(num) WHERE table_line > 1.
  out->write( num ).
ENDLOOP.
```

ABAP SQL（ホスト変数には `@` を付ける）

```abap
SELECT carrier_id, connection_id, price
  FROM /dmo/flight
  WHERE carrier_id = @carrier
  INTO TABLE @DATA(flights).
```
