---
intro: Verilog / SystemVerilog の基本を、小さな回路とテストベンチ（回路を動かして確かめるコード）を書いてシミュレーションしながら上から順に読めるようにまとめています。各コードは回路とテストベンチを 1 ファイルにまとめてあるので、そのまま保存して Icarus Verilog か Verilator で実行できます。前半は論理合成できる回路の書き方、後半は検証で使う機能を扱います。
requires: Icarus Verilog 12 以降（-g2012 を付ける）または Verilator 5 以降（--binary でテストベンチを実行）。波形の表示には GTKWave や Surfer を使う
playground: https://www.edaplayground.com/
resources:
  - { label: IEEE 1800-2023（SystemVerilog 規格。IEEE GET Program で無償公開）, url: https://ieeexplore.ieee.org/document/10458102 }
  - { label: Verilator のドキュメント, url: https://verilator.org/guide/latest/ }
  - { label: Icarus Verilog のドキュメント, url: https://steveicarus.github.io/iverilog/ }
  - { label: HDLBits（ブラウザで解く Verilog の練習問題）, url: https://hdlbits.01xz.net/ }
---

### はじめの一歩

Verilog はデジタル回路を記述するハードウェア記述言語（HDL）で、SystemVerilog はそれを拡張した後継規格です（2009 年に 1 つの規格 IEEE 1800 に統合されました）。書いたコードは、シミュレーターで動作を確かめたあと、論理合成ツールで FPGA や LSI の回路に変換します。

まずはシミュレーターに文字を表示させてみます。`hello.sv` として保存します。

```system-verilog
// hello.sv
module hello;
  initial begin                    // シミュレーション開始時に 1 回だけ実行
    $display("Hello, SystemVerilog!");
    $display("1 + 2 = %0d", 1 + 2);  // %0d は桁を詰めた 10 進数
    $finish;                       // シミュレーションを終える
  end
endmodule
```

```sh
# Icarus Verilog: コンパイルしてから vvp で実行
iverilog -g2012 -o hello.vvp hello.sv
vvp hello.vvp                 # Hello, SystemVerilog! / 1 + 2 = 3

# Verilator: C++ に変換してビルドし、実行ファイルを作る
verilator --binary hello.sv
./obj_dir/Vhello
verilator --binary -Wno-fatal tb.sv   # ビット幅の不一致などの警告で止めずに実行する
```

回路の部品は `module` 〜 `endmodule` で書きます。`$` で始まる `$display` や `$finish` はシミュレーター用のシステムタスクで、回路にはなりません。

### モジュールとポート

回路の入出力は「ポート」として宣言します。半加算器を作り、テストベンチから部品として呼び出し（インスタンス化し）ます。

```system-verilog
// half_adder.sv
module half_adder (
  input  logic a, b,
  output logic sum, carry
);
  assign sum   = a ^ b;   // XOR
  assign carry = a & b;   // AND
endmodule

module tb;                // テストベンチ: ポートを持たない最上位モジュール
  logic a, b, sum, carry;

  half_adder u_ha (.a(a), .b(b), .sum(sum), .carry(carry));  // 名前で接続

  initial begin
    for (int i = 0; i < 4; i++) begin
      {a, b} = i[1:0];    // 2 ビットを a と b に分けて代入
      #1;                 // 1 単位時間待って回路の出力が変わるのを待つ
      $display("%b + %b = carry %b, sum %b", a, b, carry, sum);
    end
    $finish;
  end
endmodule
```

```sh
iverilog -g2012 -o sim half_adder.sv && vvp sim
# 0 + 0 = carry 0, sum 0
# 0 + 1 = carry 0, sum 1
# 1 + 0 = carry 0, sum 1
# 1 + 1 = carry 1, sum 0
```

ポート名と信号名が同じなら `half_adder u_ha (.*);` と省略できます。`#1` のような遅延はシミュレーション専用で、論理合成では無視されます。

### データ型と数値の書き方

回路の信号には `logic` を使います。各ビットは `0`・`1`・`x`（不定）・`z`（ハイインピーダンス）の 4 値を取ります。数値は `ビット幅'基数 値` の形で書きます。

```system-verilog
// types.sv
module types;
  logic [7:0]  byte_v = 8'hA5;       // 8 ビット（[最上位:最下位]）、16 進数 A5
  logic [3:0]  nib    = 4'b10_01;    // 2 進数（_ は読みやすさのための区切り）
  logic [3:0]  unk;                  // 初期化しないと x
  bit   [3:0]  b2;                   // bit は 2 値型で初期値 0
  int          count  = -42;         // 32 ビット符号付き（2 値）
  logic signed [7:0] s = -8'sd3;     // 符号付きの 8 ビット

  initial begin
    $display("%h %d %b %o", byte_v, byte_v, byte_v, byte_v);  // a5 165 10100101 245
    $display("%b %b %b", nib, unk, b2);                       // 1001 xxxx 0000
    $display("%0d %0d %b", count, s, s);                      // -42 -3 11111101
    $display("%0d", $bits(byte_v));                           // 8（ビット幅）
    unk = 4'b1x0z;
    $display("%b %0d", unk, unk == 4'b1x0z);                  // 1x0z x（x を含む == は x）
    $display("%0d", unk === 4'b1x0z);                         // 1（=== は x・z も含めて比べる）
  end
endmodule
```

`x` を含む比較の結果は Icarus Verilog で確かめてください（Verilator は速度のために 2 値で動き、`x` や `z` を 0 か 1 に置き換えます）。`wire` と `reg` は従来の Verilog の型で、`assign` でつなぐ信号は `wire`、`always` の中で代入する信号は `reg` と書き分けていました。SystemVerilog ではどちらにも `logic` を使えます（複数の出力が同じ信号を駆動するバスだけは `wire` が必要です）。

### 演算子とビットの切り出し

ハードウェアらしい演算子として、ビットの連結 `{}`、繰り返し `{n{}}`、全ビットをまとめる縮約演算子があります。

```system-verilog
// ops.sv
module ops;
  logic [7:0] x = 8'b1011_0010;
  logic [3:0] hi, lo;
  logic [7:0] y;

  initial begin
    hi = x[7:4];                   // 上位 4 ビットを切り出す
    lo = x[3:0];
    $display("%b %b", hi, lo);     // 1011 0010
    y = {lo, hi};                  // 連結: 上下を入れ替える
    $display("%b", y);             // 00101011
    $display("%b", {4{2'b10}});    // 繰り返し: 10101010
    $display("%b %b %b", &x, |x, ^x);  // 全ビットの AND・OR・XOR: 0 1 0
    $display("%b", x << 2);        // 11001000
    $display("%b", $signed(x) >>> 2);  // 算術右シフト（符号を保つ）: 11101100
    $display("%b", x[7 -: 3]);     // 7 ビット目から下に 3 ビット: 101
    $display("%0d", x + 8'd100);   // 22（178 + 100 = 278 が 8 ビットで桁あふれ）
  end
endmodule
```

式の結果のビット幅は、代入先や式の中でいちばん広いオペランドに合わせて決まります。桁あふれを残したいときは `{carry, sum} = a + b;` のように 1 ビット広い代入先を用意します。

### 組み合わせ回路（assign と always_comb）

入力が変わるとすぐ出力が変わる回路（組み合わせ回路）は、`assign` か `always_comb` で書きます。4 入力のマルチプレクサ（選択回路）と 7 セグメント表示のデコーダーです。

```system-verilog
// comb.sv
module mux4 (
  input  logic [1:0] sel,
  input  logic [7:0] a, b, c, d,
  output logic [7:0] y
);
  assign y = (sel == 2'd0) ? a :
             (sel == 2'd1) ? b :
             (sel == 2'd2) ? c : d;    // 条件演算子の連鎖
endmodule

module seg7 (
  input  logic [3:0] num,
  output logic [6:0] seg               // gfedcba の順、1 で点灯
);
  always_comb begin
    case (num)
      4'd0: seg = 7'b011_1111;
      4'd1: seg = 7'b000_0110;
      4'd2: seg = 7'b101_1011;
      4'd3: seg = 7'b100_1111;
      default: seg = 7'b100_0000;      // それ以外は「-」
    endcase
  end
endmodule

module tb;
  logic [1:0] sel;
  logic [7:0] y;
  logic [3:0] num;
  logic [6:0] seg;
  mux4 u_mux (.sel, .a(8'd10), .b(8'd20), .c(8'd30), .d(8'd40), .y);  // .sel は .sel(sel) の省略
  seg7 u_seg (.*);

  initial begin
    sel = 2;     num = 3; #1 $display("%0d %b", y, seg);  // 30 1001111
    sel = 3;     num = 9; #1 $display("%0d %b", y, seg);  // 40 1000000
  end
endmodule
```

`always_comb` の中では、すべての分岐で出力に値を代入します。代入しない経路があると、前の値を保持するラッチという意図しない記憶回路が合成されてしまうため、`default` や先頭での初期値の代入を忘れないようにします。

### 順序回路（always_ff とノンブロッキング代入）

クロックの立ち上がりで値を記憶する回路（フリップフロップ）は `always_ff @(posedge clk)` で書き、代入には `<=`（ノンブロッキング代入）を使います。リセットとイネーブル付きの 4 ビットカウンターです。

```system-verilog
// counter.sv
module counter (
  input  logic       clk, rst_n, en,  // rst_n は 0 でリセット（負論理）
  output logic [3:0] q
);
  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n)  q <= '0;              // '0 は幅に合わせた全ビット 0
    else if (en) q <= q + 1'b1;
  end
endmodule

module tb;
  logic clk = 0, rst_n = 0, en = 0;
  logic [3:0] q;
  counter u_cnt (.*);

  always #5 clk = ~clk;                // 10 単位時間周期のクロック

  initial begin
    #12 rst_n = 1;                     // リセット解除
    en = 1;
    repeat (3) @(posedge clk);         // クロックの立ち上がりを 3 回待つ
    #1 $display("t=%0t q=%0d", $time, q);  // t=36 q=3
    en = 0;
    repeat (2) @(posedge clk);
    #1 $display("t=%0t q=%0d", $time, q);  // t=56 q=3（en=0 なので止まる）
    $finish;
  end
endmodule
```

`<=` は「右辺をすべて評価してから、まとめて代入する」ため、同じクロックで動くレジスタ同士が同時に値を受け渡す動作になります。次のシフトレジスタで違いを確かめます。

```system-verilog
// nonblocking.sv
module tb;
  logic clk = 0;
  logic [3:0] a = 4'd1, b = 4'd2, c = 4'd3;

  always_ff @(posedge clk) begin
    b <= a;   // 古い a
    c <= b;   // 古い b（= を使うと新しい b、つまり a になってしまう）
  end

  initial begin
    #1 clk = 1;
    #1 $display("%0d %0d %0d", a, b, c);   // 1 1 2
  end
endmodule
```

順序回路は `<=`、組み合わせ回路（`always_comb`）は `=` と使い分けるのが鉄則です。

### テストベンチと波形

テストベンチは回路に入力を与え、出力を確かめるシミュレーション専用のコードです。`$dumpfile` と `$dumpvars` で波形ファイル（VCD）を出力すると、GTKWave などで信号の変化を目で追えます。結果のチェックは即時アサーション `assert` で書けます。

```system-verilog
// tb_adder.sv
module adder #(parameter int W = 8) (
  input  logic [W-1:0] a, b,
  output logic [W:0]   s              // 桁上がりの分 1 ビット広い
);
  assign s = a + b;
endmodule

module tb;
  logic [7:0] a, b;
  logic [8:0] s;
  int errors = 0;

  adder u_add (.*);

  initial begin
    $dumpfile("wave.vcd");            // 波形ファイルの出力先
    $dumpvars(0, tb);                 // tb 以下のすべての信号を記録
    repeat (100) begin
      a = 8'($urandom_range(0, 255));  // 乱数で入力を作る（8 ビットにキャスト）
      b = 8'($urandom_range(0, 255));
      #1;
      assert (s == a + b) else begin
        $error("NG: %0d + %0d = %0d", a, b, s);
        errors++;
      end
    end
    a = 255; b = 1; #1;
    $display("255 + 1 = %0d", s);     // 256
    $display("errors = %0d", errors); // errors = 0
    $finish;
  end
endmodule
```

```sh
iverilog -g2012 -o sim tb_adder.sv && vvp sim
gtkwave wave.vcd     # 波形を表示（Verilator は --trace を付けてビルドする）
```

`a + b` の比較は、比較の両辺のうち最も広い 9 ビットで計算されるので桁上がりも含めて正しく比べられます。

### パラメータと generate

`#(parameter ...)` でビット幅などを外から変えられる部品を作れます。`generate` の `for` は、同じ回路を繰り返し並べるときに使います（実行時のループではなく、回路を複製する指示です）。

```system-verilog
// gray.sv: 2 進数とグレイコードの相互変換
module bin2gray #(parameter int N = 4) (
  input  logic [N-1:0] bin,
  output logic [N-1:0] gray
);
  assign gray = bin ^ (bin >> 1);
endmodule

module gray2bin #(parameter int N = 4) (
  input  logic [N-1:0] gray,
  output logic [N-1:0] bin
);
  assign bin[N-1] = gray[N-1];
  for (genvar i = N - 2; i >= 0; i--) begin : g_xor   // generate ブロック
    assign bin[i] = bin[i+1] ^ gray[i];
  end
endmodule

module tb;
  localparam int N = 3;                // モジュール内だけの定数
  logic [N-1:0] bin, gray, back;
  bin2gray #(.N(N)) u_b2g (.bin, .gray);
  gray2bin #(.N(N)) u_g2b (.gray, .bin(back));

  initial begin
    for (int i = 0; i < 2 ** N; i++) begin
      bin = N'(i);                     // N ビットに型変換（キャスト）
      #1 $write("%b ", gray);
      if (back !== bin) $error("mismatch");
    end
    $display("");                      // 000 001 011 010 110 111 101 100
  end
endmodule
```

`generate` ブロックには `begin : 名前` でラベルを付けておくと、階層名（`u_g2b.g_xor[0]`）で中の信号を参照できます。

### 列挙型とステートマシン

`typedef enum` で状態に名前を付けると、ステートマシンが読みやすくなります。入力のビット列から `1`、`0`、`1` の並びを見つける回路です。

```system-verilog
// fsm.sv
module detect101 (
  input  logic clk, rst_n, din,
  output logic found
);
  typedef enum logic [1:0] {IDLE, GOT1, GOT10} state_t;
  state_t state, next;

  always_ff @(posedge clk or negedge rst_n)   // 状態レジスタ
    if (!rst_n) state <= IDLE;
    else        state <= next;

  always_comb begin                           // 次の状態を決める組み合わせ回路
    next  = state;
    found = 1'b0;
    case (state)
      IDLE:  if (din) next = GOT1;
      GOT1:  if (!din) next = GOT10;
      GOT10: begin
        if (din) begin found = 1'b1; next = GOT1; end
        else     next = IDLE;
      end
      default: next = IDLE;
    endcase
  end
endmodule

module tb;
  logic clk = 0, rst_n = 0, din = 0, found;
  logic [9:0] pattern = 10'b1101011010;
  detect101 dut (.*);
  always #5 clk = ~clk;

  initial begin
    #7 rst_n = 1;
    for (int i = 9; i >= 0; i--) begin
      @(negedge clk);                         // クロックの立ち下がりで入力を変える
      din = pattern[i];
      #1 if (found) $display("bit %0d で検出（状態 %s）", 9 - i, dut.state.name());
    end
    $finish;
  end
  // bit 3 で検出（状態 GOT10）
  // bit 5 で検出（状態 GOT10）
  // bit 8 で検出（状態 GOT10）
endmodule
```

`state.name()` は列挙型の名前を文字列で返すので、デバッグ表示に便利です。`case` の代わりに `unique case` と書くと「どれか 1 つの項目に必ず当てはまる」ことを合成ツールに伝えられ、当てはまらない値が来たときはシミュレーターが警告を出します。出力が現在の状態と入力の両方で決まるこの形をミーリー型、状態だけで決まる形をムーア型と呼びます。

### 構造体・配列・パッケージ

`typedef struct packed` は複数のフィールドを 1 本のビット列として扱える構造体です。共通の型や定数は `package` にまとめ、`import` で読み込みます。配列は、変数名の前に書く packed 次元（ビット列）と、後ろに書く unpacked 次元（要素の並び）があります。

```system-verilog
// pkg.sv
package pixel_pkg;
  typedef struct packed {
    logic [7:0] r, g, b;               // 先に書いたフィールドが上位ビット
  } rgb_t;

  function automatic logic [7:0] gray(rgb_t p);  // 輝度の近似（(r + 2g + b) / 4）
    logic [9:0] sum;
    sum = 10'(p.r) + 10'(p.g) * 10'd2 + 10'(p.b);  // 10 ビットで計算して桁あふれを防ぐ
    return sum[9:2];                               // 4 で割る = 下位 2 ビットを捨てる
  endfunction
endpackage

module tb;
  import pixel_pkg::*;

  rgb_t px = {8'd200, 8'd100, 8'd40};  // r, g, b の順に連結
  logic [7:0] mem [0:3];               // 8 ビット × 4 要素のメモリ
  logic [3:0][7:0] word = 32'hDEAD_BEEF;  // packed の 2 次元配列（4 バイト）

  initial begin
    $display("%h %0d", px, $bits(px));     // c86428 24
    $display("%0d", gray(px));             // 110
    px.g = 8'hFF;
    $display("%h", px);                    // c8ff28
    foreach (mem[i]) mem[i] = 8'(i * 3);
    $display("%0d %0d", mem[1], mem[3]);   // 3 9
    $display("%h %h", word[3], word[0]);   // de ef
  end
endmodule
```

FPGA の RAM は `logic [幅] mem [深さ]` の形で書き、クロック同期で読み書きすると合成ツールがメモリブロックとして認識します。

### 関数とタスク

`function` は値を返す処理で、時間を消費できません。`task` は時間待ちを含められるので、テストベンチの手順（バスへの書き込みなど）をまとめるのに使います。`automatic` を付けると呼び出しごとに変数が作られ、再帰もできます。

```system-verilog
// func_task.sv
module tb;
  logic clk = 0;
  logic [7:0] data;
  always #5 clk = ~clk;

  function automatic int popcount(logic [31:0] v);
    int n = 0;
    foreach (v[i]) n += v[i];
    return n;
  endfunction

  function automatic int fact(int n);
    return (n <= 1) ? 1 : n * fact(n - 1);   // automatic なので再帰できる
  endfunction

  task automatic send(input logic [7:0] value);
    @(posedge clk);                          // タスクは時間待ちができる
    data = value;
    $display("t=%0t send %h", $time, value);
  endtask

  initial begin
    $display("%0d %0d %0d", popcount(32'hF0F0), $countones(8'b1011), fact(5));  // 8 3 120
    send(8'hAB);                             // t=5 send ab
    send(8'hCD);                             // t=15 send cd
    $finish;
  end
endmodule
```

### インターフェース

`interface` は複数の信号を束にして 1 つのポートとして渡す仕組みです。`modport` で、つなぐ側ごとに信号の向きを決めます。valid / ready のハンドシェイクを例にします。

```system-verilog
// stream_if.sv
interface stream_if (input logic clk);
  logic       valid, ready;
  logic [7:0] data;
  modport source (input clk, output valid, data, input ready);
  modport sink   (input clk, valid, data, output ready);
endinterface

module consumer (stream_if.sink s);
  assign s.ready = 1'b1;                     // 常に受け取れる
  always_ff @(posedge s.clk)
    if (s.valid && s.ready) $display("受信 %0d", s.data);
endmodule

module tb;
  logic clk = 0;
  always #5 clk = ~clk;

  stream_if bus (.clk);
  consumer u_cons (.s(bus));

  initial begin
    bus.valid = 0;
    for (int i = 1; i <= 3; i++) begin
      @(negedge clk);
      bus.valid = 1;
      bus.data  = 8'(i * 10);
    end
    @(negedge clk) bus.valid = 0;
    #20 $finish;
  end
  // 受信 10 / 受信 20 / 受信 30
endmodule
```

AXI などのバスを持つ IP を設計するとき、ポートの数を大きく減らせます。インターフェースの対応はツールによって差があります。Icarus Verilog はインターフェースをポートとして渡す書き方に対応していないので、この例は Verilator で実行してください。

### 検証のための機能（キュー・クラス）

SystemVerilog の後半の規格は、検証（テスト）のための機能が大半を占めます。可変長のキュー、連想配列、クラスなど、ソフトウェアに近い書き方ができます。これらは論理合成できず、テストベンチだけで使います。Icarus Verilog はクラスの対応が限られているため、この例は Verilator で実行します。

```system-verilog
// verif.sv
class Packet;
  int unsigned id;
  byte unsigned payload[$];          // キュー（可変長配列）

  function new(int unsigned id);
    this.id = id;
  endfunction

  function byte unsigned checksum();
    byte unsigned sum = 0;
    foreach (payload[i]) sum += payload[i];  // 8 ビットなので 256 で一周する
    return sum;
  endfunction
endclass

module tb;
  initial begin
    Packet p;
    int scores[string];              // 連想配列（キーが文字列）

    p = new(1);                      // インスタンスを作る
    p.payload.push_back(8'h10);
    p.payload.push_back(8'hF0);
    p.payload.push_front(8'h05);
    $display("size=%0d sum=%02h", p.payload.size(), p.checksum());  // size=3 sum=05

    scores["alice"] = 90;
    scores["bob"]   = 75;
    foreach (scores[name]) $display("%s: %0d", name, scores[name]);  // alice: 90 / bob: 75
    $display("%0d", scores.exists("carol"));                          // 0
  end
endmodule
```

商用シミュレーターでは、クラスに `rand` を付けた変数と制約（`constraint`）で乱数の入力を自動生成し、UVM という検証用のクラスライブラリで大規模なテスト環境を組み立てます。

### 合成できるコードの注意点

同じ SystemVerilog でも、シミュレーションでしか動かない書き方があります。FPGA や LSI に載せる回路では次の点を守ります。

| 書き方 | 論理合成での扱い |
| --- | --- |
| `#10` などの遅延 | 無視される（テストベンチ専用） |
| `initial` ブロック | FPGA ではレジスタの初期値として使えることがあるが、LSI では使えない。リセットで初期化する |
| `$display` などのシステムタスク | 無視される |
| `always_comb` で一部の分岐に代入がない | ラッチができる（多くの場合は誤り） |
| 1 つの信号を複数の `always` から代入 | エラー（`always_ff` / `always_comb` はツールが検出してくれる） |
| `class`・キュー・連想配列 | 合成できない |

`always @(*)` や `always @(posedge clk)` は従来の Verilog の書き方で、意図（組み合わせか順序か）をツールに伝えられる `always_comb` / `always_ff` を使うほうが安全です。

### よく使うシステムタスクと関数

```system-verilog
// systasks.sv
module tb;
  logic [7:0] rom [0:3];
  initial begin
    $display("%0d %0d", $clog2(1000), $clog2(1024));  // 10 10（アドレスに必要なビット数）
    $display("%0d", $countones(16'hFF00));            // 8
    $display("%s", $sformatf("v=%04h", 16'h1f));      // v=001f（文字列を作る）
    $readmemh("rom.hex", rom);                        // 16 進数のテキストファイルをメモリに読み込む
    $display("%h %h", rom[0], rom[3]);                // 12 ff
    $monitor("t=%0t rom[0]=%h", $time, rom[0]);       // 値が変わるたびに表示
    #10 rom[0] = 8'h99;
    #1 $finish;
  end
  // t=0 rom[0]=12
  // t=10 rom[0]=99
endmodule
```

```sh
printf '12\n34\n56\nff\n' > rom.hex
iverilog -g2012 -o sim systasks.sv && vvp sim
```

`$fatal` はエラーで即座に終了、`$urandom` / `$urandom_range` は乱数、`$time` は現在のシミュレーション時刻を返します。

### 練習問題

0 から 9 までを数えて 0 に戻る BCD カウンター `bcd_counter` を作りましょう。入力は `clk`・`rst_n`（0 で非同期リセット）、出力は 4 ビットの `q` と、9 から 0 に戻るクロックで 1 になる `carry` です。テストベンチで 12 クロック動かし、`q` と `carry` を表示して確かめます。

<details>
<summary>解答例</summary>

```system-verilog
// bcd_counter.sv
module bcd_counter (
  input  logic       clk, rst_n,
  output logic [3:0] q,
  output logic       carry
);
  assign carry = (q == 4'd9);          // 次のクロックで 0 に戻る
  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n)     q <= '0;
    else if (carry) q <= '0;
    else            q <= q + 1'b1;
  end
endmodule

module tb;
  logic clk = 0, rst_n = 0, carry;
  logic [3:0] q;
  bcd_counter dut (.*);
  always #5 clk = ~clk;

  initial begin
    #12 rst_n = 1;                     // 最初の立ち上がり（t=5）でリセットが効く
    repeat (12) begin
      @(posedge clk);
      #1 if (carry) $write("%0dc ", q);  // 桁上がりの印に c を付ける
         else       $write("%0d ", q);
    end
    $display("");                      // 1 2 3 4 5 6 7 8 9c 0 1 2
    $finish;
  end
endmodule
```

</details>
