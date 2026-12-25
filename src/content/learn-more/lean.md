---
can:
  - { text: どんな文字列でも元に戻ると証明してから、ふつうのコマンドとしてビルドできる, see: どんな文字も壊さないメモのコマンド }
  - { text: 桁あふれのバグを、32 ビットの全入力から見つけるか、ないと証明できる, see: bv_decide で全ビット列を確かめる }
  - { text: 計算の結果に「それが求めていた値である証明」を付けて返せる, see: 証明付きで境目を返す二分探索 }
  - { text: 制御構文や記法を、自分のファイルの中で増やせる, see: macro_rules で do に文を足す }
  - { text: 実数についての不等式や等式を、機械が検査できる形で証明できる, see: Mathlib で実数の不等式を示す }
checked: Lean 4.33.0（Lake 5.0）で実行。Mathlib は v4.33.0 のうち、例で import している部分だけをビルドして確認。Plausible も v4.33.0。4.34 以降では動かしていない
---

## この言語ならではの書き方

### 範囲内だと証明できた添字だけ通す

> 範囲外アクセスの可能性が残るコードを、実行前にコンパイルエラーにする。

```lean
def temps := #[18, 21, 19, 25]
#eval temps[2]                        -- 19（計算すれば範囲内だと分かる）

def rises (xs : Array Nat) : Nat := Id.run do
  let mut n := 0
  for h : i in 1...xs.size do         -- h は「i は 1 以上 xs.size 未満」の証明
    if xs[i - 1] < xs[i] then n := n + 1
  return n
#eval rises temps                     -- 2

def firstOr (xs : Array Nat) (default : Nat) : Nat :=
  if h : 0 < xs.size then xs[0] else default   -- then の中だけで h を使える
#eval firstOr #[] 7                   -- 7
```

`xs[i]` と書くたびに、コンパイラは `i < xs.size` の証明を手元の仮定から探します。`if h : 条件`、`for h : i in 範囲`、`while h : 条件` は、条件が成り立つ証明に `h` と名前を付けて、その中で使えるようにする書き方です。`rises` では `h` を使っていないように見えますが、`h :` を消すと `xs[i - 1]` と `xs[i]` の両方がエラーになります。

証明が見つからなければ、足りない事実がエラーに出ます。

```lean
def first (xs : Array Nat) : Nat := xs[0]
-- error: failed to prove index is valid, possible solutions:
--   - Use `have`-expressions to prove the index is valid
--   （中略）
-- xs : Array Nat
-- ⊢ 0 < xs.size
```

`⊢` の右が「示せなかったこと」です。空の配列の扱いを決めていない、と言われています。`xs[0]!` に変えると通りますが、確認は実行時に回ります。

### if に命題を書き、decide で総当たりする

> 分岐の条件と、全通りを確かめる証明を、同じ式で書く。

```lean
def to12 (h : Nat) : Bool × Nat :=          -- (午後か, 12 時間表記の時)
  (h ≥ 12, if h % 12 = 0 then 12 else h % 12)

def to24 (pm : Bool) (h : Nat) : Nat := h % 12 + if pm then 12 else 0
def bad24 (pm : Bool) (h : Nat) : Nat := if pm then h + 12 else h

theorem round : ∀ h < 24, to24 (to12 h).1 (to12 h).2 = h := by decide

example : ∀ h < 24, bad24 (to12 h).1 (to12 h).2 = h := by decide
-- error: Tactic `decide` proved that the proposition
--   ∀ (h : Nat), h < 24 → bad24 (to12 h).fst (to12 h).snd = h
-- is false

#eval (List.range 24).filter fun h => bad24 (to12 h).1 (to12 h).2 ≠ h
-- [0, 12]（0 時と 12 時を取り違えている）
```

`if` の条件は `Bool` ではなく命題です。`h % 12 = 0` のような命題には「成り立つかどうかを計算で決める方法」が型クラス `Decidable` として用意されていて、`if` も `filter` もそれを呼びます。`decide` は同じ計算を証明に使うので、`∀ h < 24` なら 24 通りをすべて試し、テストではなく証明になります。

決める方法がない命題は `if` に書けません。関数同士の `if f = g then …` は、`failed to synthesize instance of type class Decidable (f = g)` で止まります。`decide` は総当たりなので、範囲が広いときは、足し算と大小比較の命題なら `omega`、`UInt32` のように幅の決まった値なら `bv_decide` に任せます。

### 純粋な関数の中で配列を書き換える

> 値は不変のまま、誰も共有していない配列はコピーせずに更新させる。

```lean
def raise (scores : Array Nat) (n : Nat) : Array Nat := Id.run do
  let mut xs := dbgTraceIfShared "コピーが起きる" scores
  for i in 0...xs.size do             -- 0 以上 xs.size 未満
    xs := xs.modify i (· + n)
  return xs

def main (args : List String) : IO Unit := do
  let a := (args.filterMap String.toNat?).toArray
  let b := raise a 10                 -- a はこのあと使わない
  IO.println b
  let c := raise b 10                 -- b はこのあとも使う
  IO.println s!"{c} 元は {b}"
```

`Raise.lean` に保存して、数を渡して実行します。

```sh
lean --run Raise.lean 1 2 3
```

```text
#[11, 12, 13]
shared RC コピーが起きる
#[21, 22, 23] 元は #[11, 12, 13]
```

`modify` は「1 か所だけ違う新しい配列」を返す関数です。ただし Lean は値ごとに参照の数を数えていて、使っているのが自分だけなら、新しく作らずその場を書き換えます。呼び出し側から違いは見えないので、`raise` は純粋な関数のままです。

`dbgTraceIfShared` は、共有されていたときだけ標準エラーに知らせるデバッグ用の関数です。`def table := #[1, 2, 3]` のような定数は、プログラムの最後まで残されるので、いつも共有の扱いになります。

コピーが 1 回なら問題になりません。避けたいのは、ループの中で毎回 `old := xs` のように古い配列を取っておく書き方です。5 万要素を 1 つずつ書き換えるループが、手元では 1 ms 未満から約 2 秒になりました。

### 穴を残す sorry と #print axioms

> 証明を後回しにして先へ進み、最後に「何を信じた証明か」を確かめる。

```lean
theorem sq_lt (a b : Nat) (h : a < b) : a * a < b * b := by
  sorry
-- warning: declaration uses `sorry`

theorem next_sq (n : Nat) : n * n < (n + 1) * (n + 1) :=
  sq_lt n (n + 1) (by omega)          -- 穴のある定理も使える。警告は出ない

#print axioms next_sq
-- 'next_sq' depends on axioms: [propext, sorryAx, Quot.sound]
```

`sorry` は、どんな命題の証明にもなる仮の値です。大きな証明は、まず補題を `sorry` で並べて全体が組み上がるかを見てから、1 つずつ埋めます。`sq_lt` の `sorry` を `exact Nat.mul_self_lt_mul_self h` に置き換えると、`[propext, Quot.sound]` に変わります。

`propext`、`Quot.sound`、`Classical.choice` の 3 つは Lean の標準の公理です。`sorryAx` や見覚えのない名前が出たら、その定理はまだ証明されていないか、余分な仮定に頼っています。人や AI が書いた証明を受け取ったら、まずここを見ます。ただし、定理の文そのものが言いたいことと合っているかは、読んで確かめるしかありません。`lake build --wfail` にすると、`sorry` の警告があるだけでビルドが失敗します。

## 一歩進んだ記法

### macro_rules で do に文を足す

> `retry 5 do …` のような制御構文を、自分のファイルの中で作る。

```lean
syntax "retry " num " do " doSeq : doElem      -- do の中に書ける文を 1 つ増やす

macro_rules
  | `(doElem| retry $n do $body) => `(doElem|
      for k in 1...=$n do                      -- 1 以上 n 以下
        try
          do $body
          break
        catch e => IO.println s!"{k} 回目: {e}")

def fetch (count : IO.Ref Nat) : IO String := do   -- 3 回目でつながる通信の代わり
  count.modify (· + 1)
  if (← count.get) < 3 then throw (IO.userError "timeout")
  return "ok"

def load : IO String := do
  let count ← IO.mkRef 0
  let k := "結果: "
  let mut text := ""
  retry 5 do
    text := k ++ (← fetch count)               -- 外の変数を書き換えられる
  return text

#eval load
-- 1 回目: timeout
-- 2 回目: timeout
-- "結果: ok"
```

`syntax` で文法を、`macro_rules` で「どんなコードに置き換えるか」を書きます。`` `( … ) `` の中はコードの形をしたデータで、`$body` に利用者の書いた部分が入ります。関数に処理を渡す形と違い、`$body` はその場に展開されるので、外側の `let mut` に代入できます。このマクロは、全部の回で失敗すると、何も代入しないまま次の行へ進みます。

マクロの `k` と、`load` の `k` はぶつかりません。マクロの中で作った名前は、展開のときに自動で区別されます。`doElem` を `term` や `tactic` に変えると、式や証明の手順も増やせます。普通の関数で書けることは関数で書き、外側の変数への代入まで扱いたいときにマクロにします。

### bv_decide で全ビット列を確かめる

> 桁あふれのバグを、32 ビットの全入力について探すか、ないと証明する。

```lean
import Std.Tactic.BVDecide

def mid₁ (lo hi : UInt32) : UInt32 := (lo + hi) / 2
def mid₂ (lo hi : UInt32) : UInt32 := lo + (hi - lo) / 2

theorem mid₁_ok (lo hi : UInt32) (h : lo ≤ hi) :
    lo ≤ mid₁ lo hi ∧ mid₁ lo hi ≤ hi := by
  unfold mid₁
  bv_decide
-- error: The prover found a counterexample, consider the following assignment:
-- hi = 4294967295
-- lo = 4294967295

theorem mid₂_ok (lo hi : UInt32) (h : lo ≤ hi) :
    lo ≤ mid₂ lo hi ∧ mid₂ lo hi ≤ hi := by
  unfold mid₂
  bv_decide                              -- 通る

#eval mid₁ 4294967295 4294967295         -- 2147483647
```

二分探索の中央を `(lo + hi) / 2` で求めると、足し算が 32 ビットをあふれて範囲の外に出ます。`bv_decide` は命題をビットごとの論理式に直し、Lean に同梱の SAT ソルバー（論理式を満たす値を探すプログラム）に渡します。成り立たなければ反例を、成り立てば「反例はない」という記録を受け取り、その記録を Lean の側で検査して証明にします。

入力の組み合わせは 2 の 64 乗通りで、`decide` で総当たりできる量ではありませんが、上のファイル全体の検査は手元で 2 秒足らずでした。扱えるのは `BitVec`、`UInt32`、`Bool` など幅の決まった値だけで、桁数に上限のない `Nat` には `omega` や `grind` を使います。検査をコンパイル済みのコードで行うため、`#print axioms` にはそれを信じるという公理が 1 つ加わります。

### 値から型を計算する

> 列の定義を渡すと、CSV の行を読んだ結果の型がその列どおりに決まる。

```lean
inductive Ty where | int | text | bool

abbrev Ty.Val : Ty → Type                -- 値を受け取って、型を返す関数
  | .int => Int
  | .text => String
  | .bool => Bool

abbrev Row : List Ty → Type
  | [] => Unit
  | t :: ts => t.Val × Row ts

def Ty.parse : (t : Ty) → String → Except String t.Val
  | .int, s => s.toInt?.getDM (throw s!"整数ではない: {s}")   -- none なら throw
  | .text, s => return s
  | .bool, s => return s == "yes"

def parseRow : (ts : List Ty) → List String → Except String (Row ts)
  | [], [] => return ()
  | t :: ts, x :: xs => return (← t.parse x, ← parseRow ts xs)
  | _, _ => throw "列の数が合わない"

def greet (line : String) : Except String String := do
  let (name, age, member, ()) ← parseRow [.text, .int, .bool] (line.splitOn ",")
  return s!"{name} は来年 {age + 1} 歳{if member then "（会員）" else ""}"

#eval greet "Ann,29,yes"                 -- Except.ok "Ann は来年 30 歳（会員）"
#eval greet "Ann,old,yes"                -- Except.error "整数ではない: old"
#eval greet "Ann,29"                     -- Except.error "列の数が合わない"
```

型も値と同じように関数で作れます。`Row [.text, .int, .bool]` を計算すると `String × Int × Bool × Unit` になるので、`age + 1` は整数の足し算として、`member` は真偽値として扱えます。列の並びを変えれば、`greet` の中の合わない箇所がコンパイルエラーになります。

`(t : Ty) → String → Except String t.Val` は、最初の引数の値によって戻り値の型が変わる関数の型です。各分岐では `t` の中身が分かっているので、`.int` の分岐は `Int` を、`.text` の分岐は `String` を返します。`def` ではなく `abbrev` にするのは、型検査のときに中身を展開させるためです。

## 小さな実装例

### どんな文字も壊さないメモのコマンド

> 「保存して読み直すと必ず元に戻る」と証明した関数を、そのまま実行ファイルにする。

題と本文を 1 行 1 件で `notes.tsv` に書き足すコマンドです。本文の改行やタブは `\n`、`\t` に置き換えて 1 行に収めます。`lake new notes exe` で作ったプロジェクトの `Main.lean` に書きます。

```lean
def escape : List Char → List Char
  | [] => []
  | '\\' :: cs => '\\' :: '\\' :: escape cs
  | '\n' :: cs => '\\' :: 'n' :: escape cs
  | '\r' :: cs => '\\' :: 'r' :: escape cs
  | '\t' :: cs => '\\' :: 't' :: escape cs
  | c :: cs => c :: escape cs

def unescape : List Char → List Char
  | '\\' :: 'n' :: cs => '\n' :: unescape cs
  | '\\' :: 'r' :: cs => '\r' :: unescape cs
  | '\\' :: 't' :: cs => '\t' :: unescape cs
  | '\\' :: c :: cs => c :: unescape cs
  | c :: cs => c :: unescape cs
  | [] => []

theorem unescape_escape (cs : List Char) : unescape (escape cs) = cs := by
  fun_induction escape cs <;> simp_all [unescape]

theorem escape_safe (cs : List Char) : ∀ c ∈ ['\n', '\r', '\t'], c ∉ escape cs := by
  fun_induction escape cs <;> grind

def enc (s : String) : String := .ofList (escape s.toList)
def dec (s : String) : String := .ofList (unescape s.toList)

theorem dec_enc (s : String) : dec (enc s) = s := by
  simp [enc, dec, unescape_escape]

def main : List String → IO Unit
  | ["add", title, body] =>
    IO.FS.withFile "notes.tsv" .append fun h =>
      h.putStrLn s!"{enc title}\t{enc body}"
  | ["list"] => do
    for line in ← IO.FS.lines "notes.tsv" do
      if let [title, body] := line.splitOn "\t" then
        IO.println s!"■ {dec title}\n{dec body}"
  | _ => IO.eprintln "使い方: notes add <題> <本文> | notes list"
```

```sh
lake build
lake exe notes add '買い物' $'牛乳\n卵\t10個'     # bash や zsh では $'…' の \n が改行になる
lake exe notes add 'C:\new' 'タブは \t と書く'
lake exe notes list
cat notes.tsv
```

```text
■ 買い物
牛乳
卵	10個
■ C:\new
タブは \t と書く
買い物	牛乳\n卵\t10個
C:\\new	タブは \\t と書く
```

`C:\new` は、`\n` を改行に戻す処理を単純な置換で書くと壊れやすい文字列です。`dec_enc` は、試した例だけでなくすべての文字列で `dec (enc s) = s` が成り立つことを示しています。`escape_safe` は、変換したあとに改行やタブが残らず、必ず 1 行に収まるという証明です。

`fun_induction` は `escape` の分岐ごとに場合を分け、`<;>` は残った全部の場合に次の手順を当てます。`unescape` の `'t'` の行で `'\t'` を空白に書き間違えると、`unsolved goals` でビルドが止まります。

証明したのは変換の部分です。ファイルが途中で書き換えられた場合や、`main` の読み書きの手順は対象に入っていません。

### 証明付きで境目を返す二分探索

> 戻り値の型に仕様を書き、仕様を満たさない実装をコンパイルできなくする。

荷物を並び順のまま運ぶとき、指定した日数で終わるトラックの積載量を求めるプログラムです。重さは 1 以上の整数で渡します。`Ship.lean` として保存します。

```lean
/-- `p` が偽から真に変わる境目を、`lo` と `hi` の間から探す -/
def boundary (p : Nat → Bool) (lo hi : Nat)
    (hlo : p lo = false) (hhi : p hi = true) (h : lo < hi) :
    { n : Nat // p n = true ∧ p (n - 1) = false } :=
  if near : hi = lo + 1 then ⟨hi, by grind⟩
  else
    let mid := lo + (hi - lo) / 2
    match hm : p mid with
    | true => boundary p lo mid hlo hm (by grind)
    | false => boundary p mid hi hm hhi (by grind)
termination_by hi - lo

def daysFor (cap : Nat) (weights : List Nat) : Nat := Id.run do
  let mut days := 1
  let mut load := 0
  for w in weights do
    if load + w > cap then
      days := days + 1
      load := 0
    load := load + w
  return days

def main (args : List String) : IO Unit := do
  let some (limit :: weights) := args.mapM String.toNat?
    | IO.eprintln "使い方: ship <日数> <重さ>..."
  let enough cap := weights.all (· ≤ cap) && daysFor cap weights ≤ limit
  let total := weights.sum
  if h : enough 0 = false ∧ enough total = true ∧ 0 < total then
    let ⟨cap, _⟩ := boundary enough 0 total h.1 h.2.1 h.2.2
    IO.println s!"積載量 {cap} で {daysFor cap weights} 日。{cap - 1} では足りない"
  else
    IO.println "この日数では運べない"
```

```sh
lean --run Ship.lean 5 1 2 3 4 5 6 7 8 9 10   # 積載量 15 で 5 日。14 では足りない
lean --run Ship.lean 0 1 2                    # この日数では運べない
```

`boundary` の戻り値は、数 `n` と「`n` では真、1 つ手前では偽」の証明の組です。`mid` の式に 1 を足すと「止まることを示せない」、下の呼び出しを `boundary p (mid + 1) hi …` にすると「型が合わない」というエラーになり、「1 つずれ」のバグがコンパイルで見つかります。

引数の `hlo` と `hhi` は、呼ぶ側に確認を求めています。実行時に来る値は前もって証明できないので、`if h : …` で調べ、真だったときの証明 `h` を分解して渡します。確認を省くと型が合いません。返るのが最小の積載量だと言えるのは、「積載量を増やせば日数は増えない」場合です。この性質は型に書いておらず、証明もしていません。

## ライブラリと組み合わせる

### Mathlib で実数の不等式を示す

> 紙の上の式変形を、分数や実数を含めて機械に確かめさせる。

数学の定理を集めたライブラリ Mathlib は、`math` のひな形で作ったプロジェクトに最初から入っています。

```sh
lake new mymath math && cd mymath
lake exe cache get            # ビルド済みの Mathlib を取得する
```

速さ `u` で行き、`v` で帰る往復の平均の速さは、`u` と `v` の平均を超えません。その証明です。

```lean
import Mathlib.Data.Real.Basic          -- まとめて import Mathlib と書いてもよい
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

theorem round_trip (d u v : ℝ) (hd : 0 < d) (hu : 0 < u) (hv : 0 < v) :
    2 * d / (d / u + d / v) ≤ (u + v) / 2 :=
  calc 2 * d / (d / u + d / v)                           -- 往復の距離 ÷ かかった時間
    _ = 2 * u * v / (u + v) := by field_simp; ring       -- 分数を整理する
    _ ≤ (u + v) / 2 := by
      rw [div_le_div_iff₀ (by linarith) (by norm_num)]   -- 両辺の分母を払う
      nlinarith [sq_nonneg (u - v)]                      -- (u - v)² ≥ 0 から分かる

example : (1 : ℝ) / 0 = 0 := div_zero 1                  -- 通る
```

`calc` は式変形を 1 段ずつ並べる書き方で、`_` は前の段の右側の式を指します。`field_simp` は分母を払い、`ring` は両辺を展開して同じ式だと確かめます。`nlinarith` は掛け算を含む不等式を解く手順で、`[ ]` に使えそうな事実を渡します。ここの `sq_nonneg (u - v)` を消すと、`linarith failed to find a contradiction` で止まります。

素の Lean には実数の型がなく、`omega` が解けるのは整数と自然数の足し算や大小比較までです。Mathlib は実数 `ℝ` と、それについての定理、上のような手順を足します。

Mathlib では、0 で割った答えは 0 と決められていて、エラーになりません。そのため `d` が 0 だと 2 つ目の式への変形が成り立たず、仮定 `hd` を消すと `field_simp; ring` が失敗します。また `ℝ` は証明のための型で、`Float` と違って計算には使えません。`ℝ` の割り算を含む関数は `noncomputable def` と書き、実行するプログラムは `Float` などで書きます。

### Plausible で証明の前に反例を探す

> 思い込みの命題を、時間をかけて証明しようとする前に、乱数の入力で落とす。

Plausible は、命題に合わせて入力を自動で作り、成り立たない例を探すライブラリです。Mathlib にも入っています。単独で使うときは `lakefile.toml` に書き足し、`rev` を `lean-toolchain` の版に合わせて `lake update` を実行します。

```toml
[[require]]
name = "plausible"
git = "https://github.com/leanprover-community/plausible"
rev = "v4.33.0"
```

```lean
import Plausible

def dedup : List Nat → List Nat            -- 重複を除き、最後に出たものを残す
  | [] => []
  | x :: xs => if x ∈ xs then dedup xs else x :: dedup xs

example (xs ys : List Nat) : dedup (xs ++ ys) = dedup xs ++ dedup ys := by
  plausible
-- error: Found a counter-example!
-- xs := [1]
-- ys := [1]
-- issue: [1] = [1, 1] does not hold

example (xs : List Nat) : (dedup xs).length ≤ xs.length := by
  plausible
-- Unable to find a counter-example
-- warning: declaration uses `sorry`

theorem dedup_append (xs ys : List Nat) (h : ∀ x ∈ xs, x ∉ ys) :
    dedup (xs ++ ys) = dedup xs ++ dedup ys := by
  fun_induction dedup xs <;> grind [dedup]
```

最初の命題は、`xs` と `ys` に同じ値があると成り立ちません。見つけた反例は短くなるまで縮めてから表示されるので、`[1]` と `[1]` を見れば足りない条件が分かります（値は実行のたびに変わります）。条件 `h` を加えたのが最後の定理で、こちらは証明できます。

素の `decide` は範囲の決まった命題を全部試します。`plausible` は、`List Nat` のように値がいくらでもある型から一部を試します。反例が見つからなくても証明ではなく、2 つ目の例のように `sorry` 扱いになります。証明を書く前の下調べとして使い、`plausible` の行は最後に残しません。
