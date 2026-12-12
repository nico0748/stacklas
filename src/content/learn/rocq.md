---
intro: Rocq（旧称 Coq）で「関数を定義し、その性質を証明する」までの基本を、上から順に読めるようにまとめています。コードは .v ファイルに貼り、VS Code の VsRocq などで 1 文ずつ実行すると、右側に証明の状態（ゴール）が表示されます。
requires: Rocq 9.0 以降と標準ライブラリ rocq-stdlib（`From Stdlib` の読み込みは 9.0 以降の書き方。最新の安定版は 9.3）
resources:
  - { label: Rocq 公式ドキュメント, url: https://rocq-prover.org/docs }
  - { label: Rocq リファレンスマニュアル, url: https://rocq-prover.org/doc/master/refman/ }
  - { label: Software Foundations, url: https://softwarefoundations.cis.upenn.edu/ }
  - { label: Rocq のインストール, url: https://rocq-prover.org/install }
---

### はじめの一歩

`Hello.v` を作ります。Rocq のコードは**文（コマンド）の並び**で、各文はピリオド `.` で終わります。`Compute` は式を計算し、`Check` は式の型を表示します。

```coq
From Stdlib Require Import String.
Open Scope string_scope.

Definition greeting := "Hello, Rocq!".
Check greeting.            (* greeting : string *)

Definition double (n : nat) : nat := n + n.
Compute double 21.         (* = 42 : nat *)

Theorem double_2 : double 2 = 4.
Proof.
  reflexivity.             (* 両辺を計算すると同じになる *)
Qed.
```

```sh
rocq compile Hello.v       # 型検査して Hello.vo を作る（9.0 より前は coqc）
rocq repl                  # 対話モード（Ctrl-D で終了）
opam install rocq-prover   # opam で Rocq と標準ライブラリを入れる
```

ふだんは VS Code の **VsRocq** 拡張機能（または Emacs の Proof General、RocqIDE）でファイルを開き、カーソル位置まで 1 文ずつ実行しながら書き進めます。コメントは `(* ... *)` です。`Qed.` まで通れば、その定理は Rocq のカーネルによって正しさが検査されたことになります。

### 値と型

すべての式には型があります。`nat` は自然数、`bool` は真偽値です。`nat` は「0 と、その次の数（`S n`）」として定義された型なので、引き算は 0 で止まります。

```coq
From Stdlib Require Import Arith.   (* <=? や / などの記法を読み込む *)

Check 3.                   (* 3 : nat *)
Check true.                (* true : bool *)
Check (3 + 4) * 2.         (* (3 + 4) * 2 : nat *)
Compute (3 + 4) * 2.       (* = 14 : nat *)
Compute 3 - 5.             (* = 0 : nat *)
Compute 7 / 2.             (* = 3 : nat *)
Compute Nat.eqb 3 3.       (* = true : bool *)
Compute 2 <=? 5.           (* = true : bool *)
Compute S (S O).           (* = 2 : nat（S は「次の数」） *)
Check nat -> bool.         (* nat -> bool : Set *)
```

`nat` は 1 ずつ数え上げる表現なので、大きな数の計算には向きません。整数には `Z`（`From Stdlib Require Import ZArith.`）を使います。`3 = 3` は真偽値ではなく**命題**（`Prop`）で、計算では確かめず証明します。

### 関数の定義

`Definition` で関数を定義します。`fun x => ...` は無名関数で、関数は値として受け渡せます。

```coq
From Stdlib Require Import Arith.

Definition square (n : nat) : nat := n * n.
Definition add (a b : nat) : nat := a + b.

Compute square 7.                   (* = 49 : nat *)
Compute add 2 (square 3).           (* = 11 : nat *)
Compute (fun x => x + 1) 41.        (* = 42 : nat *)

Definition twice {A : Type} (f : A -> A) (x : A) : A := f (f x).
Compute twice square 3.             (* = 81 : nat *)
Check twice.                        (* twice : (?A -> ?A) -> ?A -> ?A（?A は推論される型） *)

Definition is_zero (n : nat) : bool :=
  match n with
  | O => true
  | S _ => false
  end.
Compute is_zero 0.                  (* = true : bool *)

Definition max3 (a b c : nat) : nat :=
  if a <=? b then (if b <=? c then c else b) else (if a <=? c then c else a).
Compute max3 4 9 2.                 (* = 9 : nat *)
```

`{A : Type}` は暗黙引数で、呼び出し時に型が推論されます。`match ... end` で値の形ごとに分岐し、`if` は `bool` の値で分岐します。

### 帰納型とレコード

`Inductive` で新しい型を定義します。いくつかのコンストラクタ（値の作り方）のどれかで値ができる型です。

```coq
Inductive weekday : Type :=
  | mon | tue | wed | thu | fri | sat | sun.

Definition is_weekend (d : weekday) : bool :=
  match d with
  | sat | sun => true
  | _ => false
  end.
Compute is_weekend sat.             (* = true : bool *)

Inductive tree : Type :=
  | leaf
  | node (l : tree) (v : nat) (r : tree).

Fixpoint size (t : tree) : nat :=
  match t with
  | leaf => 0
  | node l _ r => size l + 1 + size r
  end.
Compute size (node leaf 1 (node leaf 2 leaf)).   (* = 2 : nat *)

Record point := { px : nat; py : nat }.
Definition p := {| px := 3; py := 4 |}.
Compute px p.                       (* = 3 : nat *)

Compute Some 3.                     (* = Some 3 : option nat *)
Compute (2, true).                  (* = (2, true) : nat * bool *)
```

`nat` や `bool`、`option`、`list` も、標準ライブラリの中で同じ `Inductive` で定義されています（`Print nat.` で確かめられます）。

### 再帰関数

再帰関数は `Fixpoint` で定義します。Rocq の関数は必ず停止しなければならないため、**引数の一部を構造的に小さくしながら**呼び出す形しか書けません。

```coq
Fixpoint fact (n : nat) : nat :=
  match n with
  | O => 1
  | S k => n * fact k                (* k は n より小さい *)
  end.
Compute fact 5.                      (* = 120 : nat *)

Fixpoint fib (n : nat) : nat :=
  match n with
  | 0 => 0
  | 1 => 1
  | S ((S k) as m) => fib k + fib m
  end.
Compute fib 10.                      (* = 55 : nat *)

Fixpoint evenb (n : nat) : bool :=
  match n with
  | 0 => true
  | 1 => false
  | S (S k) => evenb k
  end.
Compute evenb 10.                    (* = true : bool *)
```

停止しない関数を書けてしまうと、それを使って偽の命題が証明できてしまいます。構造的でない再帰（ユークリッドの互除法など）は、`Program Fixpoint` や `Function` で「小さくなる量」を示して定義します。

### リスト

リストは `list A` 型で、`[1; 2; 3]` のような表記は `ListNotations` を開くと使えます。

```coq
From Stdlib Require Import Arith List.
Import ListNotations.

Definition xs := [3; 1; 4; 1; 5].

Compute length xs.                          (* = 5 : nat *)
Compute 0 :: xs.                            (* = [0; 3; 1; 4; 1; 5] : list nat *)
Compute xs ++ [9; 2].                       (* = [3; 1; 4; 1; 5; 9; 2] : list nat *)
Compute map (fun x => x * 10) xs.           (* = [30; 10; 40; 10; 50] : list nat *)
Compute filter (fun x => 2 <=? x) xs.       (* = [3; 4; 5] : list nat *)
Compute fold_left Nat.add xs 0.             (* = 14 : nat *)
Compute rev xs.                             (* = [5; 1; 4; 1; 3] : list nat *)
Compute nth 2 xs 0.                         (* = 4 : nat（範囲外なら既定値 0） *)
Compute hd_error xs.                        (* = Some 3 : option nat *)
Compute seq 1 5.                            (* = [1; 2; 3; 4; 5] : list nat *)

Fixpoint sum (l : list nat) : nat :=
  match l with
  | [] => 0
  | x :: rest => x + sum rest
  end.
Compute sum xs.                             (* = 14 : nat *)
```

### 命題と証明の基本

`Theorem`（または `Lemma`、`Example`）で命題を書き、`Proof.` から `Qed.` までの間に**タクティク**（証明の手順）を並べます。各タクティクの後、エディターにはまだ示すべき**ゴール**と、使える仮定が表示されます。

```coq
Theorem plus_O_n : forall n : nat, 0 + n = n.
Proof.
  intros n.          (* 「任意の n」を仮定に置く。ゴール: 0 + n = n *)
  simpl.             (* 定義に従って計算する。ゴール: n = n *)
  reflexivity.       (* 両辺が同じなので終わり *)
Qed.

Example two_plus_three : 2 + 3 = 5.
Proof. reflexivity. Qed.   (* 計算で確かめられる命題 *)

Theorem plus_id : forall n m : nat, n = m -> n + n = m + m.
Proof.
  intros n m H.      (* H : n = m を仮定に置く *)
  rewrite H.         (* ゴールの n を m に書き換える *)
  reflexivity.
Qed.
```

`forall` は「すべての」、`->` は「ならば」です。命題は型で、証明はその型を持つ値です（**カリー＝ハワード対応**）。`Qed.` で完成した証明は中身が隠され、以後は定理として使えるようになります。

### 場合分けと帰納法

値の形で場合を分けるには `destruct`、自然数やリストのような再帰的な型について一般に示すには `induction` を使います。

```coq
Theorem negb_involutive : forall b : bool, negb (negb b) = b.
Proof.
  intros b.
  destruct b.                (* b = true と b = false の 2 つのゴールに分かれる *)
  - reflexivity.             (* - で各ゴールを箇条書きにする *)
  - reflexivity.
Qed.

Theorem add_0_r : forall n : nat, n + 0 = n.
Proof.
  intros n.
  induction n as [| k IH].   (* n = 0 の場合と n = S k の場合 *)
  - reflexivity.             (* 0 + 0 = 0 *)
  - simpl.                   (* ゴール: S (k + 0) = S k *)
    rewrite IH.              (* 帰納法の仮定 IH : k + 0 = k を使う *)
    reflexivity.
Qed.
```

`0 + n = n` は定義から計算だけで示せますが、`n + 0 = n` は `+` が左の引数で再帰するため、帰納法が必要になります。どちらの引数で再帰する定義なのかを意識するのが、証明を組み立てるコツです。

### 論理の結合子

「かつ」（`/\`）、「または」（`\/`）、「存在する」（`exists`）、「ではない」（`~`）を含む命題にも、それぞれ対応するタクティクがあります。

```coq
Theorem and_swap : forall P Q : Prop, P /\ Q -> Q /\ P.
Proof.
  intros P Q [HP HQ].        (* P /\ Q を HP と HQ に分解して受け取る *)
  split.                     (* ゴール Q /\ P を Q と P の 2 つに分ける *)
  - exact HQ.
  - exact HP.
Qed.

Theorem or_intro : forall P Q : Prop, P -> P \/ Q.
Proof.
  intros P Q HP.
  left.                      (* 左側の P を示すことにする *)
  exact HP.
Qed.

Example exists_double : exists n : nat, n + n = 10.
Proof.
  exists 5.                  (* 具体的な値を示す *)
  reflexivity.
Qed.

Theorem modus_ponens : forall P Q : Prop, P -> (P -> Q) -> Q.
Proof.
  intros P Q HP HPQ.
  apply HPQ.                 (* Q を示すには P を示せばよい *)
  exact HP.
Qed.
```

### 自動化タクティク

手で 1 歩ずつ書く代わりに、決まった種類のゴールを自動で解くタクティクがあります。

```coq
From Stdlib Require Import Lia.

Theorem arith : forall a b : nat, a < b -> 2 * a + 1 < 2 * b + 1.
Proof. intros. lia. Qed.            (* 整数・自然数の線形算術 *)

Example simple_logic : forall P Q : Prop, P -> Q -> P /\ Q.
Proof. auto. Qed.                   (* 仮定と簡単な規則を組み合わせて探す *)

Example eq_chain : forall a b c : nat, a = b -> b = c -> c = a.
Proof. intros. congruence. Qed.     (* 等式の推論 *)

Theorem add_comm' : forall n m : nat, n + m = m + n.
Proof. intros. lia. Qed.
```

`lia`（線形算術）、`auto` / `eauto`（探索）、`congruence`（等式）、`trivial`、`easy` のほか、`;`（直前のタクティクで生じたすべてのゴールに次を適用）で組み合わせると証明を短くできます。例: `destruct b; reflexivity.`

### 型クラスと記法

`Class` と `Instance` で型クラス（型ごとの実装の約束）を定義できます。`Notation` を使うと、数学の記法に近い書き方を自分で追加できます。

```coq
Class Shape (A : Type) := { area : A -> nat }.

Record square := { side : nat }.
Record rect := { width : nat; height : nat }.

#[export] Instance square_shape : Shape square := { area s := side s * side s }.
#[export] Instance rect_shape : Shape rect := { area r := width r * height r }.

Compute area {| side := 3 |}.                    (* = 9 : nat *)
Compute area {| width := 2; height := 5 |}.      (* = 10 : nat *)

Notation "x ** y" := (Nat.pow x y) (at level 30, right associativity).
Compute 2 ** 10.                                 (* = 1024 : nat *)
```

### 調べ方とライブラリ

Rocq には、定理や定義を探すためのコマンドがそろっています。証明の途中で「使える補題」を探すときに欠かせません。

```coq
From Stdlib Require Import Arith List.

Search (_ + 0 = _).        (* パターンに合う定理を探す。Nat.add_0_r など *)
Search "comm" nat.         (* 名前に comm を含み nat に関するもの *)
About Nat.add_comm.        (* 型と場所を表示 *)
Print nat.                 (* 定義の中身を表示 *)
Check Nat.add_comm.        (* Nat.add_comm : forall n m : nat, n + m = m + n *)
Locate "+".                (* 記法がどの関数を表すか *)
```

標準ライブラリは 9.0 から別パッケージの **rocq-stdlib** になり、`From Stdlib Require Import ...` で読み込みます。ほかに、数学向けの **Mathematical Components**（SSReflect）や、自動証明の **CoqHammer**、プログラム検証の **Iris** などのライブラリが opam で配布されています。複数ファイルのプロジェクトは `_RocqProject`（従来は `_CoqProject`）に設定を書き、`rocq makefile` で Makefile を作ってビルドします。

### プログラム抽出

証明した関数は、**抽出（Extraction）**で OCaml や Haskell のコードに変換し、ふつうのプログラムとして使えます。証明部分（`Prop`）は消され、計算部分だけが残ります。

```coq
From Stdlib Require Import Arith List.
Import ListNotations.
Require Extraction.

Fixpoint insert (x : nat) (l : list nat) : list nat :=
  match l with
  | [] => [x]
  | y :: rest => if x <=? y then x :: l else y :: insert x rest
  end.

Fixpoint isort (l : list nat) : list nat :=
  match l with
  | [] => []
  | x :: rest => insert x (isort rest)
  end.

Compute isort [5; 2; 8; 1].        (* = [1; 2; 5; 8] : list nat *)

Extraction Language OCaml.
Extraction "isort.ml" isort.       (* isort.ml と isort.mli を書き出す *)
```

コンパイラー CompCert のように、仕様と正しさの証明を Rocq で書き、実際のコードを抽出して使うのが代表的な活用方法です。

### 練習問題

リストを反転する関数 `my_rev` を自分で定義し、「反転しても長さは変わらない」（`length (my_rev l) = length l`）ことを証明してみましょう。途中で `length (l1 ++ l2) = length l1 + length l2` を補題として証明しておくと進めやすくなります。

<details>
<summary>解答例</summary>

```coq
From Stdlib Require Import List Lia.
Import ListNotations.

Fixpoint my_rev {A : Type} (l : list A) : list A :=
  match l with
  | [] => []
  | x :: rest => my_rev rest ++ [x]
  end.

Compute my_rev [1; 2; 3].   (* = [3; 2; 1] : list nat *)

Lemma app_length' : forall (A : Type) (l1 l2 : list A),
  length (l1 ++ l2) = length l1 + length l2.
Proof.
  intros A l1 l2.
  induction l1 as [| x rest IH].
  - reflexivity.
  - simpl. rewrite IH. reflexivity.
Qed.

Theorem rev_length' : forall (A : Type) (l : list A),
  length (my_rev l) = length l.
Proof.
  intros A l.
  induction l as [| x rest IH].
  - reflexivity.
  - simpl. rewrite app_length'. simpl. rewrite IH. lia.
Qed.
```

`my_rev (x :: rest)` は `my_rev rest ++ [x]` になるので、`++` の長さについての補題で `length (my_rev rest) + 1` に書き換え、帰納法の仮定 `IH` を使います。最後に残る `length rest + 1 = S (length rest)` は `lia` が片付けます。標準ライブラリにも同じ内容の `length_app` や `length_rev` があり、`Search` で見つけられます。

</details>
