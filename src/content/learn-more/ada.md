---
can:
  - { text: あらゆる入力で正しく動くことを、テストではなく証明で確かめられる, see: SPARK で実行前に証明する }
  - { text: 踏切や信号のような制御を、起こりうる順番すべてで調べ、危険な手順を見つけられる, see: 踏切の制御を全通り調べる }
  - { text: 決まった周期で動き、異常があれば安全な側に止まる制御を、OS の機能を直接呼ばずに書ける, see: 途絶えたセンサーを見張って止める }
  - { text: 回路のレジスタや通信データを、ビット演算なしで項目名から読み書きできる, see: レコードをビットの位置に割り付ける }
  - { text: メートルと秒の取り違えのような単位の間違いを、コンパイルの時点で止められる, see: 単位の間違いをコンパイルで止める }
note: 単独のプログラムは main.adb に保存し、gnatmake -gnat2022 -gnata main.adb で作ります。'Image が数の前に付ける空白は、出力のコメントでは省いています。
checked: GNAT 16.1 で実行。gnatprove 16.2、Alire 2.1.1、GNATCOLL 27.0、SQLite 3.45。レジスタの番地に割り付ける宣言は、実機では試していない
---

## この言語ならではの書き方

### 刻みや一周を型で決める数値

> 0.01 刻みの金額、1/1024 刻みの電圧、360 で 0 に戻る方位を、それぞれ専用の型にする。

```ada
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   type Money   is delta 0.01 digits 12;                 -- 小数 2 桁、全体で 12 桁
   type Heading is mod 360;                              -- 0 .. 359 で一周する
   type Volt    is delta 2.0 ** (-10) range 0.0 .. 5.0;  -- 1/1024 刻み
   type Loose   is delta 0.1 range 0.0 .. 10.0;
   type Exact   is delta 0.1 range 0.0 .. 10.0 with Small => 0.1;

   Total : Money   := 0.0;
   Rough : Float   := 0.0;
   Nose  : Heading := 350;
   Pin   : constant Volt := Volt'Small * 675;            -- センサーが返した目盛り 675
   A     : Loose   := 0.0;
   B     : Exact   := 0.0;
begin
   for I in 1 .. 1_000 loop
      Total := Total + 0.1;
      Rough := Rough + 0.1;
   end loop;
   Put_Line (Total'Image & Rough'Image);                 -- 100.00 9.99990E+01
   Nose := Nose + 20;
   Put_Line (Nose'Image);                                -- 10
   Put_Line (Pin'Image);                                 -- 0.6592

   for I in 1 .. 10 loop
      A := A + 0.1;
      B := B + 0.1;
   end loop;
   Put_Line (A'Image & B'Image);                         -- 0.6 1.0
end Main;
```

多くの言語では、数の型を 32 ビットや倍精度といった大きさで選びます。Ada では「何刻みで、どこからどこまで」を書き、収まる表現をコンパイラが選びます。`delta` の付いた固定小数点の中身は整数なので、浮動小数点の回路がないマイコンでも同じ精度で計算できます。`mod` の型は上限で 0 に戻り、2 の累乗でない 360 も指定できます。

最後の行の `A` は、0.1 を 10 回足したのに 0.6 です。`digits` のない `delta 0.1` は「0.1 か、それより細かい刻み」という意味で、GNAT は 2 の累乗の 1/16（0.0625）を選びます。0.1 はそこで 0.0625 に切り捨てられます。10 進の刻みがほしいときは、`digits` を付けるか、`Small` で刻みそのものを指定します。

### 飛び飛びの値を型にして漏れを防ぐ

> 「再試行してよい状態」のような値の集まりに名前を付け、分岐の書き漏らしをなくす。

```ada
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   type Status is (Ok, Created, Moved, Bad_Request, Not_Found, Timeout, Down);
   subtype Retryable is Status
     with Static_Predicate => Retryable in Moved | Timeout | Down;

   function Action (S : Status) return String is
   begin
      case S is
         when Ok | Created            => return "続ける";
         when Bad_Request | Not_Found => return "直して送り直す";
         when Retryable               => return "待って再試行";
      end case;
   end Action;

   Last : Retryable := Timeout;
begin
   for S in Retryable loop
      Put_Line (S'Image & " " & Action (S));
      --  MOVED 待って再試行 / TIMEOUT 待って再試行 / DOWN 待って再試行
   end loop;
   Put_Line (Boolean'Image (Not_Found in Retryable));     -- FALSE
   Last := Status'Value ("ok");
   --  ADA.ASSERTIONS.ASSERTION_ERROR : Static_Predicate failed at main.adb:24
end Main;
```

`range` で作れるのは連続した範囲だけですが、`Static_Predicate` を使うと離れた値を集められます。集めた値はコンパイル時に決まるので、`case` の選択肢、`for` の範囲、`in` での判定に使えます。

`Retryable` の一覧から `Down` を外すと、`case` の行で `missing case value: "Down"` というコンパイルエラーになります。`Ok` を加えると `duplication of choice value: "Ok" at line 11` です。値の分類を 1 か所で変えれば、直すべき分岐をコンパイラが挙げてくれます。そのため `when others` は、本当に「残り全部」のときだけ使います。

計算が必要な条件（偶数だけ、など）は `Dynamic_Predicate` にします。実行時にしか決まらないので、`case` や `for` には使えません。どちらの検査も、GNAT では `-gnata` を付けないと動きません。

### タスクが待ち合わせて受け渡す

> 相手が受け取る用意ができるまで待ち、待ちすぎたらあきらめる、という約束を構文で書く。

```ada
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   task Oven is
      entry Bake (Minutes : Positive; Color : out Natural);
   end Oven;

   task body Oven is
      Total : Natural := 0;
   begin
      loop
         select
            accept Bake (Minutes : Positive; Color : out Natural) do
               Total := Total + Minutes;       -- 呼んだ側はここが終わるまで待つ
               Color := Total;
            end Bake;
            delay 0.3;                         -- 片付け。呼んだ側はもう先へ進んでいる
         or
            terminate;                         -- 呼ぶ相手がいなくなったら終わる
         end select;
      end loop;
   end Oven;

   Color : Natural;
begin
   Oven.Bake (12, Color);
   Put_Line ("焼き色" & Color'Image);           -- 焼き色 12
   select
      Oven.Bake (3, Color);
   or
      delay 0.1;                               -- 0.1 秒待っても受け付けられない
      Put_Line ("ふさがっている");              -- ふさがっている
   end select;
   Oven.Bake (3, Color);                       -- 空くまで待つ
   Put_Line ("焼き色" & Color'Image);           -- 焼き色 15
end Main;
```

`entry` を呼んだ側と `accept` した側は、互いを待って出会います。これをランデブーと呼びます。`accept … do` から `end` までは 2 つのタスクが一緒に進む区間で、`out` 引数で答えも返せます。ロックも、返事を受け取るための別のキューも要りません。

`select` は「先に起きたほう」を選びます。受ける側では、複数の `accept` や `terminate` を `or` で並べます。呼ぶ側では、`or delay 0.1;` が時間切れ、`else` が「すぐに受け付けられなければやめる」です。時間切れになった呼び出しは取り消され、あとから実行されることはありません。上の結果が 18 ではなく 15 なのはそのためです。

相手を待つ必要がなく、値を置くだけなら `protected` のほうが向いています。

### レコードをビットの位置に割り付ける

> 回路の設定レジスタを普通のレコードとして定義し、シフトもマスクも書かずに読み書きする。

```ada
with Ada.Text_IO; use Ada.Text_IO;
with Ada.Unchecked_Conversion;
with Interfaces;  use Interfaces;

procedure Main is
   package Hex is new Ada.Text_IO.Modular_IO (Unsigned_16);

   type Parity_Mode is (None, Even, Odd);
   for Parity_Mode use (None => 0, Even => 2, Odd => 3);  -- 1 は使われていない

   type Control is record
      Enabled : Boolean;
      Parity  : Parity_Mode;
      Divider : Natural range 0 .. 4_095;
   end record
     with Size => 16;
   for Control use record
      Enabled at 0 range 0 .. 0;                          -- ビット 0
      Parity  at 0 range 1 .. 2;                          -- ビット 1〜2
      Divider at 0 range 4 .. 15;                         -- ビット 4〜15
   end record;

   function To_Bits is new Ada.Unchecked_Conversion (Control, Unsigned_16);
   function To_Control is new Ada.Unchecked_Conversion (Unsigned_16, Control);
   Reg : Control := (Enabled => True, Parity => Odd, Divider => 16#1A1#);
begin
   Reg.Parity := Even;                                    -- ほかのビットは変わらない
   Hex.Put (To_Bits (Reg), Base => 16);                   -- 16#1A15#
   New_Line;
   Reg := To_Control (16#1A13#);                          -- 壊れたデータを読んだとする
   Put_Line (Reg.Divider'Image & " " & Reg.Parity'Valid'Image);  -- 417 FALSE
end Main;
```

型の意味（`type Control`）と、メモリの上での並び（`for Control use`）を別々に書きます。回路の仕様書にある「ビット 4〜15 は分周比」という表を、そのまま写せます。番号 0 がどちらの端になるかは CPU に合わせて決まり、x86 や Arm では最下位のビットです。`Divider` を `range 2 .. 13` と書き間違えると、`component "Divider" overlaps "Parity"` というコンパイルエラーになります。C のビットフィールドでは、並びの順番は処理系が決めます。

外から来たビットは、型の範囲に収まるとは限りません。使われていない値 1 が入った `Parity` をそのまま使うと、どう動くかは決まっていません。先に `'Valid` で確かめます。

マイコンでは、`Reg : Control with Volatile_Full_Access, Import, Address => System'To_Address (16#4000_4400#);` のように宣言に番地を付けると、その変数がレジスタになります（GNAT の書き方で、`with System;` も要ります）。

## 一歩進んだ記法

### 種類によって中身が変わるレコード

> 種類と項目の組み合わせを型に書き、その種類にない項目の読み出しを止める。

```ada
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   type Message_Kind is (Ping, Text, Position);

   type Message (Kind : Message_Kind; Length : Natural) is record
      Sender : Positive;
      case Kind is
         when Ping     => null;
         when Text     => Content : String (1 .. Length);
         when Position => X, Y : Float;
      end case;
   end record;

   procedure Show (M : Message) is
   begin
      case M.Kind is
         when Ping     => Put_Line ("ping");
         when Text     => Put_Line (M.Content & M.Length'Image);
         when Position => Put_Line (M.X'Image & M.Y'Image);
      end case;
   end Show;

   Hello : constant Message := (Text, Length => 5, Sender => 7, Content => "hello");
   Here  : constant Message := (Position, 0, Sender => 8, X => 1.5, Y => 2.0);
begin
   Show (Hello);                                    -- hello 5
   Show (Here);                                     -- 1.50000E+00 2.00000E+00
   Put_Line (Here.Content);
exception
   when Constraint_Error => Put_Line ("Position に Content はない");
   --  Position に Content はない
end Main;
```

型名のあとのかっこは判別子（discriminant）で、レコードごとに決まる値です。同じ型のまま、文字列の長さを変えたり、項目の有無を変えたりできます。ポインターもヒープも使わず、`Hello` は「hello」が入るちょうどの大きさで作られます。Rust の `enum` や TypeScript のタグ付きユニオンに近い役目です。

違う種類の項目を読むと、実行時に `Constraint_Error` になります。上のように読む前から分かる場合は、コンパイラも `component not present in subtype of "Message"` と警告します。

判別子の値は代入で書き換えられません。`M : Message;` とだけ書くと、大きさが決まらないので `unconstrained subtype not allowed` というエラーになります。あとから種類を変えたい変数には、`(Kind : Message_Kind := Ping)` のように既定値を付け、レコードごと代入します。ただし `Length : Natural := 0` と長さにも既定値を付けると、GNAT は考えられる最大の長さで場所を取ろうとし、`Storage_Error` で止まりました。長さの型は `range 0 .. 80` のように上限を小さくします。

### 条件がそろうまで待たせるキュー

> 満杯なら入れる側を、空なら取る側を待たせる処理を、`when` の条件 1 つで書く。

```ada
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   type Slot is mod 4;                             -- 3 の次は 0 に戻る
   type Items is array (Slot) of Integer;

   protected Queue is
      entry Put (Item : Integer);
      entry Get (Item : out Integer);
   private
      Data        : Items;
      First, Next : Slot := 0;
      Count       : Natural := 0;
   end Queue;

   protected body Queue is
      entry Put (Item : Integer) when Count < Items'Length is
      begin
         Data (Next) := Item;
         Next := Next + 1;
         Count := Count + 1;
      end Put;

      entry Get (Item : out Integer) when Count > 0 is
      begin
         Item := Data (First);
         First := First + 1;
         Count := Count - 1;
      end Get;
   end Queue;
```

```ada
   task type Consumer (Id : Positive);
   task body Consumer is
      Item, Sum : Integer := 0;
   begin
      loop
         Queue.Get (Item);
         exit when Item < 0;                       -- 負の値は「終わり」の合図
         Sum := Sum + Item;
      end loop;
      Put_Line (Id'Image & Sum'Image);
   end Consumer;

   A : Consumer (1);
   B : Consumer (2);
begin
   for I in 1 .. 100 loop
      Queue.Put (I);
   end loop;
   Queue.Put (-1);
   Queue.Put (-1);
end Main;
--  1 2543
--  2 2507（分かれ方は毎回変わり、合計は必ず 5050）
```

2 つのブロックは、つなげて 1 つの `main.adb` にします。`entry` の `when` は、その処理に入れる条件です。条件が偽なら呼んだタスクは列に並び、ほかのタスクが `Queue` の操作を終えるたびに条件が調べ直されます。Java や C++ の条件変数と違い、待つループも、起こすための通知も書きません。通知し忘れて止まったままになる間違いが起きません。

`protected` の中は、変数を書き換えてすぐ抜ける処理だけにします。`delay` や別の `entry` の呼び出しのように、待つ可能性のある処理は、規格の上では誤りです。直接書けば GNAT が警告しますが、呼び出した手続きの中に隠れていると、何も言わずに動きます。`pragma Detect_Blocking;` をファイルの先頭に書くと、その場で `Program_Error` になります。

ふつうのキューが必要なだけなら、標準の `Ada.Containers.Bounded_Synchronized_Queues` があります。

### ジェネリックに求める条件を書く

> 添字の型、要素の型、比べ方を引数にして、どんな配列にも使える部品を作る。

```ada
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   generic
      type Index is (<>);                               -- 整数型か列挙型
      type Item is private;                             -- 代入と = ができる型
      type List is array (Index range <>) of Item;
      with function "<" (A, B : Item) return Boolean is <>;
   function Position_Of_Min (Data : List) return Index;

   function Position_Of_Min (Data : List) return Index is
      Best : Index := Data'First;
   begin
      for I in Data'Range loop
         if Data (I) < Data (Best) then
            Best := I;
         end if;
      end loop;
      return Best;
   end Position_Of_Min;

   type Day is (Mon, Tue, Wed, Thu, Fri);
   type Temps is array (Day range <>) of Float;
   function Coldest is new Position_Of_Min (Day, Float, Temps);
   function Hottest is new Position_Of_Min (Day, Float, Temps, "<" => ">");

   Week : constant Temps := [8.5, 3.0, 12.5, 9.0, 7.0];
begin
   Put_Line (Coldest (Week)'Image & " " & Hottest (Week)'Image);   -- TUE WED
end Main;
```

`generic` から `function` までの行が、渡してよいものの条件です。`(<>)` は順番のある離散型、`range <>` は整数型、`digits <>` は浮動小数点型、`private` は「中身を問わない型」を表します。本体の中では、ここに書いた操作しか使えません。C++ のテンプレートのように使ってみて初めて深い場所でエラーになるのではなく、本体は書いた時点で、渡す型は `is new` の行で検査されます。

`with function "<" … is <>` は、比べる関数も引数にする書き方です。`is <>` を付けると、渡さなかったときに同じ名前の関数を探してきます。`Float` には `<` があるので省略でき、`">"` を渡すと最大を探す関数になります。`<` を決めていないレコードの型を渡すと、`no visible subprogram matches the specification for "<"` で止まります。

型引数は推論されません。使う前に必ず `is new` で名前を付けるので、同じ部品の「最小」と「最大」を別の関数名で使い分けられます。

### 単位の間違いをコンパイルで止める

> 距離を時間で割れば速度になる、という次元の計算を、実行せずに確かめる。

GNAT だけの機能です。標準のパッケージ `System.Dim.Mks` に、長さ、時間、質量などの型と、`km` や `hour` などの単位が入っています。

```ada
with Ada.Text_IO;       use Ada.Text_IO;
with System.Dim.Mks;    use System.Dim.Mks;
with System.Dim.Mks_IO; use System.Dim.Mks_IO;

procedure Main is
   subtype Speed is Mks_Type
     with Dimension => (Symbol => "m/s", Meter => 1, Second => -1, others => 0);

   Distance : constant Length := 42.195 * km;
   Finish   : constant Time   := 2.0 * hour + 35.0 * s;     -- 2 時間 35 秒
   Pace     : constant Speed  := Distance / Finish;
begin
   Put (Pace, Fore => 1, Aft => 2, Exp => 0);                       -- 5.83 m/s
   New_Line;
   Put (0.5 * 70.0 * kg * Pace ** 2, Fore => 1, Aft => 1, Exp => 0);
   New_Line;                                                -- 1190.5 m**2.kg.s**(-2)
end Main;
```

割り算の向きを逆にして `Finish / Distance` と書くと、コンパイルが止まります。

```text
error: dimensions mismatch in object declaration
error: expected dimension [L.T**(-1)], found [L**(-1).T]
```

`type Meter is new Float` のように別の型を作る方法では、足し算の取り違えは防げますが、「メートル ÷ 秒」の型は自分で演算子を定義しないと決まりません。`Dimension` を付けた値は、掛け算と割り算のたびにコンパイラが長さや時間の指数を計算します。最後の `m**2.kg.s**(-2)` は、エネルギーの単位ジュールです。検査はコンパイル時だけで、実行時の中身は普通の浮動小数点数です。

Ada は大文字と小文字を区別しません。時間のつもりで `2.0 * h` と書くと、`h` はインダクタンスの単位ヘンリー（H）と読まれます。この間違いも `both operands for operation "+" must have same dimensions` で見つかりました。

## 小さな実装例

### 途絶えたセンサーを見張って止める

> 10 ミリ秒ごとの測定と制御を別々のタスクで回し、値が届かなくなったら安全な側に倒す。

温度が 60 度になるまでヒーターを入れ、センサーからの値が 35 ミリ秒より長く途絶えたら切るプログラムです。センサーは、10 回測ったところで故障したことにしています。`main.adb` として保存します。

```ada
with Ada.Real_Time; use Ada.Real_Time;
with Ada.Text_IO;   use Ada.Text_IO;

procedure Main is
   type Celsius is delta 0.1 digits 4 range -40.0 .. 125.0;
   Cycle : constant Time_Span := Milliseconds (10);
   Stale : constant Time_Span := Milliseconds (35);

   protected Latest is                              -- 最新の値と、届いた時刻
      procedure Set (Value : Celsius);
      procedure Get (Value : out Celsius; Age : out Time_Span);
   private
      Temp  : Celsius := 20.0;
      Stamp : Time := Clock;
   end Latest;

   protected body Latest is
      procedure Set (Value : Celsius) is
      begin
         Temp := Value;
         Stamp := Clock;
      end Set;
      procedure Get (Value : out Celsius; Age : out Time_Span) is
      begin
         Value := Temp;
         Age := Clock - Stamp;
      end Get;
   end Latest;

   task Sensor;
   task body Sensor is
      Next : Time := Clock;
   begin
      for Tick in 1 .. 10 loop
         Latest.Set (58.8 + Celsius (0.2) * Tick);
         Next := Next + Cycle;
         delay until Next;
      end loop;
   end Sensor;

   type Mode is (Heating, Hot, Lost);
   Now, Before : Mode := Hot;
   Temp : Celsius;
   Age  : Time_Span;
   Next : Time := Clock + Milliseconds (5);         -- 測る側と 5 ms ずらす
begin
   while Before /= Lost loop
      delay until Next;
      Next := Next + Cycle;
      Latest.Get (Temp, Age);
      Now := (if Age > Stale then Lost elsif Temp < 60.0 then Heating else Hot);
      if Now /= Before then
         Put_Line (case Now is
            when Heating => "ON " & Temp'Image,
            when Hot     => "OFF" & Temp'Image,
            when Lost    => "OFF 途絶" & Integer'Image (Age / Milliseconds (1)) & " ms");
         Before := Now;
      end if;
   end loop;
end Main;
```

```text
ON  59.0
OFF 60.0
OFF 途絶 44 ms
```

最後の数字は、実行のたびに少し変わることがあります。`delay 0.01;` は「今から 10 ミリ秒待つ」なので、処理にかかった時間だけ周期が延びていきます。`delay until Next` は目標の時刻を渡すので、1 回遅れても次で元の周期に戻ります。`Ada.Real_Time.Clock` は、時刻合わせで戻ることのない時計です。

値と時刻は `Latest` の中で一緒に書き換わるので、新しい温度に古い時刻が付くことはありません。タスクも時計も言語の一部なので、対応する実行環境があれば、OS のないマイコンでも同じ書き方で動きます。

航空機などの現場では、`pragma Profile (Ravenscar);` で使える機能を絞ります。最悪の応答時間を計算できるように、タスクは最初から最後まで固定、`entry` は 1 つまで、といった制限です。上のプログラムの先頭に付けると、手続きの中でタスクを作っているため、`violation of restriction "No_Task_Hierarchy"` で止まります。そのときは、`protected` とタスクをパッケージに移します。

### 踏切の制御を全通り調べる

> 型が取りうる値をすべて回して、「列車がいるのに遮断機が上がる」手順がないか探す。

上りと下りの 2 本が通る踏切の制御を書き、最初の状態から起こりうる出来事をすべての順番で試すプログラムです。`main.adb` として保存します。

```ada
with Ada.Text_IO; use Ada.Text_IO;

procedure Main is
   type Gate  is (Raised, Lowering, Down);
   type Event is (Train_In, Train_Out, Gate_Landed);
   type Count is range 0 .. 2;                       -- 上りと下りで最大 2 本

   type State is record
      Bar    : Gate;
      Trains : Count;
   end record;

   function Next (S : State; E : Event) return State is
     (case E is
         when Train_In =>
            (if S.Trains = Count'Last then S
             else (Bar    => (if S.Bar = Raised then Lowering else S.Bar),
                   Trains => S.Trains + 1)),
         when Train_Out =>
            (case S.Trains is
                when 0 => S,
                when 1 => (Raised, 0),
                when 2 => (S.Bar, 1)),
         when Gate_Landed =>
            (if S.Bar = Lowering then (Down, S.Trains) else S));

   function Safe (S : State) return Boolean is
     (if S.Trains > 0 then S.Bar /= Raised else S.Bar = Raised);

   Seen : array (Gate, Count) of Boolean := [others => [others => False]];

   procedure Explore (S : State; Path : String) is
   begin
      if Seen (S.Bar, S.Trains) then
         return;                                     -- 調べ終わった状態
      end if;
      Seen (S.Bar, S.Trains) := True;
      if not Safe (S) then
         Put_Line ("危険:" & Path & " => " & S.Bar'Image & S.Trains'Image);
      end if;
      for E in Event loop
         Explore (Next (S, E), Path & " " & E'Image);
      end loop;
   end Explore;
begin
   Explore ((Raised, 0), "");
   for G in Gate loop
      for T in Count loop
         if Seen (G, T) then
            Put_Line (G'Image & T'Image);
         end if;
      end loop;
   end loop;
end Main;
```

`危険` の行は出ず、9 通りの組み合わせのうち 5 通りだけに到達します。

```text
RAISED 0
LOWERING 1
LOWERING 2
DOWN 1
DOWN 2
```

`when 2 => (S.Bar, 1)` を「列車が出たら上げる」のつもりで `(Raised, 1)` に変えると、事故になる手順が表示されます。

```text
危険: TRAIN_IN TRAIN_IN TRAIN_OUT => RAISED 1
```

列挙型も範囲を付けた整数型も、取りうる値が有限です。`for E in Event` で全部を回せ、`array (Gate, Count)` でどの組み合わせにも漏れなく印を付けられます。`Event` に `Power_Lost` を足すと、`Next` の `case` が `missing case value: "Power_Lost"` でコンパイルできなくなり、停電のときの動きを決めるまで先へ進めません。

状態に大きな整数や小数が入ると、組み合わせが多すぎて回しきれません。その場合は、SPARK で式のまま証明します。

## ライブラリと組み合わせる

### SPARK で実行前に証明する

> 範囲外の読み出しや桁あふれが起きないこと、結果が仕様どおりなことを、実行せずに示す。

SPARK は、証明ができるように機能を絞った Ada です。検査する道具の gnatprove は、Alire のプロジェクトなら `alr with gnatprove` で入り、`alr gnatprove --level=2` で動きます。仕様を `readings.ads` に、中身を `readings.adb` に書きます。

```ada
package Readings with SPARK_Mode is
   type Level is range 0 .. 60_000;
   type Level_List is array (Positive range <>) of Level;

   function Highest (Data : Level_List) return Level
     with Pre  => Data'Length > 0,
          Post => (for all X of Data => X <= Highest'Result)
                  and then (for some X of Data => X = Highest'Result);
end Readings;
```

```ada
package body Readings with SPARK_Mode is
   function Highest (Data : Level_List) return Level is
      Best : Level := 0;
   begin
      for I in Data'First + 1 .. Data'Last loop       -- 間違い
         if Data (I) > Best then
            Best := Data (I);
         end if;
      end loop;
      return Best;
   end Highest;
end Readings;
```

`for all` は「すべての要素で」、`for some` は「どれかの要素で」を表す式です。`--level=2` 以上なら、gnatprove は、成り立たないことがある条件に、失敗する入力の例を付けて返します（抜粋）。

```text
high: overflow check might fail, cannot prove upper bound for Data'First + 1
      e.g. when Data = (Positive'Last => 0)
high: postcondition might fail, cannot prove X <= Highest'Result
      e.g. when Data = (1 => 1)
      and Highest'Result = 0
      and X = 1
```

要素が 1 つだけの配列では、ループが 1 度も回りません。添字が `Integer` の最大値から始まる配列では、`+ 1` があふれます。どちらも、テストを書くときに思いつきにくい入力です。直した中身は次のとおりです。

```ada
package body Readings with SPARK_Mode is
   function Highest (Data : Level_List) return Level is
      Best : Level := Data (Data'First);
   begin
      for I in Data'Range loop
         if Data (I) > Best then
            Best := Data (I);
         end if;
         pragma Loop_Invariant (for all J in Data'First .. I => Data (J) <= Best);
         pragma Loop_Invariant (for some J in Data'First .. I => Data (J) = Best);
      end loop;
      return Best;
   end Highest;
end Readings;
```

これで `Unproved` が 0 件になりました。`Loop_Invariant` は「何回目の終わりでも成り立つこと」で、ループの先を調べるための手がかりです。2 行ある `Loop_Invariant` の 1 行目を消すと、プログラムは正しいままでも `medium: postcondition might fail` に戻ります。警告は「間違い」ではなく「まだ示せていない」という意味です。`high` と失敗する例（`e.g. when`）が付けば間違い、`medium` で例がなければ手がかり不足、が見分ける目安になります。

普通の `-gnata` の検査は、実行した入力だけを調べます。SPARK は `Pre` を満たすすべての入力を調べるので、証明が済んだ部分は実行時の検査を外せます。代わりに、ポインターの使い方などに制限があります。安全に関わる計算だけに `SPARK_Mode` を付け、画面やファイルの処理は普通の Ada で書く分け方ができます。

### SQLite を型を付けて呼ぶ

> C のライブラリの関数を宣言だけで取り込み、取り違えやすい引数を別の型にする。

[SQLite](/entries/sqlite/) は C のライブラリです。Ada から呼ぶには、使う関数を `Import` で宣言します。中身を書く必要はなく、次の `sqlite.ads` だけで足ります。

```ada
with Interfaces.C;         use Interfaces.C;
with Interfaces.C.Strings; use Interfaces.C.Strings;
with System;

package Sqlite is
   type Db   is private;                 -- C では sqlite3 *
   type Stmt is private;                 -- C では sqlite3_stmt *
   type Status is new int;
   Ok  : constant Status := 0;
   Row : constant Status := 100;

   function Open (Path : char_array; Handle : out Db) return Status
     with Import, Convention => C, External_Name => "sqlite3_open";
   function Prepare
     (Handle : Db; Sql : char_array; Bytes : int; S : out Stmt;
      Tail   : System.Address := System.Null_Address) return Status
     with Import, Convention => C, External_Name => "sqlite3_prepare_v2";
   function Bind (S : Stmt; Index : Positive; Value : int) return Status
     with Import, Convention => C, External_Name => "sqlite3_bind_int";
   function Step (S : Stmt) return Status
     with Import, Convention => C, External_Name => "sqlite3_step";
   function Text (S : Stmt; Column : Natural) return chars_ptr
     with Import, Convention => C, External_Name => "sqlite3_column_text";
   function Finalize (S : Stmt) return Status
     with Import, Convention => C, External_Name => "sqlite3_finalize";
   function Close (Handle : Db) return Status
     with Import, Convention => C, External_Name => "sqlite3_close";
private
   type Db   is new System.Address;
   type Stmt is new System.Address;
end Sqlite;
```

```ada
with Ada.Text_IO;          use Ada.Text_IO;
with Interfaces.C;         use Interfaces.C;
with Interfaces.C.Strings; use Interfaces.C.Strings;
with Sqlite;               use Sqlite;

procedure Main is
   Sql   : constant String := "SELECT name FROM stock WHERE qty < ? ORDER BY qty";
   Shop  : Db;
   Query : Stmt;
   Sql_Error : exception;

   procedure Check (Result : Status) is
   begin
      if Result /= Ok then
         raise Sql_Error with "SQLite:" & Result'Image;
      end if;
   end Check;
begin
   Check (Open (To_C ("shop.db"), Shop));
   Check (Prepare (Shop, To_C (Sql), -1, Query));
   Check (Bind (Query, 1, 10));             -- 1 番目の ? に 10 を入れる
   while Step (Query) = Row loop
      Put_Line (Value (Text (Query, 0)));   -- eraser / note
   end loop;
   Check (Finalize (Query));
   Check (Close (Shop));
end Main;
```

```sh
sqlite3 shop.db "CREATE TABLE stock (name TEXT, qty INTEGER);
  INSERT INTO stock VALUES ('pen', 15), ('eraser', 3), ('note', 8);"
gnatmake -gnat2022 -gnata main.adb -largs -lsqlite3 && ./main
```

`Db` と `Stmt` は、中身はどちらも番地ですが、互いに代入できない別の型です。`Close (Query)` と書くと、`expected private type "Db"`、`found private type "Stmt"` とコンパイルエラーになります。`out` の引数は、C のポインター引数として渡されます。`Step` の途中で起きた失敗は、`Finalize` の戻り値で分かります。

`Import` の宣言が C のヘッダーと合っているかは、誰も確かめません。引数の数や型を写し間違えると、コンパイルは通って実行時に壊れます。関数が多いときは `gcc -c -fdump-ada-spec /usr/include/sqlite3.h` でヘッダーから宣言を作り、それを上のような型で包みます。Ada の `String` は末尾に 0 を持たないので、渡すときは `To_C`、受け取るときは `Value` で変換します。

### Alire と GNATCOLL で JSON を読む

> 設定ファイルの値を範囲付きの型へ入れ、外れた値を `if` を書かずにはじく。

標準ライブラリに JSON はありません。AdaCore の GNATCOLL を、パッケージマネージャーの Alire で加えます。

```sh
alr init --bin plant && cd plant
alr with gnatcoll
alr run                    # src/plant.adb をビルドして実行
```

```ada
with Ada.Text_IO;   use Ada.Text_IO;
with GNATCOLL.JSON; use GNATCOLL.JSON;

procedure Plant is
   type Celsius is delta 0.1 digits 4 range -40.0 .. 125.0;
   type Pump_Id is range 1 .. 8;
   type Pump_Mode is (Off, Eco, Full);
   type Settings is record
      Limit : Celsius;
      Pump  : Pump_Id;
      Mode  : Pump_Mode;
   end record;

   function Load (Text : String) return Settings is
      Doc : constant JSON_Value := Read (Text);
   begin
      return (Limit => Celsius (Float'(Doc.Get ("limit"))),
              Pump  => Pump_Id (Integer'(Doc.Get ("pump"))),
              Mode  => Pump_Mode'Value (Doc.Get ("mode")));
   end Load;

   procedure Try (Text : String) is
   begin
      declare
         S : constant Settings := Load (Text);
      begin
         Put_Line ("OK" & S.Limit'Image & S.Pump'Image & " " & S.Mode'Image);
      end;
   exception
      when Constraint_Error => Put_Line ("NG " & Text);
   end Try;
begin
   Try ("{""limit"": 80.5, ""pump"": 3, ""mode"": ""eco""}");    -- OK 80.5 3 ECO
   Try ("{""limit"": 80.5, ""pump"": 9, ""mode"": ""eco""}");    -- NG {"limit": …
   Try ("{""limit"": 80.5, ""pump"": 3, ""mode"": ""turbo""}");  -- NG {"limit": …
end Plant;
```

`Doc.Get` は、受け取る型によって別の関数が選ばれます。Ada では戻り値の型だけが違う同名の関数を作れるので、`Float'(…)` や `Integer'(…)` と書いて、どれを呼ぶかを示しています。取り出した値を自分の型に変換した時点で範囲が調べられ、9 番のポンプも `turbo` も `Constraint_Error` になります。項目そのものがない場合も同じです。`"limit": 80` と小数点なしで書いた場合も `NG` でした。GNATCOLL は整数と小数を別の種類として持ち、整数を `Float` の `Get` では読まないためです。

`Try` の `S` を、内側の `declare` ではなく手続きの宣言部に置くと、`NG` と表示されずにプログラムが落ちます。宣言部で起きた例外は、同じ手続きの `exception` では受けられず、呼んだ側へ伝わるためです。

Alire のひな形は `-gnatW8` を付けてコンパイルします。日本語を含む `String` の文字列は `literal out of range of type Standard.Character` というエラーになります。`plant.gpr` の `Ada_Compiler_Switches;` を `Ada_Compiler_Switches & ("-gnatWb");` に変えると、ほかの節の例と同じように書けます。
