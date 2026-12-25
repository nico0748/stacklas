---
can:
  - { text: 誰に何を許すかを規則で書き、判定の理由も「誰ができるか」の一覧も同じ規則から出せる, see: 権限を判定し、その理由も示す }
  - { text: 休みや回数の条件を並べるだけで、それを全部守る当番表を探させられる, see: 条件を並べて当番表を作る }
  - { text: 互いに読み込み合う依存関係から、影響範囲と最短の経路を数行で求められる, see: table で循環する関係をたどる }
  - { text: 小さな言語の型を、注釈なしで推論する処理を 5 つの規則で書ける, see: あとから埋まる変数で型を推論する }
  - { text: Python のデータを渡し、条件に合う組み合わせを 1 つずつ受け取れる, see: Python から解を 1 つずつ受け取る }
checked: SWI-Prolog 10.0.0 で実行。Python との組み合わせは Python 3.13 と janus-swi 1.5.3
---

## この言語ならではの書き方

### 1 つの規則を逆向きにも問い合わせる

> URL を組み立てる規則をそのまま使って、URL からページと番号を読み取る。

```prolog
% link.pl
route(home,           []).
route(user(Id),       [users, Id]).
route(post(Id, Slug), [users, Id, posts, Slug]).

link(Page, Url) :-
    route(Page, Parts),
    atomic_list_concat(['' | Parts], /, Url).
```

```prolog
?- link(user(42), Url).                     % 組み立てる
Url = '/users/42'.

?- link(Page, '/users/42/posts/hello').     % 読み取る
Page = post('42', hello).

?- route(Page, [users | _]).                % users の下にあるページは?
Page = user(_) ;
Page = post(_, _).
```

述語の引数には、入力と出力の区別がありません。値を入れた引数が条件になり、変数のままの引数が答えになります。`atomic_list_concat/3` も、リストが埋まっていれば連結し、URL だけが分かっていれば `/` で分割します。ページを増やすときは `route` を 1 行足せば、組み立てと読み取りの両方に効きます。URL から取り出した `'42'` は数ではなくアトムなので、計算に使う前に `atom_number/2` で直します。

どの向きにも動くのは、本体の述語がすべて逆向きに対応しているときだけです。`is` は右辺が決まっていないと計算できません。

```prolog
?- X is Price * 110 // 100, X = 1100.
ERROR: Arguments are not sufficiently instantiated
```

### あとから埋まる変数で型を推論する

> 分からない型を変数のまま持ち回り、使われ方が見つかった時点で全部の場所を埋める。

小さな関数型言語の式から、型を求めるプログラムです。`fn(x, 本体)` が関数、`call(f, 引数)` が呼び出しを表します。

```prolog
% infer.pl
type(_, N, int) :- integer(N).
type(_, S, str) :- string(S).
type(Env, X, T) :- atom(X), memberchk(X:T, Env).          % 変数は環境から探す
type(Env, fn(X, Body), A -> B) :- type([X:A | Env], Body, B).
type(Env, call(F, Arg), B)     :- type(Env, F, A -> B), type(Env, Arg, A).

infer(Expr, T) :-
    type([len:(str -> int), add:(int -> int -> int)], Expr, T).
```

```prolog
?- infer(fn(x, call(len, x)), T).                 % x の型は書いていない
T = (str->int).

?- infer(fn(f, fn(x, call(f, call(f, x)))), T).   % 何の型でもよい部分は変数で残る
T = ((_A->_A)->_A->_A).

?- infer(call(len, 3), T).                        % 型が合わない
false.
```

`fn` の規則は、引数の型 `A` を決めないまま環境に入れます。本体で `len` に渡された時点で `A` が `str` になり、同じ `A` を持つ場所はすべて同時に `str` になります。変数は値を入れる箱ではなく「まだ分からない 1 つの値」なので、調べた結果を戻り値で運んで書き戻す処理が要りません。

`=` は、自分自身を含む形になるかを調べません。そのため `x` を `x` 自身に渡す式にも、終わりのない型が付いてしまいます。

```prolog
?- infer(fn(x, call(x, x)), T).
T = (_S1->_A), % where
    _S1 = (_S1->_A).

?- set_prolog_flag(occurs_check, true), infer(fn(x, call(x, x)), T).
false.
```

### 演算子を増やして規則を文章に近づける

> 割引の条件を `member and total over 10000` と書き、判定にも SQL にも使う。

```prolog
% rules.pl
:- op(990, xfx, if).
:- op(980, xfy, and).
:- op(700, xfx, over).

discount(20) if member and total over 10000.
discount(5)  if total over 5000.

holds(Order, A and B)  :- !, holds(Order, A), holds(Order, B).
holds(Order, K over N) :- !, memberchk(K=V, Order), V > N.
holds(Order, Flag)     :- memberchk(Flag, Order).

sql(A and B)  --> !, sql(A), [' AND '], sql(B).
sql(K over N) --> !, [K, ' > ', N].
sql(Flag)     --> [Flag, ' = 1'].
```

```prolog
?- discount(N) if Cond, holds([member, total=12000], Cond).
N = 20,
Cond = (member and total over 10000) ;
N = 5,
Cond = (total over 5000).

?- discount(20) if Cond, phrase(sql(Cond), Parts), atomic_list_concat(Parts, Where).
Cond = (member and total over 10000),
Parts = [member, ' = 1', ' AND ', total, ' > ', 10000],
Where = 'member = 1 AND total > 10000'.
```

`op(優先順位, 種類, 名前)` は、2 つの項の間に書ける名前を増やします。数が小さいほど先に結び付き、`xfy` は右から順にまとまります。変わるのは読み方だけで、`total over 5000` は `over(total, 5000)` という普通の項です。`A and B` にどんな意味を持たせるかは、`holds` や `sql` の側で決めます。`-->` の規則は、このように木から部品を並べる側にも使えます。

`op` の宣言がないファイルでは、同じ行が構文エラーになります。

```text
ERROR: [Thread main] …/rules.pl:3:13: Syntax error: Operator expected
```

モジュールの外でも使う演算子は、`:- module(rules, [discount/1, op(990, xfx, if)])` のように公開する一覧に入れます。

### 動いている途中で事実を書き換える

> 在庫のように変わる情報を事実として持ち、失敗した変更はまとめて取り消す。

```prolog
% stock.pl
:- dynamic stock/2.          % 実行中に変えてよい述語
stock(apple, 3).
stock(pear, 0).

take(Item) :-
    retract(stock(Item, N)), % 事実を 1 つ消す
    N > 0,
    N1 is N - 1,
    assertz(stock(Item, N1)). % 事実を末尾に足す
```

```prolog
?- take(apple), stock(apple, N).
N = 2.

?- take(pear).               % 0 個なので失敗するが…
false.

?- stock(pear, N).           % pear の事実ごと消えている
false.
```

バックトラックで元に戻るのは、変数に入った値だけです。`retract` と `assertz` の結果は、そのあとで失敗しても残ります。SWI-Prolog の `transaction/1` で包むと、中の処理が失敗したときに変更も取り消されます。`stock.pl` を読み込み直して試します。

```prolog
?- transaction(maplist(take, [apple, pear])).
false.

?- findall(Item-N, stock(Item, N), Stocks).
Stocks = [apple-3, pear-0].
```

足せるのは事実だけではなく、`assertz((low(X) :- stock(X, N), N < 3))` のように規則も足せます。計算の途中の値を持ち回るために使うと、どの順で呼んだかで答えが変わるので、その用途には引数を使います。

## 一歩進んだ記法

### table で循環する関係をたどる

> 互いに読み込み合うファイルがあっても、止まらずに影響範囲と最短の段数を求める。

```prolog
% deps.pl
:- table needs/2, steps(_, _, min).

import(app, router).
import(app, store).
import(router, page).
import(page, store).
import(store, page).            % page と store が互いに読み込んでいる
import(page, theme).

needs(X, Y) :- needs(X, Z), import(Z, Y).
needs(X, Y) :- import(X, Y).

steps(X, Y, 1) :- import(X, Y).
steps(X, Y, N) :- steps(X, Z, M), import(Z, Y), N is M + 1.
```

```prolog
?- setof(Y, needs(router, Y), Ys).
Ys = [page, store, theme].

?- setof(X, needs(X, X), Xs).    % 循環しているファイル
Xs = [page, store].

?- steps(app, theme, N).         % app → store → page → theme
N = 3.
```

`needs` は本体の先頭で自分自身を呼んでいます。`:- table` の行を消すと、`needs(router, page)` は答えを 1 つも返さないまま動き続けます。宣言を付けると、処理系は「どの問いに、どの答えが出たか」を表に覚えます。計算中の同じ問いに出会ったら表の答えを使い、新しい答えが出なくなったら終わります。

`steps(_, _, min)` は、始点と終点の組ごとに最小の値だけを残す指定です。循環を何周もして段数が増え続ける計算も、最小値が変わらなくなった時点で止まります。答えは表から出てくるので、順番は決まっていません。画面への表示のような副作用のある述語には付けません。表に覚える仕組み（tabling）は ISO 規格の外で、SWI-Prolog のほか XSB などにもあります。

### dif と freeze で条件を先に置く

> 値が決まる前に「これとは違う」と宣言し、合わない組み合わせを早く捨てる。

```prolog
?- X \= red, X = blue.                  % 「今」同じ形にできるかを調べてしまう
false.

?- dif(X, red), X = blue.               % 「この先ずっと」違う、と約束する
X = blue.

?- freeze(X, X > 1), member(X, [1, 2, 3]).   % X が決まった時点で条件を調べる
X = 2 ;
X = 3.
```

`\=` は、呼ばれた瞬間に 2 つを同じ形にできなければ成り立ちます。`X` が変数のままなら何とでも同じにできるので、いつも失敗します。`dif/2` は変数に約束を付けて先へ進み、値が入ったときに確かめます。次の例は、隣り合う地域を違う色で塗り分けます。

```prolog
% color.pl
color(red).
color(green).
color(blue).

coloring([A, B, C, D]) :-
    dif(A, B), dif(A, C), dif(B, C), dif(B, D), dif(C, D),
    maplist(color, [A, B, C, D]).
```

```prolog
?- coloring([red, B, C, D]).
B = green,
C = blue,
D = red ;
B = blue,
C = green,
D = red ;
false.
```

条件を先に書いても、色を 1 つ選ぶたびに関係する約束だけが調べられます。4 色すべてを選んでから間違いに気づくことはありません。整数の範囲や計算を含む条件なら、`dif` ではなく `library(clpfd)` の `#\=` を使います。どちらの値も決まったあとに比べるだけなら、`\==` で足ります。

### カットの要らない => の規則

> 当てはまる規則を 1 つに決め、書き忘れた場合は `false` ではなくエラーで知らせる。

SWI-Prolog の機能で、ISO 規格にはありません。`頭, 条件 => 本体` と書くと、最初に当てはまった規則だけが使われます。

```prolog
% single.pl
max_old(X, Y, Y) :- X =< Y, !.
max_old(X, _, X).

max_new(X, Y, Max), X =< Y => Max = Y.
max_new(X, _, Max)         => Max = X.

label(todo, S)       => S = "未着手".
label(doing(Who), S) => format(string(S), "~w が作業中", [Who]).
```

```prolog
?- max_old(1, 5, 1).            % 1 と 5 の大きいほうは 1?
true.

?- max_new(1, 5, 1).
false.

?- label(doing(ann), S).
S = "ann が作業中".

?- label(waiting, S).
ERROR: No rule matches label(waiting,_120)
```

`max_old` に答えの `1` を渡すと、頭の `Y, Y` が 5 と 1 で合わないので、カットのある 1 つ目の規則まで届きません。そのまま 2 つ目の規則が成り立ちます。`=>` の頭は渡された値の形を調べるだけで、呼び出した側の変数を埋めません。規則を選び終えてから本体で答えを入れるので、この間違いが起きません。

同じ理由で、`label(todo, "未着手") => true.` と答えを頭に書くと、`label(todo, S)` は `No rule matches` になります。別解をいくつも返す述語には `:-` を使います。1 つの述語の中で `=>` と `:-` を混ぜると、`No permission to assert procedure` で読み込めません。

## 小さな実装例

### 権限を判定し、その理由も示す

> 規則をたどった道筋を木で残し、許可された理由をそのまま表示する。

人、操作、文書を渡すと、許可される根拠を表示するプログラムです。`policy.pl` として保存します。

```prolog
:- initialization(main, main).

can(User, read, Doc)   :- doc(Doc, _, public), role(User, _, _).
can(User, Action, Doc) :- doc(Doc, Team, _), role(User, Team, Role),
                          allows(Role, Action), \+ frozen(Doc, Action).
can(User, Action, Doc) :- deputy(User, Boss), can(Boss, Action, Doc).

role(ann, sales, manager).           % 人、チーム、役割
role(bob, sales, staff).
role(eve, dev, staff).
allows(manager, delete).
allows(manager, edit).
allows(staff, edit).
doc(budget, sales, private).         % 文書、チーム、公開範囲
doc(guide, sales, public).
frozen(guide, delete).               % guide は誰も消せない
deputy(bob, ann).                    % bob は ann の代理

prove(true, true) :- !.
prove((A, B), (PA, PB)) :- !, prove(A, PA), prove(B, PB).
prove(\+ A, not(A)) :- !, \+ prove(A, _).
prove(Goal, because(Goal, Proof)) :- clause(Goal, Body), prove(Body, Proof).

show(_, true).
show(N, (A, B)) :- show(N, A), show(N, B).
show(N, not(A)) :- format("~*c~q ではない~n", [N, 0'\s, A]).
show(N, because(Goal, Proof)) :-
    format("~*c~q~n", [N, 0'\s, Goal]),      % N 個の空白で字下げ
    N2 is N + 2,
    show(N2, Proof).

arg_term('?', _) :- !.               % ? は「何でもよい」。変数のまま渡す
arg_term(Atom, Atom).

main(Argv) :-
    maplist(arg_term, Argv, [User, Action, Doc]),
    forall(prove(can(User, Action, Doc), Proof), show(0, Proof)).
```

```sh
swipl policy.pl bob delete budget
```

```text
can(bob,delete,budget)
  deputy(bob,ann)
  can(ann,delete,budget)
    doc(budget,sales,private)
    role(ann,sales,manager)
    allows(manager,delete)
    frozen(budget,delete) ではない
```

`swipl policy.pl '?' delete budget` と打つと、`budget` を消せる人（ann と bob）が理由付きで並びます。`eve delete budget` は何も表示しません。規則から導けないことは成り立たないと扱われるので、書き忘れは「不許可」の側に倒れます。

`clause/2` は、規則の頭を渡すと本体を項として返します。`prove` の 4 行は、それを使って Prolog の実行のしかたを Prolog で書き直したものです。普通に実行する代わりに、通った規則を `because` に包んで残しています。`can` の側には、説明のためのコードがありません。

`\+ frozen(Doc, Action)` は、必ず本体の最後に置きます。`Doc` が決まる前に調べると、「凍結された文書が 1 つでもあるか」という別の問いになります。

### 条件を並べて当番表を作る

> 休み、回数、連続勤務の条件を書くだけで、すべてを満たす表が出てくる。

4 人で 1 週間の早番と遅番を埋め、ann の遅番が最も少ない表を探すプログラムです。`shifts.pl` として保存します。

```prolog
:- use_module(library(clpfd)).
:- initialization(main, main).

staff(1, ann).  staff(2, bob).  staff(3, cho).  staff(4, dai).
off(ann, sat).  off(ann, sun).  off(bob, wed).  off(dai, mon).  off(dai, tue).

schedule(Slots) :-
    findall(slot(Day, Part, _),                       % _ が、まだ決まっていない担当者
            ( member(Day, [mon, tue, wed, thu, fri, sat, sun]),
              member(Part, [early, late]) ), Slots),
    maplist([slot(_, _, V), V]>>true, Slots, Vars),
    Vars ins 1..4,
    differ(Vars),
    global_cardinality(Vars, [1-A, 2-B, 3-C, 4-D]),   % 人ごとの回数を数える
    [A, B, C, D] ins 3..4,                            % 1 人 3〜4 回
    maplist(respect_off, Slots),
    include([slot(_, late, _)]>>true, Slots, Lates),
    maplist([slot(_, _, V), Is1]>>(Is1 #<==> V #= 1), Lates, Flags),
    sum(Flags, #=, AnnLates),                         % ann が遅番に入る回数
    labeling([min(AnnLates)], Vars).                  % それが最も少ない表から探す

differ([_]).
differ([X, Y | Rest]) :- X #\= Y, differ([Y | Rest]). % 続けて 2 回は入らない

respect_off(slot(Day, _, V)) :-
    findall(N, (off(Who, Day), staff(N, Who)), Ns),
    maplist(#\=(V), Ns).

main :-
    schedule(Slots),
    forall(member(slot(Day, Part, N), Slots),
           ( staff(N, Who), format("~w ~w ~w~n", [Day, Part, Who]) )).
```

```sh
swipl shifts.pl | paste - -
```

```text
mon early ann	mon late bob
tue early ann	tue late bob
wed early ann	wed late cho
thu early ann	thu late bob
fri early cho	fri late dai
sat early bob	sat late dai
sun early cho	sun late dai
```

`labeling` より前の行は、値を探さずに範囲を狭めるだけです。条件の順番を変えても答えは変わらず、休みの希望は `off` を 1 行足せば加わります。`#<==>` は「右の条件が成り立つか」を 0 と 1 の変数に写す記号で、「できれば守りたい」条件を点数にできます。条件を全部は満たせないとき、たとえば `3..4` を `4..4` にすると、`user:main: false` と表示して終わります。

制約を付ける繰り返しに `forall` は使えません。`forall` は確かめ終わると変数の変化を捨てるからです。

```prolog
?- X in 1..4, forall(member(N, [1, 2]), X #\= N).
X in 1..4.

?- X in 1..4, maplist(#\=(X), [1, 2]).
X in 3..4.
```

## ライブラリと組み合わせる

### 関係をそのまま JSON の API にする

> 「何が要るか」と「どこで使われているか」を、同じ述語から 2 つの URL で返す。

HTTP サーバーと JSON のライブラリは SWI-Prolog に同梱されています。`api.pl` として保存し、`swipl api.pl` で起動します。

```prolog
:- use_module(library(http/http_server)).
:- use_module(library(http/http_json)).
:- initialization(http_server([port(localhost:8080)])).

:- dynamic([import/2], [incremental(true)]).
:- table needs/2 as (incremental, shared).

import(app, router).
import(router, store).
import(admin, store).

needs(X, Y) :- needs(X, Z), import(Z, Y).
needs(X, Y) :- import(X, Y).

:- http_handler(root(needs/Name),   needs_of(Name), [method(get)]).
:- http_handler(root(used_by/Name), used_by(Name),  [method(get)]).
:- http_handler(root(imports),      add_import,     [method(post)]).

needs_of(Name, _Request) :-
    aggregate_all(set(X), needs(Name, X), Xs),
    reply_json_dict(_{name: Name, needs: Xs}).

used_by(Name, _Request) :-
    aggregate_all(set(X), needs(X, Name), Xs),    % 引数の向きを変えただけ
    reply_json_dict(_{name: Name, used_by: Xs}).

add_import(Request) :-
    http_read_json_dict(Request, Body),
    atom_string(From, Body.from),                 % "app" をアトム app に直す
    atom_string(To, Body.to),
    assertz(import(From, To)),
    reply_json_dict(_{ok: true}, [status(201)]).
```

```sh
curl localhost:8080/used_by/store
# {"name":"store","used_by": ["admin", "app", "router" ]}
curl localhost:8080/imports -H 'Content-Type: application/json' \
  -d '{"from":"store","to":"theme"}'
# {"ok":true}
curl localhost:8080/needs/app
# {"name":"app","needs": ["router", "store", "theme" ]}
```

`http_handler` は、URL と「呼び出す項」の対応を宣言します。`root(needs/Name)` の `Name` は URL の一部と単一化されて、処理の側の引数にそのまま入ります。対話環境で確かめた述語に、返事を組み立てる数行を足せば API になります。起動したままの `?-` から `import(X, Y).` と打って、動いているサーバーの中身を調べることもできます。

`incremental` は、`import` に事実が増えたら覚えた答えも作り直す指定です。リクエストは複数のスレッドで処理されるので、`shared` を外すと表がスレッドごとに分かれます。試すと、`theme` を足したあとの `/needs/app` が、`theme` のある答えとない答えを交互に返しました。

### Python から解を 1 つずつ受け取る

> Python の辞書をそのまま渡し、Prolog の「次の答え」を `for` 文で回す。

SWI-Prolog が用意している Janus を使います。`swipl` に PATH が通っていることと、C コンパイラが必要です。

```sh
pip install janus-swi
```

```prolog
% rooms.pl
:- module(rooms, [assign/3]).
:- use_module(library(clpfd)).

assign(Meetings, Rooms, Plan) :-
    findall(M-_, member(M, Meetings), Pairs),
    pairs_values(Pairs, Vars),
    Vars ins 1..Rooms,
    separate(Pairs),
    label(Vars),
    maplist(placed, Pairs, Plan).

separate([]).
separate([P | Ps]) :- maplist(clash(P), Ps), separate(Ps).

clash(A-RoomA, B-RoomB) :-
    (   A.start < B.end, B.start < A.end      % 時間が重なるなら別の部屋
    ->  RoomA #\= RoomB
    ;   true
    ).

placed(M-Room, M.name-Room).
```

```python
# rooms.py
import janus_swi as janus

janus.consult("rooms.pl")
meetings = [
    {"name": "定例", "start": 9, "end": 11},
    {"name": "面接", "start": 10, "end": 12},
    {"name": "1on1", "start": 11, "end": 12},
]
goal = "rooms:assign(Meetings, Rooms, Plan)"

for answer in janus.query(goal, {"Meetings": meetings, "Rooms": 2}):
    print(answer["Plan"])
# [('定例', 1), ('面接', 2), ('1on1', 1)]
# [('定例', 2), ('面接', 1), ('1on1', 2)]

print(janus.query_once(goal, {"Meetings": meetings, "Rooms": 1}))
# {'truth': False, 'Plan': None}
```

辞書は Prolog の辞書に、`名前-部屋` の組はタプルに変わります。[Python](/entries/python/) だけで書くと、部屋の割り当てを試して戻る処理を自分で書くことになります。ここでは条件が Prolog 側にあり、`for` が 1 周するたびに次の答えを探しに行きます。対話環境で `;` を押すのと同じ動きなので、答えが無限にある問い合わせでも、必要な分だけ取って止められます。

`point(1, 2)` のような、対応する型のない項は返せません。`Domain error: 'py_term' expected, found 'point(1,2)'` という内容の例外になるので、Prolog の側でリストや辞書に直してから返します。
