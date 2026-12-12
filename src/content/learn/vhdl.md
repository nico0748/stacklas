---
intro: VHDL の基本を、小さな回路とテストベンチ（回路を動かして確かめるコード）を書き、オープンソースのシミュレーター GHDL で動かしながら上から順に読めるようにまとめています。各コードは回路とテストベンチを 1 ファイルにまとめてあり、VHDL-2008 の書き方を前提にしています。
requires: GHDL 4 以降（--std=08 を付ける）または NVC 1.10 以降。波形の表示には GTKWave や Surfer を使う
playground: https://www.edaplayground.com/
resources:
  - { label: GHDL のドキュメント, url: https://ghdl.github.io/ghdl/ }
  - { label: IEEE P1076 ワーキンググループ（VASG）, url: https://ieee-p1076.gitlab.io/ }
  - { label: IEEE 1076-2019（VHDL 規格）, url: https://standards.ieee.org/ieee/1076/5179/ }
  - { label: NVC のマニュアル, url: https://www.nickg.me.uk/nvc/manual.html }
---

### はじめの一歩

VHDL はデジタル回路を記述するハードウェア記述言語（HDL）です。書いたコードはシミュレーターで動作を確かめ、論理合成ツールで FPGA や LSI の回路に変換します。型に厳しい Ada 由来の文法で、大文字・小文字を区別しません。

まずはシミュレーターにメッセージを表示させます。`hello.vhd` として保存します。

```vhdl
-- hello.vhd
entity hello is
end entity;

architecture sim of hello is
begin
  process
  begin
    report "Hello, VHDL!";
    report "1 + 2 = " & integer'image(1 + 2);  -- 'image で値を文字列にする
    wait;                                      -- 永久に待つ（ここでシミュレーションが終わる）
  end process;
end architecture;
```

```sh
ghdl -a --std=08 hello.vhd       # 解析（analyze）: 文法をチェックしてライブラリ work に登録
ghdl --elab-run --std=08 hello   # 最上位のエンティティ名を指定して組み立て・実行
# hello.vhd:9:5:@0ms:(report note): Hello, VHDL!
# hello.vhd:10:5:@0ms:(report note): 1 + 2 = 3
```

`report` の表示は「ファイル名:行:列:@時刻:(重要度): メッセージ」の形です。文字列リテラルに使えるのは Latin-1 の文字だけなので、メッセージは英数字で書きます。以降の例ではメッセージの部分だけをコメントに書きます。コメントは `--` から行末までです。NVC を使う場合は `nvc -a hello.vhd -e hello -r` で同じように実行できます。

### エンティティとアーキテクチャ

回路の部品は、外から見た入出力（ポート）を宣言する `entity` と、中身を書く `architecture` の組で作ります。半加算器を作り、テストベンチから部品として使います。

```vhdl
-- half_adder.vhd
library ieee;
use ieee.std_logic_1164.all;      -- std_logic 型を使うための宣言

entity half_adder is
  port (
    a, b       : in  std_logic;
    sum, carry : out std_logic
  );
end entity;

architecture rtl of half_adder is
begin
  sum   <= a xor b;               -- <= は信号への代入
  carry <= a and b;
end architecture;

library ieee;
use ieee.std_logic_1164.all;

entity tb is                      -- テストベンチはポートを持たない
end entity;

architecture sim of tb is
  signal a, b, sum, carry : std_logic;
begin
  u_ha : entity work.half_adder   -- 部品を配置する（インスタンス化）
    port map (a => a, b => b, sum => sum, carry => carry);

  process
    constant patterns : std_logic_vector(0 to 7) := "00011011";  -- (a, b) の組を 4 つ
  begin
    for i in 0 to 3 loop
      a <= patterns(2 * i);
      b <= patterns(2 * i + 1);
      wait for 1 ns;              -- 1 ns 待って出力が変わるのを待つ
      report to_string(a) & " + " & to_string(b) & " = carry " & to_string(carry)
             & ", sum " & to_string(sum);
    end loop;
    wait;
  end process;
end architecture;
```

```sh
ghdl -a --std=08 half_adder.vhd && ghdl --elab-run --std=08 tb
# 0 + 0 = carry 0, sum 0
# 0 + 1 = carry 0, sum 1
# 1 + 0 = carry 0, sum 1
# 1 + 1 = carry 1, sum 0
```

`library` と `use` の宣言は、続く 1 つのエンティティにだけ効くので、エンティティごとに書きます。`entity work.half_adder` のように直接配置する書き方は VHDL-93 からあり、古いコードに多い `component` 宣言を省けます。

### 型と値の書き方

回路の信号には `std_logic`（1 ビット）と `std_logic_vector`（ビット列）を使います。`std_logic` は `'0'`・`'1'` のほか、未初期化の `'U'`、不定の `'X'`、ハイインピーダンスの `'Z'` などの 9 値を取ります。数値として計算したいビット列は `ieee.numeric_std` の `unsigned` / `signed` を使います。

```vhdl
-- types.vhd
library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity types is
end entity;

architecture sim of types is
  signal bit1  : std_logic;                               -- 初期値なしは 'U'
  signal vec   : std_logic_vector(7 downto 0) := x"A5";  -- 16 進数で 8 ビット
  signal nib   : std_logic_vector(3 downto 0) := "1001";  -- ビット列は "" で囲む
  signal u     : unsigned(7 downto 0) := to_unsigned(200, 8);
  signal s     : signed(7 downto 0)   := to_signed(-3, 8);
  signal count : integer range 0 to 99 := 42;             -- 範囲付きの整数
  signal flag  : boolean := true;
begin
  process
  begin
    report to_string(bit1) & " " & to_string(vec) & " " & to_hstring(vec);  -- U 10100101 A5
    report to_string(nib) & " " & to_string(vec'length);                     -- 1001 8
    report to_string(to_integer(u)) & " " & to_string(to_integer(s));        -- 200 -3
    report to_string(s);                                                     -- 11111101
    report to_string(count) & " " & boolean'image(flag);                     -- 42 true
    wait;
  end process;
end architecture;
```

`(7 downto 0)` は左が最上位ビットの並び、`(0 to 7)` は左が 0 番の並びです。回路のビット列は `downto` で書くのが一般的です。`to_string` と `to_hstring` は VHDL-2008 で追加された関数です。

### 演算子と型変換

VHDL は型に厳しく、`std_logic_vector` のまま足し算はできません。`unsigned` / `signed` に変換して計算し、結果を戻します。

```vhdl
-- ops.vhd
library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity ops is
end entity;

architecture sim of ops is
begin
  process
    variable x  : std_logic_vector(7 downto 0) := "10110010";
    variable y  : std_logic_vector(7 downto 0);
    variable u  : unsigned(8 downto 0);
  begin
    report to_string(x(7 downto 4)) & " " & to_string(x(3 downto 0));  -- 1011 0010（切り出し）
    y := x(3 downto 0) & x(7 downto 4);                                  -- & は連結
    report to_string(y);                                                 -- 00101011
    report to_string(and x) & " " & to_string(or x) & " " & to_string(xor x);  -- 0 1 0（全ビットをまとめる）
    report to_string(shift_left(unsigned(x), 2));                        -- 11001000
    report to_string(shift_right(signed(x), 2));                         -- 11101100（符号を保つ）

    u := resize(unsigned(x), 9) + 100;     -- 9 ビットに広げてから足す
    report to_string(to_integer(u));       -- 278
    y := std_logic_vector(unsigned(x) + 100);  -- 8 ビットのままだと桁あふれ
    report to_string(to_integer(unsigned(y)));  -- 22
    y := (others => '0');                  -- 全ビット 0（幅を書かずに済む）
    report to_hstring(y);                  -- 00
    wait;
  end process;
end architecture;
```

型変換の早見表です。

| 変換 | 書き方 |
| --- | --- |
| `std_logic_vector` → `unsigned` / `signed` | `unsigned(v)` / `signed(v)` |
| `unsigned` / `signed` → `std_logic_vector` | `std_logic_vector(u)` |
| `integer` → `unsigned` / `signed` | `to_unsigned(n, 幅)` / `to_signed(n, 幅)` |
| `unsigned` / `signed` → `integer` | `to_integer(u)` |
| 幅を変える | `resize(u, 幅)`（`signed` は符号拡張） |

`std_logic_unsigned` や `std_logic_arith` というライブラリを使う古いコードもありますが、IEEE の標準ではないため、新しく書くコードでは `numeric_std` を使います。

### 並行代入文（組み合わせ回路）

`architecture` の `begin` 以降に書いた文は、上から順ではなく「すべて同時に」動きます。入力が変わるとすぐ出力が変わる組み合わせ回路は、条件付きの代入文で書けます。

```vhdl
-- comb.vhd
library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity mux4 is
  port (
    sel        : in  std_logic_vector(1 downto 0);
    a, b, c, d : in  unsigned(7 downto 0);
    y          : out unsigned(7 downto 0)
  );
end entity;

architecture rtl of mux4 is
begin
  with sel select y <=        -- 選択代入文
    a when "00",
    b when "01",
    c when "10",
    d when others;
end architecture;

library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity tb is
end entity;

architecture sim of tb is
  signal sel   : std_logic_vector(1 downto 0);
  signal y     : unsigned(7 downto 0);
  signal num   : integer range 0 to 15;
  signal small : std_logic;
begin
  u_mux : entity work.mux4
    port map (sel => sel, a => to_unsigned(10, 8), b => to_unsigned(20, 8),
              c => to_unsigned(30, 8), d => to_unsigned(40, 8), y => y);

  small <= '1' when num < 10 else '0';   -- 条件代入文（when / else）

  process
  begin
    sel <= "10"; num <= 3;
    wait for 1 ns;
    report to_string(to_integer(y)) & " " & to_string(small);  -- 30 1
    sel <= "11"; num <= 12;
    wait for 1 ns;
    report to_string(to_integer(y)) & " " & to_string(small);  -- 40 0
    wait;
  end process;
end architecture;
```

信号への代入は `<=`、変数と定数の初期値の代入は `:=` です。

### プロセスと順序文

`process` の中は上から順に実行されるので、`if` や `case`、`for` ループを使った手続き的な書き方ができます。VHDL-2008 の `process (all)` は、中で読むすべての信号が変わったときに実行され、組み合わせ回路を書くのに使います。

```vhdl
-- seg7.vhd
library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity seg7 is
  port (
    num : in  unsigned(3 downto 0);
    seg : out std_logic_vector(6 downto 0)   -- gfedcba の順、'1' で点灯
  );
end entity;

architecture rtl of seg7 is
begin
  process (all)
  begin
    case to_integer(num) is
      when 0      => seg <= "0111111";
      when 1      => seg <= "0000110";
      when 2      => seg <= "1011011";
      when 3      => seg <= "1001111";
      when others => seg <= "1000000";       -- それ以外は「-」
    end case;
  end process;
end architecture;

library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity tb is
end entity;

architecture sim of tb is
  signal num : unsigned(3 downto 0) := (others => '0');
  signal seg : std_logic_vector(6 downto 0);
begin
  dut : entity work.seg7 port map (num => num, seg => seg);

  process
  begin
    for i in 2 to 4 loop
      num <= to_unsigned(i, 4);
      wait for 1 ns;
      report to_string(i) & " -> " & to_string(seg);
    end loop;
    wait;
  end process;
  -- 2 -> 1011011
  -- 3 -> 1001111
  -- 4 -> 1000000
end architecture;
```

`case` はすべての値を網羅する必要があり、残りは `when others` でまとめます。組み合わせ回路のプロセスでは、どの経路でも出力に代入しないと、前の値を保持するラッチが合成されてしまうので注意します。

### クロック同期回路

フリップフロップは、クロックの立ち上がりを `rising_edge(clk)` で判定するプロセスで書きます。リセットとイネーブル付きの 4 ビットカウンターです。

```vhdl
-- counter.vhd
library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity counter is
  port (
    clk, rst, en : in  std_logic;            -- rst は '1' でリセット
    q            : out unsigned(3 downto 0)
  );
end entity;

architecture rtl of counter is
  signal cnt : unsigned(3 downto 0);
begin
  process (clk, rst)                         -- 非同期リセット
  begin
    if rst = '1' then
      cnt <= (others => '0');
    elsif rising_edge(clk) then
      if en = '1' then
        cnt <= cnt + 1;                      -- 15 の次は 0 に戻る
      end if;
    end if;
  end process;
  q <= cnt;
end architecture;

library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity tb is
end entity;

architecture sim of tb is
  signal clk          : std_logic := '0';
  signal rst          : std_logic := '1';
  signal en           : std_logic := '0';
  signal q            : unsigned(3 downto 0);
  signal done         : boolean := false;
begin
  clk <= not clk after 5 ns when not done;   -- 10 ns 周期のクロック
  dut : entity work.counter port map (clk => clk, rst => rst, en => en, q => q);

  process
  begin
    wait for 12 ns;
    rst <= '0';
    en  <= '1';
    for i in 1 to 3 loop
      wait until rising_edge(clk);           -- 立ち上がりを 3 回待つ
    end loop;
    wait for 1 ns;
    report "t=" & to_string(now, ns) & " q=" & to_string(to_integer(q));  -- t=36 ns q=3
    en <= '0';
    wait for 20 ns;
    report "t=" & to_string(now, ns) & " q=" & to_string(to_integer(q));  -- t=56 ns q=3
    done <= true;                            -- クロックを止めてシミュレーションを終える
    wait;
  end process;
end architecture;
```

出力ポートは VHDL-2008 より前は中で読めなかったため、内部信号 `cnt` で数えて `q` に出す書き方が定番です。クロックが止まり、動くものがなくなるとシミュレーションは終わります。

### シグナルと変数

プロセスの中で信号に代入しても、値が変わるのはプロセスが `wait` するとき（その時刻の処理の最後）です。プロセスの中だけで使う `variable` は、代入した瞬間に値が変わります。この違いが、回路では「レジスタ同士の受け渡し」と「途中の計算結果」の違いになります。

```vhdl
-- sig_var.vhd
library ieee;
use ieee.std_logic_1164.all;

entity sig_var is
end entity;

architecture sim of sig_var is
  signal a : integer := 1;
  signal b : integer := 2;
  signal c : integer := 3;
begin
  process
    variable v : integer := 1;
  begin
    b <= a;        -- 予約されるだけ（b はまだ 2）
    c <= b;        -- 古い b = 2 が予約される
    v := 10;
    v := v + 1;    -- 変数はすぐ変わる
    report "now: b=" & to_string(b) & " c=" & to_string(c) & " v=" & to_string(v);
    wait for 0 ns; -- 信号の更新を待つ
    report "updated: b=" & to_string(b) & " c=" & to_string(c);
    wait;
  end process;
  -- now: b=2 c=3 v=11
  -- updated: b=1 c=2
end architecture;
```

クロック同期のプロセスでは、信号への代入は「次のクロックで更新されるレジスタ」、変数は「同じクロック内の途中の値」と考えると、合成される回路と対応が付きます。

### テストベンチと波形

テストベンチでは `assert` で結果を確かめ、`std.env.finish` でシミュレーションを終えます。GHDL は `--wave`（GHW 形式）や `--vcd` オプションで波形ファイルを出力でき、GTKWave で表示できます。

```vhdl
-- tb_adder.vhd
library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity adder is
  generic (W : positive := 8);              -- 外から変えられる定数（ジェネリック）
  port (
    a, b : in  unsigned(W - 1 downto 0);
    s    : out unsigned(W downto 0)          -- 桁上がりの分 1 ビット広い
  );
end entity;

architecture rtl of adder is
begin
  s <= resize(a, W + 1) + b;
end architecture;

library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;
use ieee.math_real.all;                     -- uniform（乱数）を使う

entity tb is
end entity;

architecture sim of tb is
  signal a, b : unsigned(7 downto 0);
  signal s    : unsigned(8 downto 0);
begin
  dut : entity work.adder generic map (W => 8) port map (a => a, b => b, s => s);

  process
    variable seed1, seed2 : positive := 1;
    variable r            : real;
    variable errors       : natural := 0;
  begin
    for i in 1 to 100 loop
      uniform(seed1, seed2, r);             -- 0.0〜1.0 の乱数
      a <= to_unsigned(integer(floor(r * 256.0)), 8);
      uniform(seed1, seed2, r);
      b <= to_unsigned(integer(floor(r * 256.0)), 8);
      wait for 1 ns;
      if to_integer(s) /= to_integer(a) + to_integer(b) then
        errors := errors + 1;
      end if;
      assert to_integer(s) = to_integer(a) + to_integer(b)
        report "NG: " & to_string(to_integer(a)) & " + " & to_string(to_integer(b))
        severity error;
    end loop;
    a <= x"FF"; b <= x"01";
    wait for 1 ns;
    report "255 + 1 = " & to_string(to_integer(s));  -- 255 + 1 = 256
    report "errors = " & to_string(errors);          -- errors = 0
    std.env.finish;                                  -- シミュレーションを終える
  end process;
end architecture;
```

```sh
ghdl -a --std=08 tb_adder.vhd
ghdl --elab-run --std=08 tb --wave=wave.ghw   # 波形を記録（--vcd=wave.vcd も可）
gtkwave wave.ghw
```

`assert 条件 report メッセージ severity 重要度` は、条件が偽のときにメッセージを出します。重要度は `note`・`warning`・`error`・`failure` の 4 段階で、GHDL は既定で `failure` のときに止まります（`--assert-level=error` で `error` でも止められます）。

### generic と generate

`generic` でビット幅などを外から変えられる部品を作れます。`for ... generate` は同じ回路を繰り返し並べる指示で、実行時のループではありません。

```vhdl
-- gray.vhd: グレイコードを 2 進数に戻す
library ieee;
use ieee.std_logic_1164.all;

entity gray2bin is
  generic (N : positive := 4);
  port (
    gray : in  std_logic_vector(N - 1 downto 0);
    bin  : out std_logic_vector(N - 1 downto 0)
  );
end entity;

architecture rtl of gray2bin is
  signal b : std_logic_vector(N - 1 downto 0);
begin
  b(N - 1) <= gray(N - 1);
  g_xor : for i in N - 2 downto 0 generate   -- ラベルが必要
    b(i) <= b(i + 1) xor gray(i);
  end generate;
  bin <= b;
end architecture;

library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity tb is
end entity;

architecture sim of tb is
  constant N      : positive := 3;
  signal gray, bin : std_logic_vector(N - 1 downto 0);
begin
  dut : entity work.gray2bin generic map (N => N) port map (gray => gray, bin => bin);

  process
    variable u : unsigned(N - 1 downto 0);
  begin
    for i in 0 to 2 ** N - 1 loop
      u := to_unsigned(i, N);
      gray <= std_logic_vector(u xor (u srl 1));   -- 2 進数 → グレイコード
      wait for 1 ns;
      assert unsigned(bin) = u report "mismatch" severity error;
      report to_string(gray) & " -> " & to_string(to_integer(unsigned(bin)));
    end loop;
    wait;
  end process;
  -- 000 -> 0、001 -> 1、011 -> 2、010 -> 3、110 -> 4、111 -> 5、101 -> 6、100 -> 7
end architecture;
```

条件付きで回路を入れる `if ... generate` もあり、デバッグ用の回路をジェネリックで切り替えるときなどに使います。

### 列挙型とステートマシン

`type ... is (...)` で状態の名前を並べた列挙型を作れます。入力のビット列から `1`、`0`、`1` の並びを見つける回路です。

```vhdl
-- fsm.vhd
library ieee;
use ieee.std_logic_1164.all;

entity detect101 is
  port (
    clk, rst, din : in  std_logic;
    found         : out std_logic
  );
end entity;

architecture rtl of detect101 is
  type state_t is (IDLE, GOT1, GOT10);
  signal state : state_t;
begin
  process (clk, rst)                       -- 状態レジスタと遷移
  begin
    if rst = '1' then
      state <= IDLE;
    elsif rising_edge(clk) then
      case state is
        when IDLE  => if din = '1' then state <= GOT1; end if;
        when GOT1  => if din = '0' then state <= GOT10; end if;
        when GOT10 => if din = '1' then state <= GOT1; else state <= IDLE; end if;
      end case;
    end if;
  end process;

  found <= '1' when state = GOT10 and din = '1' else '0';  -- 状態と入力で決まる出力
end architecture;

library ieee;
use ieee.std_logic_1164.all;

entity tb is
end entity;

architecture sim of tb is
  signal clk   : std_logic := '0';
  signal rst   : std_logic := '1';
  signal din   : std_logic := '0';
  signal found : std_logic;
  signal done  : boolean := false;
  constant pattern : std_logic_vector(0 to 9) := "1101011010";
begin
  clk <= not clk after 5 ns when not done;
  dut : entity work.detect101 port map (clk => clk, rst => rst, din => din, found => found);

  process
  begin
    wait for 7 ns;
    rst <= '0';
    for i in pattern'range loop
      wait until falling_edge(clk);        -- 立ち下がりで入力を変える
      din <= pattern(i);
      wait for 1 ns;
      if found = '1' then
        report "found at bit " & to_string(i);   -- 文字列に日本語は使えない
      end if;
    end loop;
    done <= true;
    wait;
  end process;
  -- found at bit 3
  -- found at bit 5
  -- found at bit 8
end architecture;
```

列挙型の値は `state_t'image(state)` で文字列にできます。状態の符号化（2 進数・ワンホットなど）は合成ツールが選ぶので、コードでは名前だけを扱えます。

### レコード・配列・パッケージ

`record` は複数のフィールドをまとめた型、`array` は同じ型を並べた型です。共通の型・定数・関数は `package` にまとめ、`use work.パッケージ名.all` で読み込みます。

```vhdl
-- pkg.vhd
library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

package pixel_pkg is
  type rgb_t is record
    r, g, b : unsigned(7 downto 0);
  end record;
  type mem_t is array (0 to 3) of unsigned(7 downto 0);   -- 8 ビット × 4 要素
  function gray(p : rgb_t) return unsigned;
end package;

package body pixel_pkg is                  -- 関数の中身は package body に書く
  function gray(p : rgb_t) return unsigned is
    variable sum : unsigned(9 downto 0);
  begin
    -- r + 2g + b（unsigned の * は結果の幅が 2 倍になるので、2 倍はシフトで書く）
    sum := resize(p.r, 10) + shift_left(resize(p.g, 10), 1) + resize(p.b, 10);
    return sum(9 downto 2);                                         -- 4 で割る
  end function;
end package body;

library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;
use work.pixel_pkg.all;

entity tb is
end entity;

architecture sim of tb is
begin
  process
    variable px  : rgb_t := (r => to_unsigned(200, 8), g => to_unsigned(100, 8),
                             b => to_unsigned(40, 8));
    variable mem : mem_t := (others => (others => '0'));
  begin
    report to_string(to_integer(gray(px)));            -- 110
    px.g := x"FF";
    report to_hstring(px.r) & to_hstring(px.g) & to_hstring(px.b);  -- C8FF28
    for i in mem'range loop
      mem(i) := to_unsigned(i * 3, 8);
    end loop;
    report to_string(to_integer(mem(1))) & " " & to_string(to_integer(mem(3)));  -- 3 9
    wait;
  end process;
end architecture;
```

`(r => ..., g => ...)` は集成体（aggregate）と呼ばれる書き方で、`(others => '0')` も同じ仕組みです。FPGA の RAM は配列型の信号をクロック同期で読み書きするように書くと、合成ツールがメモリブロックとして認識します。

### 関数と手続き

`function` は値を返し、時間を消費できません。`procedure` は `out` 引数で複数の値を返せるほか、テストベンチでは `wait` を含めて「バスに書き込む手順」などをまとめるのに使います。

```vhdl
-- subprog.vhd
library ieee;
use ieee.std_logic_1164.all;

entity subprog is
end entity;

architecture sim of subprog is
  signal clk  : std_logic := '0';
  signal data : std_logic_vector(7 downto 0);
  signal done : boolean := false;

  function popcount(v : std_logic_vector) return natural is   -- 長さを決めない引数
    variable n : natural := 0;
  begin
    for i in v'range loop
      if v(i) = '1' then n := n + 1; end if;
    end loop;
    return n;
  end function;

  procedure divmod(a, b : in integer; q, r : out integer) is
  begin
    q := a / b;
    r := a mod b;
  end procedure;

  procedure send(value : in std_logic_vector(7 downto 0);
                 signal d : out std_logic_vector(7 downto 0)) is
  begin
    wait until rising_edge(clk);           -- 手続きの中で時間待ちができる
    d <= value;
    report "t=" & to_string(now, ns) & " send " & to_hstring(value);
  end procedure;
begin
  clk <= not clk after 5 ns when not done;

  process
    variable q, r : integer;
  begin
    report to_string(popcount(x"F0F0")) & " " & to_string(popcount("1011"));  -- 8 3
    divmod(17, 5, q, r);
    report to_string(q) & " " & to_string(r);                                -- 3 2
    send(x"AB", data);                                                       -- t=5 ns send AB
    send(x"CD", data);                                                       -- t=15 ns send CD
    done <= true;
    wait;
  end process;
end architecture;
```

`a / b` は 0 方向への切り捨て、`mod` は割る数と同じ符号の余り、`rem` は割られる数と同じ符号の余りです。

### 合成できるコードの注意点

同じ VHDL でも、シミュレーションでしか動かない書き方があります。FPGA や LSI に載せる回路では次の点を守ります。

| 書き方 | 論理合成での扱い |
| --- | --- |
| `wait for 10 ns`、`after 5 ns` | 無視されるかエラー（テストベンチ専用） |
| 信号の初期値（`:= '0'`） | FPGA では使えることが多いが、LSI では使えない。リセットで初期化する |
| `report`、`math_real`、ファイル入出力 | 合成されない |
| 組み合わせ回路のプロセスで一部の経路に代入がない | ラッチができる（多くの場合は誤り） |
| 1 つの信号を複数のプロセスから代入 | 複数の出力がぶつかる（`std_logic` ではエラーにならず `'X'` になる） |
| `integer` の信号 | 範囲（`range 0 to 99`）を付けるとその分のビット幅で合成される |

クロック同期の回路は「`rising_edge(clk)` だけを見るプロセス」に統一し、クロックを論理演算で作らないのが基本です。

### よく使う標準ライブラリ

| パッケージ | 主な内容 |
| --- | --- |
| `ieee.std_logic_1164` | `std_logic`、`std_logic_vector`、`rising_edge`、`falling_edge` |
| `ieee.numeric_std` | `unsigned`、`signed`、`to_unsigned`、`to_integer`、`resize`、`shift_left` |
| `ieee.math_real` | `real` の数学関数（`sqrt`、`log2`、`ceil`）と乱数 `uniform` |
| `std.textio` | テキストファイルの読み書き（`readline`、`read`、`write`、`writeline`） |
| `std.env` | `stop`、`finish`（シミュレーションの停止） |

`math_real` はジェネリックからアドレスのビット数を計算するときにも使います。テキストファイルからメモリの初期値を読み込む例です。

```vhdl
-- textio_demo.vhd
library ieee;
use ieee.std_logic_1164.all;
use ieee.math_real.all;
use std.textio.all;

entity textio_demo is
end entity;

architecture sim of textio_demo is
  constant DEPTH  : positive := 1000;
  constant ABITS  : natural  := integer(ceil(log2(real(DEPTH))));  -- アドレスのビット数
  type rom_t is array (0 to 3) of std_logic_vector(7 downto 0);
begin
  process
    file f     : text open read_mode is "rom.hex";
    variable l : line;
    variable v : std_logic_vector(7 downto 0);
    variable rom : rom_t;
    variable i : natural := 0;
  begin
    report to_string(ABITS);                     -- 10
    while not endfile(f) loop
      readline(f, l);                            -- 1 行読む
      hread(l, v);                               -- 16 進数として読む
      rom(i) := v;
      i := i + 1;
    end loop;
    report to_hstring(rom(0)) & " " & to_hstring(rom(3));  -- 12 FF
    wait;
  end process;
end architecture;
```

```sh
printf '12\n34\n56\nff\n' > rom.hex
ghdl -a --std=08 textio_demo.vhd && ghdl --elab-run --std=08 textio_demo
```

### 練習問題

PWM（パルス幅変調）の信号を作る回路 `pwm` を書きましょう。ジェネリック `PERIOD`（周期のクロック数）、入力 `clk`・`rst`・`duty`（0〜`PERIOD`）、出力 `pwm_out` を持ち、毎周期の最初の `duty` クロックだけ `pwm_out` を `'1'` にします。テストベンチで `PERIOD = 10`、`duty = 3` として 20 クロック動かし、`'1'` だったクロック数を数えて確かめます。

<details>
<summary>解答例</summary>

```vhdl
-- pwm.vhd
library ieee;
use ieee.std_logic_1164.all;

entity pwm is
  generic (PERIOD : positive := 10);
  port (
    clk, rst : in  std_logic;
    duty     : in  natural range 0 to PERIOD;
    pwm_out  : out std_logic
  );
end entity;

architecture rtl of pwm is
  signal cnt : natural range 0 to PERIOD - 1;
begin
  process (clk, rst)
  begin
    if rst = '1' then
      cnt <= 0;
    elsif rising_edge(clk) then
      if cnt = PERIOD - 1 then
        cnt <= 0;
      else
        cnt <= cnt + 1;
      end if;
    end if;
  end process;
  pwm_out <= '1' when cnt < duty else '0';
end architecture;

library ieee;
use ieee.std_logic_1164.all;

entity tb is
end entity;

architecture sim of tb is
  signal clk     : std_logic := '0';
  signal rst     : std_logic := '1';
  signal pwm_out : std_logic;
  signal done    : boolean := false;
begin
  clk <= not clk after 5 ns when not done;
  dut : entity work.pwm generic map (PERIOD => 10)
    port map (clk => clk, rst => rst, duty => 3, pwm_out => pwm_out);

  process
    variable high : natural := 0;
  begin
    wait for 12 ns;
    rst <= '0';
    for i in 1 to 20 loop
      wait until rising_edge(clk);
      wait for 1 ns;
      if pwm_out = '1' then
        high := high + 1;
      end if;
    end loop;
    report "high = " & to_string(high) & " / 20";  -- high = 6 / 20
    done <= true;
    wait;
  end process;
end architecture;
```

</details>
