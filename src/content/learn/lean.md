---
intro: Lean 4 を「関数型プログラミング言語」と「定理証明支援系」の両面から、上から順に読めるようにまとめています。コードは .lean ファイルに貼り、VS Code の Lean 4 拡張機能で開くと、`#eval` や証明の結果が右側の Infoview にその場で表示されます。
requires: Lean 4.33 以降（elan がプロジェクトの lean-toolchain に書かれた版を自動で入れる。最新の安定版は 4.36）
playground: https://live.lean-lang.org/
resources:
  - { label: Lean 公式ドキュメント, url: https://lean-lang.org/documentation/ }
  - { label: Functional Programming in Lean, url: https://lean-lang.org/functional_programming_in_lean/ }
  - { label: Theorem Proving in Lean 4, url: https://lean-lang.org/theorem_proving_in_lean4/ }
  - { label: Lean 4 日本語ドキュメント（lean-ja）, url: https://lean-ja.github.io/ }
  - { label: Mathematics in Lean, url: https://leanprover-community.github.io/mathematics_in_lean/ }
---

### はじめの一歩

`Hello.lean` を作ります。`#eval` は式を評価して結果を表示するコマンドで、エディターではカーソルを合わせるだけで結果が見えます。

```lean
def greeting (name : String) : String :=
  s!"こんにちは、{name} さん"

#eval greeting "Lean"   -- "こんにちは、Lean さん"
#eval 1 + 2             -- 3

def main : IO Unit := do
  IO.println "Hello, World!"
  IO.println (greeting "Lean")
```

```sh
lean --run Hello.lean       # main を実行（#eval の結果も表示される）
lean Hello.lean             # 型検査だけ行う（#eval の結果は表示される）
lake new hello              # プロジェクトを作る（Lake は Lean 付属のビルドツール）
cd hello && lake build && lake exe hello
```

Lean ではプログラムも証明も同じ言語で書き、ファイル全体がコンパイラーによって型検査されます。エディターでは**エラーや未完成の証明に波線**が付き、Infoview にその場の型や証明の状態（ゴール）が表示されます。インストールは公式の手順に従って elan（Lean のバージョン管理ツール）と VS Code 拡張機能を入れるのが標準です。

### 値と型

すべての値には型があり、`#check` で式の型を確かめられます。型は多くの場合推論されますが、`(値 : 型)` で明示できます。

```lean
#check 42                 -- 42 : Nat
#check (42 : Int)         -- 42 : Int
#check "Lean"             -- "Lean" : String
#check 'L'                -- 'L' : Char
#check true               -- Bool.true : Bool
#check 3.14               -- 3.14 : Float

#eval 7 / 2               -- 3（Nat の割り算は切り捨て）
#eval 7 % 2               -- 1
#eval (3 : Nat) - 5       -- 0（自然数の引き算は 0 で止まる）
#eval (3 : Int) - 5       -- -2
#eval (7 : Float) / 2     -- 3.500000
#eval 2 ^ 100             -- 1267650600228229401496703205376（桁数の上限なし）
#eval (10 : Nat).toFloat.sqrt   -- 3.162278
```

`Nat`（0 以上の整数）が既定の数の型で、引き算が負にならないことに注意します。名前は `def` で定義し、一度決めた値は変わりません（**不変**）。

```lean
def maxSize : Nat := 100
def ratio := 0.75          -- 型は推論される（Float）
#eval maxSize * 2          -- 200
```

### 文字列

`s!"..."` の中では `{式}` で値を埋め込めます。文字列の連結は `++` です。

```lean
def lang := "lean"

#eval s!"{lang} は {lang.length} 文字"     -- "lean は 4 文字"
#eval lang ++ " " ++ "4"                    -- "lean 4"
#eval lang.toUpper                          -- "LEAN"
#eval lang.capitalize                       -- "Lean"
#eval "a,b,c".splitOn ","                   -- ["a", "b", "c"]
#eval ", ".intercalate ["x", "y", "z"]      -- "x, y, z"
#eval "hello world".replace "world" "Lean" -- "hello Lean"
#eval "Lean".startsWith "Le"                -- true
#eval "42".toNat?                           -- some 42
#eval "abc".toNat?                          -- none
#eval "Lean".toList                         -- ['L', 'e', 'a', 'n']
#eval toString 3.5                          -- "3.500000"
```

`toNat?` のように末尾が `?` の関数は、失敗するかもしれない処理で `Option` を返します（後述）。

### 関数

`def 名前 (引数 : 型) ... : 戻り値の型 := 本体` で定義します。呼び出しは `f x y` のように空白で並べ、括弧は式のまとまりを作るときだけ使います。

```lean
def square (x : Nat) : Nat := x * x
def add (a b : Nat) : Nat := a + b

#eval square 7                  -- 49
#eval add 2 (square 3)          -- 11

def add10 := add 10             -- 部分適用: 引数を 1 つだけ渡した関数
#eval add10 5                   -- 15

#eval (fun x => x + 1) 41       -- 42（無名関数）
#eval [1, 2, 3].map (· * 10)    -- [10, 20, 30]（· は引数の省略記法）

#eval [3, 1, 2] |>.reverse |>.map square   -- [4, 1, 9]（|>. でメソッドをつなぐ）
#eval toString <| add 1 2       -- "3"（<| は右側を先に計算する）
```

型を引数に取る**多相関数**は、`{α : Type}` のように波括弧で書くと、呼び出し時に型が自動で推論されます（暗黙引数）。

```lean
def twice {α : Type} (f : α → α) (x : α) : α := f (f x)

#eval twice (· + 3) 10          -- 16
#eval twice (fun s => s ++ "!") "hey"   -- "hey!!"
#check @twice                   -- @twice : {α : Type} → (α → α) → α → α
```

### 条件分岐とパターンマッチ

`if` は値を返す式です。`match` で値の形に応じて分岐し、中身を取り出せます。

```lean
def grade (score : Nat) : String :=
  if score ≥ 80 then "A"
  else if score ≥ 60 then "B"
  else "C"

#eval grade 72                  -- "B"

def describe : Nat → String
  | 0 => "ゼロ"
  | 1 => "いち"
  | n + 2 => s!"{n + 2} は 2 以上"

#eval describe 0                -- "ゼロ"
#eval describe 5                -- "5 は 2 以上"

def firstOrZero (xs : List Nat) : Nat :=
  match xs with
  | [] => 0
  | x :: _ => x                 -- x :: rest は「先頭 x と残り」

#eval firstOrZero [7, 8]        -- 7
#eval firstOrZero []            -- 0
```

`match` はすべての場合を書かないとコンパイルエラーになります（網羅性の検査）。

### 構造体と帰納型

`structure` で項目を持つ型を作ります。`deriving Repr` を付けると `#eval` で中身を表示できます。

```lean
structure Point where
  x : Int
  y : Int
deriving Repr, BEq

def Point.add (p q : Point) : Point := { x := p.x + q.x, y := p.y + q.y }

def origin : Point := { x := 0, y := 0 }
def p : Point := ⟨3, 4⟩                -- 無名コンストラクタ記法

#eval p.add ⟨1, 1⟩                     -- { x := 4, y := 5 }
#eval { p with y := 10 }               -- { x := 3, y := 10 }（一部を変えたコピー）
#eval p == origin                      -- false
```

`inductive` は、いくつかの形のどれかを取る型（代数的データ型）を定義します。Lean の型の多くはこれで作られています。

```lean
inductive Shape where
  | circle (r : Float)
  | rect (w h : Float)
deriving Repr

def Shape.area : Shape → Float
  | .circle r => 3.14159 * r * r
  | .rect w h => w * h

#eval (Shape.rect 3 4).area            -- 12.000000
#eval [Shape.circle 1, .rect 2 5].map Shape.area   -- [3.141590, 10.000000]

inductive Tree (α : Type) where
  | leaf
  | node (left : Tree α) (value : α) (right : Tree α)

def Tree.size {α : Type} : Tree α → Nat
  | .leaf => 0
  | .node l _ r => l.size + 1 + r.size

#eval (Tree.node .leaf 1 (.node .leaf 2 .leaf)).size   -- 2
```

`Point.add` のように `型名.関数名` で定義した関数は、`p.add q` の形で呼べます。

### 再帰と停止性

Lean の関数は**必ず停止する**ことが求められます（停止しない関数があると、それを使って誤った定理が証明できてしまうため）。引数が構造的に小さくなる再帰なら、自動で停止性が確かめられます。

```lean
def sum : List Nat → Nat
  | [] => 0
  | x :: xs => x + sum xs          -- xs は x :: xs より小さい

#eval sum [1, 2, 3, 4]             -- 10

def fib : Nat → Nat
  | 0 => 0
  | 1 => 1
  | n + 2 => fib n + fib (n + 1)

#eval (List.range 10).map fib      -- [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
```

自動で分からないときは `termination_by` で「小さくなっていく値」を示し、小さくなることの証明を `have` で用意します（`decreasing_by` で証明を直接書くこともできます）。停止性を示さずに済ませたいプログラムは `partial def` にします（その関数については証明ができなくなります）。

```lean
def gcd' (a b : Nat) : Nat :=
  if h : b = 0 then a
  else
    have : a % b < b := Nat.mod_lt a (Nat.pos_of_ne_zero h)  -- 小さくなることの証明
    gcd' b (a % b)
termination_by b

#eval gcd' 48 18                   -- 6

partial def collatz (n : Nat) (steps : Nat := 0) : Nat :=
  if n ≤ 1 then steps
  else if n % 2 == 0 then collatz (n / 2) (steps + 1)
  else collatz (3 * n + 1) (steps + 1)

#eval collatz 27                   -- 111
```

### リストと配列

`List` は連結リスト、`Array` は連続したメモリに並ぶ配列です。実行速度が大事な処理では `Array` を使うのが基本です。

```lean
def nums := [5, 3, 8, 1]

#eval nums.length                       -- 4
#eval nums.filter (· > 2)               -- [5, 3, 8]
#eval nums.foldl (· + ·) 0              -- 17
#eval nums.mergeSort                    -- [1, 3, 5, 8]
#eval nums.head?                        -- some 5
#eval nums[1]?                          -- some 3
#eval nums[10]?                         -- none
#eval 0 :: nums                         -- [0, 5, 3, 8, 1]
#eval nums.zip ["a", "b"]               -- [(5, "a"), (3, "b")]
#eval List.range 5                      -- [0, 1, 2, 3, 4]

def arr := #[10, 20, 30]
#eval arr.push 40                       -- #[10, 20, 30, 40]
#eval arr.map (· / 10)                  -- #[1, 2, 3]
#eval arr.size                          -- 3
#eval arr[0]!                           -- 10（範囲外なら実行時にパニック）
#eval arr.foldl (init := 0) (· + ·)     -- 60
#eval arr.toList                        -- [10, 20, 30]
```

`xs[i]` と書くには「`i` が範囲内である」ことの証明が必要です。証明が手元にないときは、`Option` を返す `xs[i]?` か、範囲外でパニックする `xs[i]!` を使います。

### 型クラス

型クラスは「この型ならこの操作ができる」という約束です。`instance` で型ごとの実装を与えます。`ToString` や `Add` など、標準の型クラスにも実装を追加できます。

```lean
class Area (α : Type) where
  area : α → Float

structure Square where
  side : Float

structure Circle where
  r : Float

instance : Area Square where
  area s := s.side * s.side

instance : Area Circle where
  area c := 3.14159 * c.r * c.r

def totalArea {α : Type} [Area α] (xs : List α) : Float :=
  (xs.map Area.area).foldl (· + ·) 0     -- [Area α] は「α は Area の実装を持つ」

#eval totalArea [Square.mk 2, Square.mk 3]   -- 13.000000

structure Money where
  yen : Nat

instance : Add Money where
  add a b := ⟨a.yen + b.yen⟩

instance : ToString Money where
  toString m := s!"{m.yen} 円"

#eval toString (Money.mk 300 + Money.mk 120)   -- "420 円"
```

### do 記法と IO

入出力などの副作用は `IO` 型の中で扱います。`do` ブロックの中では、`let mut` による変更可能な変数や `for` ループ、`return` など、手続き型に近い書き方ができます。

```lean
def sumTo (n : Nat) : Nat := Id.run do
  let mut total := 0
  for i in [1:n+1] do        -- [開始:終了) の範囲
    total := total + i
  return total

#eval sumTo 100              -- 5050

def main : IO Unit := do
  let stdin ← IO.getStdin
  IO.print "名前を入力: "
  let name := (← stdin.getLine).trimAscii.toString  -- ← で IO の結果を取り出す
  IO.println s!"こんにちは、{name} さん"
  for (fruit, i) in ["りんご", "バナナ"].zipIdx do   -- 要素と番号の組
    IO.println s!"{i}: {fruit}"
  IO.FS.writeFile "out.txt" "Lean から書き込み\n"
  let content ← IO.FS.readFile "out.txt"
  IO.print content
```

`let x ← action` は IO の処理を実行して結果を受け取り、`let x := 式` はただの値に名前を付けます。`Id.run do` を使うと、副作用のない関数の中でも `do` 記法の書き方ができます（中身は純粋な関数に変換されます）。

### エラー処理

失敗するかもしれない処理は、値がないことを表す `Option`、エラー内容を持つ `Except` で表します。どちらも `do` 記法でつなげられ、失敗した時点で残りの処理は飛ばされます。

```lean
def parseAge (s : String) : Except String Nat := do
  let some n := s.toNat? | throw s!"数値ではありません: {s}"
  if n > 150 then throw s!"範囲外です: {n}"
  return n

#eval parseAge "42"          -- Except.ok 42
#eval parseAge "abc"         -- Except.error "数値ではありません: abc"
#eval parseAge "200"         -- Except.error "範囲外です: 200"

def describeAge (s : String) : String :=
  match parseAge s with
  | .ok n => s!"{n} 歳"
  | .error e => s!"エラー: {e}"

#eval describeAge "abc"      -- "エラー: 数値ではありません: abc"

def half? (n : Nat) : Option Nat :=
  if n % 2 == 0 then some (n / 2) else none

#eval half? 8 >>= half?      -- some 2
#eval (half? 6).getD 0       -- 3（none なら既定値）
```

`IO` の中では `throw (IO.userError "...")` で例外を投げ、`try ... catch e => ...` で受け止めます。

```lean
def main : IO Unit := do
  try
    let content ← IO.FS.readFile "missing.txt"
    IO.println content
  catch e =>
    IO.eprintln s!"読み込めませんでした: {e}"
```

### 命題と証明

Lean では**命題は型**で、**証明はその型の値**です。`theorem` で名前を付けた定理を書き、`:=` の後ろに証明を与えます。計算するだけで正しさが分かる命題は `rfl`（両辺が同じ値になる）や `decide`（判定して確かめる）で証明できます。

```lean
theorem two_plus_two : 2 + 2 = 4 := rfl
example : 10 < 20 := by decide              -- example は名前なしの定理
example : "Lean".length = 4 := by decide

#check two_plus_two                         -- two_plus_two : 2 + 2 = 4
#check (Nat.add_comm : ∀ a b : Nat, a + b = b + a)   -- 標準ライブラリの定理

theorem my_add_comm (a b : Nat) : a + b = b + a := by
  omega                                     -- 整数・自然数の線形算術を自動で解く

example (p q : Prop) (hp : p) (hq : q) : p ∧ q := ⟨hp, hq⟩   -- 証明を項として書く
```

`by` の後ろは**タクティク**（証明の手順）で書く証明です。`∀` は「すべての」、`∧` は「かつ」、`→` は「ならば」を表します。間違った命題は証明できないので、型検査が通ればその定理は正しいことが機械的に保証されます。

### タクティクで証明する

タクティクモードでは、Infoview に表示される**ゴール**（あと示すべきこと）を見ながら、1 手ずつ書き換えていきます。

```lean
def sum : List Nat → Nat
  | [] => 0
  | x :: xs => x + sum xs

theorem sum_append (xs ys : List Nat) :
    sum (xs ++ ys) = sum xs + sum ys := by
  induction xs with                       -- xs についての帰納法
  | nil => simp [sum]                     -- [] の場合: 定義で簡約すれば終わる
  | cons x rest ih =>                     -- x :: rest の場合。ih は rest での仮定
    simp [sum, ih]                        -- 定義と仮定 ih で書き換える
    omega                                 -- 残った足し算の並べ替えを片付ける

example (p q : Prop) (hp : p) (hpq : p → q) : q := by
  apply hpq                               -- ゴール q を「p を示せばよい」に変える
  exact hp                                -- 仮定 hp がちょうどその証明

example (a b c : Nat) (h₁ : a = b) (h₂ : b = c) : a = c := by
  rw [h₁, h₂]                             -- 等式で書き換える

example (n : Nat) (h : n > 0) : n ≠ 0 := by
  intro hz                                -- n = 0 を仮定して矛盾を導く
  omega
```

よく使うタクティクは、`intro`（仮定を導入）、`apply` / `exact`（定理や仮定を使う）、`rw`（等式で書き換える）、`simp`（簡約）、`cases` / `induction`（場合分け・帰納法）、`constructor`（`∧` などを分解）、`omega`（線形算術）、`decide` です。最近の版では、多くのゴールを自動で解く `grind` も使えます。

### 依存型と部分型

Lean の型は値に依存できます。たとえば `Fin n` は「`n` 未満の自然数」の型で、範囲外の値は作れません。`{ x : α // 条件 }` は条件を満たす値だけを集めた**部分型**です。

```lean
def safeGet (xs : Array String) (i : Fin xs.size) : String :=
  xs[i]                                   -- i < xs.size が型で保証されている

def colors := #["red", "green", "blue"]
#eval safeGet colors ⟨1, by decide⟩       -- "green"

def Positive := { n : Nat // n > 0 }

def mkPositive (n : Nat) : Option Positive :=
  if h : n > 0 then some ⟨n, h⟩ else none  -- h が条件の証明

#eval (mkPositive 5).map (·.val)          -- some 5
#eval (mkPositive 0).map (·.val)          -- none

def divide (a : Nat) (b : Positive) : Nat := a / b.val  -- 0 で割ることがない
```

「範囲内であることの証明」を引数として受け取れるので、実行時のチェックなしで安全なコードが書けます。証明は実行時には消えるので、速度への影響もありません。

### Lake と Mathlib

プロジェクトの設定は `lakefile.toml`（または `lakefile.lean`）に書き、`lean-toolchain` で使う Lean の版を固定します。数学の定理を集めた巨大なライブラリ **Mathlib** も Lake で依存関係に追加します。

```toml
# lakefile.toml
name = "hello"
defaultTargets = ["hello"]

[[require]]
name = "mathlib"
scope = "leanprover-community"

[[lean_exe]]
name = "hello"
root = "Main"
```

```sh
lake update              # 依存関係を取得して lake-manifest.json を更新
lake exe cache get       # Mathlib のビルド済みファイルをダウンロード（数分で済む）
lake build
```

```lean
import Mathlib

example (a b : ℝ) : (a + b) ^ 2 = a ^ 2 + 2 * a * b + b ^ 2 := by
  ring                                    -- 可換環の等式を自動で証明

example (x : ℝ) (h : 0 < x) : 0 < x ^ 2 + x := by
  positivity                              -- 正であることを自動で示す
```

Mathlib のタクティクや定理は名前の規則がそろっているので、`exact?` や `apply?` で使えそうな定理を検索させるのが探し方の定番です。

### 練習問題

リストの要素をすべて 2 倍する関数 `double` を定義し、「`double` したリストの `sum` は元の `sum` の 2 倍」という定理を証明してみましょう（`sum` は「再帰と停止性」で定義したものを使います）。

<details>
<summary>解答例</summary>

```lean
def sum : List Nat → Nat
  | [] => 0
  | x :: xs => x + sum xs

def double : List Nat → List Nat
  | [] => []
  | x :: xs => (2 * x) :: double xs

#eval double [1, 2, 3]          -- [2, 4, 6]
#eval sum (double [1, 2, 3])    -- 12

theorem sum_double (xs : List Nat) : sum (double xs) = 2 * sum xs := by
  induction xs with
  | nil => rfl
  | cons x rest ih =>
    simp [double, sum, ih]
    omega
```

`double` と `sum` がどちらもリストの構造に沿った再帰なので、証明もリストについての帰納法で書けます。`cons` の場合のゴールは `2 * x + sum (double rest) = 2 * (x + sum rest)` になり、帰納法の仮定 `ih` で書き換えたあと、残った算術を `omega` が片付けます。`double` を `xs.map (2 * ·)` で定義した場合は、`simp` が `List.map` の補題を使って同じように進められます。

</details>
