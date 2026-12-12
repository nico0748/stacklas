---
intro: Prolog の基本を、SWI-Prolog で手を動かしながら上から順に読めるようにまとめています。「?-」で始まるコードは対話環境（swipl）に入力する問い合わせで、それ以外は .pl ファイルに保存して読み込むプログラムです。
requires: SWI-Prolog 10 以降（最新の安定版は 11.0 系。ISO 規格の範囲のコードはほかの処理系でもほぼ動く）
playground: https://swish.swi-prolog.org/
resources:
  - { label: SWI-Prolog マニュアル, url: https://www.swi-prolog.org/pldoc/doc_for?object=manual }
  - { label: Learn Prolog Now!, url: https://lpn.swi-prolog.org/ }
  - { label: The Power of Prolog, url: https://www.metalevel.at/prolog }
  - { label: SWI-Prolog のライブラリ一覧, url: https://www.swi-prolog.org/pldoc/doc/_SWI_/library/index.html }
---

### はじめの一歩

Prolog では「何が成り立つか」（**事実**と**規則**）をファイルに書き、それに対して**問い合わせ**をすると、処理系が答えを探します。`family.pl` を作ります。

```prolog
% family.pl
parent(tom, bob).        % 事実: tom は bob の親
parent(tom, liz).
parent(bob, ann).
parent(bob, pat).

grandparent(X, Z) :-     % 規則: X が Y の親で、Y が Z の親なら、X は Z の祖父母
    parent(X, Y),
    parent(Y, Z).
```

```sh
swipl family.pl     # 読み込んで対話環境を起動（halt. で終了）
```

```prolog
?- parent(tom, bob).
true.

?- parent(X, ann).         % ann の親は?（大文字で始まる名前は変数）
X = bob.

?- parent(tom, X).         % tom の子は? ; を押すと次の答え
X = bob ;
X = liz.

?- grandparent(tom, Who).
Who = ann ;
Who = pat ;
false.
```

答えが複数あるときは `;` を押すと次の答えを探し、もう無ければ `false.` と表示されます。すべての節（事実・規則・問い合わせ）は `.` で終えます。`:-` は「右側が成り立てば左側が成り立つ」、`,` は「かつ」を意味します。`%` から行末まではコメントです。

### 項と基本の型

Prolog のデータはすべて**項**です。小文字で始まる名前（`tom`）は**アトム**、大文字か `_` で始まる名前は**変数**、`point(1, 2)` のような形は**複合項**です。計算は `is` で行い、`=` は計算ではなく「同じ形にする」（単一化）という意味なので注意します。

```prolog
?- X is 7 / 2, Y is 7 // 2, Z is 7 mod 2.
X = 3.5,
Y = 3,
Z = 1.

?- X is 2 ** 100.
X = 1267650600228229401496703205376.

?- X = 1 + 2.              % 計算されず、+(1, 2) という項のまま
X = 1+2.

?- X is 1 + 2, X =:= 3.    % =:= は数値として等しいか
X = 3.

?- atom(tom), number(3.14), compound(point(1, 2)), var(_).
true.

?- X = "文字列", string(X), string_length(X, N).
X = "文字列",
N = 3.
```

比較の演算子は、数値なら `=:=`（等しい）・`=\=`（等しくない）・`<`・`>=`、項として同じかどうかは `==` / `\==` です。

### 単一化

`=` は両辺が同じ形になるように変数に値を割り当てます（**単一化**）。複合項やリストの中身も、形を合わせるだけで取り出せます。

```prolog
?- point(X, Y) = point(1, 2).
X = 1,
Y = 2.

?- user(Name, 20) = user(ann, Age).
Name = ann,
Age = 20.

?- [First, Second | Rest] = [a, b, c, d].
First = a,
Second = b,
Rest = [c, d].

?- point(1, 2) = point(1, 3).
false.

?- f(X, X) = f(a, Y).       % 同じ変数は同じ値になる
X = Y, Y = a.
```

問い合わせは「成り立つ（`true`）」か「成り立たない（`false`）」のどちらかで、成り立つときは変数に入った値も表示されます。

### 再帰

繰り返しは**再帰**で書きます。「終わりの条件」の節と「1 段小さくした問題を解く」節を並べるのが基本の形です。

```prolog
% recursion.pl
parent(tom, bob).
parent(bob, ann).
parent(ann, jim).

ancestor(X, Y) :- parent(X, Y).               % 親は祖先
ancestor(X, Y) :- parent(X, Z), ancestor(Z, Y).  % 親の祖先も祖先

factorial(0, 1).
factorial(N, F) :-
    N > 0,
    N1 is N - 1,
    factorial(N1, F1),
    F is N * F1.

sum_to(0, Acc, Acc).                         % 蓄積用の引数を使う末尾再帰
sum_to(N, Acc, Sum) :-
    N > 0,
    Acc1 is Acc + N,
    N1 is N - 1,
    sum_to(N1, Acc1, Sum).
```

```prolog
?- ancestor(tom, Who).
Who = bob ;
Who = ann ;
Who = jim ;
false.

?- factorial(20, F).
F = 2432902008176640000 ;
false.

?- sum_to(100, 0, S).
S = 5050 ;
false.
```

最後の `false.` は「`;` で別解を探したが、もう無かった」という意味です。述語は「名前/引数の数」（`factorial/2` など）で区別されます。Prolog の述語には「戻り値」がないので、結果は引数の変数で受け取ります。

### リスト

リストは `[a, b, c]` と書き、`[先頭 | 残り]` の形で分解・構築します。よく使う述語は最初から使えます。

```prolog
?- length([a, b, c], N).
N = 3.

?- append([1, 2], [3], L).
L = [1, 2, 3].

?- append(X, Y, [1, 2]).         % 逆向きにも使える: 分割の仕方をすべて列挙
X = [],
Y = [1, 2] ;
X = [1],
Y = [2] ;
X = [1, 2],
Y = [] ;
false.

?- member(X, [a, b, c]).
X = a ;
X = b ;
X = c.

?- msort([5, 3, 8, 1, 3], L), sort([5, 3, 8, 1, 3], S).   % sort は重複を除く
L = [1, 3, 3, 5, 8],
S = [1, 3, 5, 8].

?- sum_list([5, 3, 8], S), max_list([5, 3, 8], M), nth0(1, [a, b, c], E).
S = 16,
M = 8,
E = b.

?- reverse([1, 2, 3], R), last([1, 2, 3], L).
R = [3, 2, 1],
L = 3.
```

`append` のように、どの引数を入力にしても使える（**双方向**な）述語が多いのが Prolog の特徴です。

### すべての答えを集める

問い合わせの答えが複数あるとき、`findall`・`bagof`・`setof` でリストにまとめられます。`forall` は「すべての答えについて成り立つか」を調べます。

```prolog
% scores.pl
score(ann, math, 80).
score(ann, english, 72).
score(bob, math, 65).
score(bob, english, 90).
```

```prolog
?- findall(N, score(N, math, _), Names).
Names = [ann, bob].

?- findall(S, score(_, _, S), Ss), sum_list(Ss, Total).
Ss = [80, 72, 65, 90],
Total = 307.

?- setof(Subject-S, score(ann, Subject, S), L).        % 整列して重複を除く
L = [english-72, math-80].

?- aggregate_all(max(S, N), score(N, _, S), max(Best, Who)).
Best = 90,
Who = bob.

?- forall(score(_, _, S), S >= 60).                    % 全員 60 点以上か
true.
```

`Subject-S` のように `-` でつないだ組は「キーと値のペア」としてよく使われる書き方です。

### 条件分岐とカット

複数の節は上から順に試され、失敗すると次の節に戻って別の答えを探します（**バックトラック**）。`( 条件 -> 真のとき ; 偽のとき )` で if-then-else、`\+` で否定、`!`（カット）でそれ以降の別解の探索を打ち切ります。

```prolog
% control.pl
grade(Score, Grade) :-
    (   Score >= 80 -> Grade = 'A'
    ;   Score >= 60 -> Grade = 'B'
    ;   Grade = 'C'
    ).

classify(0, zero) :- !.            % ここまで来たらほかの節は試さない
classify(N, negative) :- N < 0, !.
classify(_, positive).

adult(ann).
adult(bob).
child(X) :- \+ adult(X).           % adult(X) を証明できなければ真
```

```prolog
?- grade(72, G).
G = 'B'.

?- classify(0, C).
C = zero.

?- classify(-3, C).
C = negative.

?- child(ann), child(pat).
false.

?- child(pat).
true.
```

`\+` は「証明できない」という意味の否定です（「偽であることが分かっている」とは違います）。カットは使いすぎると読みにくくなるため、if-then-else で書けるならそちらを使います。

### 文字列とアトムと出力

SWI-Prolog では `"..."` は**文字列**、`'...'` や小文字の名前は**アトム**です。出力は `format/2` を使い、`~w` で値、`~a` でアトム、`~d` で整数、`~n` で改行を埋め込みます。

```prolog
?- string_concat("Hello, ", "World", S).
S = "Hello, World".

?- split_string("a,b,c", ",", "", Parts).
Parts = ["a", "b", "c"].

?- atomic_list_concat([x, y, z], '-', A).
A = 'x-y-z'.

?- atom_string(A, "prolog"), upcase_atom(A, U), atom_length(A, N).
A = prolog,
U = 'PROLOG',
N = 6.

?- number_codes(N, "42"), N1 is N + 1.
N = 42,
N1 = 43.

?- sub_atom(prolog, 0, 3, _, Prefix).
Prefix = pro.

?- format("~w は ~d 歳~n", [ann, 20]).
ann は 20 歳
true.

?- format("~2f|~t~w~10||~a~n", [3.14159, 42, ok]).
3.14|   42|ok
true.
```

### 例外処理

エラーは `throw/1` で投げ、`catch/3` で捕まえます。組み込み述語のエラーは `error(種類, 文脈)` という形の項で投げられます。

```prolog
% errors.pl
check_port(P) :-
    (   integer(P), P > 0, P < 65536
    ->  true
    ;   throw(invalid_port(P))
    ).

safe_div(A, B, R) :-
    catch(R is A / B,
          error(evaluation_error(zero_divisor), _),
          R = infinity).
```

```prolog
?- catch(check_port(70000), invalid_port(P), (format("不正なポート: ~w~n", [P]))).
不正なポート: 70000
P = 70000.

?- safe_div(1, 0, R).
R = infinity.

?- catch(atom_length(X, _), error(Err, _), true).
Err = instantiation_error.

?- must_be(positive_integer, -1).
ERROR: Type error: `positive_integer' expected, found `-1' (an integer)
```

`must_be/2` は引数の型を検査し、合わなければ分かりやすいエラーを投げる述語です（対話環境では、この後にエラーの起きた場所の情報も続けて表示されます）。

### DCG（文法規則）

**DCG**（Definite Clause Grammar）は、文字列やトークン列の文法を規則として書く記法です。`-->` で書いた規則がパーサーになり、同じ規則で文字列の生成もできます。

```prolog
% dcg.pl
:- use_module(library(dcg/basics)).

greeting --> [hello], name.
name --> [world].
name --> [prolog].

% "x=1,y=22" のような文字列を key-value のリストにする
pairs([K-V | Rest]) --> pair(K, V), ( "," -> pairs(Rest) ; { Rest = [] } ).
pair(K, V) --> key(Cs), "=", integer(V), { atom_codes(K, Cs) }.
key([C | Cs]) --> [C], { code_type(C, alpha) }, key_rest(Cs).
key_rest([C | Cs]) --> [C], { code_type(C, alpha) }, !, key_rest(Cs).
key_rest([]) --> [].
```

```prolog
?- phrase(greeting, [hello, prolog]).
true.

?- phrase(greeting, Words).          % 文法から文を生成
Words = [hello, world] ;
Words = [hello, prolog].

?- string_codes("x=1,y=22", Cs), phrase(pairs(Ps), Cs).
Cs = [120, 61, 49, 44, 121, 61, 50, 50],
Ps = [x-1, y-22].
```

`{ ... }` の中には普通の Prolog のゴールを書けます。言語処理系や設定ファイルの読み込みを、短い規則の集まりとして書けるのが DCG の強みです。

### 制約論理プログラミング

`library(clpfd)` を使うと、整数の制約を宣言して解を探させられます。パズルやスケジューリングのような組み合わせ問題を、条件を並べるだけで解けます。

```prolog
% puzzle.pl
:- use_module(library(clpfd)).

% SEND + MORE = MONEY（覆面算）
puzzle([S, E, N, D] + [M, O, R, E] = [M, O, N, E, Y]) :-
    Vars = [S, E, N, D, M, O, R, Y],
    Vars ins 0..9,                  % 各文字は 0〜9
    all_different(Vars),            % すべて異なる数字
    S #\= 0, M #\= 0,
    1000*S + 100*E + 10*N + D + 1000*M + 100*O + 10*R + E
        #= 10000*M + 1000*O + 100*N + 10*E + Y,
    label(Vars).                    % 具体的な値を探す
```

```prolog
?- puzzle(P).
P = ([9, 5, 6, 7]+[1, 0, 8, 5]=[1, 0, 6, 5, 2]) ;
false.

?- X #> 3, X #< 6, X #\= 4.        % 制約だけを書くと、値の範囲が絞り込まれる
X = 5.

?- X * 3 #= 12.                    % is と違って逆向きにも解ける
X = 4.
```

### モジュールと高階述語

ファイルの先頭で `:- module(名前, [公開する述語])` を宣言するとモジュールになり、ほかのファイルから `use_module` で読み込めます。`maplist` や `foldl` などの高階述語と、`library(yall)` の無名述語（`[X]>>(...)`）もよく使います。

```prolog
% cart.pl
:- module(cart, [total/2]).        % total/2 だけを公開

total(Prices, Total) :-
    sum_list(Prices, Sum),
    with_tax(Sum, Total).

with_tax(Price, Taxed) :-          % 公開しない
    Taxed is Price * 110 // 100.
```

```prolog
% main.pl
:- use_module(cart).               % 同じディレクトリの cart.pl を読み込む
:- initialization(main, main).     % swipl main.pl で main を実行して終了

main :-
    total([1000, 500], T),
    format("合計: ~d 円~n", [T]),                                % 合計: 1650 円
    maplist([X, Y]>>(Y is X * 2), [1, 2, 3], Doubled),
    format("~w~n", [Doubled]),                                   % [2,4,6]
    include([X]>>(X > 2), [1, 2, 3, 4], Big),
    format("~w~n", [Big]),                                       % [3,4]
    foldl([X, A0, A]>>(A is A0 + X), [1, 2, 3], 0, Sum),
    format("~w~n", [Sum]),                                       % 6
    numlist(1, 5, Ns),
    format("~w~n", [Ns]).                                        % [1,2,3,4,5]
```

```sh
swipl main.pl
```

ライブラリ（パック）の導入や実行ファイルの作り方は、このページのチートシートを参照してください。

### よく使う標準ライブラリ

```prolog
% stdlib.pl
:- use_module(library(json)).          % SWI-Prolog 9 系では library(http/json)
:- initialization(main, main).

main :-
    list_to_assoc([ann-20, bob-30], Ages),          % 平衡二分木によるキーと値の表
    put_assoc(cid, Ages, 40, Ages2),
    get_assoc(bob, Ages2, BobAge),
    format("~w~n", [BobAge]),                       % 30

    pairs_keys_values(Pairs, [b, a, c], [2, 1, 3]),
    keysort(Pairs, Sorted),
    format("~w~n", [Sorted]),                       % [a-1,b-2,c-3]

    atom_json_dict('{"name": "Ann", "tags": [1, 2]}', Dict, []),
    format("~w ~w~n", [Dict.name, Dict.tags]),      % Ann [1,2]
    atom_json_dict(JSON, _{ok: true}, [as(atom), width(0)]),
    format("~w~n", [JSON]),                         % {"ok":true}

    tmp_file_stream(text, File, Out),
    format(Out, "1 行目~n2 行目~n", []),
    close(Out),
    read_file_to_string(File, Text, []),
    split_string(Text, "\n", "", Lines0),
    exclude(==(""), Lines0, Lines),
    length(Lines, N),
    format("~d 行~n", [N]),                          % 2 行

    nb_setval(counter, 0),                          % グローバル変数（バックトラックで戻らない）
    forall(between(1, 5, _), (nb_getval(counter, C), C1 is C + 1, nb_setval(counter, C1))),
    nb_getval(counter, Count),
    format("~w~n", [Count]).                        % 5
```

`Dict.name` のような書き方は SWI-Prolog 独自の**辞書**（dict）型で、JSON を扱うときに便利です。

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す述語 `top_words(Text, N, Top)` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```prolog
% top_words.pl
:- initialization(main, main).

top_words(Text, N, Top) :-
    string_lower(Text, Lower),
    split_string(Lower, " .,!?", " .,!?", Parts),
    exclude(==(""), Parts, Words),
    msort(Words, Sorted),
    clumped(Sorted, Counts),                         % [単語-回数, ...] にまとめる
    maplist([W-C, NC-W]>>(NC is -C), Counts, Keyed),
    msort(Keyed, ByCount),                           % 回数の多い順、同数なら辞書順
    length(ByCount, Len),
    Take is min(N, Len),
    length(Top0, Take),
    append(Top0, _, ByCount),                        % 先頭の Take 件を取り出す
    maplist([NC-W, W-C]>>(C is -NC), Top0, Top).

main :-
    top_words("The cat and the hat. The END and the start", 3, Top),
    format("~w~n", [Top]).                           % [the-4,and-2,cat-1]
```

</details>
