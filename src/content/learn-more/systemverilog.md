---
can:
  - { text: C 言語で書いたプログラムが動く、自分の CPU を作れる, see: C のプログラムを動かす小さな CPU }
  - { text: AI 用のチップと同じ形の、掛け算器を並べた行列演算の回路を作れる, see: 行列積を流れ作業で解く回路 }
  - { text: 守らせたい条件だけを書いて、人が思いつかない入力を自動で作らせられる, see: 条件から入力を作る randomize }
  - { text: 回路のコードに触れずに、時間をまたぐ約束の検査を外から差し込める, see: 時間の約束を外から差し込む検査 }
  - { text: Python のライブラリの答えを正解にして、回路の出力を確かめられる, see: cocotb で Python から回路を試す }
note: 断りのない例は `verilator --binary --top tb ファイル名` と `./obj_dir/Vtb` で動かします。5.054 で確認しました。Ubuntu 24.04 の 5.020 では動かない例があります。
checked: Verilator 5.054 で実行（一部は Icarus Verilog 12 も）。cocotb 2.1、UVM 2020.3.1（DPI なし）、Yosys 0.72、clang 18、Z3 4.8。Yosys は合成と部品の数の確認までで、FPGA では動かしていない
---

## この言語ならではの書き方

### always_comb と always_ff の約束

> 「組み合わせ回路のつもり」「書き込みは 1 か所のつもり」を、道具に確かめさせる。

```system-verilog
module tb;
  logic       en = 1;
  logic [7:0] x = 3, old_y, new_y;

  function automatic logic [7:0] gated();   // 引数ではなく、外の en と x を読む
    return en ? x : 8'd0;
  endfunction

  always @(*)  old_y = gated();
  always_comb  new_y = gated();

  initial begin
    #1 $display("%0d %0d", old_y, new_y);   // x 3
    x = 7;
    #1 $display("%0d %0d", old_y, new_y);   // x 7
    $finish;
  end
endmodule
```

Icarus Verilog で動かした結果です。`always @(*)` は、そのブロックに直接書いてある信号しか見張りません。関数の中で読む `en` と `x` には気づかず、1 度も動かないまま `x`（不定）が残ります。`always_comb` は関数の中まで見張り、変化がなくても時刻 0 で 1 回動きます。論理合成の結果は両方とも同じ回路なので、古い書き方ではシミュレーションと実物が食い違います。

`always_comb` と `always_ff` は、どんな回路のつもりかの宣言でもあります。破ると、動かす前に見つかります。

```system-verilog
module level_meter (
  input  logic       clk, rst,
  input  logic [7:0] x,
  output logic [1:0] level,
  output logic [7:0] peak);
  always_comb
    if (x > 200)      level = 2;
    else if (x > 100) level = 1;            // 100 以下のときの値がない

  always_ff @(posedge clk) if (x > peak) peak <= x;
  always_ff @(posedge clk) if (rst)      peak <= '0;   // 2 か所から書いている
endmodule
```

```text
$ verilator --lint-only level_meter.sv
%Warning-MULTIDRIVEN: Variable written to in always_ff also written by other process: 'peak'
%Warning-LATCH: Latch inferred for signal 'level' (not all control paths of combinational
                always assign a value)
```

（メッセージは要点だけ抜き出しました。）`always_ff` を `always` に戻すと、`peak` の警告は出なくなります。前の値を残すラッチが本当に欲しいときは、`always_latch` と書いて意図を伝えます。

### 式の幅と符号は周りで決まる

> 平均を求める式が 150 にも 22 にもなる理由を知り、桁の消える場所を見抜く。

```system-verilog
module tb;
  logic        [7:0] a = 200, b = 100, avg;
  logic signed [7:0] temp = -5;
  logic        [7:0] limit = 10;

  initial begin
    avg = (a + b) / 2;            $display("%0d", avg);  // 150
    avg = (a + b) >> 1;           $display("%0d", avg);  // 22
    avg = 8'((9'(a) + b) >> 1);   $display("%0d", avg);  // 150
    $display("%0d %0d", a + b, a + b + 0);               // 44 300

    $display("%b", temp < limit);                        // 0（-5 < 10 のはず）
    $display("%b", temp < $signed(limit));               // 1
    $display("%b %b", temp < 10, temp < 8'd10);          // 1 0
    $finish;
  end
endmodule
```

`a + b` を何ビットで計算するかは、`a + b` だけを見ても決まりません。式全体と代入先でいちばん広いものに、先に全員をそろえてから計算します。ただの `2` や `0` は 32 ビットなので、`/ 2` の式は 32 ビットで計算され、桁上がりが残ります。`>>` の右側はこの幅合わせに加わらないので、`>> 1` の式は 8 ビットのまま足され、300 が 44 になってから半分になります。

符号も同じで、式に符号なしが 1 つでも混ざると、全体が符号なしになります。`-5` は 251 と読まれ、`limit` より大きくなりました。`10` は符号付きの整数、`8'd10` は符号なしの 8 ビットなので、最後の行のように結果が分かれます。

どれも文法どおりなのでエラーにはならず、Verilator もこの `22` には警告を出しません。`9'(a)` のようなキャストを、桁が増える演算の直前に置きます。

### 届いたバイト列に struct を重ねる

> 同じ 160 ビットを、あるときは欄の名前で、あるときは 16 ビットずつの配列で読む。

IPv4 のヘッダーを読み、チェックサムを確かめる回路です。

```system-verilog
typedef struct packed {                // 書いた順に、上のビットから詰まる
  logic [3:0]      version, ihl;
  logic [7:0]      tos;
  logic [15:0]     length, id;
  logic [2:0]      flags;
  logic [12:0]     offset;
  logic [7:0]      ttl, proto;
  logic [15:0]     checksum;
  logic [3:0][7:0] src, dst;
} ipv4_t;

typedef union packed {
  ipv4_t            f;                 // 欄の名前で読む
  logic [9:0][15:0] words;             // 16 ビット × 10 個として読む
} header_t;

module check_ipv4 (input header_t h, output logic ok);
  logic [19:0] sum;
  always_comb begin
    sum = '0;
    foreach (h.words[i]) sum += 20'(h.words[i]);
    ok = (sum[15:0] + 16'(sum[19:16]) == 16'hffff);
  end
endmodule
```

```system-verilog
module tb;
  logic [7:0] rx [20] = '{             // 届いた順のバイト列
    8'h45, 8'h00, 8'h00, 8'h54, 8'h1c, 8'h46, 8'h40, 8'h00, 8'h40, 8'h01,
    8'h9d, 8'h07, 8'hc0, 8'ha8, 8'h00, 8'h0a, 8'hc0, 8'ha8, 8'h00, 8'h01};
  header_t     h;
  logic        ok;
  logic [31:0] swapped;
  check_ipv4 u (.*);

  initial begin
    h = {>>{rx}};                      // 配列を、先頭から 160 ビットに詰める
    #1 $display("ttl=%0d len=%0d src=%h ok=%b", h.f.ttl, h.f.length, h.f.src, ok);
    h.f.ttl--;                         // 1 つの欄を変えると、配列の側も変わる
    #1 $display("%h ok=%b", h.words[5], ok);
    swapped = {<<8{h.f.src}};          // 8 ビットずつ逆順に並べ直す
    $display("%h", swapped);
    $finish;
  end
endmodule
// ttl=64 len=84 src=c0a8000a ok=1
// 3f01 ok=0
// 0a00a8c0
```

C の構造体と違い、`packed` は並びも詰め方も規格で決まっていて、間に隙間が入りません。`union packed` で重ねるのは配線の読み方だけなので、変換の回路は 1 つも増えません。`{>>{}}` と `{<<8{}}` はストリーミング演算子で、配列とビット列の詰め替えや、バイト順の入れ替えに使います。

`packed` を付けない `struct` は、別々の変数をまとめただけのものです。`string` や `int` の配列も入れられますが、ビット列として代入したり、丸ごと `^` を取ったりはできません。

### 条件から入力を作る randomize

> 「4 KB の境目をまたがない」のような条件だけを書き、それを満たす入力を作らせる。

Verilator では、条件を解くソルバー Z3 も入れておきます（`apt install z3`）。

```system-verilog
class Burst;                                       // バスでまとめて送る単位
  rand bit [31:0] addr;
  rand bit [4:0]  beats;                           // 4 バイトを何回送るか
  rand bit        write;
  constraint aligned { addr % 4 == 0; }
  constraint size    { beats inside {1, [4:16]}; }
  constraint in_page { (addr % 4096) + beats * 4 <= 4096; }
  constraint mostly  { write dist {1 := 3, 0 := 1}; }   // 3 対 1 で書き込みを多めに
endclass

module tb;
  Burst b = new;
  int   writes = 0, ok;

  initial begin
    repeat (3) begin
      void'(b.randomize());
      $display("%h x%0d %s", b.addr, b.beats, b.write ? "W" : "R");
    end
    // その場で条件を足して、ページの終わりぴったりを狙う
    void'(b.randomize() with { (addr % 4096) + beats * 4 == 4096; beats > 8; });
    $display("%h x%0d", b.addr, b.beats);

    repeat (1000) begin void'(b.randomize()); writes += int'(b.write); end
    $display("write %0d / 1000", writes);

    ok = b.randomize() with { beats == 2; };       // size と両立しない
    $display("ok=%0d", ok);
    $finish;
  end
endmodule
```

```text
5235c634 x7 R
ff1ac750 x9 W
c6b923d0 x16 R
f330efc0 x16
write 741 / 1000
%Warning-UNSATCONSTR: rand.sv:6: Unsatisfied constraint: 'constraint size    { beats inside {1, [4:16]}; }'
ok=0
```

（値は乱数の種とソルバーの版で変わります。最後の警告は 2 行のうち 1 行です。）

`constraint` は手順ではなく、同時に成り立つ関係です。`addr` を先に決めて `beats` を後から直す、という順番はなく、全部を満たす組をソルバーが探します。条件を足したいだけなら、クラスを直さずに `with` で書けます。

解がないときは `randomize` が 0 を返し、変数は前の値のままです。戻り値を捨てると同じ入力を流し続けるテストになるので、本番のテストベンチでは `if (b.randomize() == 0) $fatal;` と確かめます。値が独立していて条件がないなら、`$urandom_range` のほうが速く動きます。

## 一歩進んだ記法

### 時間の約束を外から差し込む検査

> 「要求したら 4 クロック以内に許可が来る」を 1 行で書き、回路の外から見張る。

```system-verilog
module arbiter (                              // 調べたい回路。ここは書き換えない
  input  logic       clk, rst_n,
  input  logic [1:0] req,
  output logic [1:0] grant);
  always_ff @(posedge clk or negedge rst_n)
    if (!rst_n)      grant <= '0;
    else if (req[0]) grant <= 2'b01;          // 0 番をいつも優先する
    else             grant <= req;
endmodule

module arbiter_rules (input logic clk, rst_n, input logic [1:0] req, grant);
  default clocking @(posedge clk); endclocking
  default disable iff (!rst_n);

  one_hot : assert property ($onehot0(grant));                // 同時に 2 つ許可しない
  asked   : assert property (grant[1] |-> $past(req[1]));     // 頼まれずに許可しない
  fair    : assert property ($rose(req[1]) |-> ##[1:4] grant[1])
            else $display("t=%0t: req[1] waited too long", $time);
endmodule

bind arbiter arbiter_rules rules (.*);        // すべての arbiter の中に置く

module tb;
  logic clk = 0, rst_n = 0;
  logic [1:0] req = 0, grant;
  arbiter dut (.*);
  always #5 clk = ~clk;

  initial begin
    #12 rst_n = 1;
    @(negedge clk) req = 2'b10;               // 1 番だけ: すぐ許可される
    @(negedge clk) req = 2'b00;
    @(negedge clk) req = 2'b11;               // 両方: 0 番ばかり許可される
    repeat (6) @(negedge clk);
    $finish;
  end
endmodule
// t=85: req[1] waited too long
```

`|->` は「左が成り立ったら、右も成り立つはず」、`##[1:4]` は「1〜4 クロック後のどこかで」です。クロックごとに新しい見張りが始まり、重なっても別々に数えます。同じことを `always_ff` で書くと、待ち時間のカウンターが要求の数だけ要ります。

`bind` は、別のファイルに書いた検査を対象のモジュールの中に置いた形にします。中の信号も `.*` でつながるので、買ってきた回路や合成に出す回路に、検査のコードを混ぜずに済みます。

時間をまたがない確認なら、`assert (条件)` だけの即時アサーションで足ります。

### 手順ごと持ち運ぶ interface

> 配線の束に読み書きの手順も入れ、1 つのテストを 2 つのメモリーへ同時に流す。

```system-verilog
interface ram_if (input logic clk);
  logic       we = 0;
  logic [3:0] addr;
  logic [7:0] wdata, rdata;
  modport ram (input clk, we, addr, wdata, output rdata);

  task automatic write(logic [3:0] a, logic [7:0] d);
    @(negedge clk) {we, addr, wdata} = {1'b1, a, d};
    @(negedge clk) we = 0;
  endtask

  task automatic read(logic [3:0] a, output logic [7:0] d);
    @(negedge clk) addr = a;
    @(negedge clk) d = rdata;
  endtask
endinterface

module ram #(parameter bit BROKEN = 0) (ram_if.ram p);
  logic [7:0] mem [16];
  always_ff @(posedge p.clk) begin
    if (p.we) mem[p.addr] <= p.wdata;
    p.rdata <= mem[p.addr];
    if (BROKEN && p.addr == 9) p.rdata[2] <= 0;    // 1 ビットだけ 0 に張り付く故障
  end
endmodule
```

```system-verilog
class MemTest;
  string         name;
  virtual ram_if bus;                              // どの配線につなぐかは、実行時に決まる
  function new(string name, virtual ram_if bus);
    this.name = name;
    this.bus  = bus;
  endfunction

  task run();
    logic [7:0] d;
    for (int a = 0; a < 16; a++) bus.write(4'(a), 8'hff);
    for (int a = 0; a < 16; a++) begin
      bus.read(4'(a), d);
      if (d != 8'hff) $display("t=%0t %s[%0d] = %b", $time, name, a, d);
    end
  endtask
endclass

module tb;
  logic clk = 0;
  always #5 clk = ~clk;
  ram_if a (.clk), b (.clk);
  ram               u_a (.p(a));
  ram #(.BROKEN(1)) u_b (.p(b));

  MemTest left = new("A", a), right = new("B", b);
  initial begin
    fork left.run(); right.run(); join             // 同時に始め、両方の終わりを待つ
    $display("t=%0t done", $time);
    $finish;
  end
endmodule
// t=520 B[9] = 11111011
// t=640 done
```

モジュールと配線は動き出す前にすべて決まりますが、クラスのオブジェクトは動き出してから作られます。その間をつなぐのが `virtual` の付いた interface で、「どの束か」を指す参照です。`MemTest` は信号の名前もクロックも知らず、`write` と `read` を呼ぶだけなので、同じ手順をいくつのメモリーにも流せます。

`new` を忘れたり `bus` に何も入れなかったりすると、コンパイルは通り、最初に使ったところで `Null pointer dereferenced` と止まります。`fork … join` を `join_any` にするとどちらか 1 つ、`join_none` にすると終わりを待たずに先へ進みます。

### covergroup で試し漏れを数える

> 乱数で 1000 回試したあと、まだ 1 度も試していない組み合わせがあるかを調べる。

```system-verilog
module tb;
  typedef enum logic [1:0] {ADD, SUB, AND, OR} op_t;
  op_t        op;
  logic [7:0] a, b;

  covergroup alu_cg;
    cp_op : coverpoint op;                         // 列挙型なら、名前ごとに 1 つ数える
    cp_a  : coverpoint a { bins zero = {0}; bins top = {255}; bins mid = {[1:254]}; }
    cp_b  : coverpoint b { bins zero = {0}; bins top = {255}; bins mid = {[1:254]}; }
    edges : cross cp_op, cp_a, cp_b;               // 4 × 3 × 3 = 36 通りの組
  endgroup
  alu_cg cg = new;

  function automatic logic [7:0] pick(bit smart);
    int r = $urandom_range(smart ? 511 : 255);     // 256 以上が出たら 0 か 255 にする
    return r < 256 ? 8'(r) : r[0] ? 8'hff : 8'h00;
  endfunction

  task automatic run(bit smart);
    repeat (1000) begin
      op = op_t'($urandom_range(3));
      a  = pick(smart);
      b  = pick(smart);
      cg.sample();                                 // ここで 1 回分を記録する
    end
    $display("op %.0f%%  edges %.1f%%",
             cg.cp_op.get_inst_coverage(), cg.edges.get_inst_coverage());
  endtask

  initial begin
    run(0);                                        // op 100%  edges 44.4%
    run(1);                                        // op 100%  edges 100.0%
    $finish;
  end
endmodule
```

（割合は乱数の種で変わります。）全部の値を同じ確率で出すと、`a` と `b` が両方とも端の値になるのは 1 万 6 千回に 1 回ほどです。1000 回試して異常がなくても、36 通りの半分以上は 1 度も起きていません。端の値を混ぜた 2 回目で、記録が足し合わされて 100% になりました。

ソフトウェアのテストで測る「通った行」は、組み合わせを教えてくれません。`covergroup` は、何を試せば十分かを自分で決めて数えます。起きるはずのない組は `ignore_bins`、起きたら困る組は `illegal_bins` に分けておくと、100% を目標にできます。

## 小さな実装例

### C のプログラムを動かす小さな CPU

> RISC-V の命令を 6 つの組に絞って実行する、1 クロックに 1 命令の CPU を作る。

clang が C から作った機械語を読み、1 命令ずつ実行する回路です。まず命令の形を決めます。`isa.sv` として保存します。

```system-verilog
typedef enum logic [6:0] {
  IMM = 7'h13, SB = 7'h23, REG = 7'h33, LUI = 7'h37, BR = 7'h63, JAL = 7'h6f} op_t;

typedef struct packed {                            // 32 ビットの命令の欄
  logic [6:0] f7;
  logic [4:0] rs2, rs1;
  logic [2:0] f3;
  logic [4:0] rd;
  op_t        op;
} instr_t;

module immediate (input instr_t i, output logic [31:0] imm);
  always_comb                                      // 散らばった定数を集め、符号付きで広げる
    case (i.op)
      LUI:     imm = {i.f7, i.rs2, i.rs1, i.f3, 12'b0};
      SB:      imm = 32'($signed({i.f7, i.rd}));
      BR:      imm = 32'($signed({i.f7[6], i.rd[0], i.f7[5:0], i.rd[4:1], 1'b0}));
      JAL:     imm = 32'($signed({i.f7[6], i.rs1, i.f3, i.rs2[0],
                                  i.f7[5:0], i.rs2[4:1], 1'b0}));
      default: imm = 32'($signed({i.f7, i.rs2}));
    endcase
endmodule
```

命令を実行する本体です。`cpu.sv` として保存します。

```system-verilog
module cpu (
  input  logic        clk, rst,
  input  instr_t      i,                           // pc の番地にある命令
  output logic [31:0] pc, addr, data,
  output logic        store);
  logic [31:0] x [32], a, b, y, imm;               // x はレジスター 32 本
  logic        jump;
  immediate u_imm (.i, .imm);

  always_comb begin
    a = x[i.rs1];
    b = (i.op == IMM) ? imm : x[i.rs2];
    case (i.f3)
      3'd4:    y = a ^ b;
      3'd6:    y = a | b;
      3'd7:    y = a & b;
      default: y = (i.op == REG && i.f7[5]) ? a - b : a + b;
    endcase
    jump  = (i.op == JAL) || (i.op == BR && (a == b) != i.f3[0]);   // beq と bne
    addr  = a + imm;
    data  = x[i.rs2];
    store = (i.op == SB) && !rst;
  end

  always_ff @(posedge clk) begin
    pc   <= rst ? '0 : pc + (jump ? imm : 4);
    x[0] <= '0;                                    // x0 はいつも 0
    if (i.rd != 0)
      case (i.op)
        IMM, REG: x[i.rd] <= y;
        LUI:      x[i.rd] <= imm;
        JAL:      x[i.rd] <= pc + 4;
        default:  ;
      endcase
  end
endmodule
```

動かすプログラムは次の C です。決まった番地に書いた文字が、画面に出る約束にします。

```c
#define UART (*(volatile char *)0x10000000)

void _start(void) {
    for (int y = 0; y < 16; y++) {
        for (int x = 0; x < 16; x++) UART = (x & y) ? ' ' : '*';
        UART = '\n';
    }
    for (;;);
}
```

```sh
clang --target=riscv32 -march=rv32i -mabi=ilp32 -Os -nostdlib -ffreestanding \
  -fuse-ld=lld -Wl,-Ttext=0 prog.c -o prog.elf
llvm-objcopy -O binary prog.elf prog.bin
od -An -v -tx4 prog.bin > prog.hex
```

できた `prog.hex` は 16 命令です。clang がなければ、これを写して保存します。

```text
00000513 100005b7 01000613 00a00693
00000713 00a77833 02a00793 00080463
02000793 00170713 00f58023 fec714e3
00150513 00d58023 fcc51ce3 0000006f
```

```system-verilog
module tb;
  logic        clk = 0, rst = 1, store;
  logic [31:0] pc, addr, data, rom [16];
  cpu u_cpu (.i(rom[pc[5:2]]), .*);
  always #5 clk = ~clk;

  always_ff @(posedge clk)
    if (store && addr == 32'h1000_0000) $write("%c", data[7:0]);

  initial begin
    $readmemh("prog.hex", rom);
    #12 rst = 0;
    wait (pc == 32'h3c);                           // 最後の for (;;); に着いた
    $display("%0d clocks, last op %s", $time / 10, u_cpu.i.op.name());
    $finish;
  end
endmodule
```

```sh
verilator --binary --top tb isa.sv cpu.sv tb.sv && ./obj_dir/Vtb
```

```text
****************
* * * * * * * *
**  **  **  **
*   *   *   *
****    ****
* *     * *
**      **
*       *
********
* * * *
**  **
*   *
****
* *
**
*
1779 clocks, last op JAL
```

命令の欄に `struct packed` で名前を付けたので、`i.rs1` のように読むだけでビットの切り出しが済みます。`op` を列挙型にすると、`name()` で実行中の命令の名前も出せます。`always_comb` が 1 命令の計算、`always_ff` がその結果を書き込むクロックの境目です。

`isa.sv` と `cpu.sv` は、そのまま論理合成できます。Yosys 0.72 の `synth_ice40` では、4 入力の論理素子 2,343 個とフリップフロップ 1,056 個になりました。フリップフロップの大半は、32 ビット × 32 本のレジスターです。読み込み命令や `blt`、シフトは省いているので、それらを使う C のコードは動きません。

### 行列積を流れ作業で解く回路

> 掛け算器を格子に並べ、隣へ値を渡しながら 3×3 の行列積を 7 クロックで求める。

AI 用のチップで使われる、シストリックアレイという形の回路です。`systolic.sv` として保存します。

```system-verilog
module pe #(parameter int W = 8) (                 // 1 マス: 掛けて足し、値を隣へ渡す
  input  logic                clk, rst,
  input  logic signed [W-1:0] a_in, b_in,
  output logic signed [W-1:0] a_out, b_out,
  output logic signed [31:0]  sum);
  always_ff @(posedge clk)
    if (rst) {a_out, b_out, sum} <= '0;
    else begin
      a_out <= a_in;
      b_out <= b_in;
      sum   <= sum + a_in * b_in;
    end
endmodule

module systolic #(parameter int N = 3, W = 8) (
  input  logic                clk, rst,
  input  logic signed [W-1:0] left [N], top [N],
  output logic signed [31:0]  c [N][N]);
  logic signed [W-1:0] a [N][N+1], b [N+1][N];     // マスの間の配線

  for (genvar i = 0; i < N; i++) begin : row
    assign a[i][0] = left[i];
    assign b[0][i] = top[i];
    for (genvar j = 0; j < N; j++) begin : col
      pe #(W) u (.clk, .rst, .a_in(a[i][j]), .b_in(b[i][j]),
                 .a_out(a[i][j+1]), .b_out(b[i+1][j]), .sum(c[i][j]));
    end
  end
endmodule
```

```system-verilog
module tb;
  localparam int N = 3;
  logic clk = 0, rst = 1;
  logic signed [7:0]  left [N] = '{default: 0}, top [N] = '{default: 0};
  logic signed [31:0] c [N][N];
  int A [N][N] = '{'{1, 2, 3}, '{4, 5, 6}, '{7, 8, 9}};
  int B [N][N] = '{'{1, 0, 2}, '{0, 1, 0}, '{3, 0, -1}};

  systolic #(.N(N)) dut (.*);
  always #5 clk = ~clk;

  initial begin
    @(negedge clk) rst = 0;
    for (int t = 0; t < 3 * N - 2; t++) begin      // i 番目の行と列は、i クロック遅らせる
      for (int i = 0; i < N; i++) begin
        left[i] = (t - i inside {[0:N-1]}) ? 8'(A[i][t-i]) : 0;
        top[i]  = (t - i inside {[0:N-1]}) ? 8'(B[t-i][i]) : 0;
      end
      @(negedge clk);
    end
    foreach (c[i]) $display("%0d %0d %0d", c[i][0], c[i][1], c[i][2]);
    $finish;
  end
endmodule
// 10 2 -1
// 22 5 2
// 34 8 5
```

`A` の行は左から、`B` の列は上から入り、1 クロックに 1 マスずつ進みます。入れる時刻を 1 つずつずらすと、掛けるべき 2 つの値がちょうど同じマスで出会います。27 回の掛け算を 9 個の掛け算器が分担し、`3N-2` クロックで終わります。

値は隣のマスへ渡すだけなので、`N` を大きくしても 1 本の配線は長くなりません。全部のマスへ一斉に配る形だと、`N` とともに配線が伸び、クロックを上げにくくなります。`N` を 8 にすると、同じコードから 64 個のマスが並び、22 クロックで 8×8 を解きます。

## ライブラリと組み合わせる

### cocotb で Python から回路を試す

> テストベンチを Python で書き、標準ライブラリの `zlib` を正解として使う。

```sh
pip install cocotb
```

イーサネットや ZIP で使う誤り検出の値、CRC-32 を 1 クロックに 1 バイトずつ計算する回路です。`crc32.sv` として保存します。

```system-verilog
module crc32 (
  input  logic        clk, start, valid,
  input  logic [7:0]  data,
  output logic [31:0] crc);
  logic [31:0] state;

  function automatic logic [31:0] step(logic [31:0] c, logic [7:0] d);
    c ^= 32'(d);
    repeat (8) c = (c >> 1) ^ (c[0] ? 32'hedb8_8320 : '0);
    return c;                                // 8 回分が、1 クロックで済む配線になる
  endfunction

  always_ff @(posedge clk)
    if (start)      state <= '1;
    else if (valid) state <= step(state, data);
  assign crc = ~state;
endmodule
```

```python
# test_crc32.py
import random
import zlib

import cocotb
from cocotb.clock import Clock
from cocotb.triggers import FallingEdge


@cocotb.test()
@cocotb.parametrize(size=[1, 64, 1500])
async def matches_zlib(dut, size):
    Clock(dut.clk, 10, unit="ns").start()
    data = random.randbytes(size)
    dut.valid.value = 0
    dut.start.value = 1
    await FallingEdge(dut.clk)               # クロック 1 回分、シミュレーションを進める
    dut.start.value = 0
    for byte in data:
        dut.valid.value = 1
        dut.data.value = byte
        await FallingEdge(dut.clk)
        while random.random() < 0.3:         # ときどき休みを挟む
            dut.valid.value = 0
            await FallingEdge(dut.clk)
    dut.valid.value = 0
    assert dut.crc.value == zlib.crc32(data)
```

```python
# run.py
from cocotb_tools.runner import get_runner

runner = get_runner("verilator")             # "icarus" にすると Icarus Verilog で動く
runner.build(sources=["crc32.sv"], hdl_toplevel="crc32", timescale=("1ns", "1ps"))
runner.test(hdl_toplevel="crc32", test_module="test_crc32")
```

```text
** test_crc32.matches_zlib/size=1      PASS  **
** test_crc32.matches_zlib/size=64     PASS  **
** test_crc32.matches_zlib/size=1500   PASS  **
** TESTS=3 PASS=3 FAIL=0 SKIP=0              **
```

（`python run.py` の出力から、時間の列を省きました。）シミュレーターの中で [Python](/entries/python/) が動き、`dut` の信号を読み書きします。SystemVerilog だけで書くと、正解を出す CRC のコードも自分で用意することになり、回路と同じ勘違いを 2 か所に書くおそれがあります。画像なら Pillow、信号処理なら NumPy も正解に使えます。

`dut.data.value = 0x41` と書いた直後に `dut.data.value` を読むと、まだ前の値の `00000000` が返ります。代入は予約で、次の `await` で回路に届くためです。

### UVM で入力の種類だけを差し替える

> 部品もテストの流れも変えずに、流す入力だけを「あふれる境目」に取り替える。

UVM は、テストベンチの部品と組み立て方を決めたクラスライブラリです。Accellera が配っているものを、そのまま Verilator で使います。

```sh
git clone -b 2020.3.1 https://github.com/accellera-official/uvm-core
```

```system-verilog
// sat_pkg.sv
`include "uvm_macros.svh"
package sat_pkg;
  import uvm_pkg::*;

  class item extends uvm_sequence_item;            // 入力 1 回分
    rand bit [7:0] a, b;
    `uvm_object_utils(item)                        // 名前から作れるように登録する
    function new(string name = ""); super.new(name); endfunction
  endclass

  class edge_item extends item;                    // あふれる境目だけを作る
    constraint near_max { 9'(a) + 9'(b) inside {[254:257]}; }
    `uvm_object_utils(edge_item)
    function new(string name = ""); super.new(name); endfunction
  endclass

  class driver extends uvm_driver #(item);         // item を受け取り、信号に変えて確かめる
    virtual sat_if vif;
    `uvm_component_utils(driver)
    function new(string name, uvm_component parent); super.new(name, parent); endfunction
    task run_phase(uvm_phase phase);
      int want;
      forever begin
        seq_item_port.get_next_item(req);
        vif.a = req.a;
        vif.b = req.b;
        want  = (req.a + req.b > 255) ? 255 : req.a + req.b;
        #1 if (vif.y != want)
          `uvm_error("SAT", $sformatf("%0d + %0d = %0d", vif.a, vif.b, vif.y))
        seq_item_port.item_done();
      end
    endtask
  endclass
endpackage
```

```system-verilog
// sat_test.sv
import uvm_pkg::*, sat_pkg::*;

class sat_test extends uvm_test;
  driver                drv;
  uvm_sequencer #(item) sqr;                       // item を driver へ順に渡す部品
  `uvm_component_utils(sat_test)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction

  function void build_phase(uvm_phase phase);      // 1. 部品を作る
    drv = driver::type_id::create("drv", this);
    sqr = uvm_sequencer #(item)::type_id::create("sqr", this);
    void'(uvm_config_db #(virtual sat_if)::get(this, "", "vif", drv.vif));
  endfunction
  function void connect_phase(uvm_phase phase);    // 2. つなぐ
    drv.seq_item_port.connect(sqr.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);                 // 3. 動かす
    phase.raise_objection(this);                   // 下ろすまで終わらせない
    repeat (20) begin
      item it = item::type_id::create("it");       // new ではなく、登録した名前から作る
      void'(it.randomize());
      sqr.execute_item(it);
    end
    phase.drop_objection(this);
  endtask
endclass

class edge_test extends sat_test;
  `uvm_component_utils(edge_test)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    item::type_id::set_type_override(edge_item::get_type());   // item の代わりを決める
    super.build_phase(phase);
  endfunction
endclass
```

```system-verilog
// tb.sv
interface sat_if; logic [7:0] a, b, y; endinterface

module sat_add (sat_if p);                         // 255 で止まる足し算。境目に間違いがある
  wire [8:0] sum = p.a + p.b;
  assign p.y = (sum > 256) ? 8'hff : sum[7:0];     // 正しくは sum > 255
endmodule

module tb;
  sat_if  bus ();
  sat_add dut (.p(bus));
  initial begin
    uvm_config_db #(virtual sat_if)::set(null, "*", "vif", bus);
    run_test();                                    // どのテストかは、コマンドの引数で決まる
  end
endmodule
```

```sh
verilator --binary -j 0 --top tb -Wno-fatal -CFLAGS -O0 +define+UVM_NO_DPI \
  +incdir+uvm-core/src uvm-core/src/uvm_pkg.sv sat_pkg.sv sat_test.sv tb.sv
./obj_dir/Vtb +UVM_TESTNAME=sat_test     # UVM_ERROR :    0
./obj_dir/Vtb +UVM_TESTNAME=edge_test    # UVM_ERROR :    2
```

```text
UVM_ERROR sat_pkg.sv(30) @ 8: uvm_test_top.drv [SAT] 231 + 25 = 0
UVM_ERROR sat_pkg.sv(30) @ 11: uvm_test_top.drv [SAT] 120 + 136 = 0
```

（ログから該当する行だけを抜き出しました。）UVM ごとコンパイルするので、最初のビルドは手元で 2 分ほどでした。`-j 0`（全コアを使う）を外すと、2,000 個を超える C++ のファイルを 1 つずつコンパイルし、ずっと長くかかります。

`+define+UVM_NO_DPI` は、UVM のうち C 言語で書かれた部分を省く指定です。実行すると、この指定は将来なくすかもしれない、という警告 `NO_DPI_USED` が出ます。

合計がちょうど 256 のときだけ間違う回路なので、ただの乱数 20 回では見つかりません。`edge_test` は `item` を `edge_item` に差し替えると宣言しただけで、`sat_test` の `create("it")` が `edge_item` を返すようになり、バグに当たります。`new` で作ると、この差し替えは効きません。

クラスと `virtual` interface だけでも同じテストは書けて、この規模ならそのほうが短く済みます。UVM が効くのは、別の人が作ったバスの部品をいくつも組み合わせるときです。`build_phase` から順に進むことと、部品の作り方が決まっているので、中を書き換えずに外から取り替えられます。
