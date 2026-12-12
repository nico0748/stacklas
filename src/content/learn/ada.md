---
intro: Ada の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは Main という手続き（プログラム本体）を含む完全なプログラムなので、main.adb に貼って gnatmake -gnat2022 main.adb でビルドすれば実行できます。Ada ではファイル名をユニット名（ここでは Main）の小文字に合わせる必要があります。
requires: GNAT 13 以降（Ada 2022 の宣言式・配列の [ ] 集成体・'Image の拡張などを使うため）
playground: https://godbolt.org/
resources:
  - { label: learn.adacore.com（AdaCore の無料教材）, url: https://learn.adacore.com/courses/intro-to-ada/index.html }
  - { label: ada-lang.io（コミュニティのドキュメント）, url: https://ada-lang.io/docs/ }
  - { label: Ada 2022 リファレンスマニュアル, url: https://www.adaic.org/resources/add_content/standards/22rm/html/RM-TOC.html }
---

### はじめの一歩

`main.adb` を作ってビルドし、実行します。プログラムの本体は引数のない手続き（`procedure`）で、`with` で使うパッケージを宣言します。

```ada
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
begin
   Put_Line ("Hello, World!");
   Put_Line ("こんにちは、" & "Ada" & " さん");
end Main;
```

```sh
gnatmake -gnat2022 main.adb   # コンパイルとリンク（実行ファイル main ができる）
./main
alr init --bin hello          # Alire（パッケージマネージャー）でプロジェクトを作る
alr run                       # Alire のプロジェクトをビルドして実行
```

大文字と小文字は区別されず、`Put_Line` と `put_line` は同じ名前です。慣習として単語の先頭を大文字にし、`_` でつなぎます。文末には `;` が必要で、ブロックは `begin` 〜 `end 名前;` で囲みます。

### 変数と基本の型

変数は `is` と `begin` の間（宣言部）で宣言します。型の違う値を混ぜて計算するには、必ず明示的に型変換します。

```ada
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   Count  : Integer := 3;
   Price  : Float := 1.5;
   Ok     : Boolean := True;
   Letter : constant Character := 'A';   -- constant は変更できない
   Big    : constant := 1_000_000;       -- 型を持たない名前付き数値
begin
   Put_Line (Count'Image & Price'Image & " " & Ok'Image & " " & Letter);
   --  3 1.50000E+00 TRUE A
   Put_Line (Integer'Image (Big) & Integer'Image (Integer'Last));
   --  1000000 2147483647
   Put_Line (Integer'Image (7 / 2) & Integer'Image (7 mod 2) & Float'Image (7.0 / 2.0));
   --  3 1 3.50000E+00
   Put_Line (Float'Image (Float (Count) / 2.0));  -- 1.50000E+00（型変換は 型名 (値)）
   Count := Count + 1;
   Put_Line (Count'Image);                        -- 4
end Main;
```

`X'Image` のような `'` 付きの名前を「属性」と呼び、型や値の情報を取り出せます。`'Image` は 0 以上の数値の前に符号用の空白を 1 つ入れます（このページのコメントでは、その空白を省いて結果を書いています）。`-- ` から行末まではコメントです。

### 独自の型と部分型

Ada の大きな特徴は、用途ごとに型を作れることです。値の範囲を型に含めておくと、範囲外の値が入った時点で実行時エラー（`Constraint_Error`）になります。

```ada
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   type Celsius is new Float;                -- Float と互換性のない別の型
   type Percent is range 0 .. 100;           -- 範囲付きの整数型
   subtype Weekday is Integer range 1 .. 5;  -- 部分型（Integer と混ぜて使える）
   type Color is (Red, Green, Blue);         -- 列挙型

   Temp  : Celsius := 36.5;
   Load  : Percent := 80;
   Day   : Weekday := 3;
   C     : Color := Green;
begin
   Put_Line (Temp'Image & Load'Image & Day'Image);    -- 3.65000E+01 80 3
   Put_Line (C'Image & Color'Pos (C)'Image & " " & Color'Succ (C)'Image);
   --  GREEN 1 BLUE
   Put_Line (Color'First'Image & " .. " & Color'Last'Image); -- RED .. BLUE

   --  Temp := Temp + 1.0 * Float (Load);  -- エラー: Celsius と Float は混ぜられない
   Load := Load + 15;                         -- 95（範囲内）
   Load := Load + 10;                         -- 105 は範囲外なので Constraint_Error
exception
   when Constraint_Error =>
      Put_Line ("範囲外の値です");             -- 範囲外の値です
end Main;
```

この例のように範囲外になることが明らかな場合は、コンパイラも警告を出します。単位の違う値（メートルと秒など）を別の型にしておけば、取り違えをコンパイル時に防げます。航空・鉄道・宇宙などの安全が重要な分野で Ada が使われる理由の 1 つです。

### 文字列

`String` は長さが固定の文字の配列です。長さが変わる文字列には `Ada.Strings.Unbounded` の `Unbounded_String` を使います。連結は `&` です。

```ada
with Ada.Strings.Fixed;     use Ada.Strings.Fixed;
with Ada.Strings.Unbounded; use Ada.Strings.Unbounded;
with Ada.Text_IO;           use Ada.Text_IO;
with Ada.Characters.Handling;

procedure Main is
   Lang : constant String := "ada";       -- 長さは初期値から決まる（3）
   Buf  : Unbounded_String := To_Unbounded_String ("Hello");
begin
   Put_Line (Lang & " は" & Lang'Length'Image & " 文字");             -- ada は 3 文字
   Put_Line (Ada.Characters.Handling.To_Upper (Lang));                -- ADA
   Put_Line (Lang (Lang'First .. Lang'First + 1));                    -- ad（スライス）
   Put_Line (Natural'Image (Index ("hello world", "wor")));           -- 7（位置は 1 始まり）
   Put_Line (Trim (Integer'Image (42), Ada.Strings.Left) & "!");      -- 42!（先頭の空白を除く）
   Put_Line (Integer'Image (Integer'Value ("41") + 1));               -- 42（文字列 → 数値）
   Put_Line (Boolean'Image (Lang = "ada"));                           -- TRUE（= で中身を比べる）

   Append (Buf, ", World");               -- Unbounded_String に追加
   Put_Line (To_String (Buf) & Length (Buf)'Image);                   -- Hello, World 12

   Put_Line (String'("日本語")'Length'Image); -- 9（UTF-8 のバイト数）
end Main;
```

`String` の添字は 1 から始まるとは限らず、スライスは元の添字を保ちます。先頭は `S'First`、末尾は `S'Last` で取ります。

### 条件分岐とループ

`if` / `elsif` / `else`、`case`、`for`、`while`、`loop` を使います。`case` はすべての値を網羅しないとコンパイルエラーになります。

```ada
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   Score : constant Integer := 72;
   Day   : constant Integer := 6;
   N     : Integer := 0;
begin
   if Score >= 80 then
      Put_Line ("A");
   elsif Score >= 60 then
      Put_Line ("B");                  -- B
   else
      Put_Line ("C");
   end if;

   for I in 1 .. 3 loop                -- 1, 2, 3（ループ変数は変更できない）
      Put (I'Image);
   end loop;
   New_Line;
   for I in reverse 1 .. 3 loop        -- 3, 2, 1
      Put (I'Image);
   end loop;
   New_Line;

   while N < 10 loop
      N := N + 3;
   end loop;
   Put_Line (N'Image);                 -- 12

   loop                                -- 無限ループと exit when
      N := N - 5;
      exit when N < 0;
   end loop;
   Put_Line (N'Image);                 -- -3

   case Day is
      when 0 | 6  => Put_Line ("週末"); -- 週末
      when 1 .. 5 => Put_Line ("平日");
      when others => Put_Line ("不明");
   end case;

   Put_Line (if Score >= 60 then "合格" else "不合格"); -- 合格（if 式）
end Main;
```

### 手続きと関数

値を返さないものを手続き（`procedure`）、返すものを関数（`function`）と呼びます。引数には向き（`in` / `out` / `in out`）を指定し、呼び出しでは名前付きで引数を渡せます。

```ada
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   function Add (A, B : Integer) return Integer is
   begin
      return A + B;
   end Add;

   function Square (X : Integer) return Integer is (X * X);  -- 式関数

   function Greet (Name : String; Greeting : String := "こんにちは") return String is
     (Greeting & "、" & Name);                                -- 既定値付きの引数

   procedure Div_Mod (A, B : Integer; Q, R : out Integer) is -- out 引数で結果を返す
   begin
      Q := A / B;
      R := A mod B;
   end Div_Mod;

   procedure Twice (X : in out Integer) is                   -- 読んで書き換える
   begin
      X := X * 2;
   end Twice;

   Q, R : Integer;
   V    : Integer := 5;
begin
   Div_Mod (17, 5, Q, R);
   Put_Line (Add (1, 2)'Image & Square (4)'Image & Q'Image & R'Image); -- 3 16 3 2
   Put_Line (Greet ("Alice"));                                         -- こんにちは、Alice
   Put_Line (Greet (Greeting => "やあ", Name => "Bob"));               -- やあ、Bob
   Twice (V);
   Put_Line (V'Image);                                                 -- 10
end Main;
```

引数を省略したときの向きは `in`（読み取り専用）です。関数の中で引数を書き換えることはできません。

### 配列とレコード

配列は添字の範囲を型として持ちます。レコード（`record`）は C の構造体にあたります。値の組み立てには「集成体」（aggregate）を使います。

```ada
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   type Int_Array is array (Positive range <>) of Integer;   -- 長さを決めない配列型
   type Color is (Red, Green, Blue);
   type Color_Names is array (Color) of String (1 .. 3);      -- 列挙型を添字に

   type Tool is record
      Name  : String (1 .. 4);
      Stars : Natural := 0;                                   -- 既定値
   end record;

   function Sum (A : Int_Array) return Integer is
      Total : Integer := 0;
   begin
      for X of A loop                                         -- 要素を順にたどる
         Total := Total + X;
      end loop;
      return Total;
   end Sum;

   Nums  : Int_Array := [3, 1, 4, 1, 5];                      -- Ada 2022 の配列集成体
   Names : constant Color_Names := [Red => "赤", Green => "緑", Blue => "青"]; -- 漢字 1 文字は 3 バイト
   Hugo  : Tool := (Name => "hugo", Stars => 100);
begin
   Put_Line (Nums'Length'Image & Sum (Nums)'Image & Nums (Nums'Last)'Image); -- 5 14 5
   Put_Line (Sum (Nums (2 .. 3))'Image);                      -- 5（スライスも配列として渡せる）
   Nums (1) := 10;
   Put_Line (Sum (Nums)'Image);                               -- 21

   Hugo.Stars := Hugo.Stars + 50;
   Put_Line (Hugo.Name & Hugo.Stars'Image);                   -- hugo 150

   for C in Color loop
      Put (Names (C) & " ");                                  -- 赤 緑 青
   end loop;
   New_Line;
end Main;
```

`Name : String (1 .. 4)` のように、レコードの中の文字列は長さを固定します。可変長にしたいときは `Unbounded_String` を使います。

### パッケージ

複数のファイルに分けるときは、外に見せる宣言を仕様部（`.ads`）に、実装を本体（`.adb`）に書きます。`private` の後ろに置いた型の中身は、パッケージの外からは見えません。

```ada
--  counters.ads（仕様部）
package Counters is
   type Counter is private;           -- 中身を隠した型

   procedure Increment (C : in out Counter);
   function Value (C : Counter) return Natural;

private
   type Counter is record
      Count : Natural := 0;
   end record;
end Counters;
```

```ada
--  counters.adb（本体）
package body Counters is
   procedure Increment (C : in out Counter) is
   begin
      C.Count := C.Count + 1;
   end Increment;

   function Value (C : Counter) return Natural is (C.Count);
end Counters;
```

```ada
--  main.adb
with Ada.Text_IO; use Ada.Text_IO;
with Counters;

procedure Main is
   C : Counters.Counter;
begin
   Counters.Increment (C);
   Counters.Increment (C);
   Put_Line (Counters.Value (C)'Image);   -- 2
   --  C.Count := 10;  -- エラー: 外からは中身を見られない
end Main;
```

```sh
gnatmake -gnat2022 main.adb   # 依存する counters.adb も自動でコンパイルされる
```

### タグ付き型とオブジェクト指向

`tagged` を付けたレコードは継承でき、`'Class` 型を通して呼ぶと実行時の型に応じた処理（動的ディスパッチ）が選ばれます。

```ada
with Ada.Numerics;
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   package Shapes is
      type Shape is abstract tagged null record;
      function Area (S : Shape) return Float is abstract;   -- 派生型で必ず実装
      function Kind (S : Shape) return String is ("図形");

      type Rect is new Shape with record
         W, H : Float;
      end record;
      overriding function Area (R : Rect) return Float is (R.W * R.H);
      overriding function Kind (R : Rect) return String is ("長方形");

      type Circle is new Shape with record
         R : Float;
      end record;
      overriding function Area (C : Circle) return Float is (Ada.Numerics.Pi * C.R ** 2);
   end Shapes;
   use Shapes;

   procedure Show (S : Shape'Class) is                       -- Shape の派生型なら何でも受け取る
   begin
      Put_Line (S.Kind & Integer'Image (Integer (S.Area * 100.0))); -- S.Area で呼べる
   end Show;
begin
   Show (Rect'(W => 3.0, H => 4.0));   -- 長方形 1200
   Show (Circle'(R => 1.0));           -- 図形 314
end Main;
```

ふつうはこの `Shapes` のように型をパッケージにまとめて定義します。`S.Area` は `Area (S)` と同じ意味の書き方です。

### 例外

実行時エラーは例外として通知され、ブロックの末尾の `exception` 節で受け止めます。独自の例外も宣言できます。

```ada
with Ada.Exceptions; use Ada.Exceptions;
with Ada.Text_IO;    use Ada.Text_IO;

procedure Main is
   Config_Error : exception;               -- 独自の例外

   function Parse_Port (Text : String) return Positive is
      Port : constant Integer := Integer'Value (Text);   -- 数値でなければ Constraint_Error
   begin
      if Port > 65_535 then
         raise Constraint_Error with "範囲外のポート番号:" & Port'Image;
      end if;
      return Port;
   end Parse_Port;
begin
   Put_Line (Parse_Port ("8080")'Image);   -- 8080

   begin
      Put_Line (Parse_Port ("70000")'Image);
   exception
      when E : Constraint_Error =>
         Put_Line (Exception_Message (E));  -- 範囲外のポート番号: 70000
   end;

   begin
      raise Config_Error with "PORT がありません";
   exception
      when E : Config_Error =>
         Put_Line (Exception_Message (E));  -- PORT がありません
   end;

   declare                                 -- その場で宣言部を作る
      X : Positive := 1;
   begin
      X := X - 1;                           -- 0 は Positive の範囲外
   exception
      when Constraint_Error =>
         Put_Line ("0 は Positive に入りません");
   end;
end Main;
```

### ジェネリクスとコンテナ

`generic` で型を引数に取る手続きやパッケージを書き、使うときに具体的な型で「実体化」します。標準のコンテナもジェネリックなパッケージです。

```ada
with Ada.Containers.Indefinite_Ordered_Maps;
with Ada.Containers.Vectors;
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   generic
      type T is private;
   procedure Swap (A, B : in out T);

   procedure Swap (A, B : in out T) is
      Tmp : constant T := A;
   begin
      A := B;
      B := Tmp;
   end Swap;

   procedure Swap_Int is new Swap (Integer);           -- Integer 用に実体化

   package Int_Vectors is new Ada.Containers.Vectors (Positive, Integer);
   package Sorting is new Int_Vectors.Generic_Sorting;
   package Age_Maps is new Ada.Containers.Indefinite_Ordered_Maps (String, Natural); -- String のように長さの決まらない型は Indefinite_ を使う

   A : Integer := 1;
   B : Integer := 2;
   Nums : Int_Vectors.Vector;
   Ages : Age_Maps.Map;
begin
   Swap_Int (A, B);
   Put_Line (A'Image & B'Image);                       -- 2 1

   Nums.Append (3);
   Nums.Append (1);
   Nums.Append (2);
   Sorting.Sort (Nums);
   for N of Nums loop
      Put (N'Image);                                   -- 1 2 3
   end loop;
   New_Line;
   Put_Line (Nums.Length'Image & Nums.First_Element'Image); -- 3 1

   Ages.Insert ("Bob", 30);
   Ages.Insert ("Ann", 20);
   Ages ("Ann") := 21;                                 -- 既存のキーを更新
   for C in Ages.Iterate loop                          -- キー順にたどる
      Put_Line (Age_Maps.Key (C) & Age_Maps.Element (C)'Image); -- Ann 21 / Bob 30
   end loop;
   Put_Line (Ages.Contains ("Dan")'Image);             -- FALSE
end Main;
```

### 契約による設計

手続きや関数に、事前条件（`Pre`）と事後条件（`Post`）をアスペクトとして書けます。`-gnata` を付けてビルドすると実行時に検査され、SPARK のツールを使えば数学的な証明もできます。

```ada
with Ada.Assertions;
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   function Divide (A, B : Integer) return Integer is (A / B)
     with Pre  => B /= 0,                          -- 呼び出し側が守る条件
          Post => Divide'Result * B <= A;          -- 関数が保証する結果

   subtype Even is Integer
     with Dynamic_Predicate => Even mod 2 = 0;     -- 偶数だけを許す部分型

   E : Even := 4;
begin
   Put_Line (Divide (9, 3)'Image);                 -- 3
   begin
      Put_Line (Divide (1, 0)'Image);
   exception
      when Ada.Assertions.Assertion_Error =>
         Put_Line ("事前条件違反");                 -- 事前条件違反
   end;
   begin
      E := E + 1;                                  -- 5 は Even の条件を満たさない
   exception
      when Ada.Assertions.Assertion_Error =>
         Put_Line ("偶数ではありません");           -- 偶数ではありません
   end;
end Main;
```

```sh
gnatmake -gnat2022 -gnata main.adb   # -gnata で契約と pragma Assert を有効にする
```

### タスクと保護オブジェクト

並行処理は言語に組み込まれています。`task` は並行に動く処理の単位で、複数のタスクから共有するデータは `protected` 型で守ります。

```ada
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   protected Counter is                     -- 排他制御付きの共有データ
      procedure Increment;
      function Value return Natural;
   private
      Count : Natural := 0;
   end Counter;

   protected body Counter is
      procedure Increment is
      begin
         Count := Count + 1;
      end Increment;

      function Value return Natural is (Count);
   end Counter;

   task type Worker;                        -- タスク型

   task body Worker is
   begin
      for I in 1 .. 1000 loop
         Counter.Increment;
      end loop;
   end Worker;
begin
   declare
      Workers : array (1 .. 4) of Worker;  -- 宣言した時点で 4 つのタスクが動き出す
   begin
      null;                                 -- ブロックの終わりで全タスクの終了を待つ
   end;
   Put_Line (Counter.Value'Image);          -- 4000
end Main;
```

タスク同士が直接メッセージをやりとりする「ランデブー」（`entry` と `accept`）という仕組みもあります。

### よく使う標準ライブラリ

```ada
with Ada.Calendar;            use Ada.Calendar;
with Ada.Command_Line;        use Ada.Command_Line;
with Ada.Directories;
with Ada.Strings.Unbounded;   use Ada.Strings.Unbounded;
with Ada.Text_IO;             use Ada.Text_IO;

procedure Main is
   F : File_Type;
begin
   Create (F, Out_File, "note.txt");       -- ファイルに書く
   Put_Line (F, "1 行目");
   Put_Line (F, "2 行目");
   Close (F);

   Open (F, In_File, "note.txt");          -- 1 行ずつ読む
   while not End_Of_File (F) loop
      Put_Line ("[" & Get_Line (F) & "]"); -- [1 行目] / [2 行目]
   end loop;
   Close (F);

   Put_Line (Ada.Directories.Size ("note.txt")'Image); -- 18
   Ada.Directories.Delete_File ("note.txt");
   Put_Line (Ada.Directories.Exists ("note.txt")'Image); -- FALSE

   Put_Line (Argument_Count'Image);        -- 0（コマンドライン引数の数）
   Put_Line (Boolean'Image (Year (Clock) >= 2026)); -- TRUE

   declare
      S : Unbounded_String;
   begin
      for I in 1 .. 3 loop
         Append (S, I'Image);
      end loop;
      Put_Line (To_String (S));            -- 1 2 3
   end;
end Main;
```

### 練習問題

英文に含まれるアルファベットを大文字・小文字を区別せずに数え、多い順に上位 3 文字を表示するプログラムを書いてみましょう。回数が同じときはアルファベット順に並べます。

<details>
<summary>解答例</summary>

```ada
with Ada.Characters.Handling; use Ada.Characters.Handling;
with Ada.Text_IO;             use Ada.Text_IO;

procedure Main is
   subtype Letter is Character range 'a' .. 'z';
   type Count_Table is array (Letter) of Natural;

   procedure Print_Top_Letters (Text : String; N : Positive) is
      Counts  : Count_Table := [others => 0];
      Printed : array (Letter) of Boolean := [others => False];
   begin
      for Ch of Text loop
         if Is_Letter (Ch) then
            Counts (To_Lower (Ch)) := Counts (To_Lower (Ch)) + 1;
         end if;
      end loop;

      for Rank in 1 .. N loop
         declare
            Best : Character := ' ';
         begin
            for L in Letter loop   -- アルファベット順に見るので、同数なら先の文字が残る
               if not Printed (L) and then Counts (L) > 0
                 and then (Best = ' ' or else Counts (L) > Counts (Best))
               then
                  Best := L;
               end if;
            end loop;
            exit when Best = ' ';
            Printed (Best) := True;
            Put_Line (Best & ":" & Counts (Best)'Image);
         end;
      end loop;
   end Print_Top_Letters;
begin
   Print_Top_Letters ("Hello, World! Programming in Ada", 3);
   --  a: 3
   --  l: 3
   --  o: 3
end Main;
```

</details>
