---
intro: Object Pascal（Delphi / Free Pascal）の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは 1 ファイルで完結するプログラムで、Free Pascal なら fpc ファイル名.pas でコンパイルして実行できます。先頭の {$IFDEF FPC}{$MODE DELPHI}{$ENDIF} は、Free Pascal を Delphi 互換の文法にする指定で、Delphi ではそのまま無視されます。
requires: Free Pascal 3.2 以降、または Delphi 10.4 以降（ジェネリクスと型ヘルパーを使うため）
playground: https://onecompiler.com/pascal
resources:
  - { label: Free Pascal ドキュメント, url: https://www.freepascal.org/docs.html }
  - { label: Lazarus Wiki（日本語ページあり）, url: https://wiki.freepascal.org/ }
  - { label: Delphi 言語ガイド（Embarcadero DocWiki）, url: https://docwiki.embarcadero.com/RADStudio/Florence/en/Delphi_Language_Guide_Index }
  - { label: Delphi Community Edition（無償版）, url: https://www.embarcadero.com/products/delphi/starter }
---

### はじめの一歩

`hello.pas` を作ってコンパイル・実行します。プログラムは `program 名前;` で始まり、`begin` と `end.`（最後はピリオド）の間に処理を書きます。

```pascal
program Hello;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

var
  Name: string;
begin
  WriteLn('Hello, World!');
  Name := 'Pascal';
  WriteLn('こんにちは、', Name, ' さん');
end.
```

```sh
fpc hello.pas        # Free Pascal でコンパイル（実行ファイル hello ができる）
./hello
fpc -O2 hello.pas    # 最適化してコンパイル
```

文字列は `'...'`（シングルクォート）で囲み、代入は `:=`、比較は `=` です。文の区切りは `;` で、大文字・小文字は区別されません。`//` から行末と、`{ }` や `(* *)` で囲んだ部分はコメントです。Delphi では、コンソールアプリのソース（.dpr）に `{$APPTYPE CONSOLE}` を付けます。

### 変数と基本の型

変数は `begin` の前の `var` セクションでまとめて宣言します（Delphi 10.3 以降は `begin` の中で `var X := 1;` とも書けます）。整数の割り算は `div`、余りは `mod`、`/` は常に小数の結果を返します。

```pascal
program TypeSamples;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses SysUtils;

const
  MaxSize = 100;           // 定数

var
  Count: Integer;          // 32 ビット整数
  Big: Int64;
  Ratio: Double;           // 浮動小数点数
  Price: Currency;         // 小数 4 桁の固定小数点（お金の計算向け）
  OK: Boolean;
  Initial: Char;
  Title: string;
begin
  Count := 3;
  Big := 10000000000;
  Ratio := 1.5;
  Price := 0.1 + 0.2;
  OK := True;
  Initial := 'P';
  Title := 'Stacklas';

  WriteLn(7 div 2, ' ', 7 mod 2, ' ', 7 / 2:0:1);   // 3 1 3.5（:0:1 は小数 1 桁で表示）
  WriteLn(Count * Ratio:0:1);                       // 4.5
  WriteLn(CurrToStr(Price));                        // 0.3
  WriteLn(Trunc(3.99), ' ', Round(3.5), ' ', Round(2.5)); // 3 4 2（Round は偶数丸め）
  WriteLn(StrToInt('42') + 1);                      // 43
  WriteLn(StrToIntDef('abc', -1));                  // -1（変換できないときの既定値）
  WriteLn(IntToStr(Count) + '!');                   // 3!
  WriteLn(Big, ' ', OK, ' ', Initial, ' ', Title, ' ', MaxSize); // 10000000000 TRUE P Stacklas 100
end.
```

Pascal は型に厳しく、`Integer` の変数に小数を代入するとコンパイルエラーになります。変換は `Trunc` / `Round` や `IntToStr` / `StrToInt` で明示します。

### 文字列

`string` の添字は 1 から始まります。連結は `+`、書式付きの文字列は `Format` で作ります。`SysUtils` を使うと、`S.ToUpper` のようにメソッド形式でも操作できます（型ヘルパー）。

```pascal
program StringSamples;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses SysUtils, StrUtils;

var
  Lang, Csv: string;
  Parts: TArray<string>;
begin
  Lang := 'pascal';
  WriteLn(UpperCase(Lang), ' は ', Length(Lang), ' 文字');   // PASCAL は 6 文字
  WriteLn(Format('%.2f|%5d|%-4s|', [3.14159, 42, 'ab']));    // 3.14|   42|ab  |
  WriteLn(Lang[1], Lang[Length(Lang)]);                      // pl（添字は 1 から）
  WriteLn(Copy(Lang, 2, 3));                                 // asc（2 文字目から 3 文字）
  WriteLn(Pos('cal', Lang));                                 // 4（見つからなければ 0）
  WriteLn(Trim('  hi  ') + '!');                             // hi!
  WriteLn(StringReplace(Lang, 'p', 'P', []));                // Pascal
  WriteLn(ReverseString('abc'), ' ', DupeString('ab', 3));   // cba ababab

  WriteLn(Lang.ToUpper, ' ', Lang.StartsWith('pas'));        // PASCAL TRUE（型ヘルパー）
  Csv := 'a,b,c';
  Parts := Csv.Split([',']);
  WriteLn(Length(Parts), ' ', Parts[0]);                     // 3 a（Split の結果は 0 から）
  WriteLn(string.Join('-', Parts));                          // a-b-c

  WriteLn('It''s Pascal');                                   // It's Pascal（' は 2 つ重ねる）
  WriteLn('1 行目' + sLineBreak + '2 行目');                  // 改行を挟む
end.
```

### 条件分岐

`if ... then ... else` で分岐します。複数の文を書くときは `begin ... end` で囲みます。`else` の直前の文には `;` を付けません。`case` では値の範囲（`..`）や複数の値で分岐できます。

```pascal
program Conditions;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

var
  Score: Integer;
  Day: Char;
begin
  Score := 72;
  if Score >= 80 then
    WriteLn('A')
  else if Score >= 60 then
    WriteLn('B')                   // B（else の前に ; を付けない）
  else
    WriteLn('C');

  case Score of
    90..100: WriteLn('大');
    50..89:  WriteLn('中');        // 中
  else
    WriteLn('小');
  end;

  Day := 'S';
  case Day of
    'S', 'U': WriteLn('週末');     // 週末
  else
    WriteLn('平日');
  end;

  if (Score > 50) and (Score < 100) then // 比較はかっこで囲む
  begin
    WriteLn('範囲内');
    WriteLn('複数の文は begin ... end で囲む');
  end;

  if Score in [60..100] then       // 集合に含まれるか
    WriteLn('合格');
end.
```

`and` / `or` は比較演算子より優先順位が高いので、`(Score > 50) and (Score < 100)` のように比較をかっこで囲みます。

### ループ

回数を決めて回す `for ... to` / `downto`、コレクションを回す `for ... in`、条件で回す `while` と `repeat ... until` があります。途中で抜けるには `Break`、次の周回へ進むには `Continue` を使います。

```pascal
program Loops;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

const
  Fruits: array[0..1] of string = ('apple', 'banana'); // 型付き定数の配列

var
  I, N: Integer;
  Fruit: string;
  Ch: Char;
begin
  for I := 0 to 2 do
    Write(I, ' ');                  // 0 1 2（終端を含む）
  WriteLn;

  for I := 3 downto 1 do
    Write(I, ' ');                  // 3 2 1
  WriteLn;

  for Fruit in Fruits do            // 配列の要素を順に
    WriteLn(Fruit);                 // apple / banana

  for Ch in 'abc' do
    Write(Ch, '-');                 // a-b-c-
  WriteLn;

  N := 0;
  while N < 3 do
    Inc(N);                         // N := N + 1
  WriteLn(N);                       // 3

  repeat                            // 最低 1 回は実行される
    Dec(N);
  until N = 0;
  WriteLn(N);                       // 0

  for I := 1 to 10 do
  begin
    if I mod 2 = 0 then Continue;   // 偶数は飛ばす
    if I > 7 then Break;            // 7 を超えたら抜ける
    Write(I, ' ');                  // 1 3 5 7
  end;
  WriteLn;
end.
```

### 手続きと関数

値を返さない処理は `procedure`、値を返す処理は `function` で定義します。関数の戻り値は `Result` に代入します。引数に `var` を付けると参照渡し、`const` を付けると変更できない引数になります。

```pascal
program Routines;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses SysUtils;

function Add(A, B: Integer): Integer; overload;
begin
  Result := A + B;
end;

function Add(A, B: Double): Double; overload; // 同じ名前で型違い（オーバーロード）
begin
  Result := A + B;
end;

function Greet(const Name: string; const Greeting: string = 'こんにちは'): string; // 既定値
begin
  Result := Greeting + '、' + Name + ' さん';
end;

procedure DoubleIt(var V: Integer);   // var は参照渡し
begin
  V := V * 2;
end;

procedure DivMod(A, B: Integer; out Q, R: Integer); // out で結果を返す
begin
  Q := A div B;
  R := A mod B;
end;

function Sum(const Nums: array of Integer): Integer; // オープン配列（任意の長さの配列）
var
  N: Integer;
begin
  Result := 0;
  for N in Nums do
    Result := Result + N;
end;

var
  X, Q, R: Integer;
begin
  WriteLn(Add(1, 2), ' ', Add(1.5, 2.0):0:1);  // 3 3.5
  WriteLn(Greet('Ann'));                       // こんにちは、Ann さん
  WriteLn(Greet('Bob', 'やあ'));               // やあ、Bob さん
  X := 10;
  DoubleIt(X);
  WriteLn(X);                                  // 20
  DivMod(17, 5, Q, R);
  WriteLn(Q, ' ', R);                          // 3 2
  WriteLn(Sum([4, 5, 6]));                     // 15
end.
```

同じ名前の関数を複数定義するときは、すべての宣言に `overload;` を付けます。

### 配列・レコード・列挙型・集合

配列は添字の範囲を決める静的配列と、長さを変えられる動的配列（`array of T`）があります。`record` は複数の項目をまとめた値型、列挙型は名前の付いた選択肢、集合（`set of`）は列挙型の組み合わせを表します。

```pascal
program DataTypes;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses SysUtils;

type
  TColor = (clRed, clGreen, clBlue);         // 列挙型
  TColors = set of TColor;                   // 集合

  TPoint2 = record                           // レコード（値型）
    X, Y: Integer;
    function Distance: Double;               // メソッドも持てる
  end;

function TPoint2.Distance: Double;
begin
  Result := Sqrt(X * X + Y * Y);
end;

var
  Scores: array[1..3] of Integer;            // 静的配列（添字 1〜3）
  Nums: TArray<Integer>;                     // 動的配列
  P, Q: TPoint2;
  Palette: TColors;
  C: TColor;
  I: Integer;
begin
  Scores[1] := 70; Scores[2] := 85; Scores[3] := 90;
  WriteLn(Low(Scores), '..', High(Scores));  // 1..3

  SetLength(Nums, 3);                        // 長さを決める（0 から始まる）
  for I := 0 to High(Nums) do
    Nums[I] := I * 10;
  Nums := Nums + [30];                       // 連結
  WriteLn(Length(Nums), ' ', Nums[3]);       // 4 30

  P.X := 3; P.Y := 4;
  Q := P;                                    // レコードはコピーされる
  Q.X := 99;
  WriteLn(P.X, ' ', P.Distance:0:1);         // 3 5.0

  Palette := [clRed, clBlue];
  Include(Palette, clGreen);                 // 集合に追加
  Exclude(Palette, clRed);
  for C in Palette do
    Write(Ord(C), ' ');                      // 1 2（列挙値の順番）
  WriteLn;
  WriteLn(clBlue in Palette);                // TRUE
end.
```

### クラスとオブジェクト

クラスは `class` で定義し、`Create` で作ったオブジェクトは使い終わったら `Free` で解放します（参照カウントによる自動解放はありません）。確実に解放するために `try ... finally` で囲むのが定番の書き方です。

```pascal
program Classes1;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses SysUtils;

type
  TAccount = class
  private
    FOwner: string;                          // フィールドは F で始める慣習
    FBalance: Currency;
  public
    constructor Create(const AOwner: string);
    procedure Deposit(Amount: Currency); virtual; // virtual で上書きを許す
    function ToString: string; override;
    property Owner: string read FOwner;      // 読み取り専用プロパティ
    property Balance: Currency read FBalance;
  end;

  TSavingsAccount = class(TAccount)          // 継承
  public
    procedure Deposit(Amount: Currency); override;
  end;

constructor TAccount.Create(const AOwner: string);
begin
  inherited Create;                          // 親クラスのコンストラクター
  FOwner := AOwner;
end;

procedure TAccount.Deposit(Amount: Currency);
begin
  if Amount <= 0 then
    raise EArgumentException.Create('金額は正の数');
  FBalance := FBalance + Amount;
end;

function TAccount.ToString: string;
begin
  Result := Format('%s: %s 円', [FOwner, CurrToStr(FBalance)]);
end;

procedure TSavingsAccount.Deposit(Amount: Currency);
begin
  inherited Deposit(Amount + 10);            // 親のメソッドを呼ぶ
end;

var
  Acc: TAccount;
begin
  Acc := TAccount.Create('Ann');
  try
    Acc.Deposit(500);
    WriteLn(Acc.ToString);                   // Ann: 500 円
  finally
    Acc.Free;                                // 必ず解放する
  end;

  Acc := TSavingsAccount.Create('Bob');
  try
    Acc.Deposit(100);
    WriteLn(Acc.Balance:0:0);                // 110（実際の型のメソッドが呼ばれる）
    WriteLn(Acc is TSavingsAccount);         // TRUE
  finally
    Acc.Free;
  end;
end.
```

可視性は `private`・`protected`・`public`・`published`（Delphi や Lazarus のフォームデザイナーに表示される）を使い分けます。

### インターフェース

インターフェースは `interface` で定義し、クラスに実装させます。`TInterfacedObject` を継承したクラスをインターフェース型の変数で扱うと、参照カウントで自動的に解放されます。

```pascal
program Interfaces1;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses SysUtils;

type
  IShape = interface
    ['{8A6C3E1F-0E3B-4C5A-9F0B-6D2E9C1A7B42}'] // GUID（as で問い合わせるときに必要）
    function Area: Double;
    function Name: string;
  end;

  TCircle = class(TInterfacedObject, IShape)
  private
    FR: Double;
  public
    constructor Create(R: Double);
    function Area: Double;
    function Name: string;
  end;

  TRect = class(TInterfacedObject, IShape)
  private
    FW, FH: Double;
  public
    constructor Create(W, H: Double);
    function Area: Double;
    function Name: string;
  end;

constructor TCircle.Create(R: Double);
begin
  FR := R;
end;

function TCircle.Area: Double;
begin
  Result := Pi * FR * FR;
end;

function TCircle.Name: string;
begin
  Result := '円';
end;

constructor TRect.Create(W, H: Double);
begin
  FW := W; FH := H;
end;

function TRect.Area: Double;
begin
  Result := FW * FH;
end;

function TRect.Name: string;
begin
  Result := '長方形';
end;

var
  Shapes: array of IShape;
  S: IShape;
begin
  Shapes := [TCircle.Create(1), TRect.Create(3, 4)];
  for S in Shapes do
    WriteLn(S.Name, ': ', Format('%.2f', [S.Area])); // 円: 3.14 / 長方形: 12.00
end.                                                  // Free は不要（参照カウントで解放）
```

### 例外処理

エラーは `raise` で例外を投げ、`try ... except` で受け止めます。`on E: 型 do` で例外の種類ごとに処理を分けられます。後片付けには `try ... finally` を使い、両方が必要なときは入れ子にします。

```pascal
program Errors;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses SysUtils;

type
  EConfigError = class(Exception);           // 独自の例外クラス

function ParsePort(const Text: string): Integer;
begin
  Result := StrToInt(Text);                  // 数値でなければ EConvertError
  if (Result <= 0) or (Result > 65535) then
    raise EConfigError.CreateFmt('範囲外: %d', [Result]);
end;

const
  Inputs: array[0..2] of string = ('8080', 'http', '70000');

var
  S: string;
  Port: Integer;
begin
  for S in Inputs do
  begin
    try
      try
        Port := ParsePort(S);
        WriteLn('ポート ', Port);
      except
        on E: EConvertError do
          WriteLn('数値ではありません: ', S);
        on E: EConfigError do
          WriteLn('設定エラー: ', E.Message);
      end;
    finally
      WriteLn('-- ', S, ' を処理');
    end;
  end;
  // ポート 8080 / 数値ではありません: http / 設定エラー: 範囲外: 70000（各行のあとに -- ... を処理）
end.
```

### ジェネリクスとコレクション

`Generics.Collections` ユニットに、型パラメータ付きの `TList<T>`・`TDictionary<TKey, TValue>` などがそろっています。クラスなので、使い終わったら `Free` で解放します。

```pascal
program Generics1;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses SysUtils, Generics.Collections;

type
  TStack<T> = class                          // 自作のジェネリッククラス
  private
    FItems: TList<T>;
  public
    constructor Create;
    destructor Destroy; override;
    procedure Push(const Item: T);
    function Pop: T;
  end;

constructor TStack<T>.Create;
begin
  FItems := TList<T>.Create;
end;

destructor TStack<T>.Destroy;
begin
  FItems.Free;
  inherited;
end;

procedure TStack<T>.Push(const Item: T);
begin
  FItems.Add(Item);
end;

function TStack<T>.Pop: T;
begin
  Result := FItems.Last;
  FItems.Delete(FItems.Count - 1);
end;

var
  Nums: TList<Integer>;
  Ages: TDictionary<string, Integer>;
  Names: TList<string>;
  Stack: TStack<string>;
  N, Age: Integer;
  Name: string;
begin
  Nums := TList<Integer>.Create;
  try
    Nums.AddRange([3, 1, 2]);
    Nums.Add(5);
    Nums.Sort;
    for N in Nums do Write(N, ' ');          // 1 2 3 5
    WriteLn;
    WriteLn(Nums.Count, ' ', Nums.Contains(3), ' ', Nums.IndexOf(5)); // 4 TRUE 3
  finally
    Nums.Free;
  end;

  Ages := TDictionary<string, Integer>.Create;
  try
    Ages.Add('Ann', 20);
    Ages.AddOrSetValue('Bob', 30);
    Ages['Ann'] := 21;                       // 上書き
    if not Ages.TryGetValue('Dan', Age) then
      WriteLn('Dan は未登録');
    Names := TList<string>.Create(Ages.Keys); // 列挙順は不定なのでリストにして並べ替える
    try
      Names.Sort;
      for Name in Names do
        WriteLn(Name, ': ', Ages[Name]);     // Ann: 21 / Bob: 30
    finally
      Names.Free;
    end;
  finally
    Ages.Free;
  end;

  Stack := TStack<string>.Create;
  try
    Stack.Push('a');
    Stack.Push('b');
    WriteLn(Stack.Pop, Stack.Pop);           // ba
  finally
    Stack.Free;
  end;
end.
```

Free Pascal を `{$MODE OBJFPC}` で使う場合は、ジェネリクスの型を作るときに `specialize TList<Integer>` と書きます。Delphi モードなら Delphi と同じ書き方で通ります。

### ユニットとプロジェクト

プログラムは「ユニット」（`unit`）に分けて書きます。ユニットは外に見せる `interface` 部と、実装を書く `implementation` 部からなり、`uses` で読み込みます。

```pascal
unit Greeting;    // ファイル名は greeting.pas
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

interface         // ほかのユニットから見える部分

function Hello(const Name: string): string;

implementation    // 実装（ここだけの関数は外から見えない）

uses SysUtils;

function Capitalize(const S: string): string;
begin
  Result := UpperCase(Copy(S, 1, 1)) + Copy(S, 2, MaxInt);
end;

function Hello(const Name: string): string;
begin
  Result := 'こんにちは、' + Capitalize(Name);
end;

end.
```

```pascal
program Main;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses Greeting;    // 同じディレクトリの greeting.pas を読み込む

begin
  WriteLn(Hello('pascal'));   // こんにちは、Pascal
end.
```

```sh
fpc main.pas                 # 使っているユニットも自動でコンパイルされる
fpc -Fu./lib main.pas        # ユニットを探すディレクトリを追加
lazbuild myproject.lpi       # Lazarus のプロジェクトをコマンドラインでビルド
```

Delphi ではプロジェクトの本体が `.dpr`、ユニットが `.pas`、フォームの見た目が `.dfm`（FireMonkey は `.fmx`）に保存されます。Lazarus では `.lpr` / `.pas` / `.lfm` です。

### よく使う標準ライブラリ

`SysUtils`（文字列・日付・ファイル）、`Classes`（`TStringList` など）、`DateUtils`、`Math` がよく使うユニットです。テキストファイルの読み書きは `TStringList` が手軽です。

```pascal
program StdLib;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses SysUtils, Classes, DateUtils, Math;

var
  D: TDateTime;
  Lines: TStringList;
  Path: string;
begin
  D := EncodeDate(2026, 4, 1);
  WriteLn(FormatDateTime('yyyy-mm-dd', IncDay(D, 7)));       // 2026-04-08
  WriteLn(DayOfTheWeek(D));                                  // 3（月曜が 1、水曜は 3）
  WriteLn(DaysBetween(EncodeDate(2026, 12, 25), D));         // 268

  Path := IncludeTrailingPathDelimiter(GetTempDir) + 'note.txt';
  Lines := TStringList.Create;
  try
    Lines.Add('1 行目');
    Lines.Add('2 行目');
    Lines.SaveToFile(Path);                                  // ファイルに保存
    Lines.Clear;
    Lines.LoadFromFile(Path);                                // 読み込み
    WriteLn(Lines.Count, ' ', Lines[1]);                     // 2 2 行目

    Lines.CommaText := 'banana,apple,cherry';                 // カンマ区切りを分割
    Lines.Sort;
    WriteLn(Lines.CommaText);                                // apple,banana,cherry
  finally
    Lines.Free;
  end;

  WriteLn(Max(3, 7), ' ', Abs(-4), ' ', Power(2, 10):0:0);   // 7 4 1024
  WriteLn(FileExists(Path), ' ', ExtractFileExt(Path));       // TRUE .txt
end.
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を表示するプログラムを書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```pascal
program TopWords;
{$IFDEF FPC}{$MODE DELPHI}{$ENDIF}

uses SysUtils, Math, Generics.Collections;

type
  TWordCount = TPair<string, Integer>;

function Before(const A, B: TWordCount): Boolean; // A を B より前に並べるか
begin
  Result := (A.Value > B.Value) or                // 回数の多い順
            ((A.Value = B.Value) and (A.Key < B.Key)); // 同数なら辞書順
end;

procedure PrintTopWords(const Text: string; N: Integer);
var
  Counts: TDictionary<string, Integer>;
  Pairs: TArray<TWordCount>;
  Tmp: TWordCount;
  Word, Lower: string;
  Ch: Char;
  I, J: Integer;
begin
  Counts := TDictionary<string, Integer>.Create;
  try
    Lower := LowerCase(Text) + ' ';
    Word := '';
    for Ch in Lower do
      if CharInSet(Ch, ['a'..'z', '''']) then
        Word := Word + Ch
      else if Word <> '' then
      begin
        if Counts.ContainsKey(Word) then
          Counts[Word] := Counts[Word] + 1
        else
          Counts.Add(Word, 1);
        Word := '';
      end;

    Pairs := Counts.ToArray;
    for I := 1 to High(Pairs) do                  // 挿入ソート
    begin
      Tmp := Pairs[I];
      J := I - 1;
      while (J >= 0) and Before(Tmp, Pairs[J]) do
      begin
        Pairs[J + 1] := Pairs[J];
        Dec(J);
      end;
      Pairs[J + 1] := Tmp;
    end;

    for I := 0 to Min(N, Length(Pairs)) - 1 do
      WriteLn(Pairs[I].Key, ': ', Pairs[I].Value);
  finally
    Counts.Free;
  end;
end;

begin
  PrintTopWords('The cat and the hat. The END and the start', 3);
  // the: 4
  // and: 2
  // cat: 1
end.
```

</details>
