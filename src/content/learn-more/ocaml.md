---
can:
  - { text: 検索条件や設定の書式など、自分の小さな言語を文法から作れる, see: Menhir で検索条件の文法を作る }
  - { text: ソースコードを構文木として読み、危ない書き方を見つける検査ツールを作れる, see: 危ない関数の使用箇所を調べる lint }
  - { text: 100 万通りの試算を、CPU のコアに分けて並列に進められる, see: 積立の 20 年後を並列に試算する }
  - { text: 処理を途中で止めて再開する仕組みを、ライブラリなしで自作できる, see: エフェクトで処理を止めて再開する }
  - { text: JSON の形を型で決めた Web API を作れる, see: Dream 2 で型付きの JSON API を作る }
checked: OCaml 5.5.2（Linux）、dune 3.25、Menhir 20231231 と 20260209、Dream 2.0.0、ppx_deriving_yojson 3.10 で実行
note: 実装例の前までのコードは、sample.ml のようなファイルに保存し、ocaml sample.ml で実行します。
---

## この言語ならではの書き方

### 宣言せずに使う多相バリアント

> 関数ごとに違うエラーを型の宣言なしで返し、つないだときに自動で合わせる。

```ocaml
let find_port env =
  match List.assoc_opt "PORT" env with
  | None -> Error (`Missing "PORT")
  | Some text -> Option.to_result ~none:(`Not_a_number text) (int_of_string_opt text)

let check n = if n < 1024 then Error (`Reserved n) else Ok n

let port env = Result.bind (find_port env) check

let explain = function
  | `Missing key -> key ^ " がない"
  | `Not_a_number text -> text ^ " は数値ではない"
  | `Reserved n -> Printf.sprintf "%d 番は予約済み" n

let () =
  List.iter
    (fun env ->
      match port env with
      | Ok n -> Printf.printf "%d 番で起動\n" n
      | Error e -> print_endline (explain e))
    [ [ ("PORT", "8080") ]; []; [ ("PORT", "http") ]; [ ("PORT", "80") ] ]
(* 8080 番で起動
   PORT がない
   http は数値ではない
   80 番は予約済み *)
```

バッククォートで始まる `` `Missing `` は、`type` で宣言しなくても使えるバリアントです。`find_port` と `check` はそれぞれ自分のエラーだけを返していますが、`Result.bind` でつなぐと、コンパイラが 2 つを合わせます。`ocamlc -i sample.ml` で見ると、`port` の型は次のとおりです。

```text
val port :
  (string * string) list ->
  (int, [> `Missing of string | `Not_a_number of string | `Reserved of int ])
  result
```

`[>` は「少なくともこれだけある」という意味です。`explain` から `` `Reserved `` の行を消すと、`` The second variant type does not allow tag(s) `Reserved `` というエラーになり、処理の漏れに気づけます。

弱点は打ち間違いです。`` Error (`Mising "PORT") `` と書いても、その行は新しいタグとして通り、離れた `explain e` の行でエラーになります。1 つのモジュールの中心になるデータには普通のバリアントを使い、多相バリアントはモジュールをまたぐエラーや選択肢に使います。

### 引数の型を決める書式文字列

> `%d` に文字列を渡す間違いを実行前に見つけ、自作の型も `%a` で差し込む。

```ocaml
type money = { yen : int; tax : bool }

let pp_money ppf m =
  Format.fprintf ppf "%d円%s" m.yen (if m.tax then "（税込）" else "")

let log fmt = Format.kasprintf (fun line -> print_endline ("[注文] " ^ line)) fmt

let () =
  let row = Printf.sprintf "%-6s|%5d" in          (* 文字列と整数を待つ関数になる *)
  List.iter print_endline [ row "book" 1200; row "pen" 80 ];
  log "%d 件、合計 %a" 2 pp_money { yen = 1280; tax = true };
  log "終わり";
  Scanf.sscanf "2026-04-01 GET /users" "%d-%d-%d %s %s" (fun _ month day meth path ->
      Printf.printf "%d/%d %s %s\n" month day meth path)
(* book  | 1200
   pen   |   80
   [注文] 2 件、合計 1280円（税込）
   [注文] 終わり
   4/1 GET /users *)
```

`Printf.sprintf` に書式を渡すと、コンパイラが `%s` や `%d` を読み取り、必要な引数の数と型が決まります。`Printf.printf "%d 件" "3"` は、`This constant has type string but an expression was expected of type int` となって実行されません。`%a` は引数を 2 つ取り、1 つ目の関数で 2 つ目の値を書き出します。`kasprintf` は組み立てた文字列を自分の関数に渡すので、`log` のような関数を引数の数を気にせず作れます。

この検査は、書式がコードの中に直接書いてあるから成り立ちます。`let t = "%d 件"` と普通の文字列にしてから `Printf.printf t 3` に渡すと、`The value t has type string but an expression was expected of type ('a -> 'b, out_channel, unit) format = …` というエラーになります。翻訳ファイルなどから読んだ文字列は、`Scanf.format_from_string text "%s%d"` で、期待する形と照らし合わせてから使います。

### let+ と and+ で入力をまとめて調べる

> フォームの不備を最初の 1 つで止めず、直す欄を全部集めて返す。

```ocaml
module Form = struct
  let ( let+ ) r f = Result.map f r
  let ( and+ ) a b =
    match (a, b) with
    | Ok x, Ok y -> Ok (x, y)
    | Error e1, Error e2 -> Error (e1 @ e2)            (* 両方の失敗を残す *)
    | Error e, Ok _ | Ok _, Error e -> Error e

  let field name parse form =
    Option.bind (List.assoc_opt name form) parse |> Option.to_result ~none:[ name ]
end

type booking = { guest : string; nights : int; smoking : bool }

let read form =
  let open Form in
  let+ guest = field "guest" (fun s -> if s = "" then None else Some s) form
  and+ nights = field "nights" int_of_string_opt form
  and+ smoking = field "smoking" bool_of_string_opt form in
  { guest; nights; smoking }

let show form =
  match read form with
  | Ok b -> Printf.printf "%s 様 %d 泊\n" b.guest b.nights
  | Error names -> Printf.printf "直す欄: %s\n" (String.concat ", " names)

let () =
  show [ ("guest", "Ann"); ("nights", "2"); ("smoking", "false") ];
  show [ ("guest", ""); ("nights", "二"); ("smoking", "false") ]
(* Ann 様 2 泊
   直す欄: guest, nights *)
```

`let+` や `and+` は組み込みの構文ではなく、`( let+ )` という名前の関数です。`let+ x = r in 式` は `( let+ ) r (fun x -> 式)` に、`and+` は両側の値を 1 つの組にする呼び出しに置き換わります。`let open Form in` を書いた範囲だけで、この意味になります。

`Result.bind` を使う `let*` では、前の結果を受け取ってから次の処理が決まるので、最初の失敗で止まります。`and+` でつないだ部分は互いの結果を使えないかわりに、全部を調べられます。前の値が要る確認には `let*`、独立した項目には `and+` と使い分けます。

### 自分で書くファンクターと with type

> 比べ方の違うキーごとに、集計用のモジュールを作り分ける。

```ocaml
module type KEY = sig
  type t
  val compare : t -> t -> int
end

module type COUNTER = sig
  type key
  type t
  val empty : t
  val add : key -> t -> t
  val top : t -> (key * int) list
end

module Counter (K : KEY) : COUNTER with type key = K.t = struct
  module M = Map.Make (K)
  type key = K.t
  type t = int M.t
  let empty = M.empty
  let add k = M.update k (fun n -> Some (1 + Option.value n ~default:0))
  let top t = List.sort (fun (_, a) (_, b) -> compare b a) (M.bindings t)
end

module Word = struct
  type t = string
  let compare a b = compare (String.lowercase_ascii a) (String.lowercase_ascii b)
end
module Words = Counter (Word)                  (* 大文字と小文字を区別しない *)
module Paths = Counter (String)                (* 区別する *)

let () =
  let show l = List.iter (fun (k, n) -> Printf.printf "%s=%d " k n) l; print_newline () in
  let input = [ "Get"; "GET"; "put"; "get" ] in
  show (Words.top (List.fold_right Words.add input Words.empty));
  show (Paths.top (List.fold_right Paths.add input Paths.empty))
(* Get=3 put=1
   GET=1 Get=1 get=1 put=1 *)
```

`Counter` は、型 `t` と比べ方の組を受け取り、それ専用の集計モジュールを返します。`Words.t` と `Paths.t` は別の型になるので、比べ方の違う集計を混ぜるとコンパイルで止まります。

`COUNTER` の `type key` は中身を隠した型です。`with type key = K.t` を書かないと、`key` が `string` だという情報まで隠れてしまいます。`Words.add "Get"` は次のエラーになり、値を 1 つも足せません。

```text
Error: This constant has type string but an expression was expected of type
         Words.key = Counter(Word).key
```

比べ方を関数の引数で渡す方法と違い、`add` と `top` で別の比べ方を渡してしまう間違いが起きません。

## 一歩進んだ記法

### エフェクトで処理を止めて再開する

> `async` のような目印を付けずに、関数を途中で止めて別の処理と交互に進める。

`effect` を使った書き方は、OCaml 5.3 以降で動きます。

```ocaml
type _ Effect.t += Yield : unit Effect.t

let run tasks =
  let ready = Queue.create () in
  let next () = if not (Queue.is_empty ready) then (Queue.pop ready) () in
  let start task =
    match task () with
    | () -> next ()
    | effect Yield, k ->                                (* k は「止まった所の続き」 *)
        Queue.push (fun () -> Effect.Deep.continue k ()) ready;
        next ()
  in
  List.iter (fun task -> Queue.push (fun () -> start task) ready) tasks;
  next ()

let download name parts () =
  for i = 1 to parts do
    Printf.printf "%s %d/%d\n" name i parts;
    Effect.perform Yield                                (* 順番を譲る *)
  done

let () = run [ download "a.zip" 3; download "b.zip" 1; download "c.zip" 2 ]
(* a.zip 1/3
   b.zip 1/1
   c.zip 1/2
   a.zip 2/3
   c.zip 2/2
   a.zip 3/3 *)
```

`Effect.perform` は例外を投げるのに似ていますが、受け取った側に「続き」が渡ります。`run` はその続きを列に並べ、順番が来たら `continue` で再開します。`download` は普通の `for` 文のままで、呼び出しの途中のどの深さからでも止まれます。待ち時間のある処理を並べて進める Eio も、この仕組みで作られています。

どのエフェクトを起こすかは、関数の型に出ません。受け取る側がないまま `download "a.zip" 1 ()` を呼ぶと、コンパイルは通り、実行中に `Exception: Stdlib.Effect.Unhandled(Yield)` で止まります。また、1 つの続きを再開できるのは 1 回だけで、2 回目は `Continuation_already_resumed` になります。

### GADT で戻り値の型を引数ごとに変える

> 設定を読む 1 つの関数から、ポートなら整数、ホスト名なら文字列を直接受け取る。

```ocaml
type _ key =
  | Port : int key
  | Host : string key
  | Origins : string list key

let name : type a. a key -> string = function
  | Port -> "PORT"
  | Host -> "HOST"
  | Origins -> "ORIGINS"

let parse : type a. a key -> string -> a =
 fun key text ->
  match key with
  | Port -> int_of_string text                         (* この枝では a = int *)
  | Host -> text                                       (* この枝では a = string *)
  | Origins -> String.split_on_char ',' text

let get env key = parse key (List.assoc (name key) env)

type any = Any : 'a key -> any                         (* 型の違うキーを包む *)

let () =
  let env = [ ("PORT", "8080"); ("HOST", "localhost"); ("ORIGINS", "a.com,b.com") ] in
  Printf.printf "%s:%d\n" (get env Host) (get env Port + 1);          (* localhost:8081 *)
  Printf.printf "%d 件\n" (List.length (get env Origins));            (* 2 件 *)
  List.iter (fun (Any key) -> print_string (name key ^ " ")) [ Any Port; Any Host ]
  (* PORT HOST *)
```

普通のバリアントでは、どのケースも同じ型になります。`Port : int key` のようにケースごとに型を書くと、`match` の枝の中で「いまの `a` は `int`」とコンパイラが分かるようになります。そのため `get env Port + 1` は、変換も `option` の確認もなしに整数の足し算として通ります。

`type a.` は「枝ごとに `a` が変わる」という宣言で、省けません。注釈を付けずに書くと、最初の枝で `int` に決まり、2 つ目の枝が `This pattern matches values of type string key but a pattern was expected which matches values of type int key` になります。型の違うキーは 1 つのリストに入らないので、並べたいときは `Any` のような型で包みます。

### モジュールを実行時に選んで渡す

> ファイルの拡張子を見て、使う読み取り部品をモジュールごと切り替える。

```ocaml
module type FORMAT = sig
  type t
  val parse : string -> t
  val columns : t -> string list
end

module Csv = struct
  type t = string list
  let parse = String.split_on_char ','
  let columns row = row
end

module Query = struct
  type t = (string * string) list
  let parse line = List.map (fun s -> Scanf.sscanf s "%s@=%s" (fun k v -> (k, v)))
      (String.split_on_char '&' line)
  let columns = List.map fst
end

let formats = [ (".csv", (module Csv : FORMAT)); (".query", (module Query)) ]

let columns_of file line =
  let (module F) = List.assoc (Filename.extension file) formats in
  F.columns (F.parse line)

let () =
  print_endline (String.concat " " (columns_of "a.csv" "id,name"));          (* id name *)
  print_endline (String.concat " " (columns_of "b.query" "page=2&tag=web"))  (* page tag *)
```

`(module Csv : FORMAT)` と書くと、モジュールがリストに入れられる値になります。`let (module F) = …` で取り出せば、また普通のモジュールとして使えます。ファンクターが使うモジュールをコンパイル時に決めるのに対し、こちらは実行中に決まる場合に使います。

取り出した `F.t` の中身は、外からは分かりません。`columns_of` が `F.parse line` をそのまま返すと、`F.t` が外へ出ることになり、コンパイルエラーです。OCaml 5.5 からは、モジュールを引数に書けば、その型を戻り値に使えます。

```ocaml
module type FORMAT = sig type t val parse : string -> t end
module Csv = struct type t = string list let parse = String.split_on_char ',' end

let read (module F : FORMAT) line : F.t = F.parse line
(* 型は (module F : FORMAT) -> string -> F.t *)

let () = print_int (List.length (read (module Csv) "id,name,age"))  (* 3 *)
```

## 小さな実装例

### 危ない関数の使用箇所を調べる lint

> コンパイラが使う構文解析の部品を借りて、自分たちの規則でコードを検査する。

空のリストで例外になる `List.hd` などの使用と、`try … with _` を探して、場所を一覧にするコマンドです。`lint.ml` として保存します。

```ocaml
open Parsetree

let risky = [ "List.hd"; "Option.get"; "Hashtbl.find"; "Obj.magic"; "failwith" ]
let found = ref 0

let report (loc : Location.t) text =
  incr found;
  let p = loc.loc_start in
  Printf.printf "%s:%d:%d %s\n" p.pos_fname p.pos_lnum (p.pos_cnum - p.pos_bol + 1) text

let check_expr (self : Ast_iterator.iterator) e =
  (match e.pexp_desc with
   | Pexp_ident { txt; loc } ->
       let name = String.concat "." (Longident.flatten txt) in
       if List.mem name risky then report loc (name ^ " を使っている")
   | Pexp_try (_, [ { pc_lhs = { ppat_desc = Ppat_any; ppat_loc; _ }; _ } ]) ->
       report ppat_loc "すべての例外を捨てている"
   | _ -> ());
  Ast_iterator.default_iterator.expr self e             (* 内側の式へ進む *)

let () =
  let iterator = { Ast_iterator.default_iterator with expr = check_expr } in
  for i = 1 to Array.length Sys.argv - 1 do
    let ast = Pparse.parse_implementation ~tool_name:"lint" Sys.argv.(i) in
    iterator.structure iterator ast
  done;
  exit (if !found = 0 then 0 else 1)
```

次の `cart.ml` を調べます。

```ocaml
(* List.hd はコメントの中なら数えない *)
let cheapest prices = List.hd (List.sort compare prices)
let load path = try In_channel.(with_open_text path input_all) with _ -> ""
let label = "Option.get"
let port env = env |> List.assoc_opt "PORT" |> Option.get
```

```sh
ocamlc -I +compiler-libs ocamlcommon.cma lint.ml -o lint
./lint cart.ml
```

```text
cart.ml:2:23 List.hd を使っている
cart.ml:3:69 すべての例外を捨てている
cart.ml:5:48 Option.get を使っている
```

`compiler-libs` は OCaml に同梱されている、コンパイラ自身の部品です。文字列検索と違い、コメントや文字列の中の `Option.get` は数えません。`Pexp_try` の行は、「`with` の枝が 1 つだけで、その左側が `_`」という木の形を、そのままパターンに書いたものです。見つかれば終了コードが 1 になるので、CI で止められます。

木の型はコンパイラの版ごとに少しずつ変わります。何年も使う道具や、コードを書き換える道具には、版の違いを吸収する ppxlib を使います。

### 積立の 20 年後を並列に試算する

> 100 万通りの値動きを計算して、結果の幅と元本割れの割合を出す。

毎年 36 万円を 20 年積み立て、年平均 5%、ばらつき 15% で増減すると仮定したときの結果を調べるプログラムです。`plan.ml` として保存します。

```ocaml
let trials = 1_000_000 and chunks = 64
let years = 20 and yearly = 36.0 and mean = 0.05 and sd = 0.15

let normal rng =                                        (* 正規分布に従う乱数 *)
  let u = 1.0 -. Random.State.float rng 1.0 in
  sqrt (-2.0 *. log u) *. cos (2.0 *. Float.pi *. Random.State.float rng 1.0)

let final_value rng =
  let value = ref 0.0 in
  for _ = 1 to years do
    value := (!value +. yearly) *. exp (mean -. (sd *. sd /. 2.0) +. (sd *. normal rng))
  done;
  !value

let run workers =
  let results = Array.make trials 0.0 in
  let size = trials / chunks and next = Atomic.make 0 in
  let rec work () =
    let c = Atomic.fetch_and_add next 1 in              (* 次の区切りを 1 つ取る *)
    if c < chunks then begin
      let rng = Random.State.make [| 2026; c |] in      (* 乱数は区切りごとに作る *)
      for i = c * size to ((c + 1) * size) - 1 do results.(i) <- final_value rng done;
      work ()
    end
  in
  let others = List.init (workers - 1) (fun _ -> Domain.spawn work) in
  work (); List.iter Domain.join others; results

let () =
  let r = run (int_of_string Sys.argv.(1)) in
  Array.sort Float.compare r;
  List.iter (fun p -> Printf.printf "下から %2d%%: %4.0f 万円\n" p r.(trials * p / 100))
    [ 5; 50; 95 ];
  let paid = yearly *. float years in
  let loss = Array.fold_left (fun n v -> if v < paid then n + 1 else n) 0 r in
  Printf.printf "元本 %.0f 万円を割る: %.1f%%\n" paid (100. *. float loss /. float trials)
```

```sh
ocamlopt plan.ml -o plan
./plan 4                  # 数字は、使うドメイン（並列に動く単位）の数
```

```text
下から  5%:  573 万円
下から 50%: 1135 万円
下から 95%: 2415 万円
元本 720 万円を割る: 14.2%
```

`Domain.spawn` で増やしたドメインと、元のドメインが同じ `work` を実行し、64 個の区切りを早い者勝ちで取っていきます。書き込む場所は区切りごとに分かれているので、`results` にロックは要りません。乱数の種を区切りの番号から決めているため、ドメインの数を変えても結果は 1 円も変わりません。`Random.float` を使うと、乱数の列がドメインごとに持たれるので、どの区切りをどのドメインが取ったかで結果が変わります。

ドメインを 4 倍にしても、速さは 4 倍になりません。OCaml では、短命な値を片付けるたびに、全部のドメインが一度そろって止まるためです。4 コアの環境で測ると、4 ドメインのほうが速い回もありましたが、ほかの処理でコアが埋まっていると 1 ドメインより遅くなりました。ドメインは、空いているコアの数までにします。

## ライブラリと組み合わせる

### Menhir で検索条件の文法を作る

> `status >= 500 and not path = "/health"` のような自作の条件文で、ログを絞り込む。

```sh
opam install dune menhir
```

OCaml に同梱の ocamllex で文字を単語に分け、Menhir で単語の並びを読み取ります。文法は `parser.mly` に書きます。

```ocaml
%token <string> NAME TEXT
%token <int> INT
%token EQ GE AND OR NOT LPAREN RPAREN EOF

%left OR                     /* 下の行ほど強く結びつく */
%left AND
%nonassoc NOT

%start <(string -> string) -> bool> query
%%
query: c = cond; EOF         { c }

cond:
  | k = NAME; EQ; v = TEXT   { fun get -> get k = v }
  | k = NAME; GE; n = INT    { fun get -> int_of_string (get k) >= n }
  | a = cond; AND; b = cond  { fun get -> a get && b get }
  | a = cond; OR; b = cond   { fun get -> a get || b get }
  | NOT; c = cond            { fun get -> not (c get) }
  | LPAREN; c = cond; RPAREN { c }
```

単語の分け方は `lexer.mll` に書きます。複数の規則に合うときは、長く読めるほうが選ばれます。長さが同じなら上の規則が勝つので、`and` や `not` は項目名にならずに予約語になります。

```ocaml
rule token = parse
  | [' ' '\t']+              { token lexbuf }
  | "="                      { Parser.EQ }
  | ">="                     { Parser.GE }
  | "("                      { Parser.LPAREN }
  | ")"                      { Parser.RPAREN }
  | "and"                    { Parser.AND }
  | "or"                     { Parser.OR }
  | "not"                    { Parser.NOT }
  | ['0'-'9']+ as n          { Parser.INT (int_of_string n) }
  | '"' ([^ '"']* as s) '"'  { Parser.TEXT s }
  | ['a'-'z']+ as s          { Parser.NAME s }
  | eof                      { Parser.EOF }
  | _                        { raise Parser.Error }
```

`main.ml` では、できた関数を 1 行ずつのログに当てます。

```ocaml
let logs =
  [ [ ("path", "/users"); ("status", "200"); ("ms", "900") ];
    [ ("path", "/login"); ("status", "500"); ("ms", "40") ];
    [ ("path", "/health"); ("status", "503"); ("ms", "5") ] ]

let () =
  let input = Lexing.from_string Sys.argv.(1) in
  match Parser.query Lexer.token input with
  | matches ->
      List.filter (fun row -> matches (fun key -> List.assoc key row)) logs
      |> List.iter (fun row -> print_endline (List.assoc "path" row))
  | exception Parser.Error ->
      Printf.printf "%d 文字目が文法に合いません\n" (Lexing.lexeme_start input + 1)
```

`dune-project` に `(lang dune 3.20)` と `(using menhir 3.0)` の 2 行を書き、`dune` を次の内容にします。

```lisp
(ocamllex lexer)
(menhir (modules parser))
(executable (name main))
```

```sh
dune exec ./main.exe -- 'status >= 500 and not path = "/health"'        # /login
dune exec ./main.exe -- 'status = "500" and path = "/x" or ms >= 500'   # /users
dune exec ./main.exe -- 'status >= and'                 # 11 文字目が文法に合いません
```

手で書く構文解析では、`and` と `or` の強さごとに関数を分け、呼び出す順番で強さを表します。Menhir では `cond` の規則 1 つで済み、強さは `%left` の行の順番で決まります。`{ }` の中は普通の OCaml で、ここでは条件をそのまま「行を受け取って真偽を返す関数」にしています。条件を表示したり書き換えたりするなら、関数のかわりにバリアントの木を作ります。

`%left` と `%nonassoc` の 3 行を消しても、ビルドは `Warning: 6 shift/reduce conflicts were arbitrarily resolved.` という警告だけで通ります。ただし `or` が先に結びつくようになり、上の 2 つ目の検索は何も返しません。この警告は残さないようにします。

### Dream 2 で型付きの JSON API を作る

> 受け取る JSON の形をレコードの型で決め、合わない本文は項目名を付けて断る。

```sh
opam install dream ppx_deriving_yojson
```

`dune-project` に `(lang dune 3.20)` と書き、`dune` を次の内容にします。

```lisp
(executable
 (name main)
 (libraries dream yojson)
 (preprocess (pps ppx_deriving_yojson)))
```

```ocaml
open Lwt.Syntax

type order = { item : string; qty : int; note : string option [@default None] }
[@@deriving yojson]                       (* order_to_yojson と order_of_yojson を作る *)

let orders = Hashtbl.create 16
let json ?status value = Dream.json ?status (Yojson.Safe.to_string value)
let problem status text = json ~status (`Assoc [ ("error", `String text) ])

let show request =
  let id = int_of_string_opt (Dream.param request "id") in
  match Option.bind id (Hashtbl.find_opt orders) with
  | Some order -> json (order_to_yojson order)
  | None -> problem `Not_Found "見つかりません"

let create request =
  let* body = Dream.body request in
  match order_of_yojson (Yojson.Safe.from_string body) with
  | exception Yojson.Json_error _ -> problem `Bad_Request "JSON ではありません"
  | Error place -> problem `Bad_Request place
  | Ok order ->
      let id = Hashtbl.length orders + 1 in
      Hashtbl.replace orders id order;
      json ~status:`Created (`Assoc [ ("id", `Int id) ])

let () =
  Dream.run ~port:8080
  @@ Dream.logger
  @@ Dream.router [ Dream.get "/orders/:id" show; Dream.post "/orders" create ]
```

`main.ml` に保存し、`dune exec ./main.exe` で起動します。

```sh
curl localhost:8080/orders -d '{"item":"本","qty":2}'     # {"id":1}
curl localhost:8080/orders/1                              # {"item":"本","qty":2}
curl localhost:8080/orders -d '{"item":"本","qty":"2"}'   # {"error":"Main.order.qty"}
curl localhost:8080/orders/9                              # {"error":"見つかりません"}
```

`[@@deriving yojson]` は、コンパイルの前に型の定義を読んで、変換の関数を書き足す ppx という仕組みです。自分で書くと、次のような関数を型ごとに作り、項目が増えるたびに直すことになります。

```ocaml
let order_of_yojson = function
  | `Assoc fields -> (
      match (List.assoc_opt "item" fields, List.assoc_opt "qty" fields) with
      | Some (`String item), Some (`Int qty) -> Ok { item; qty; note = None }
      | _ -> Error "order")
  | _ -> Error "order"
```

Dream の処理は、リクエストを受け取ってレスポンスを返すただの関数です。`Dream.logger` のような共通処理も、関数を受け取って関数を返す関数なので、`@@` で重ねるだけで足せます。

Dream 2 の通信は Lwt というライブラリの上で動き、待ちのある処理の結果は `string Lwt.t` のような型になります。`let*` を `let` と書き間違えると、`The value body has type string Lwt.t but an expression was expected of type string` で止まります。
