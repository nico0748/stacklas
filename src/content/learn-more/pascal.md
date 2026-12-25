---
can:
  - { text: 画面のあるデスクトップアプリを、部品の配置と短いイベント処理で作れる, see: Lazarus のフォームで一覧を絞り込む }
  - { text: 金額を誤差なく計算し、税率ごとに端数を処理した請求書を出せる, see: 税率ごとに端数を処理する請求書 }
  - { text: 希望休や人数の条件を集合で書き、当番表を自動で組める, see: 希望休を守って当番表を組む }
  - { text: 在庫のようなデータを SQL で読み書きし、失敗したら元に戻せる, see: SQLdb で SQLite の在庫を動かす }
  - { text: 決まった形のデータを、変換なしでファイルに置いて直接書き換えられる, see: レコードをそのままファイルに置く }
note: Free Pascal で確かめたコードです。先頭の {$IFDEF FPC} の行は、Free Pascal を Delphi 互換の文法に切り替える指定です。
checked: Free Pascal 3.2.2 と Lazarus 3.0（Linux、GTK2）、SQLite 3.45 で実行。Delphi では動かしていない
---

## この言語ならではの書き方

### 範囲を型にして表の添字に使う

> 「月曜から金曜」「9 時から 17 時」を型にして、外れた値をコンパイルか実行の時点で止める。

```pascal
program Booking;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}
{$R+}                                       // 範囲の検査を有効にする

uses SysUtils;

type
  TDay = (Mon, Tue, Wed, Thu, Fri, Sat, Sun);
  TWeekday = Mon..Fri;                      // 列挙型の一部だけの型
  THour = 9..17;                            // 9 から 17 しか入らない整数
  TRoom = 'A'..'C';

const
  DayName: array[TWeekday] of string = ('月', '火', '水', '木', '金');

var
  Used: array[TWeekday, THour] of set of TRoom;   // 曜日と時刻で引く表
  D: TWeekday;
  H: THour;
begin
  Used[Tue, 10] := ['A', 'C'];
  Used[Fri, 17] := ['B'];

  for D := Low(D) to High(D) do
    for H := Low(H) to High(H) do
      if Used[D, H] <> [] then
        WriteLn(DayName[D], ' ', H, '時 A は使用中: ', 'A' in Used[D, H]);
  // 火 10時 A は使用中: TRUE
  // 金 17時 A は使用中: FALSE

  try
    H := StrToInt('18');
  except
    on E: ERangeError do WriteLn(E.Message);      // Range check error
  end;
end.
```

`..` で区切った型を部分範囲型と呼びます。配列の添字には整数だけでなく、列挙型、文字、部分範囲型を置けるので、「時刻から 9 を引く」のようなずらす計算が要りません。`Used[Sat, 17]` と書くと、`range check error while evaluating constants (5 must be between 0 and 4)` というエラーでコンパイルが止まります。

実行時の値を調べるのは `{$R+}` を付けたときだけです。この行を消すと例外は起きず、`H` に 18 が入ったまま先へ進みます。画面やファイルから来た値を扱うプログラムでは `{$R+}` を付けておきます。

### 代入で関数が動くプロパティ

> `P[slLink] := '3366cc'` という代入の裏で、値の検査や変換を走らせる。

```pascal
program Palette;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses SysUtils;

type
  TSlot = (slText, slLink);
  TPalette = class
  private
    FRGB: array[TSlot] of Integer;
    function GetHex(Slot: TSlot): string;
    procedure SetHex(Slot: TSlot; const Value: string);
  public
    property Hex[Slot: TSlot]: string read GetHex write SetHex; default;
  end;

function TPalette.GetHex(Slot: TSlot): string;
begin
  Result := IntToHex(FRGB[Slot], 6);
end;

procedure TPalette.SetHex(Slot: TSlot; const Value: string);
begin
  FRGB[Slot] := StrToInt('$' + Value);         // 16 進数でなければ例外
end;

var
  P: TPalette;
begin
  P := TPalette.Create;
  try
    P[slLink] := '3366cc';                     // SetHex(slLink, '3366cc') が動く
    WriteLn(P[slLink], ' ', P[slText]);        // 3366CC 000000
    P[slText] := 'blue';                       // "$blue" is an invalid integer
  except
    on E: EConvertError do WriteLn(E.Message);
  end;
  P.Free;
end.
```

`read` と `write` のあとには、フィールドの名前もメソッドの名前も書けます。最初はフィールドにつないでおき、検査が必要になったらメソッドに替えても、使う側の `P.X := 1` は変わりません。引数を持つ配列プロパティに `default` を付けると、`P.Hex[slLink]` の `.Hex` を省けます。`TStringList` の `Lines[0]` もこの書き方です。

プロパティは変数ではないので、`Inc(P.Count)` のように `var` 引数へは渡せません。レコード型のプロパティ `Pos: TPoint` の一部だけを `P.Pos.X := 5` と変えることもできず、`Argument cannot be assigned to` というコンパイルエラーになります。`P.Pos := Point(5, P.Pos.Y)` と、まるごと代入します。

### クラスを変数に入れて登録する

> `uses` に 1 行足すだけで機能が増える、プラグインのような構成を作る。

3 つのファイルに分けます。1 つ目は、出力形式の共通の形と、登録先の一覧です。

```pascal
unit Exporters;                           // exporters.pas
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

interface

type
  TExporter = class
    class function Ext: string; virtual; abstract;
    function Row(const Cells: array of string): string; virtual; abstract;
  end;
  TExporterClass = class of TExporter;    // TExporter の子孫の「クラス」を入れる型

var
  Known: array of TExporterClass;

implementation

end.
```

```pascal
unit CsvExport;                           // csvexport.pas
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

interface                                 // 外に見せるものは何もない

implementation

uses SysUtils, Exporters;

type
  TCsv = class(TExporter)
    class function Ext: string; override;
    function Row(const Cells: array of string): string; override;
  end;

class function TCsv.Ext: string;
begin
  Result := 'csv';
end;

function TCsv.Row(const Cells: array of string): string;
begin
  Result := string.Join(',', Cells);
end;

initialization                            // プログラムの begin より先に動く
  Known := Known + [TCsv];
end.
```

```pascal
program Main;                             // main.pas
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses Exporters, CsvExport;                // CsvExport は並べるだけ

var
  C: TExporterClass;
  E: TExporter;
begin
  for C in Known do
  begin
    E := C.Create;                        // 変数に入っているクラスから作る
    WriteLn(C.ClassName, ' .', C.Ext, ' ', E.Row(['id', 'name']));
    E.Free;
  end;
end.                                      // TCsv .csv id,name
```

`class of TExporter` 型の変数には、オブジェクトではなくクラスそのものが入り、そこから `Create` やクラスメソッドを呼べます。`initialization` は、ユニットが使われるだけで実行されます。`main.pas` は `TCsv` という名前を知らないままで、`uses` から `CsvExport` を外すと何も表示しなくなります。

コンストラクターに処理を書くときは、親で `constructor Create; virtual;` と宣言し、子で `override` します。`virtual` を忘れると、`C` に `TCsv` が入っていても親の `Create` が動き、子の初期化は飛ばされます。

### 番号で呼び分ける message メソッド

> 届いた通知や通信の「種類の番号」を、長い `case` を書かずにメソッドへ振り分ける。

```pascal
program Packets;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

const
  PT_CHAT = 1;

type
  TPacket = record
    ID: Cardinal;                                // 先頭に番号を置く決まり
    Text: string;
  end;

  TClient = class
    procedure OnChat(var P: TPacket); message PT_CHAT;
    procedure DefaultHandler(var P); override;   // どの番号にも合わないとき
  end;

  TMutedClient = class(TClient)
    procedure Mask(var P: TPacket); message PT_CHAT;   // 番号が同じなら差し替わる
  end;

procedure TClient.OnChat(var P: TPacket);
begin
  WriteLn('発言: ', P.Text);
end;

procedure TClient.DefaultHandler(var P);
begin
  WriteLn('未対応: ', TPacket(P).ID);
end;

procedure TMutedClient.Mask(var P: TPacket);
begin
  P.Text := '***';
  inherited;                                     // 同じ番号を持つ親のメソッドへ
end;

var
  C: TClient;
  P: TPacket;
begin
  C := TMutedClient.Create;
  P.Text := 'こんにちは';
  P.ID := PT_CHAT; C.Dispatch(P);                // 発言: ***
  P.ID := 7;       C.Dispatch(P);                // 未対応: 7
  C.Free;
end.
```

`Dispatch` は `TObject` が持つメソッドで、レコードの先頭にある番号を読み、`message` にその番号を書いたメソッドを探して呼びます。子のクラスは、メソッド名が違っても番号が同じなら上書きでき、`virtual` も `override` も書きません。Windows の `WM_SIZE` のような通知を、VCL や LCL の部品が受け取る仕組みがこれです。

番号の付け忘れや打ち間違いはコンパイラには分からず、`DefaultHandler` に落ちます。呼ぶ相手がコードを書く時点で決まっているなら、普通の `virtual` メソッドを使います。

## 一歩進んだ記法

### インターフェースに後片付けを任せる

> `try ... finally` を書かずに、関数を抜けた時点で必ず後始末を走らせる。

```pascal
program Guards;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses SysUtils;

type
  TStep = class(TInterfacedObject)
    FName: string;
    constructor Create(const Name: string);
    destructor Destroy; override;
  end;

constructor TStep.Create(const Name: string);
begin
  FName := Name;
  WriteLn('開始 ', FName);
end;

destructor TStep.Destroy;
begin
  WriteLn('終了 ', FName);
  inherited;
end;

procedure Import(const Text: string);
var
  Guard: IInterface;                   // 呼び出しには使わない
  N: Integer;
begin
  Guard := TStep.Create(Text);
  N := StrToInt(Text);
  WriteLn('2 倍は ', N * 2);
end;                                   // Guard が消え、参照が 0 になって Destroy

begin
  Import('21');                        // 開始 21 / 2 倍は 42 / 終了 21
  try
    Import('abc');                     // 開始 abc / 終了 abc（例外でも片付く）
  except
    on E: Exception do WriteLn(E.Message);   // "abc" is an invalid integer
  end;
end.
```

参照を数えるのはインターフェース型の変数だけです。関数を抜けると、その変数の参照が 1 つ減ります。マウスカーソルを砂時計から戻す、ロックを外す、一時ファイルを消す、といった処理をデストラクターに書いておけば、途中の `Exit` でも例外でも動きます。

同じオブジェクトをクラス型の変数でも持つと、数が合わなくなります。

```pascal
program Mixed;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

type
  TLog = class(TInterfacedObject)
    destructor Destroy; override;
  end;

destructor TLog.Destroy;
begin
  WriteLn('解放');
  inherited;
end;

procedure Use(Log: IInterface);
begin
  WriteLn('使用中');
end;

var
  Log: TLog;                           // クラス型なので数に入らない
begin
  Log := TLog.Create;                  // 参照は 0 のまま
  Use(Log);                            // 使用中 / 解放（引数の間だけ 1 になり、0 に戻る）
  Log.Free;                            // Runtime error 216（もう解放されている）
end.
```

`TInterfacedObject` の子孫は、作った時点からインターフェース型の変数だけで持ちます。

### published プロパティを名前で操作する

> 設定ファイルの `Port=8080` を、項目ごとの `if` を並べずにオブジェクトへ流し込む。

```pascal
program Settings;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses SysUtils, Classes, TypInfo, Variants;

type
  TLevel = (lvInfo, lvDebug);
  TServer = class(TComponent)
  private
    FPort: Integer;
    FLevel: TLevel;
  published                                 // 名前と型の情報が実行ファイルに残る
    property Port: Integer read FPort write FPort default 80;
    property Level: TLevel read FLevel write FLevel default lvInfo;
  end;

var
  S: TServer;
  Conf: TStringList;
  I: Integer;
begin
  S := TServer.Create(nil);
  WriteLn(S.Port);                          // 0（default 80 は初期値ではない）
  Conf := TStringList.Create;
  Conf.CommaText := 'Port=8080,Level=lvDebug,Prot=1';
  for I := 0 to Conf.Count - 1 do
    if IsPublishedProp(S, Conf.Names[I]) then
      SetPropValue(S, Conf.Names[I], Conf.ValueFromIndex[I])
    else
      WriteLn('知らない設定: ', Conf.Names[I]);   // 知らない設定: Prot
  WriteLn(S.Port + 1, ' ', S.Level = lvDebug);  // 8081 TRUE
  Conf.Free;
  S.Free;
end.
```

`published` に置いたプロパティは、名前の文字列から型を調べたり、値を読み書きしたりできます。`SetPropValue` は文字列の `8080` を整数に、`lvDebug` を列挙型の値に直して代入します。Free Pascal では `Variants` を `uses` に入れないと、`No variant support for properties` という例外になります。

同じ情報から、オブジェクトをまるごとテキストに書き出せます。`Conf.Free` の前に次の行を足します（`var` に `Bin: TMemoryStream; Txt: TStringStream;` が要ります）。

```pascal
  Bin := TMemoryStream.Create;
  Txt := TStringStream.Create('');
  Bin.WriteComponent(S);
  Bin.Position := 0;
  ObjectBinaryToText(Bin, Txt);
  Write(Txt.DataString);
  // object TServer
  //   Port = 8080
  //   Level = lvDebug
  // end
```

この形は、画面の部品の配置を保存する Lazarus の `.lfm`、Delphi の `.dfm` と同じものです。`default 80` は「80 なら書き出しを省く」という印でしかないので、初期値はコンストラクターで代入します。書き忘れると、保存した 80 が読み込み後に 0 になります。

### レコードをそのままファイルに置く

> メモリ上の並びのまま読み書きし、3 件目だけを直接書き換えるファイルを作る。

```pascal
program Ledger;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses SysUtils;

type
  TKind = (kSale, kLogin);
  TEntry = packed record                    // すき間なく並べる
    Shop: string[8];                        // 8 バイトまで。中身を直接持つ文字列
    case Kind: TKind of                     // Kind によって、この先の意味が変わる
      kSale:  (Amount: Currency);
      kLogin: (UserID: Integer; Failed: Boolean);
  end;

var
  F: file of TEntry;
  E: TEntry;
begin
  AssignFile(F, 'ledger.dat');
  Rewrite(F);                               // 新しく作る（あれば空にする）
  E.Shop := 'TOKYO'; E.Kind := kSale; E.Amount := 1200.5;
  Write(F, E);
  E.Shop := 'OSAKA'; E.Kind := kLogin; E.UserID := 42; E.Failed := True;
  Write(F, E);

  Seek(F, 1);                               // 先頭を 0 と数えて 1 番へ
  Read(F, E);
  E.Failed := False;
  Seek(F, 1);                               // Read で進んだ分を戻す
  Write(F, E);                              // この 1 件だけを上書き

  Seek(F, 0);
  while not Eof(F) do
  begin
    Read(F, E);
    case E.Kind of
      kSale:  WriteLn(E.Shop, ' ', CurrToStr(E.Amount));      // TOKYO 1200.5
      kLogin: WriteLn(E.Shop, ' ', E.UserID, ' ', E.Failed);  // OSAKA 42 FALSE
    end;
  end;
  WriteLn(FileSize(F), ' 件 x ', SizeOf(TEntry), ' バイト');   // 2 件 x 18 バイト
  CloseFile(F);
end.
```

`file of 型` は、その型の値が同じ大きさで並んだファイルです。`Seek` の単位もバイトではなく件数なので、何万件あっても 1 件だけを読み書きできます。`record` の中の `case` は可変部と呼び、`Amount` と `UserID` が同じ場所を共有します。`Kind` と違う側を読んでもエラーにならず、でたらめな値が返るので、必ず `case E.Kind of` で分けて読みます。

普通の `string` は中身への参照なので、ここには置けません。`string[8]` を `string` に替えると `Typed files cannot contain reference-counted types.` でコンパイルが止まります。`string[8]` の 8 は文字数ではなくバイト数で、UTF-8 の日本語なら 3 文字目の途中で切れます。

## 小さな実装例

### 税率ごとに端数を処理する請求書

> 小数を誤差なく持つ `Currency` で、金額の計算と 3 桁区切りの表示までを済ませる。

`品名,数量,単価,税率` の CSV を標準入力から読み、税率ごとの合計と消費税を出すプログラムです。`invoice.pas` として保存します。

```pascal
program Invoice;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}
{$R+}

uses SysUtils;

type
  TRate = (trReduced, trStandard);              // 軽減税率と標準税率

const
  Percent: array[TRate] of Integer = (8, 10);

function RateOf(const Text: string): TRate;
var
  R: TRate;
begin
  for R := Low(R) to High(R) do
    if Percent[R] = StrToInt(Text) then Exit(R);
  raise EConvertError.CreateFmt('税率 %s は扱えません', [Text]);
end;

function Yen(Value: Currency): string;
begin
  Result := FormatCurr('#,##0', Value);
end;

var
  Net: array[TRate] of Currency;                // 税率ごとの税抜き合計
  Line: string;
  Cells: TArray<string>;
  R: TRate;
  Amount, Tax, Total: Currency;
begin
  while not Eof do
  begin
    ReadLn(Line);
    try
      Cells := Line.Split([',']);
      R := RateOf(Cells[3]);
      Amount := StrToInt(Cells[1]) * StrToCurr(Cells[2]);
    except
      on E: Exception do begin WriteLn(StdErr, Line, ' → ', E.Message); Halt(1); end;
    end;
    Net[R] := Net[R] + Amount;
    WriteLn(Yen(Amount):8, ' (', Percent[R], '%) ', Cells[0]);
  end;

  Total := 0;
  for R := Low(R) to High(R) do
  begin
    Tax := Trunc(Net[R] * Percent[R] / 100);    // 切り捨ては税率ごとに 1 回だけ
    WriteLn(Format('%d%% 対象 %s 円、消費税 %s 円', [Percent[R], Yen(Net[R]), Yen(Tax)]));
    Total := Total + Net[R] + Tax;
  end;
  WriteLn('合計 ', Yen(Total), ' 円');
end.
```

```text
コーヒー豆,3,1280,8
牛乳,12,198.5,8
紙コップ,40,12.35,10
フィルター,2,453,10
```

上の内容を `items.csv` に保存して実行します。

```sh
fpc invoice.pas
./invoice < items.csv
```

```text
   3,840 (8%) コーヒー豆
   2,382 (8%) 牛乳
     494 (10%) 紙コップ
     906 (10%) フィルター
8% 対象 6,222 円、消費税 497 円
10% 対象 1,400 円、消費税 140 円
合計 8,259 円
```

`Currency` は、金額を 1 万倍した 64 ビット整数で持つ型です。0.1 を 10 回足した結果は、`Double` では 1 と等しくなりませんが、`Currency` では等しくなります。代わりに、小数 5 桁目からは丸められます。税率を列挙型にしてあるので、税率が増えたときは `TRate` と `Percent` に 1 つずつ足します。片方だけ直すと、配列の要素数が合わずコンパイルエラーになります。

### 希望休を守って当番表を組む

> 「入れる人」から「休みたい人」を引き算するように、条件を集合の式で書く。

4 人から毎日 2 人を選び、1 週間の当番表を作るプログラムです。希望休、週 4 日まで、3 日続けて出ない、鍵を持つ人が必ず 1 人、という条件をすべて満たす組み方を探します。`shift.pas` として保存します。

```pascal
program Shift;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

type
  TStaff = (Sato, Suzuki, Mori, Kato);
  TTeam = set of TStaff;
  TDay = 1..7;

const
  StaffName: array[TStaff] of string = ('佐藤', '鈴木', '森　', '加藤');
  DayOff: array[TStaff] of set of TDay = ([1, 2], [6, 7], [3], [5]);   // 希望休
  KeyHolders: TTeam = [Sato, Mori];
  MaxDays = 4;

var
  Plan: array[TDay] of TTeam;
  Count: array[TStaff] of Integer;                // ここまでに出た日数
  S: TStaff;
  D: TDay;

function Fill(Day: Integer): Boolean;             // Day 日目から先を埋める
var
  Free: TTeam;
  S, A, B: TStaff;
begin
  if Day > High(TDay) then Exit(True);
  Free := [Low(TStaff)..High(TStaff)];
  for S in Free do
    if (Day in DayOff[S]) or (Count[S] = MaxDays) then Exclude(Free, S);
  if Day > 2 then
    Free := Free - Plan[Day - 1] * Plan[Day - 2]; // 前の 2 日とも出た人を除く

  for A in Free do
    for B in Free - [A] do
      if [A, B] * KeyHolders <> [] then
      begin
        Plan[Day] := [A, B];
        Inc(Count[A]); Inc(Count[B]);
        if Fill(Day + 1) then Exit(True);
        Dec(Count[A]); Dec(Count[B]);             // 行き詰まったら次の組を試す
      end;
  Result := False;
end;

begin
  if not Fill(1) then begin WriteLn('組み方がありません'); Halt(1); end;
  for S := Low(S) to High(S) do
  begin
    Write(StaffName[S], ' ');
    for D := Low(D) to High(D) do
      if S in Plan[D] then Write('出')
      else if D in DayOff[S] then Write('休')
      else Write('・');
    WriteLn;
  end;
end.
```

```sh
fpc shift.pas
./shift
```

```text
佐藤 休休出出・出出
鈴木 出出・出出休休
森　 出出休・出出・
加藤 ・・出・休・出
```

集合には `+`（どちらかにある）、`-`（取り除く）、`*`（両方にある）の演算子があります。`Plan[Day - 1] * Plan[Day - 2]` は「前日も前々日も出た人」、`[A, B] * KeyHolders <> []` は「2 人のどちらかが鍵を持つ」です。要素にできるのは順番が 0〜255 の値までで、名前の文字列を入れる集合は作れません。

## ライブラリと組み合わせる

### Lazarus のフォームで一覧を絞り込む

> 部品を置いてイベントに数行書くだけで、Windows、macOS、Linux のネイティブ画面を作る。

[Lazarus](https://www.lazarus-ide.org/) を入れると、画面の部品集 LCL も一緒に入ります。「プロジェクト → 新規プロジェクト → アプリケーション」でフォームを作り、TEdit と TListBox を置いて、名前を `Search` と `List` に変えます。置いた結果は `unit1.lfm` に保存されます（位置と大きさの行は省いて載せています）。

```text
object Form1: TForm1
  OnCreate = FormCreate
  object Search: TEdit
    Align = alTop
    OnChange = SearchChange
  end
  object List: TListBox
    Align = alClient
  end
end
```

自分で書くのは、`unit1.pas` の `Tools` と 2 つの手続きの中身です。残りは Lazarus が作ります。

```pascal
unit Unit1;
{$mode objfpc}{$H+}

interface

uses
  SysUtils, Classes, Forms, Controls, StdCtrls;

type
  TForm1 = class(TForm)
    Search: TEdit;                          // フォームに置いた部品が、ここに並ぶ
    List: TListBox;
    procedure FormCreate(Sender: TObject);
    procedure SearchChange(Sender: TObject);
  end;

var
  Form1: TForm1;

implementation

{$R *.lfm}                                  // フォームを実行ファイルに含める

const
  Tools: array[0..3] of string = ('Delphi', 'Free Pascal', 'Lazarus', 'SQLite');

procedure TForm1.FormCreate(Sender: TObject);
begin
  SearchChange(Search);                     // 最初は全件を出す
end;

procedure TForm1.SearchChange(Sender: TObject);
var
  Tool, Key: string;
begin
  Key := LowerCase(Search.Text);
  List.Items.Clear;
  for Tool in Tools do
    if (Key = '') or (Pos(Key, LowerCase(Tool)) > 0) then
      List.Items.Add(Tool);
  Caption := Format('%d 件', [List.Items.Count]);
end;

end.
```

実行して `la` と打つと、一覧は Lazarus の 1 行だけになります。コンソールのプログラムは上から順に進みますが、フォームでは入力のたびに `SearchChange` が呼ばれ、終わると待ち状態に戻ります。`OnChange` は「どのオブジェクトの、どのメソッドか」を組で持つ型（`procedure(Sender: TObject) of object`）のプロパティなので、実行中に別のメソッドへ差し替えることもできます。

画面とコードは、メソッドの名前だけでつながっています。`unit1.pas` の側だけで名前を変えるとコンパイルは通り、起動したときに `Error reading Search.OnChange: Invalid value for property` というダイアログが出ます。名前はオブジェクトインスペクターの側で変えます。Delphi の VCL も同じ作りで、見た目のファイルは `.dfm` になります。

### SQLdb で SQLite の在庫を動かす

> 在庫の増減をまとめて確定し、途中で失敗したらすべて取り消す。

SQLdb は Free Pascal に付属するデータベース用のユニット群です。[SQLite](/entries/sqlite/) のライブラリは別に入れます（Debian や Ubuntu では `sudo apt install libsqlite3-dev`）。

```pascal
program Stock;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses {$IFDEF UNIX}cwstring,{$ENDIF} SysUtils, SQLDB, SQLite3Conn;

var
  Conn: TSQLite3Connection;
  Tran: TSQLTransaction;
  Q: TSQLQuery;

procedure Move(const Item: string; Diff: Integer);
begin
  Q.SQL.Text := 'UPDATE stock SET qty = qty + :diff WHERE item = :item';
  Q.ParamByName('diff').AsInteger := Diff;
  Q.ParamByName('item').AsString := Item;
  Q.ExecSQL;
  if Q.RowsAffected <> 1 then
    raise Exception.CreateFmt('商品がありません: %s', [Item]);
end;

begin
  Conn := TSQLite3Connection.Create(nil);
  Tran := TSQLTransaction.Create(Conn);        // Conn を持ち主にする
  Q := TSQLQuery.Create(Conn);
  try
    Conn.DatabaseName := ':memory:';           // ファイル名を書けば保存される
    Conn.Transaction := Tran;
    Q.DataBase := Conn;
    Conn.ExecuteDirect('CREATE TABLE stock(item TEXT PRIMARY KEY, qty INTEGER)');
    Conn.ExecuteDirect('INSERT INTO stock VALUES (''ペン'', 10), (''本'', 3)');
    Tran.Commit;

    try
      Move('ペン', -4);
      Move('ノート', 4);
      Tran.Commit;
    except
      on E: Exception do
      begin
        Tran.Rollback;                         // ペンの -4 も取り消される
        WriteLn(E.Message);                    // 商品がありません: ノート
      end;
    end;

    Q.SQL.Text := 'SELECT item, qty FROM stock ORDER BY qty DESC';
    Q.Open;
    while not Q.EOF do
    begin
      WriteLn(Q.FieldByName('item').AsString, ' ', Q.FieldByName('qty').AsInteger);
      Q.Next;
    end;                                       // ペン 10 / 本 3
  finally
    Conn.Free;                                 // Tran と Q も一緒に解放される
  end;
end.
```

値は `:item` の場所に別に渡すので、文字列をつないで SQL を作る必要がなく、`'` を含む商品名でも壊れません。`TSQLTransaction.Create(Conn)` の引数は「持ち主」です。`TComponent` の子孫は、持ち主が解放されるときに一緒に解放されるので、部品が増えても `Free` は 1 回で済みます。

`cwstring` は、Linux などの Unix 系で日本語の文字コード変換を受け持つユニットで、`uses` の先頭に置きます。外すと、`AsString` で渡した日本語が検索に一致しなくなり、上の例は 1 件目の `ペン` で「商品がありません」になりました。Lazarus のフォームでは、`Q` を TDataSource と TDBGrid につなぐと、同じ問い合わせの結果が編集できる表になります。
