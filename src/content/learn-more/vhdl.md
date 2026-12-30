---
can:
  - { text: 映像を出す回路の絵を、FPGA もモニターもなしで画像にして確かめられる, see: 映像の信号を画像に写し取る }
  - { text: 音から高い成分だけを取り除く回路を、係数の計算ごと 1 つの言語で書ける, see: 高い音だけを消すフィルター }
  - { text: 同じ入出力の回路を何通りも作り、値が決まるまでの時間を比べられる, see: 自分自身を部品にする加算木 }
  - { text: ソフトウェアと同じように、回路のテストをまとめて走らせて合否を出せる, see: VUnit 4 で条件を変えてテストする }
  - { text: 書いた回路を、FPGA に書き込むファイルまで無償の道具だけで変換できる, see: LED の回路を FPGA 用に変換する }
note: 断りのない例は `ghdl -a --std=08 ファイル名` と `ghdl --elab-run --std=08 最上位のエンティティ名` で動かします。コメントの結果は `report` のメッセージ部分です。
checked: GHDL 6.1 と NVC 1.23 で実行（view の節は NVC だけ）。VUnit 4.7、Yosys 0.72、nextpnr 0.11。FPGA の節は書き込み用ファイルの作成までで、実物のボードでは動かしていない
---

## この言語ならではの書き方

### 1 本の線を分け合う解決関数

> 何か所からも同じ線に値を出したとき、どれが勝つかの規則まで自分で書ける。

```vhdl
library ieee;
use ieee.std_logic_1164.all;

entity open_drain is
end entity;

architecture sim of open_drain is
  signal sda : std_logic;
begin
  pull_up : sda <= 'H';                                    -- 抵抗で弱く 1 に引く
  chip_a  : sda <= 'Z', '0' after 10 ns, 'Z' after 30 ns;  -- 0 を出すか、手を離す
  chip_b  : sda <= 'Z', '0' after 20 ns, 'Z' after 40 ns;
  chip_c  : sda <= 'Z', '1' after 50 ns, 'Z' after 70 ns;  -- 1 を出す部品と…
  chip_d  : sda <= 'Z', '0' after 60 ns, 'Z' after 70 ns;  -- 0 を出す部品がぶつかる

  process (sda)
  begin
    report to_string(now, ns) & " " & to_string(sda) & " -> " & to_string(to_x01(sda));
  end process;
end architecture;
-- 0 ns U -> X
-- 0 ns H -> 1
-- 10 ns 0 -> 0
-- 40 ns H -> 1
-- 50 ns 1 -> 1
-- 60 ns X -> X
-- 70 ns H -> 1
```

信号に代入する文は、1 つずつが別の「ドライバー」（値の出し手）になります。出し手が複数あるときは、型に付いた解決関数が全員の値を受け取り、1 つに決めます。`std_logic` の規則では `'0'` が `'H'` に勝ち、`'Z'` は誰にも勝たず、`'0'` と `'1'` は `'X'` になります。この例は、I2C のように全員で 1 本を引き合うバスの動きです。

解決関数は普通の関数なので、自分の型にも付けられます。次の `level` は、いちばん大きい値が勝つ線です。

```vhdl
package irq_pkg is
  function highest(drivers : integer_vector) return integer;  -- 出し手の数だけ届く
  subtype level_t is highest integer range 0 to 7;            -- 型の前に関数名を書く
end package;

package body irq_pkg is
  function highest(drivers : integer_vector) return integer is
    variable top : integer := 0;
  begin
    for i in drivers'range loop
      top := maximum(top, drivers(i));
    end loop;
    return top;
  end function;
end package body;

use work.irq_pkg.all;

entity irq is
end entity;

architecture sim of irq is
  signal level : level_t;
begin
  uart  : level <= 0, 3 after 10 ns, 0 after 40 ns;
  timer : level <= 0, 6 after 20 ns, 0 after 30 ns;

  process (level)
  begin
    report to_string(now, ns) & " level " & to_string(level);
  end process;
end architecture;
-- 0 ns level 0
-- 10 ns level 3
-- 20 ns level 6
-- 30 ns level 3
-- 40 ns level 0
```

出し手が 1 つのはずの信号には、解決関数の付いていない `std_ulogic` を使います。間違えて 2 か所から代入すると、`'X'` で気づくのではなく、`too many drivers for signal "sda"` と動かす前に止まります。

### 時刻の進まない 1 歩、デルタサイクル

> 同じ時刻に起きた変化の前後を読み、クロックを門に通しただけで壊れる回路を見抜く。

デルタの番号まで表示する NVC で動かします（`nvc -a delta_demo.vhd -e delta_demo -r`）。

```vhdl
library ieee;
use ieee.std_logic_1164.all;

entity delta_demo is
end entity;

architecture sim of delta_demo is
  signal clk, gated   : std_logic := '0';
  signal en           : std_logic := '1';
  signal q1, q2, late : integer   := 0;
begin
  clk   <= '1' after 10 ns;
  gated <= clk and en;                     -- クロックを AND に通す

  q1   <= 7  when rising_edge(clk);
  q2   <= q1 when rising_edge(clk);        -- 1 つ前の q1（0）を受け取る 2 段目
  late <= q1 when rising_edge(gated);      -- こちらも同じつもり

  process (clk, gated, q1, q2, late)
  begin
    report "clk=" & to_string(clk) & " gated=" & to_string(gated) & " q1=" & to_string(q1)
      & " q2=" & to_string(q2) & " late=" & to_string(late);
  end process;
end architecture;
-- 0ms+0:  clk=0 gated=0 q1=0 q2=0 late=0
-- 10ns+0: clk=1 gated=0 q1=0 q2=0 late=0
-- 10ns+1: clk=1 gated=1 q1=7 q2=0 late=0
-- 10ns+2: clk=1 gated=1 q1=7 q2=0 late=7
```

信号への代入は、`after` がなくても次の「デルタ」（`+1`、`+2`）に回ります。デルタは時刻を進めない 1 歩で、同時に動く文の結果が、書いた順番に左右されないようにする仕組みです。`q2` は `clk` が変わった歩で `q1` を読むので、まだ 0 です。

`gated` が変わるのはその 1 歩あとで、`q1` はもう 7 になっています。`late` は 1 クロック早く値を受け取り、2 段のシフトレジスターが 1 段につぶれました。波形ではどちらの立ち上がりも 10 ns に重なるので、見ただけでは気づきにくい間違いです。`clk2 <= clk;` と別の信号へ写すだけでも同じことが起きます。クロックは全員が同じ信号を使い、止めたいときは `if en = '1' then` で値の更新のほうを止めます。

### 単位まで確かめる物理型

> 電圧÷抵抗が電流になる計算を型で決め、単位の取り違えを動かす前に止める。

```vhdl
package elec is
  type volt_t is range 0 to 1e9 units uV; mV = 1000 uV; V = 1000 mV; end units;
  type amp_t  is range 0 to 1e9 units uA; mA = 1000 uA; A = 1000 mA; end units;
  type ohm_t  is range 0 to 1e9 units ohm; kohm = 1000 ohm; end units;
  function "/" (e : volt_t; r : ohm_t) return amp_t;
end package;

package body elec is
  function "/" (e : volt_t; r : ohm_t) return amp_t is
  begin
    return (e / uV) / (r / ohm) * uA;           -- 単位で割ると、ただの整数になる
  end function;
end package body;

use work.elec.all;

entity units_demo is
  generic (CLK_PERIOD : time := 83.333 ns);     -- 12 MHz
end entity;

architecture sim of units_demo is
  constant LED       : amp_t    := (3.3 V - 1800 mV) / 330 ohm;
  constant BIT_CLKS  : positive := 1 sec / 115_200 / CLK_PERIOD;
  constant HOLD_CLKS : positive := 20 ms / CLK_PERIOD;
begin
  assert LED < 5 mA report "too much current" severity failure;

  process
  begin
    report to_string(LED / uA) & " uA, " & to_string(BIT_CLKS) & ", " & to_string(HOLD_CLKS);
    wait;                                       -- 4545 uA, 104, 240000
  end process;
end architecture;
```

`10 ns` の `time` は組み込みの特別な記法ではなく、`units` で単位を並べた「物理型」の 1 つです。自分でも作れて、`3.3 V - 1800 mV` のように単位が混ざった式は基準の単位（`uV`）にそろえて計算されます。

同じ型どうしの割り算は整数になるので、`20 ms / CLK_PERIOD` は「20 ミリ秒は何クロックか」です。定数なので論理合成でも使え、クロックの周期を変えれば、待つクロック数も付いてきます。

型の違う組み合わせは、演算子を自分で定義したものだけが通ります。`LED < 5 V` と書くと、電流と電圧の比較なので `no function declarations for operator "<"` で止まります。

### 状態の名前を添字にした表

> 状態を足したのに表へ書き忘れた、という間違いを、動かす前に見つける。

```vhdl
library ieee;
use ieee.std_logic_1164.all;

entity crossing is
end entity;

architecture sim of crossing is
  type phase_t is (GO, WARN, WALK, BLINK);
  type row_t is record
    car, walk : std_logic_vector(2 downto 0);        -- 赤・黄・青
    hold      : time;
  end record;
  type plan_t is array (phase_t) of row_t;           -- 添字は数ではなく phase_t

  constant PLAN : plan_t := (
    GO           => (car => "001", walk => "100", hold => 40 sec),
    WARN         => (car => "010", walk => "100", hold => 3 sec),
    WALK | BLINK => (car => "100", walk => "001", hold => 8 sec));

  signal phase : phase_t := phase_t'low;
begin
  process
  begin
    report to_string(now, sec) & " " & to_string(phase) & " " & to_string(PLAN(phase).car);
    wait for PLAN(phase).hold;
    phase <= phase_t'low when phase = phase_t'high else phase_t'succ(phase);
    wait for 0 ns;
  end process;
end architecture;
-- 0 sec go 001
-- 40 sec warn 010
-- 43 sec walk 100
-- 51 sec blink 100
-- 59 sec go 001
```

終わりのない例なので、`--stop-time=60sec` を付けて動かします。

配列の添字には、整数だけでなく列挙型も使えます。`PLAN(3)` のような番号は書けず、`PLAN(phase)` の範囲外を読むこともありません。`'succ` は次の値、`'low` と `'high` は両端の値を返す属性です。

集成体は、添字のすべてに値を 1 つずつ決めなければ通りません。`phase_t` に `TURN` を足すと、表を直すまで `no choice for TURN` で止まります。`others =>` を書くとこの検査が効かなくなるので、状態を足すたびに見直したい表では使いません。

## 一歩進んだ記法

### VHDL-2019 の view で向きを束ねる

> 行きの信号と帰りの信号が混ざったバスを、ポート 1 つで受け渡す。

VHDL-2019 の書き方です。NVC 1.23 で動き、GHDL 6.1 は対応が途中で `mode view element can't be assigned` になります。

```vhdl
library ieee;
use ieee.std_logic_1164.all, ieee.numeric_std.all;

package stream_pkg is
  type stream_t is record
    valid, ready : std_logic;
    data         : unsigned(7 downto 0);
  end record;

  view source_v of stream_t is                 -- 送る側から見た向き
    valid, data : out;
    ready       : in;
  end view;
  alias sink_v is source_v'converse;           -- 受ける側は、すべて逆向き
end package;

library ieee;
use ieee.std_logic_1164.all, ieee.numeric_std.all, work.stream_pkg.all;

entity doubler is
  port (clk : in std_logic; i : view sink_v; o : view source_v);
end entity;

architecture rtl of doubler is
begin
  i.ready <= o.ready or not o.valid;           -- 空いているか、次が受け取るなら受け取れる
  process (clk)
  begin
    if rising_edge(clk) and i.ready = '1' then
      o.valid <= i.valid;
      o.data  <= shift_left(i.data, 1);
    end if;
  end process;
end architecture;
```

```vhdl
library ieee;
use ieee.std_logic_1164.all, ieee.numeric_std.all, work.stream_pkg.all;

entity view_tb is
end entity;

architecture sim of view_tb is
  signal clk     : std_logic := '0';
  signal a, b, c : stream_t := (valid | ready => '0', data => x"00");
begin
  clk <= not clk after 5 ns when now < 100 ns;
  u1 : entity work.doubler port map (clk, a, b);   -- 3 本ずつの配線が 1 つで済む
  u2 : entity work.doubler port map (clk, b, c);
  a.data  <= x"05";
  a.valid <= '1', '0' after 10 ns;
  c.ready <= '1';

  process (clk)
  begin
    if rising_edge(clk) and c.valid = '1' then
      report to_string(to_integer(c.data));        -- 20
    end if;
  end process;
end architecture;
```

```sh
nvc --std=2019 -a stream.vhd view_tb.vhd -e view_tb -r
```

2008 までのレコードは、ポートにすると全部の欄が同じ向きになりました。そのため `valid` と `data` の `out` 用、`ready` の `in` 用にレコードを分けるか、全部を `inout` にして向きの検査をあきらめるかの 2 択でした。`view` は型と向きを別に書くので、レコードは 1 つのままです。

`doubler` の中で `i.valid <= '1';` と逆向きに代入すると、`cannot assign to element VALID of port I which has mode IN` で止まります。

### どの型でも使えるスコアボード

> 期待した値と届いた値の突き合わせを 1 度だけ書き、整数にも時刻にも使う。

```vhdl
package scoreboard_pkg is
  generic (
    type item_t;                                          -- 型そのものを外から渡す
    function to_string(x : item_t) return string is <>);  -- 同じ名前の関数を自動で拾う
  type scoreboard_t is protected
    procedure expect(x : item_t);
    procedure check(x : item_t);
  end protected;
end package;

package body scoreboard_pkg is
  type scoreboard_t is protected body
    type store_t is array (0 to 255) of item_t;
    variable store  : store_t;                            -- 外からは触れない
    variable wr, rd : natural := 0;

    procedure expect(x : item_t) is
    begin
      store(wr mod 256) := x;
      wr := wr + 1;
    end procedure;

    procedure check(x : item_t) is
      constant WANT : item_t := store(rd mod 256);
    begin
      assert x = WANT
        report "want " & to_string(WANT) & ", got " & to_string(x) severity warning;
      rd := rd + 1;
    end procedure;
  end protected body;
end package body;
```

```vhdl
package int_sb  is new work.scoreboard_pkg generic map (item_t => integer);
package time_sb is new work.scoreboard_pkg generic map (item_t => time);

entity sb_tb is
end entity;

architecture sim of sb_tb is
  shared variable results  : work.int_sb.scoreboard_t;
  shared variable arrivals : work.time_sb.scoreboard_t;
  signal x, y : integer := 0;
begin
  -- 調べる回路の代わり。2 乗を 20 ns 遅れで返すが、50 で頭打ちになる間違いがある
  y <= transport minimum(x * x, 50) after 20 ns;

  driver : process
  begin
    for i in 5 to 8 loop
      x <= i;
      results.expect(i * i);
      arrivals.expect(now + 20 ns);
      wait for 5 ns;
    end loop;
    wait;
  end process;

  monitor : process
  begin
    wait on y;
    results.check(y);                                     -- want 64, got 50
    arrivals.check(now);                                  -- 時刻はすべて予定どおり
  end process;
end architecture;
```

`generic` には値だけでなく、型、関数、パッケージも渡せます（VHDL-2008）。`is new` で型を決めるたびに別のパッケージができ、`work.int_sb` に時刻を渡すと解析で止まります。

`protected` は、中の変数を手続きからしか触れなくした型です。送るプロセスと調べるプロセスが同じ時刻に呼んでも、片方の手続きが終わるまでもう片方は待たされます。プロセスをまたぐ `shared variable` は、VHDL-2002 からこの型でしか作れません。信号と違ってデルタを待たずに値が伝わりますが、論理合成はできないので、テストベンチで使います。

### 自分自身を部品にする加算木

> 同じ `entity` に中身を 2 通り用意し、答えが決まるまでの時間を比べる。

```vhdl
package num_pkg is
  type int_vec is array (natural range <>) of integer;
end package;

use work.num_pkg.all;

entity sum_all is
  port (x : in int_vec; total : out integer := 0);  -- 個数は、つないだ配列で決まる
end entity;

architecture chain of sum_all is                    -- 端から順に足す
  signal acc : int_vec(0 to x'length) := (others => 0);
begin
  g : for i in 0 to x'length - 1 generate
    acc(i + 1) <= acc(i) + x(x'left + i) after 1 ns;
  end generate;
  total <= acc(x'length);
end architecture;

architecture tree of sum_all is                     -- 半分ずつ、自分と同じ部品に任せる
  constant MID : natural := x'left + x'length / 2;
  signal l, r  : integer := 0;
begin
  g : if x'length = 1 generate
    total <= x(x'left);
  else generate
    u_l : entity work.sum_all port map (x(x'left to MID - 1), l);
    u_r : entity work.sum_all port map (x(MID to x'right), r);
    total <= l + r after 1 ns;
  end generate;
end architecture;
```

```vhdl
use work.num_pkg.all;

entity sum_tb is
end entity;

architecture sim of sum_tb is
  signal x    : int_vec(1 to 16) := (others => 0);
  signal a, b : integer;
begin
  u_chain : entity work.sum_all(chain) port map (x, a);  -- かっこで中身を選ぶ
  u_tree  : entity work.sum_all(tree)  port map (x, b);
  x <= (others => 3) after 100 ns;

  process
  begin
    wait until b = 48;
    report "tree  " & to_string(now - 100 ns, ns);       -- tree  4 ns
    wait until a = 48;
    report "chain " & to_string(now - 100 ns, ns);       -- chain 16 ns
    wait;
  end process;
end architecture;
```

足し算 1 回を 1 ns とすると、16 個の合計は一列なら 16 ns、木の形なら 4 ns で決まります。回路は全部の部品が同時に動くので、手順の数ではなく、いちばん長い通り道の段数で速さが決まります。

`generate` は動かす前に展開されるため、エンティティが自分自身を置いても、`x'length = 1` で止まれば有限の回路になります。`(tree)` を付けない配置では、最後に解析した `architecture` が選ばれます。この例は `tree` をあとに書いているので、順番を入れ替えると中身が変わります。読みやすさを優先した計算モデルと合成用の回路を並べ、同じ入力で答え合わせをするときにも、この仕組みを使います。

## 小さな実装例

### 高い音だけを消すフィルター

> 係数を求める三角関数の計算から、固定小数点の回路までを、1 つの言語で書く。

48 kHz の音から、3 kHz より高い成分を取り除く回路（FIR フィルター）です。`lowpass.vhd` として保存します。

```vhdl
library ieee;
use ieee.std_logic_1164.all, ieee.fixed_pkg.all, ieee.math_real.all;

entity lowpass is
  generic (N : positive := 31; CUTOFF : real := 3.0 / 48.0);
  port (clk : in std_logic; x : in sfixed(0 downto -15); y : out sfixed(0 downto -15));
end entity;

architecture rtl of lowpass is
  type samples_t is array (0 to N - 1) of sfixed(0 downto -15);

  function design return samples_t is              -- 実数で計算し、固定小数点に直す
    variable c    : samples_t;
    variable t, h : real;
  begin
    for i in c'range loop
      t := real(2 * i - N + 1) / 2.0;              -- 中央の係数からの距離
      h := 2.0 * CUTOFF when t = 0.0 else sin(MATH_2_PI * CUTOFF * t) / (MATH_PI * t);
      h := h * (0.54 - 0.46 * cos(MATH_2_PI * real(i) / real(N - 1)));
      c(i) := to_sfixed(h, 0, -15);
    end loop;
    return c;
  end function;

  constant TAPS : samples_t := design;             -- 組み立てのときに 1 回だけ計算される
  signal past   : samples_t := (others => (others => '0'));
begin
  process (clk)
    variable acc : sfixed(5 downto -30);
  begin
    if rising_edge(clk) then
      past <= x & past(0 to N - 2);
      acc  := (others => '0');
      for i in TAPS'range loop
        acc := resize(acc + past(i) * TAPS(i), acc);
      end loop;
      y <= resize(acc, y);                         -- 四捨五入し、あふれたら端の値で止める
    end if;
  end process;
end architecture;
```

テストベンチは、振幅 0.9 の音を 4 種類流して、出てきた振幅を測ります。`lowpass_tb.vhd` として保存します。

```vhdl
library ieee;
use ieee.std_logic_1164.all, ieee.fixed_pkg.all, ieee.math_real.all;

entity lowpass_tb is
end entity;

architecture sim of lowpass_tb is
  signal clk  : std_logic := '0';
  signal x, y : sfixed(0 downto -15) := (others => '0');
begin
  dut : entity work.lowpass port map (clk, x, y);

  process
    variable hz   : positive := 1000;
    variable peak : real;
  begin
    while hz <= 8000 loop
      peak := 0.0;
      for i in 0 to 479 loop                       -- 10 ミリ秒分
        x   <= to_sfixed(0.9 * sin(MATH_2_PI * real(hz * i) / 48_000.0), x);
        clk <= '1', '0' after 10 us;
        wait for 1 sec / 48_000;
        if i > 100 then peak := realmax(peak, abs to_real(y)); end if;
      end loop;
      report to_string(hz) & " Hz: " & to_string(peak, 3);
      hz := hz * 2;
    end loop;
    wait;
  end process;
end architecture;
```

```sh
ghdl -a --std=08 lowpass.vhd lowpass_tb.vhd
ghdl --elab-run --std=08 lowpass_tb
```

```text
1000 Hz: 0.871
2000 Hz: 0.726
4000 Hz: 0.175
8000 Hz: 0.000
```

`sfixed(0 downto -15)` は、添字がそのままビットの重みになる固定小数点の型です。0 番が符号（-1 の重み）、-1 番が 1/2、-15 番が 1/32768 を表します。`+` や `*` の結果は桁が落ちない幅まで広がるので、小数点の位置を自分で数え直す計算がなくなり、幅を戻す `resize` の 1 か所だけで丸め方を考えれば済みます。

`sin` を使う `design` は回路になりませんが、結果が定数なので、論理合成でも係数の表として組み込まれます。`CUTOFF` を書き換えれば、別のツールで係数を作り直さなくても特性が変わります。掛け算器 31 個を 1 クロックで足す作りなので、実機では `N` を減らすか、何クロックかに分けます。

### 映像の信号を画像に写し取る

> 映像を出す回路が描く絵を、FPGA にもモニターにもつながずに見る。

VGA（640×480）の信号を出す回路と、モニターの代わりにそれを受けて画像ファイルに書くテストベンチです。前者を `video.vhd` として保存します。

```vhdl
library ieee;
use ieee.std_logic_1164.all, ieee.numeric_std.all;

entity video is
  port (
    clk          : in  std_logic;               -- 25 MHz
    hsync, vsync : out std_logic := '1';        -- '0' の間が「次の行」「次の画面」の合図
    active       : out std_logic := '0';        -- 画面に映る範囲だけ '1'
    rgb          : out unsigned(23 downto 0) := (others => '0'));
end entity;

architecture rtl of video is
  signal h : natural range 0 to 799 := 0;       -- 640 画素と、映らない 160
  signal v : natural range 0 to 524 := 480;     -- 480 行と、映らない 45
begin
  process (clk)
    variable x, y : signed(10 downto 0);
    variable d    : unsigned(21 downto 0);
  begin
    if rising_edge(clk) then
      h <= 0 when h = 799 else h + 1;
      if h = 799 then v <= 0 when v = 524 else v + 1; end if;

      x   := to_signed(h - 320, 11);
      y   := to_signed(v - 240, 11);
      d   := unsigned(x * x + y * y);           -- 中心からの距離の 2 乗
      rgb <= d(15 downto 8) & unsigned(x(7 downto 0) xor y(7 downto 0)) & not d(16 downto 9);

      active <= '1' when h < 640 and v < 480 else '0';
      hsync  <= '0' when h >= 656 and h < 752 else '1';
      vsync  <= '0' when v >= 490 and v < 492 else '1';
    end if;
  end process;
end architecture;
```

```vhdl
library ieee;
use ieee.std_logic_1164.all, ieee.numeric_std.all;

entity monitor is
end entity;

architecture sim of monitor is
  signal clk, hsync, vsync, active : std_logic := '0';
  signal rgb : unsigned(23 downto 0);
  type byte_file is file of character;
begin
  clk <= not clk after 20 ns;
  dut : entity work.video port map (clk, hsync, vsync, active, rgb);

  process
    file f : byte_file open write_mode is "frame.ppm";
    constant HEAD : string := "P6 640 480 255" & LF;
  begin
    for i in HEAD'range loop write(f, HEAD(i)); end loop;
    wait until rising_edge(vsync);              -- 画面の始まりを待つ
    loop
      wait until rising_edge(clk) or falling_edge(vsync);
      exit when vsync = '0';                    -- 次の画面の合図が来たら終わり
      if active = '1' then
        for i in 2 downto 0 loop                -- 赤・緑・青を 1 バイトずつ
          write(f, character'val(to_integer(rgb(8 * i + 7 downto 8 * i))));
        end loop;
      end if;
    end loop;
    report "saved at " & to_string(now, ms);    -- saved at 17.12002 ms
    std.env.finish;
  end process;
end architecture;
```

```sh
nvc -a video.vhd monitor.vhd -e monitor -r   # GHDL でも動くが、この例は NVC のほうが短く終わる
```

できた `frame.ppm` には、中央の青からピンク、緑へと輪の形に色が変わり、大小の市松模様が重なった絵が写ります。PPM は色のバイトを並べるだけの画像形式で、GIMP や ImageMagick で開けます。

プログラムで絵を描くときと違い、回路は画素の座標を選べません。`clk` ごとに次の 1 点へ進み、その 40 ns のうちに色を決めます。色の式は 1 点につき掛け算 2 回と足し算、XOR だけで、1 画面分をためるメモリーも使っていません。

テストベンチは回路の中の `h` と `v` を見ず、ポートに出た信号だけから絵を組み立てます。同期信号の位置を間違えると画像もずれるので、実物のモニターにつなぐ前に気づけます。

## ライブラリと組み合わせる

### VUnit 4 で条件を変えてテストする

> 押しボタンの誤動作を防ぐ回路を、短い押し方と長い押し方、2 通りの設定で調べる。

```sh
pip install vunit_hdl
```

調べるのは、`HOLD` の間ずっと同じ値が続いたときだけ押されたとみなす回路です。`debounce.vhd` として保存します。

```vhdl
library ieee;
use ieee.std_logic_1164.all;

entity debounce is
  generic (CLK_PERIOD, HOLD : time);
  port (clk, button : in std_logic; pressed : out std_logic := '0');
end entity;

architecture rtl of debounce is
  constant LIMIT : positive := HOLD / CLK_PERIOD;
  signal count   : natural range 0 to LIMIT := 0;
begin
  process (clk)
  begin
    if rising_edge(clk) then
      count <= 0 when button = pressed or count = LIMIT else count + 1;
      if count = LIMIT then pressed <= button; end if;
    end if;
  end process;
end architecture;
```

```vhdl
-- tb_debounce.vhd
library ieee;
use ieee.std_logic_1164.all;
library vunit_lib;
context vunit_lib.vunit_context;                   -- よく使う use をまとめたもの

entity tb_debounce is
  generic (runner_cfg : string; hold_us : positive);  -- 値は Python から届く
end entity;

architecture sim of tb_debounce is
  constant HOLD : time := hold_us * 1 us;
  signal clk, button, pressed : std_logic := '0';
begin
  clk <= not clk after 50 ns;
  dut : entity work.debounce generic map (100 ns, HOLD) port map (clk, button, pressed);

  process
  begin
    test_runner_setup(runner, runner_cfg);
    if run("short press is ignored") then
      button <= '1', '0' after HOLD / 2;
      wait for 3 * HOLD;
      check(pressed'stable(3 * HOLD), "glitch");   -- 一度も変わっていない
    elsif run("long press is accepted") then
      button <= '1', '0' after HOLD / 10, '1' after HOLD / 5;
      wait until pressed = '1' for 5 * HOLD;       -- 押されないままでも 5 倍で先へ進む
      check_equal(pressed, '1');
      check(now >= HOLD / 5 + HOLD, "too early: " & to_string(now, us));
    end if;
    test_runner_cleanup(runner);
  end process;
end architecture;
```

```python
# run.py
from vunit import VUnit

vu = VUnit.from_argv(compile_builtins=False)
vu.add_vhdl_builtins()
lib = vu.add_library("lib")
lib.add_source_files("*.vhd")

for us in (10, 250):
    lib.test_bench("tb_debounce").add_config(name=f"{us}us", generics={"hold_us": us})
vu.main()
```

```sh
python run.py -p 4      # 4 つまで同時に動かす。"*long*" と足せば、名前で絞り込める
```

```text
==== Summary ========================================================
pass lib.tb_debounce.250us.short press is ignored (0.3 seconds)
pass lib.tb_debounce.10us.short press is ignored  (0.3 seconds)
pass lib.tb_debounce.10us.long press is accepted  (0.2 seconds)
pass lib.tb_debounce.250us.long press is accepted (0.2 seconds)
=====================================================================
pass 4 of 4
```

`debounce` は素の VHDL のままで、シミュレーターは PATH にあるもの（ここでは GHDL）が使われます。[Python](/entries/python/) の側が、`entity` の名前や `use` をたどってファイルを解析する順番を決め、変更のあったファイルだけを解析し直します。`run("…")` の名前もソースから拾われ、1 件ずつ別のシミュレーションで動くので、前のテストの状態は残りません。

条件を 2 通りにした理由は、間違いを入れると分かります。`LIMIT` を `10 us / CLK_PERIOD` と決め打ちにしても `10us` の 2 件は通り、`250us` の 2 件だけが `glitch` と `too early: 10.05 us` で失敗します。`assert` を並べただけのテストベンチでは、この組み合わせごとに `generic` を渡して起動し、出力から合否を読み取る手順を自分で作ることになります。

### LED の回路を FPGA 用に変換する

> ゆっくり明滅する LED の回路を、FPGA に書き込むファイルまで変換する。

```sh
pip install yowasp-yosys yowasp-nextpnr-ice40
```

```vhdl
-- fade.vhd
library ieee;
use ieee.std_logic_1164.all, ieee.numeric_std.all;

entity fade is
  generic (CLK_PERIOD : time := 83.333 ns; CYCLE : time := 2 sec);
  port (clk : in std_logic; led : out std_logic);
end entity;

architecture rtl of fade is
  constant STEP : positive := CYCLE / CLK_PERIOD / 512;  -- 明るさを 1 段変えるまでのクロック数
  signal count  : natural range 0 to STEP - 1 := 0;
  signal phase  : unsigned(8 downto 0) := (others => '0');
  signal pwm    : unsigned(7 downto 0) := (others => '0');
begin
  process (clk)
    variable level : unsigned(7 downto 0);
  begin
    if rising_edge(clk) then
      pwm   <= pwm + 1;
      count <= 0 when count = STEP - 1 else count + 1;
      if count = 0 then phase <= phase + 1; end if;

      level := phase(7 downto 0) when phase(8) = '0' else not phase(7 downto 0);
      led   <= '1' when pwm < level else '0';
    end if;
  end process;
end architecture;
```

GHDL が VHDL を Verilog の回路に直し、Yosys が FPGA の部品に割り当て、nextpnr がチップの上に並べます。`board.pcf` は、信号とピン番号の対応表です（iCEBreaker の例）。

```text
set_io clk 35
set_io led 37
```

```sh
ghdl --synth --std=08 --out=verilog fade.vhd -e fade > fade.v
yowasp-yosys -q -p "read_verilog fade.v; synth_ice40 -json fade.json"
yowasp-nextpnr-ice40 --up5k --package sg48 --json fade.json --pcf board.pcf --asc fade.asc
yowasp-icepack fade.asc fade.bin     # この fade.bin を iceprog などで書き込む
```

シミュレーションでは同じに動く書き方の差が、ここで回路の大きさになって表れます。`count` の範囲を消して、ただの `natural` にした場合と比べました（nextpnr の表示から。周波数は、配置に使う乱数の種 `--seed` でも変わります）。

| `count` の宣言 | `fade.v` での幅 | 論理セル | 最大周波数 |
| --- | --- | --- | --- |
| `natural range 0 to STEP - 1` | 16 ビット | 57 | 86 MHz |
| `natural` | 31 ビット | 78 | 63 MHz |

`STEP` は時間どうしの割り算で決まるので、`CLK_PERIOD` を `20 ns` に変えると、幅も自動で 18 ビットになります。Yosys に GHDL のプラグインを入れて VHDL を直接読ませる方法もありますが、手元の GHDL と Yosys に合わせたプラグインが必要です。ファイルを挟むこの手順なら、別々に入れたものをそのまま使えます。
