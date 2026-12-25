---
can:
  - { text: 設定の変換が結果を変えないと証明し、OCaml のコマンドにして使える, see: 無駄な規則を消すファイアウォール }
  - { text: 排他制御の手順について、すべての実行順で安全かどうかを確かめられる, see: 鍵のすき間を見つけて直す }
  - { text: ポインターや並行処理のあるプログラムの性質を証明できる, see: Iris で並行プログラムを検証する }
  - { text: 終わりのない列のような無限のデータを定義し、全体の性質を示せる, see: CoInductive で終わらない列を扱う }
  - { text: 似た証明を 1 語で片付ける、自分用の証明手順を作れる, see: match goal で自分のタクティクを作る }
checked: Rocq 9.3.1（標準ライブラリ 9.2.0、OCaml 4.14）、MathComp 2.6.0、Iris 4.5.0 で実行
---

## この言語ならではの書き方

### 規則を並べて述語を定義する

> 真偽を計算する関数ではなく、「成り立つ理由」の一覧で関係を定める。

```coq
Inductive role := guest | editor | admin.
Inductive action := read | write | delete.

(* can r a は「r は a をしてよい」という命題。成り立たせる規則を並べる *)
Inductive can : role -> action -> Prop :=
  | can_read : forall r, can r read
  | can_write : can editor write
  | can_delete : can admin delete
  | inherits : forall a, can editor a -> can admin a.   (* admin は editor を兼ねる *)

Example admin_writes : can admin write.
Proof. apply inherits. apply can_write. Qed.
Print admin_writes.          (* admin_writes = inherits write can_write *)

Example guest_cannot : ~ can guest write.
Proof. intros H. inversion H. Qed.

Theorem only_admin : forall r, can r delete -> r = admin.
Proof. intros r H. inversion H; reflexivity. Qed.
```

`Inductive` は値の種類だけでなく、命題も作れます。各行が「こうすれば証明になる」という規則で、規則を組み合わせた `inherits write can_write` が証明そのものです。書かれた規則以外に証明の作り方はないので、`inversion` は「この仮定は、どの規則で作られたのか」を逆にたどります。`can guest write` を作れる規則はなく、場合分けが 0 件になって証明が終わります。

`inversion` の代わりに `destruct H` を使うと、`guest` と `write` だったという情報が消え、示せない `False` が 4 つ残ります。`bool` を返す関数は、すべての入力で止まって答えを出せるときに使います。止まるか分からないプログラムの動作や、結果が 1 つに決まらない並行処理は、規則で書きます。

### intros の中で分解と書き換えをする

> 組や「または」の仮定を受け取りながらほどき、長い証明を 1 行に縮める。

次の 2 つは同じ定理の証明です。

```coq
From Stdlib Require Import Lia.

Theorem even_sum : forall n m,
  (exists k, n = 2 * k) /\ (m = 0 \/ m = n) -> exists k, n + m = 2 * k.
Proof.
  intros n m H.
  destruct H as [H1 H2].
  destruct H1 as [k H1].
  subst n.
  destruct H2 as [H2 | H2].
  - subst m. exists k. lia.
  - subst m. exists (2 * k). lia.
Qed.

Theorem even_sum' : forall n m,
  (exists k, n = 2 * k) /\ (m = 0 \/ m = n) -> exists k, n + m = 2 * k.
Proof.
  intros n m [[k ->] [-> | ->]]; [exists k | exists (2 * k)]; lia.
Qed.
```

`intros` や `as` に書く形を導入パターンと呼びます。`[a b]` は「かつ」や `exists` を 2 つに分け、`[a | b]` は「または」で場合を分け、`->` は等式を受け取ったその場で書き換えに使います。`;` は直前の手順で出たすべてのゴールに次を適用し、`[t1 | t2]` を続けるとゴールごとに別の手順を渡せます。

ほかに、`Some (x, y) = Some (z, 0)` から中身の等式を取り出す `[= -> ->]` と、受け取る前に補題を通す `%` があります。

```coq
From Stdlib Require Import Arith Lia.

Goal forall x y z : nat, Some (x, y) = Some (z, 0) -> x + y = z.
Proof. intros x y z [= -> ->]. lia. Qed.

Goal forall x y : nat, (x <=? y) = true -> x < y + 1.
Proof. intros x y H%Nat.leb_le. lia. Qed.    (* H : x <= y として受け取る *)
```

### タクティクで関数を作り Defined で閉じる

> 判定の結果と「なぜそうなるか」の証明を一緒に返す関数を、証明の手順で書く。

```coq
From Stdlib Require Import Arith String.
Open Scope string_scope.

(* 「n <= 10 の証明」か「10 < n の証明」のどちらかを返す *)
Definition fits (n : nat) : {n <= 10} + {10 < n}.
Proof. destruct (le_lt_dec n 10); [left | right]; assumption. Qed.

Compute (if fits 3 then "ok" else "too big").
(* = match fits 3 with
     | left _ => "ok"
     | right _ => "too big"
     end               計算が進まない *)

Definition fits' (n : nat) : {n <= 10} + {10 < n}.
Proof. destruct (le_lt_dec n 10); [left | right]; assumption. Defined.

Compute (if fits' 3 then "ok" else "too big").    (* = "ok" *)
```

Rocq では、証明も関数も同じ「型の付いた値」です。そのため、`Definition` の本体をタクティクで組み立てられます。`{A} + {B}` は「`A` の証明か `B` の証明」を持つ型で、`if` でそのまま分岐できます。`bool` と違い、分岐した先で「なぜその分岐に来たか」の証明が手に入ります。

`Qed` は中身を隠し、`Defined` は残します。命題の証明は、成り立つことだけが大事なので `Qed` で閉じます。計算に使う関数は `Defined` で閉じます。エラーにはならず、`Compute` の途中で名前のまま止まるので、そこで気づきます。

### CoInductive で終わらない列を扱う

> 終わりのない列を定義し、その全部の要素についての性質を証明する。

```coq
From Stdlib Require Import Arith List Lia.
Import ListNotations.
Set Primitive Projections.

CoInductive stream := { now : nat; later : stream }.      (* 終わりを表す値がない *)

(* 再接続までの待ち時間: 1, 2, 4, … と倍にして、60 で頭打ち *)
CoFixpoint backoff (n : nat) : stream :=
  {| now := n; later := backoff (Nat.min 60 (2 * n)) |}.

Fixpoint take (k : nat) (s : stream) : list nat :=
  match k with 0 => [] | S k => now s :: take k (later s) end.
Compute take 8 (backoff 1).               (* = [1; 2; 4; 8; 16; 32; 60; 60] *)

CoInductive always (P : nat -> Prop) (s : stream) : Prop :=
  { holds_now : P (now s); holds_later : always P (later s) }.

Theorem never_over_60 : forall n,
  n <= 60 -> always (fun w => w <= 60) (backoff n).
Proof.
  cofix IH. intros n H. split.
  - exact H.                              (* 先頭の値 *)
  - apply (IH (Nat.min 60 (2 * n))). lia. (* 残りの列 *)
Qed.
```

`Fixpoint` は引数を減らしながら呼び、いつか終わることが条件でした。`CoFixpoint` は逆に、終わらなくてよい代わりに、呼ぶたびに値を 1 つ出すことが条件です。`backoff` は「求められたら次を 1 つ作る」定義なので、`take 8` は 8 個で止まります。

`cofix IH` は、これから示す定理を仮定 `IH` として置きます。使ってよいのは、先頭について示したあとの「残りの列」だけです。先に使っても途中ではエラーにならず、`Qed` のところで `Recursive definition of IH is ill-formed` と言われます。値を出さずに読み飛ばすことがある `filter` のような関数は、同じ理由で `CoFixpoint` では書けません。

## 一歩進んだ記法

### Custom Entry で小さな文法を作る

> ポートの開閉規則のような専用の書き方を足し、結果の表示も同じ形にする。

```coq
From Stdlib Require Import List.
Import ListNotations.

Inductive action := Allow | Deny.
Record rule := Rule { act : action; lo : nat; hi : nat }.

Declare Custom Entry fw.                     (* 新しい文法に名前を付ける *)
Notation "<{ x ; .. ; y }>" := (cons x .. (cons y nil) ..)
  (x custom fw at level 1, y custom fw at level 1).
Notation "'allow' p 'to' q" := (Rule Allow p q)
  (in custom fw at level 1, p constr at level 0, q constr at level 0).
Notation "'deny' p 'to' q" := (Rule Deny p q)
  (in custom fw at level 1, p constr at level 0, q constr at level 0).
Notation "'allow' p" := (Rule Allow p p)
  (in custom fw at level 1, p constr at level 0).

Definition web := <{ allow 22 ; deny 0 to 1023 ; allow 3000 to 3999 }>.

Definition is_allow (r : rule) : bool :=
  match act r with Allow => true | Deny => false end.
Compute filter is_allow web.
(* = <{ allow 22; allow 3000 to 3999 }> : list rule *)
```

`Notation` は読むときだけでなく、表示するときにも使われます。`filter` の結果も、証明中のゴールも `<{ … }>` の形で出ます。`Unset Printing Notations.` を実行すると、`Rule` や `cons` を使った元の形に戻ります。

`Custom Entry` は、普段の式とは別の文法の置き場所で、`<{ }>` の中だけに効きます。`..` は同じ形の繰り返しを表します。プログラミング言語の性質を証明するときは、この方法で対象の言語の文法をそのまま書けるようにするのが定番です。

ただし `'allow'` や `'to'` のように引用符で囲んだ語は、宣言のあと、ファイルのどこでも予約語になります。`fun to : nat => to + 1` は `Syntax error` で止まるので、変数名によく使う語は避けます。

### Program で穴を残して関数を書く

> 仕様付きの型で関数を先に書き、足りない証明だけをあとから埋める。

```coq
From Stdlib Require Import List Lia Program.
Import ListNotations.

(* n + 1 個ずつに分ける。型に「つなげると元の l に戻る」と書いてある *)
Program Fixpoint chunks (n : nat) (l : list nat) {measure (length l)}
  : { ls : list (list nat) | concat ls = l } :=
  match l with
  | [] => []
  | x :: rest => (x :: firstn n rest) :: chunks n (skipn n rest)
  end.
Next Obligation.     (* length (skipn n rest) < length (x :: rest) *)
  rewrite length_skipn. simpl. lia.
Qed.
Next Obligation.     (* 分けた部分をつなげると x :: rest になる *)
  destruct chunks as [ls H]. simpl. now rewrite H, firstn_skipn.
Qed.

Compute proj1_sig (chunks 2 [1; 2; 3; 4; 5; 6; 7]).
(* = [[1; 2; 3]; [4; 5; 6]; [7]] *)
```

戻り値の型 `{ ls | concat ls = l }` は、値と証明の組です。`Program` を付けると本体には値だけを書けて、足りない証明が「義務（Obligation）」として 1 つずつ出てきます。空のリストの場合は自動で片付くので、残るのは 2 つです。値だけが必要なときは `proj1_sig` で取り出します。

`{measure (length l)}` は「呼ぶたびにこの値が減る」という宣言です。`skipn n rest` は `l` をそのまま分解した一部ではないので、普通の `Fixpoint` では `Cannot guess decreasing argument of fix` になります。関数の定義に沿った帰納法までほしいときは、別ライブラリの Equations がよく使われます。

### match goal で自分のタクティクを作る

> 仮定とゴールの形を見て動く手順に名前を付け、似た証明を 1 語で済ませる。

```coq
From Stdlib Require Import Arith Lia.

Definition fee (kg km : nat) : nat :=           (* 重さと距離で決まる送料 *)
  if kg <=? 10 then (if km <=? 100 then 500 else 800)
  else if km <=? 100 then 500 + 40 * kg else 900 + 40 * kg.

Ltac split_ifs :=
  repeat match goal with
  | |- context [if ?c then _ else _] => destruct c eqn:?  (* if で場合を分ける *)
  | H : (_ <=? _) = true |- _ => apply Nat.leb_le in H    (* H を x <= y に直す *)
  | H : (_ <=? _) = false |- _ => apply Nat.leb_gt in H   (* H を y < x に直す *)
  end;
  lia.

Goal forall kg km km', km <= km' -> fee kg km <= fee kg km'.  (* 遠いほど高い *)
Proof. intros. unfold fee. split_ifs. Qed.

Goal forall kg kg' km, kg <= kg' -> fee kg km <= fee kg' km.  (* 重いほど高い *)
Proof. intros. unfold fee. split_ifs. Qed.
```

`|-` の左が仮定、右がゴールの形です。`context [ … ]` は「ゴールのどこかに含まれていれば」という意味で、見つけた条件に `?c` で名前を付けています。`repeat` は、どの分岐も当てはまらなくなるまで繰り返します。どちらの定理も `if` を含むので `lia` だけでは解けませんが、分けたあとはどの場合も大小比較だけになります。料金の段階を増やしても、証明は書き直さずに済みます。

Ltac には型がなく、仮定の名前と中身の取り違えなどは、使うまで分かりません。新しく書くなら、型のある Ltac2 も選べます（Rocq に同梱）。

```coq
From Ltac2 Require Import Ltac2.

Ltac2 rec open_hyps () : unit :=
  match! goal with
  | [ h : _ /\ _ |- _ ] =>
      let x := Control.hyp h in destruct $x; open_hyps ()
  | [ |- _ ] => ()
  end.
Goal forall P Q R : Prop, P /\ Q /\ R -> R.
Proof. intros. open_hyps (). assumption. Qed.

Fail Ltac2 bad (h : ident) := destruct $h.
(* This expression has type ident but an expression was expected of type constr *)
```

`h` は仮定の名前（`ident`）で、`Control.hyp h` がその中身（`constr`）です。取り違えると、定義した時点で止まります。`Ltac2` を読み込んだファイルでは証明も Ltac2 で動くので、`lia` は `ltac1:(lia)` と書きます。

## 小さな実装例

### 無駄な規則を消すファイアウォール

> 「整理しても判定は変わらない」と証明した変換を、OCaml のコマンドにする。

ファイアウォールは、上から順に見て、最初に当てはまった規則で通すかどうかを決めます。前にある規則 1 つに範囲ごと隠れて、一度も使われない行を消すプログラムです。`firewall.v` として保存します。

```coq
From Stdlib Require Import List Bool Arith Lia.
From Stdlib Require Import Extraction ExtrOcamlBasic ExtrOcamlNatInt.
Import ListNotations.

Record rule := { allow : bool; lo : nat; hi : nat }.

Definition hits (p : nat) (r : rule) : bool := (lo r <=? p) && (p <=? hi r).
Definition covers (a b : rule) : bool := (lo a <=? lo b) && (hi b <=? hi a).

Fixpoint decide (rules : list rule) (p : nat) : bool :=
  match rules with
  | [] => false                              (* 当てはまる規則がなければ拒否 *)
  | r :: rest => if hits p r then allow r else decide rest p
  end.

Fixpoint tidy (seen rules : list rule) : list rule :=
  match rules with
  | [] => []
  | r :: rest =>
      if existsb (fun s => covers s r) seen then tidy seen rest
      else r :: tidy (r :: seen) rest
  end.

Lemma covers_miss : forall a b p,
  covers a b = true -> hits p a = false -> hits p b = false.
Proof.
  unfold covers, hits. intros a b p.
  rewrite andb_true_iff, !andb_false_iff, !Nat.leb_le, !Nat.leb_gt. lia.
Qed.

Lemma tidy_seen : forall p rules seen,
  (forall s, In s seen -> hits p s = false) ->
  decide (tidy seen rules) p = decide rules p.
Proof.
  intros p rules. induction rules as [| r rest IH]; intros seen H; simpl; auto.
  destruct (existsb _ seen) eqn:E.
  - apply existsb_exists in E as (s & Hin & Hc).
    rewrite (covers_miss s r p); auto.
  - simpl. destruct (hits p r) eqn:Hr; auto.
    apply IH. intros s [<- | Hs]; auto.
Qed.

Theorem tidy_ok : forall rules p, decide (tidy [] rules) p = decide rules p.
Proof. intros. now apply tidy_seen. Qed.

Extraction "firewall.ml" tidy.
```

入出力は OCaml で書き、`main.ml` として保存します。

```ocaml
open Firewall

let rec read acc = match read_line () with
  | line -> Scanf.sscanf line "%s %d %d" (fun a lo hi ->
      read ({ allow = (a = "allow"); lo; hi } :: acc))
  | exception End_of_file -> List.rev acc

let () = read [] |> tidy [] |> List.iter (fun r ->
  Printf.printf "%s %d %d\n" (if r.allow then "allow" else "deny") r.lo r.hi)
```

```sh
rocq compile firewall.v        # 証明を検査して firewall.ml と firewall.mli を書き出す
ocamlopt firewall.mli firewall.ml main.ml -o tidy
printf '%s\n' 'allow 22 22' 'deny 0 1023' 'allow 80 80' \
  'allow 3000 3999' 'deny 3500 3500' | ./tidy
```

```text
allow 22 22
deny 0 1023
allow 3000 3999
```

`allow 80 80` が消えたことから、80 番を開けたつもりの行が効いていなかったと分かります。3500 番を閉じる行も同じです。`tidy_ok` は、どんな規則の並びとどのポートでも判定が変わらないことを示しています。C コンパイラの CompCert も、「変換してもプログラムの動作は変わらない」という同じ形の定理を持っています。

`tidy_seen` は「`seen` にある規則は、どれも `p` に当てはまらなかった」という条件付きで帰納法を回す補題です。証明したのは `tidy` だけで、行を読む `main.ml` は対象外です。`ExtrOcamlNatInt` は `nat` を OCaml の `int` に置き換えて速くする設定で、`int` に収まらない大きな数では証明どおりに動きません。

### 鍵のすき間を見つけて直す

> 2 つの処理が同時に入ってしまう手順を示し、直した手順では起きないと証明する。

2 つの処理が 1 つの鍵を取り合う手順を、1 手ずつの規則で表したモデルです。`lock.v` として保存します。

```coq
Inductive place := Idle | Checked | Critical.      (* 外、鍵を確認した、中にいる *)
Record state := St { p1 : place; p2 : place; locked : bool }.

(* step を繰り返して行ける状態 *)
Inductive reach (step : state -> state -> Prop) : state -> Prop :=
  | start : reach step (St Idle Idle false)
  | next : forall s t, reach step s -> step s t -> reach step t.

(* 素朴な鍵: 確認する手と、かけて入る手が分かれている *)
Inductive naive : state -> state -> Prop :=
  | check1 : forall q, naive (St Idle q false) (St Checked q false)
  | check2 : forall q, naive (St q Idle false) (St q Checked false)
  | enter1 : forall q b, naive (St Checked q b) (St Critical q true)
  | enter2 : forall q b, naive (St q Checked b) (St q Critical true).

Example both_enter : reach naive (St Critical Critical true).
Proof.
  eapply next; [| apply enter2]. eapply next; [| apply enter1].
  eapply next; [| apply check2]. eapply next; [| apply check1].
  apply start.
Qed.

(* 直した鍵: 確認してかけるまでを 1 手で行う *)
Inductive atomic : state -> state -> Prop :=
  | lock1 : forall q, atomic (St Idle q false) (St Critical q true)
  | lock2 : forall q, atomic (St q Idle false) (St q Critical true)
  | free1 : forall q, atomic (St Critical q true) (St Idle q false)
  | free2 : forall q, atomic (St q Critical true) (St q Idle false).

Definition inv (s : state) : Prop :=
  (locked s = false -> p1 s <> Critical /\ p2 s <> Critical) /\
  (p1 s = Critical -> p2 s <> Critical).

Lemma inv_holds : forall s, reach atomic s -> inv s.
Proof.
  induction 1 as [| s t _ IH Hstep]; [easy |].
  destruct Hstep; unfold inv in *; simpl in *; intuition congruence.
Qed.

Theorem atomic_safe : forall b, ~ reach atomic (St Critical Critical b).
Proof. intros b [_ H]%inv_holds. now apply H. Qed.
Print Assumptions atomic_safe.
```

```sh
rocq compile lock.v            # Closed under the global context
```

`both_enter` の証明は、下から読むと事故の手順書です。1 が確認し、2 も確認し、1 が入り、2 も入ります。どちらの処理が次に動くかは決まっていないので、`step` は関数ではなく規則で書いています。

`atomic_safe` は、何手進んでも両方が中にいる状態には着かない、という定理です。「両方が中にいない」だけでは次の 1 手に耐えないため、「鍵が開いていれば誰も中にいない」を加えた `inv` を帰納法で保ちます。`Closed under the global context` は、余分な公理に頼っていないという意味です。`lock2` を「鍵が閉まっていても入れる」に変えると、`inv_holds` が `congruence failed` で止まります。

## ライブラリと組み合わせる

### MathComp の SSReflect で証明する

> 述語を `bool` の計算として書き、書き換えの連続で数学の証明を短く進める。

```sh
opam repo add rocq-released https://rocq-prover.org/opam/released   # 配布元を加える
opam install rocq-mathcomp-boot
```

数学の定理を集めたライブラリ MathComp は、タクティクの書き方から違います。次は MathComp 2.6 と Rocq 9.3 の書き方です。

```coq
From mathcomp Require Import boot.

Lemma sum_odd n : \sum_(i < n) (2 * i + 1) = n ^ 2.
Proof.
  elim: n => [|n IH]; first by rw big_ord0.          (* n = 0 と n + 1 に分ける *)
  rw big_ord_recr /= IH.                             (* 最後の項を外に出し、IH を使う *)
  by rw -(addn1 n) sqrnD exp1n muln1 -addnA [1 + _]addnC.
Qed.

Lemma mem_both (x : nat) (s t : seq nat) :
  x \in s ++ t -> x \notin s -> x \in t.
Proof. by rw mem_cat => /orP[-> | ]. Qed.

Compute 3 \in [:: 1; 3; 5].                          (* = true : bool *)
Compute [seq x * x | x <- iota 1 5 & odd x].         (* = [:: 1; 9; 25] : seq nat *)
```

`rw` には等式を何本でも並べられ、`-` は逆向き、`/=` は計算、`[1 + _]` は書き換える場所の指定です。`=>` の右では、導入パターンと同じように仮定を受け取ってほどきます。`by` は、残りが自明でなければエラーにします。

標準ライブラリの `In x s` は命題ですが、MathComp の `x \in s` は `true` か `false` に計算される式です。そのため `mem_cat` のような等式で書き換えて進められます。論理の形が必要になったところで、`/orP` を通して `bool` の `||` を「または」に変えます。同じ定理を標準ライブラリで書くと、次のように命題のまま場合分けします。

```coq
From Stdlib Require Import List.

Lemma mem_both : forall (x : nat) s t, In x (s ++ t) -> ~ In x s -> In x t.
Proof. intros x s t [H | H]%in_app_iff Hs; [contradiction | assumption]. Qed.
```

`rw` は Rocq 9.3 からの名前で、9.2 までは MathComp でも `rewrite` と書きます（9.3 では警告が出ます）。読み込むファイルの名前も変わっていて、`boot` は MathComp 2.6 から、2.5 は `all_boot`、それより前は `all_ssreflect` です。公開されているコードの多くは古い書き方です。

`boot` を読み込むと `notation-overridden` の警告が並びますが、記法を MathComp のものに置き換えたという知らせです。`\sum` は証明用の式で、`Compute \sum_(i < 3) i` としても数にはならず、長い式が出ます。

### Iris で並行プログラムを検証する

> 変数を書き換えるスレッドが並んで動いても守られる性質を、証明で示す。

```sh
opam repo add rocq-released https://rocq-prover.org/opam/released   # 配布元を加える
opam install rocq-iris-heap-lang
```

Iris は、メモリの持ち主を区別する論理（分離論理）で並行プログラムを検証するライブラリです。付属の小さな言語 HeapLang で、2 つのスレッドが同じ変数に 2 ずつ足すプログラムを書き、読み出した値が必ず偶数だと示します。

```coq
From iris.heap_lang Require Import proofmode notation.
From iris.heap_lang.lib Require Import par.
From iris.base_logic.lib Require Import invariants.

Definition bump_twice : expr :=
  let: "r" := ref #0 in
  (FAA "r" #2 ||| FAA "r" #2) ;;  !"r".          (* FAA は 1 手で足す命令 *)

Section proof.
  Context `{!heapGS Σ, !spawnG Σ}.
  Definition even_at (r : loc) : iProp Σ := ∃ n : Z, r ↦ #n ∗ ⌜Z.Even n⌝.

  Lemma bump (r : loc) N : inv N (even_at r) -∗ WP FAA #r #2 {{ _, True }}.
  Proof.
    iIntros "#I". iInv N as (n) ">[Hr %E]".      (* 変数 r を借りる *)
    wp_faa. iModIntro. iSplit; [| done].         (* 2 を足す *)
    iExists _. iFrame. iPureIntro.               (* まだ偶数だと示して返す *)
    destruct E as [k ->]. exists (k + 1)%Z. lia.
  Qed.

  Lemma bump_twice_even :
    {{{ True }}} bump_twice {{{ (n : Z), RET #n; ⌜Z.Even n⌝ }}}.
  Proof.
    iIntros (Φ) "_ Post". unfold bump_twice. wp_alloc r as "Hr". wp_pures.
    iMod (inv_alloc nroot _ (even_at r) with "[Hr]") as "#I".   (* 約束にする *)
    { iExists 0%Z. iFrame. iPureIntro. by exists 0%Z. }          (* 0 は偶数 *)
    wp_smart_apply (wp_par (λ _, True%I) (λ _, True%I));
      [by iApply bump | by iApply bump |].       (* スレッドを 1 つずつ確かめる *)
    iIntros (v1 v2) "_ !>". wp_pures.
    iInv nroot as (n) ">[Hr %E]". wp_load. iModIntro.
    iSplitL "Hr"; [iExists n; by iFrame | by iApply "Post"].
  Qed.
End proof.
```

`{{{ P }}} e {{{ Q }}}` は「`P` のもとで `e` を動かすと、`Q` を満たす値が返る」という仕様です。`r ↦ #n` は「変数 `r` の中身は `n` で、書き換える権利は自分にある」、`∗` は「重なりのない別々の持ち物」を表します。権利は 1 つしかないので、そのままでは 2 つのスレッドに渡せません。

そこで `even_at r` を不変条件（いつ見ても成り立つ約束）として共有します。スレッドは `iInv` で変数を借り、1 手だけ動かし、約束どおりの状態に戻します。この形で書くと、実行順の組み合わせを列挙せず、スレッドを 1 つずつ確かめれば済みます。`bump` の足す数を 1 に変えると、`2 * k + 1` が偶数だと示せずに止まります。

証明中の画面には、Rocq の普通の仮定の下に、Iris の仮定の欄が 2 つ加わります。上が何度でも使える事実、下が使うとなくなる持ち物です。`i` で始まるタクティクがこの欄を扱い、`wp_` で始まるものがプログラムを 1 手進めます。
