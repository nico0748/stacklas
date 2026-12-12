---
intro: OCaml の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードはそのまま .ml ファイルに保存して ocaml コマンドで実行できます（utop に貼る場合は最後に ;; を付けます）。
requires: OCaml 5.1 以降（Domain による並列処理と、新しめの標準ライブラリ関数を使うため。最新は 5.5 系）
playground: https://ocaml.org/play
resources:
  - { label: OCaml 公式ドキュメント・チュートリアル, url: https://ocaml.org/docs }
  - { label: OCaml マニュアル, url: https://ocaml.org/manual/ }
  - { label: 標準ライブラリ API, url: https://ocaml.org/api/ }
  - { label: Real World OCaml, url: https://dev.realworldocaml.org/ }
---

### はじめの一歩

`hello.ml` を作って実行します。トップレベルに並べた `let` が上から順に評価され、`let () = ...` が「実行したい処理」を書く場所の慣習です。

```ocaml
let () =
  print_endline "Hello, World!";
  let name = "Camel" in
  Printf.printf "こんにちは、%s さん\n" name
```

```sh
ocaml hello.ml                 # そのまま実行
ocamlopt hello.ml -o hello     # ネイティブコードにコンパイル
utop                           # 対話環境（式は ;; で終える）
```

`;` は「前の処理をしてから次へ」という区切り、`let ... in` は「この名前をこの後の式で使う」という意味です。インデントに意味はありませんが、`ocamlformat` で整形するのが一般的です。

### 値と基本の型

`let` で名前を付けます。値は基本的に不変で、型は推論されます。整数（`int`）と浮動小数点数（`float`）は**演算子が別**で（`float` は `+.` `*.` など）、自動では変換されません。

```ocaml
let () =
  let count = 3 in
  let price = 1.5 in
  let title : string = "Stacklas" in      (* 型を書くこともできる *)
  let ok = true in
  let initial = 'O' in                     (* char *)
  Printf.printf "%d %.1f %s %b %c\n" count price title ok initial;  (* 3 1.5 Stacklas true O *)
  Printf.printf "%d %d %.1f\n" (7 / 2) (7 mod 2) (7.0 /. 2.0);      (* 3 1 3.5 *)
  Printf.printf "%.1f\n" (float_of_int count *. price);              (* 4.5 *)
  Printf.printf "%d %s\n" (int_of_string "42" + 1) (string_of_int 7 ^ "!");  (* 43 7! *)
  Printf.printf "%d\n" max_int;                                      (* 4611686018427387903 *)
  Printf.printf "%b %b\n" (3 <> 4) (1 = 1 && not false)         (* true true *)
```

コメントは `(* ... *)` です。等しいかどうかは `=`、等しくないかは `<>` で比べます（`==` は「同じ実体か」を比べる別の演算子です）。

### 文字列

文字列の連結は `^` です。操作は `String` モジュール、書式付きの組み立ては `Printf.sprintf` を使います。OCaml の文字列はバイト列なので、`String.length` はバイト数を返します。

```ocaml
let () =
  let lang = "ocaml" in
  Printf.printf "%s は %d 文字\n" (String.uppercase_ascii lang) (String.length lang);
  (* OCAML は 5 文字 *)
  print_endline (String.concat "-" [ "x"; "y"; "z" ]);          (* x-y-z *)
  List.iter print_string (String.split_on_char ',' "a,b,c");    (* abc *)
  print_newline ();
  print_endline (String.sub lang 1 3);                          (* cam *)
  Printf.printf "%c %b\n" lang.[0] (String.starts_with ~prefix:"oc" lang);  (* o true *)
  print_endline (String.trim "  hi  " ^ "!");                    (* hi! *)
  let s = Printf.sprintf "%.2f|%5d|%s" 3.14159 42 "ok" in
  print_endline s;                                               (* 3.14|   42|ok *)
  Printf.printf "%d\n" (String.length "日本語")                  (* 9（バイト数） *)
```

### 関数

関数も `let` で定義します。引数は空白で区切り、呼び出しも `add 1 2` と書きます。引数の一部だけを渡すと、残りを待つ関数になります（部分適用）。`~` でラベル付き引数、`?` で省略可能な引数を作れます。

```ocaml
let add x y = x + y

let square x = x * x

let greet ?(greeting = "こんにちは") ~name () =
  Printf.sprintf "%s、%sさん" greeting name

let rec factorial n = if n = 0 then 1 else n * factorial (n - 1)   (* 再帰には rec *)

let () =
  Printf.printf "%d\n" (add 1 2);                     (* 3 *)
  let add10 = add 10 in                               (* 部分適用 *)
  Printf.printf "%d\n" (add10 5);                     (* 15 *)
  print_endline (greet ~name:"Ann" ());               (* こんにちは、Annさん *)
  print_endline (greet ~greeting:"やあ" ~name:"Bob" ());  (* やあ、Bobさん *)
  Printf.printf "%d\n" (factorial 10);                (* 3628800 *)
  Printf.printf "%d\n" ((fun x -> x * 2) 21);         (* 42（無名関数） *)
  [ 1; 2; 3 ]
  |> List.map square                                  (* |> で左の値を右の関数に渡す *)
  |> List.fold_left ( + ) 0
  |> Printf.printf "%d\n";                            (* 14 *)
  print_endline @@ string_of_int @@ add 2 3           (* 5（@@ は右から適用。括弧の代わり） *)
```

`( + )` のように演算子を括弧で囲むと、普通の関数として渡せます。

### パターンマッチ

`match ... with` で値の形ごとに分岐します。場合分けに漏れがあるとコンパイラが警告してくれます。

```ocaml
let classify n =
  match n with
  | 0 -> "ゼロ"
  | n when n < 0 -> "負の数"          (* when でガード *)
  | n when n mod 2 = 0 -> "正の偶数"
  | _ -> "正の奇数"                   (* _ はその他すべて *)

let describe = function             (* function は「引数を 1 つ取って match する」短縮形 *)
  | [] -> "空"
  | [ x ] -> Printf.sprintf "1 つだけ: %d" x
  | x :: rest -> Printf.sprintf "先頭 %d、残り %d 個" x (List.length rest)

let () =
  print_endline (classify (-5));          (* 負の数 *)
  print_endline (classify 8);             (* 正の偶数 *)
  print_endline (describe []);            (* 空 *)
  print_endline (describe [ 1; 2; 3 ]);   (* 先頭 1、残り 2 個 *)
  let q, r = (17 / 5, 17 mod 5) in        (* タプルを分解 *)
  Printf.printf "%d %d\n" q r;            (* 3 2 *)
  let grade score = if score >= 80 then "A" else if score >= 60 then "B" else "C" in
  print_endline (grade 72)                (* B *)
```

### リストと配列

リストは `[1; 2; 3]` のように `;` で区切ります（`,` で区切るとタプル 1 つのリストになるので注意）。先頭への追加は `::`、連結は `@` です。添字で高速にアクセスしたいときは配列（`[| ... |]`）を使います。

```ocaml
let show l = print_endline ("[" ^ String.concat "; " (List.map string_of_int l) ^ "]")

let () =
  let nums = [ 5; 3; 8; 1; 4 ] in
  show (List.map (fun x -> x * 10) nums);          (* [50; 30; 80; 10; 40] *)
  show (List.filter (fun x -> x > 3) nums);        (* [5; 8; 4] *)
  Printf.printf "%d\n" (List.fold_left ( + ) 0 nums);  (* 21 *)
  show (List.sort compare nums);                   (* [1; 3; 4; 5; 8] *)
  show (0 :: nums);                                (* [0; 5; 3; 8; 1; 4] *)
  show ([ 1; 2 ] @ [ 3 ]);                         (* [1; 2; 3] *)
  show (List.init 5 (fun i -> i * i));             (* [0; 1; 4; 9; 16] *)
  Printf.printf "%b %d\n" (List.mem 8 nums) (List.nth nums 2);  (* true 8 *)
  (match List.find_opt (fun x -> x > 5) nums with
   | Some x -> Printf.printf "見つかった: %d\n" x  (* 見つかった: 8 *)
   | None -> print_endline "なし");
  List.iteri (fun i s -> Printf.printf "%d:%s " i s) [ "a"; "b" ];  (* 0:a 1:b *)
  print_newline ();

  let arr = [| 10; 20; 30 |] in
  arr.(1) <- 99;                                   (* 配列は書き換えられる *)
  Printf.printf "%d %d\n" arr.(1) (Array.length arr)   (* 99 3 *)
```

### バリアントとレコード

`type` で独自の型を定義します。`|` で複数の形を並べた型を**バリアント**、名前付きのフィールドを持つ型を**レコード**と呼びます。

```ocaml
type shape =
  | Rect of float * float
  | Circle of float

let area = function
  | Rect (w, h) -> w *. h
  | Circle r -> Float.pi *. r *. r

type user = { name : string; age : int; admin : bool }

type 'a tree = Leaf | Node of 'a tree * 'a * 'a tree   (* 型引数 'a を持つ再帰的な型 *)

let rec insert x = function
  | Leaf -> Node (Leaf, x, Leaf)
  | Node (l, v, r) as t ->
      if x < v then Node (insert x l, v, r)
      else if x > v then Node (l, v, insert x r)
      else t

let rec to_list = function
  | Leaf -> []
  | Node (l, v, r) -> to_list l @ [ v ] @ to_list r

let () =
  List.iter (fun s -> Printf.printf "%.2f\n" (area s)) [ Rect (3., 4.); Circle 1. ];
  (* 12.00 / 3.14 *)
  let ann = { name = "Ann"; age = 20; admin = false } in
  let promoted = { ann with admin = true } in         (* 一部だけ変えた新しいレコード *)
  Printf.printf "%s %d %b %b\n" ann.name ann.age ann.admin promoted.admin;
  (* Ann 20 false true *)
  let t = List.fold_left (fun t x -> insert x t) Leaf [ 5; 2; 8; 1 ] in
  print_endline (String.concat " " (List.map string_of_int (to_list t)))   (* 1 2 5 8 *)
```

### option と result

`null` の代わりに、「無いかもしれない値」は `option`（`Some x` / `None`）、「失敗するかもしれない処理」は `result`（`Ok x` / `Error e`）で表します。

```ocaml
let safe_div a b = if b = 0 then None else Some (a / b)

let parse_age text =
  match int_of_string_opt text with
  | None -> Error ("数値ではありません: " ^ text)
  | Some age when age < 0 -> Error "負の年齢です"
  | Some age -> Ok age

let check_adult age = if age >= 18 then Ok age else Error "18 歳未満です"

let signup text =
  let ( let* ) = Result.bind in        (* let* で「成功したら次へ」をつなぐ *)
  let* age = parse_age text in
  let* age = check_adult age in
  Ok (Printf.sprintf "%d 歳で登録" age)

let print_result = function
  | Ok s -> print_endline ("OK: " ^ s)
  | Error e -> print_endline ("NG: " ^ e)

let () =
  (match safe_div 10 0 with
   | Some v -> Printf.printf "%d\n" v
   | None -> print_endline "0 では割れません");        (* 0 では割れません *)
  Printf.printf "%d\n" (Option.value (safe_div 1 0) ~default:0);  (* 0 *)
  Printf.printf "%d\n" (Option.value ~default:0 (Option.map succ (Some 41)));  (* 42 *)
  print_result (signup "20");                          (* OK: 20 歳で登録 *)
  print_result (signup "abc");                         (* NG: 数値ではありません: abc *)
  print_result (signup "15")                           (* NG: 18 歳未満です *)
```

標準ライブラリの関数は、例外を投げる版（`int_of_string`）と `option` を返す版（`int_of_string_opt`）がそろっていることが多いです。

### 例外

例外は `exception` で定義し、`raise` で投げ、`try ... with` で捕まえます。OCaml の例外は軽量で、探索の打ち切りなどにも使われます。

```ocaml
exception Invalid_port of int

let check_port p = if p <= 0 || p >= 65536 then raise (Invalid_port p) else p

let () =
  (try ignore (check_port 70000) with
   | Invalid_port p -> Printf.printf "不正なポート: %d\n" p);    (* 不正なポート: 70000 *)
  (try ignore (int_of_string "abc") with
   | Failure msg -> Printf.printf "失敗: %s\n" msg);            (* 失敗: int_of_string *)
  (try ignore (List.find (fun x -> x > 10) [ 1; 2 ]) with
   | Not_found -> print_endline "見つかりません");             (* 見つかりません *)
  let result =
    Fun.protect
      ~finally:(fun () -> print_endline "後片付け")             (* 例外があってもなくても実行 *)
      (fun () -> 1 + 1)
  in
  Printf.printf "%d\n" result;                                  (* 2 *)
  match check_port 8080 with                                    (* match でも例外を受けられる *)
  | p -> Printf.printf "OK %d\n" p                             (* OK 8080 *)
  | exception Invalid_port _ -> print_endline "NG"
```

### ループと書き換え可能な値

関数型のスタイルでは再帰を使いますが、OCaml には `for` / `while` ループや、書き換えられる参照（`ref`）もあり、必要に応じて手続き的にも書けます。

```ocaml
let rec sum_to n acc = if n = 0 then acc else sum_to (n - 1) (acc + n)   (* 末尾再帰 *)

let () =
  Printf.printf "%d\n" (sum_to 1_000_000 0);   (* 500000500000（深い再帰でもスタックを使わない） *)
  for i = 1 to 3 do
    Printf.printf "%d 回目 " i
  done;
  print_newline ();                            (* 1 回目 2 回目 3 回目 *)
  let total = ref 0 in                         (* 書き換えられる参照 *)
  for i = 1 to 10 do
    total := !total + i                        (* := で書き換え、! で読む *)
  done;
  Printf.printf "%d\n" !total;                 (* 55 *)
  let n = ref 1 in
  while !n < 1000 do
    n := !n * 2
  done;
  Printf.printf "%d\n" !n                      (* 1024 *)
```

レコードのフィールドに `mutable` を付けると、そのフィールドだけ書き換えられるようになります（例: `type counter = { mutable count : int }`）。

### モジュールとファンクター

ファイル 1 つが 1 つのモジュールになり、`cart.ml` は `Cart` として使えます。ファイルの中でも `module ... = struct ... end` でモジュールを作れ、シグネチャ（`sig ... end`）で公開する部分を決めます。モジュールを受け取ってモジュールを作る関数を**ファンクター**と呼びます。

```ocaml
module type CART = sig
  type t                       (* 中身を隠した型 *)
  val empty : t
  val add : int -> t -> t
  val total : t -> int
end

module Cart : CART = struct
  type t = int list
  let empty = []
  let add price items = price :: items
  let with_tax p = p * 110 / 100           (* シグネチャに無いので外から見えない *)
  let total items = with_tax (List.fold_left ( + ) 0 items)
end

module StringMap = Map.Make (String)       (* ファンクターで「文字列キーの Map」を作る *)

let () =
  let c = Cart.(empty |> add 1000 |> add 500) in   (* Cart.( ... ) の中では Cart. を省ける *)
  Printf.printf "%d\n" (Cart.total c);             (* 1650 *)
  let ages = StringMap.(empty |> add "Ann" 20 |> add "Bob" 30) in
  StringMap.iter (fun k v -> Printf.printf "%s=%d " k v) ages;   (* Ann=20 Bob=30 *)
  print_newline ();
  Printf.printf "%b\n" (StringMap.mem "Cid" ages)  (* false *)
```

OCaml 5.5 からは、関数がモジュールを明示的な引数として受け取り、その型で戻り値の型を決められる「モジュール依存関数（modular explicits）」も使えます。

### 並列処理（Domain）

OCaml 5 から、`Domain` で複数の CPU コアを使った並列処理ができます。`Domain.spawn` で処理を別のコアで始め、`Domain.join` で結果を受け取ります。

```ocaml
let rec fib n = if n < 2 then n else fib (n - 1) + fib (n - 2)

let () =
  let d1 = Domain.spawn (fun () -> fib 30) in   (* 別のコアで計算 *)
  let d2 = Domain.spawn (fun () -> fib 31) in
  let a = Domain.join d1 and b = Domain.join d2 in
  Printf.printf "%d %d\n" a b;                    (* 832040 1346269 *)
  let counter = Atomic.make 0 in                  (* 複数のドメインから安全に更新できる値 *)
  let workers = List.init 4 (fun _ -> Domain.spawn (fun () ->
    for _ = 1 to 1000 do Atomic.incr counter done)) in
  List.iter Domain.join workers;
  Printf.printf "%d\n" (Atomic.get counter)       (* 4000 *)
```

ドメインは OS のスレッドに対応する重めの単位なので、コア数程度にとどめます。大量の軽い並行処理には、OCaml 5 のエフェクトハンドラーを使ったライブラリ（Eio など）を使います。

### dune のプロジェクト構成

実際のアプリは dune でビルドします。`dune init project my_app` で作られる構成は次のとおりで、ディレクトリごとの `dune` ファイルに「何を作るか」を書きます（コマンドはこのページのチートシートを参照）。

```text
my_app/
├── dune-project
├── bin/
│   ├── dune        # 実行ファイルの定義
│   └── main.ml
├── lib/
│   ├── dune        # ライブラリの定義
│   └── cart.ml
└── test/
    └── dune
```

```lisp
; bin/dune（S 式で書く。; から行末はコメント）
(executable
 (public_name my_app)
 (name main)
 (libraries my_app yojson))   ; 自分のライブラリと外部ライブラリ
```

`lib/cart.ml` の関数は、`bin/main.ml` から `My_app.Cart.total` のように「ライブラリ名.モジュール名」で呼び出せます。

### よく使う標準ライブラリ

```ocaml
let () =
  let tbl = Hashtbl.create 16 in                        (* 書き換え可能なハッシュ表 *)
  List.iter (fun w ->
    let n = Option.value (Hashtbl.find_opt tbl w) ~default:0 in
    Hashtbl.replace tbl w (n + 1)) [ "a"; "b"; "a"; "c"; "a" ];
  Printf.printf "a=%d\n" (Hashtbl.find tbl "a");        (* a=3 *)

  let buf = Buffer.create 16 in                         (* 文字列を効率よく組み立てる *)
  List.iter (fun s -> Buffer.add_string buf s; Buffer.add_char buf ',') [ "x"; "y" ];
  print_endline (Buffer.contents buf);                  (* x,y, *)

  let path = Filename.concat (Filename.get_temp_dir_name ()) "note.txt" in
  Out_channel.with_open_text path (fun oc ->
    Out_channel.output_string oc "1 行目\n2 行目\n");
  let lines = In_channel.with_open_text path In_channel.input_lines in
  Printf.printf "%d 行\n" (List.length lines);          (* 2 行 *)

  let words = String.split_on_char ' ' "banana apple cherry" in
  print_endline (String.concat "," (List.sort String.compare words));  (* apple,banana,cherry *)
  Printf.printf "%s\n" (Seq.ints 1 |> Seq.take 5 |> Seq.map string_of_int
                        |> List.of_seq |> String.concat " ");  (* 1 2 3 4 5 *)
  Printf.printf "%b\n" (Sys.file_exists path)           (* true *)
```

正規表現や JSON、HTTP などは標準ライブラリに入っていないため、opam で `re`・`yojson`・`cohttp` などのライブラリを入れて使います。

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `top_words : int -> string -> (string * int) list` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```ocaml
let top_words n text =
  let cleaned =
    String.map
      (fun c -> match Char.lowercase_ascii c with ('a' .. 'z' | '\'') as c -> c | _ -> ' ')
      text
  in
  let counts = Hashtbl.create 16 in
  String.split_on_char ' ' cleaned
  |> List.filter (fun w -> w <> "")
  |> List.iter (fun w ->
         Hashtbl.replace counts w (1 + Option.value (Hashtbl.find_opt counts w) ~default:0));
  Hashtbl.to_seq counts |> List.of_seq
  |> List.sort (fun (w1, c1) (w2, c2) -> compare (-c1, w1) (-c2, w2))   (* 多い順、同数なら辞書順 *)
  |> List.filteri (fun i _ -> i < n)

let () =
  top_words 3 "The cat and the hat. The END and the start"
  |> List.iter (fun (w, c) -> Printf.printf "%s=%d " w c);
  print_newline ()
(* the=4 and=2 cat=1 *)
```

</details>
