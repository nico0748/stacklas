---
intro: Erlang の基本文法を、手を動かしながら上から順に読めるようにまとめています。多くのコードは escript（1 ファイルで動くスクリプト）の完全なプログラムなので、ファイルに保存して escript コマンドで実行できます。
requires: Erlang/OTP 27 以降（最新は OTP 29 系。OTP 29 の新機能を使う例はその旨を書いています）
resources:
  - { label: Getting Started with Erlang（公式）, url: https://www.erlang.org/doc/system/getting_started.html }
  - { label: Erlang/OTP ドキュメント, url: https://www.erlang.org/doc/ }
  - { label: Learn You Some Erlang for Great Good!, url: https://learnyousomeerlang.com/ }
  - { label: rebar3 ドキュメント, url: https://rebar3.org/docs/ }
---

### はじめの一歩

`hello.erl` を作ります。escript では `main/1` 関数が入口で、コマンドライン引数が文字列のリストで渡されます。

```erlang
#!/usr/bin/env escript
main(Args) ->
    io:format("Hello, World!~n"),
    io:format("引数: ~p~n", [Args]),
    io:format("こんにちは、~ts さん~n", ["Erlang"]).
```

```sh
escript hello.erl a b   # Hello, World! / 引数: ["a","b"] / こんにちは、Erlang さん
erl                     # 対話シェル（式は . で終える。q(). で終了）
```

文は `,` で区切り、関数の終わりは `.` で閉じます。`io:format` の `~n` は改行、`~p` は値を読みやすく表示、`~s` は文字列、`~ts` は日本語などを含む Unicode 文字列の表示です。

### 変数と基本の型

変数は**大文字で始め**、一度しか値を束縛できません（単一代入）。小文字で始まる名前は**アトム**（名前そのものが値になる定数）です。

```erlang
#!/usr/bin/env escript
main(_) ->
    Count = 3,                 % 整数（桁数の上限なし）
    Price = 1.5,               % 浮動小数点数
    Status = active,           % アトム
    Ok = true,                 % true / false もアトム
    io:format("~p ~p ~p ~p~n", [Count, Price, Status, Ok]),  % 3 1.5 active true
    io:format("~p ~p ~p~n", [7 div 2, 7 rem 2, 7 / 2]),      % 3 1 3.5
    io:format("~p~n", [math:pow(2, 10)]),                    % 1024.0
    io:format("~p~n", [1 bsl 100]),                          % 1267650600228229401496703205376
    Point = {10, 20},          % タプル（固定長の組）
    io:format("~p ~p~n", [element(1, Point), tuple_size(Point)]),  % 10 2
    io:format("~p ~p~n", [is_atom(Status), is_integer(Price)]),    % true false
    io:format("~p~n", [list_to_integer("42") + 1]),          % 43
    io:format("~p~n", [1 =:= 1.0]).                          % false（=:= は型も含めて比較）
```

`Count = 4` のように束縛済みの変数にもう一度 `=` を書くと、代入ではなく「パターンマッチの失敗」としてエラーになります。比較は `=:=`（等しい）と `=/=`（等しくない）を使うのが基本です。

### 文字列とバイナリ

`"..."` の文字列は**文字コードのリスト**です。効率よく扱いたいときは `<<"..."/utf8>>` の**バイナリ**を使います。Elixir の文字列はこのバイナリと同じものです。

```erlang
#!/usr/bin/env escript
main(_) ->
    S = "erlang",
    io:format("~p~n", [S =:= [$e, $r, $l, $a, $n, $g]]),     % true（$e は文字 e の文字コード）
    io:format("~s ~p~n", [string:uppercase(S), length(S)]),  % ERLANG 6
    io:format("~p~n", [string:split("a,b,c", ",", all)]),    % ["a","b","c"]
    io:format("~s~n", [lists:join("-", ["x", "y", "z"])]),   % x-y-z
    io:format("~p~n", [string:find("hello world", "wor")]),  % "world"
    io:format("~s~n", ["Hello, " ++ "World"]),               % Hello, World（連結は ++）

    B = <<"日本語"/utf8>>,                                   % UTF-8 のバイナリ
    io:format("~p ~p~n", [byte_size(B), string:length(B)]),  % 9 3（バイト数と文字数）
    io:format("~ts~n", [B]),                                 % 日本語
    Msg = io_lib:format("~s は ~p 歳", ["Ann", 20]),         % 文字列を組み立てる
    io:format("~ts~n", [Msg]),                               % Ann は 20 歳
    io:format("~p~n", [binary_to_list(<<"abc">>)]),          % "abc"
    <<Head:8, Rest/binary>> = <<"xyz">>,                     % バイナリもパターンマッチできる
    io:format("~p ~p~n", [Head, Rest]).                      % 120 <<"yz">>
```

`string` モジュールの関数は、文字列（リスト）とバイナリのどちらも受け付けます。

### パターンマッチ

`=` の左辺に形を書くと、右辺の値を当てはめて中身を取り出せます。合わなければ `badmatch` エラーになります。

```erlang
#!/usr/bin/env escript
main(_) ->
    {ok, Value} = {ok, 42},
    io:format("~p~n", [Value]),                 % 42

    [First, Second | Rest] = [1, 2, 3, 4],
    io:format("~p ~p ~p~n", [First, Second, Rest]),  % 1 2 [3,4]

    {_, Y} = {10, 20},                          % _ は「何でもよい」
    io:format("~p~n", [Y]),                     % 20

    #{name := Name} = #{name => "Ann", age => 20},   % マップの一部のキーでマッチ
    io:format("~s~n", [Name]),                  % Ann

    "user:" ++ Id = "user:123",                 % 文字列の先頭でマッチ
    io:format("~s~n", [Id]),                    % 123

    case {error, timeout} of
        {ok, V} -> io:format("成功: ~p~n", [V]);
        {error, Reason} -> io:format("失敗: ~p~n", [Reason])   % 失敗: timeout
    end.
```

結果を `{ok, 値}` / `{error, 理由}` のタプルで返し、受け取った側がパターンマッチで分岐するのが Erlang の基本の書き方です。

### 関数・節・ガード

関数は同じ名前の**節（クローズ）**を `;` でつないで書き、上から順に引数がマッチした節が実行されます。`when` の後ろの**ガード**で条件を追加できます。

```erlang
#!/usr/bin/env escript
main(_) ->
    io:format("~p~n", [factorial(10)]),          % 3628800
    io:format("~ts ~ts ~ts~n", [classify(0), classify(-3), classify(8)]),  % ゼロ 負 正の偶数
    io:format("~p~n", [sum([1, 2, 3, 4])]),      % 10
    io:format("~p ~p~n", [area({rect, 3, 4}), area({square, 5})]).  % 12 25

factorial(0) -> 1;
factorial(N) when N > 0 -> N * factorial(N - 1).

classify(0) -> "ゼロ";
classify(N) when N < 0 -> "負";
classify(N) when N rem 2 =:= 0 -> "正の偶数";
classify(_) -> "正の奇数".

sum(List) -> sum(List, 0).                       % 引数の数が違えば別の関数（sum/1 と sum/2）
sum([], Acc) -> Acc;
sum([H | T], Acc) -> sum(T, Acc + H).             % 末尾再帰（ループの代わり）

area({rect, W, H}) -> W * H;
area({square, S}) -> S * S.
```

関数は「名前/引数の数」（`sum/1`、`sum/2`）で区別されます。ループ構文はなく、繰り返しは再帰か `lists` モジュールの関数で書きます。

### case・if・maybe

`case` は値の形で、`if` はガードの条件で分岐します。どちらも値を返す**式**です。

```erlang
#!/usr/bin/env escript
main(_) ->
    io:format("~s~n", [grade(72)]),         % B

    Result = case string:to_integer("42abc") of
                 {N, ""} -> {ok, N};
                 {N, Rest} when is_integer(N) -> {partial, N, Rest};
                 {error, _} -> error
             end,
    io:format("~p~n", [Result]),            % {partial,42,"abc"}

    io:format("~p~n", [signup("20")]),      % {ok,20}
    io:format("~p~n", [signup("abc")]),     % {error,not_a_number}
    io:format("~p~n", [signup("15")]).      % {error,too_young}

grade(Score) ->
    if
        Score >= 80 -> "A";
        Score >= 60 -> "B";
        true -> "C"                         % どれにも当てはまらないとき
    end.

parse_age(Text) ->
    case string:to_integer(Text) of
        {Age, ""} -> {ok, Age};
        _ -> {error, not_a_number}
    end.

check_adult(Age) when Age >= 18 -> {ok, Age};
check_adult(_) -> {error, too_young}.

signup(Text) ->
    maybe                                   % OTP 27 以降は標準で使える
        {ok, Age} ?= parse_age(Text),       % マッチしなければその値で抜ける
        {ok, Age} ?= check_adult(Age),
        {ok, Age}
    end.
```

`maybe ... end` は「成功したら次へ、失敗したらその値を返す」という処理を、`case` を入れ子にせずに書くための構文です。

### リストと lists モジュール

リストの処理は `lists` モジュールと**リスト内包表記**で書きます。

```erlang
#!/usr/bin/env escript
main(_) ->
    Nums = [5, 3, 8, 1, 4],
    io:format("~p~n", [lists:map(fun(X) -> X * 10 end, Nums)]),   % [50,30,80,10,40]
    io:format("~p~n", [lists:filter(fun(X) -> X > 3 end, Nums)]), % [5,8,4]
    io:format("~p~n", [lists:foldl(fun(X, Acc) -> X + Acc end, 0, Nums)]),  % 21
    io:format("~p~n", [lists:sort(Nums)]),                        % [1,3,4,5,8]
    io:format("~p ~p~n", [lists:sum(Nums), lists:max(Nums)]),     % 21 8
    io:format("~p~n", [lists:seq(1, 5)]),                         % [1,2,3,4,5]
    io:format("~p~n", [lists:zip([a, b], [1, 2])]),               % [{a,1},{b,2}]
    io:format("~p~n", [lists:member(8, Nums)]),                   % true
    io:format("~p~n", [[0 | Nums]]),                              % [0,5,3,8,1,4]（先頭への追加は速い）

    Squares = [X * X || X <- lists:seq(1, 6), X rem 2 =:= 0],     % 内包表記（条件付き）
    io:format("~p~n", [Squares]),                                 % [4,16,36]
    Pairs = [{X, Y} || X <- [1, 2], Y <- [a, b]],
    io:format("~p~n", [Pairs]).                                   % [{1,a},{1,b},{2,a},{2,b}]
```

OTP 29 からは、1 回の反復で複数の要素を出せる内包表記も書けます。

```erlang
#!/usr/bin/env escript
main(_) ->
    io:format("~p~n", [[I, -I || I <- lists:seq(1, 3)]]).   % [1,-1,2,-2,3,-3]（OTP 29 以降）
```

### マップとレコード

キーと値の組は**マップ**（`#{...}`）で表します。`=>` で新しいキーの追加・更新、`:=` で既存のキーだけを更新します。

```erlang
#!/usr/bin/env escript
-record(user, {name, age = 0, admin = false}).   % レコードの定義（中身はタプル）

main(_) ->
    User = #{name => "Ann", age => 20},
    io:format("~p~n", [maps:get(age, User)]),             % 20
    io:format("~p~n", [maps:get(email, User, none)]),     % none（無いときの既定値）
    Older = User#{age := 21},                             % 既存キーの更新
    WithMail = User#{email => "ann@example.com"},         % キーの追加
    io:format("~p ~p~n", [maps:get(age, Older), maps:size(WithMail)]),  % 21 3
    io:format("~p~n", [lists:sort(maps:keys(User))]),     % [age,name]（キーの順序は決まっていない）
    Doubled = maps:map(fun(_K, V) -> V * 2 end, #{a => 1, b => 2}),
    io:format("~p~n", [Doubled]),                         % #{a => 2,b => 4}（表示順はキーの順とは限らない）
    io:format("~p~n", [maps:is_key(name, User)]),         % true

    U = #user{name = "Bob"},                              % レコードの生成
    io:format("~s ~p~n", [U#user.name, U#user.age]),      % Bob 0
    U2 = U#user{admin = true},
    io:format("~p~n", [U2]).                              % {user,"Bob",0,true}
```

レコードはコンパイル時にタプルへ置き換えられる仕組みで、古くからのコードで多く使われています。OTP 29 では実行時にも独自の型として扱える「ネイティブレコード」が試験的に入りました。新しいコードではマップを使うことが増えています。

### 無名関数と高階関数

`fun` で無名関数を作り、変数に入れたり関数に渡したりできます。既存の関数は `fun モジュール:名前/引数の数` で参照します。

```erlang
#!/usr/bin/env escript
main(_) ->
    Square = fun(X) -> X * X end,
    io:format("~p~n", [Square(5)]),                          % 25

    Add = fun(A) -> fun(B) -> A + B end end,                 % 関数を返す関数
    Add10 = Add(10),
    io:format("~p~n", [Add10(5)]),                           % 15

    Upper = fun string:uppercase/1,                          % 既存関数の参照
    io:format("~p~n", [lists:map(Upper, ["a", "b"])]),       % ["A","B"]

    Describe = fun(0) -> zero;                               % 無名関数も複数の節を持てる
                  (N) when N > 0 -> positive;
                  (_) -> negative
               end,
    io:format("~p~n", [lists:map(Describe, [0, 3, -1])]),    % [zero,positive,negative]

    Fact = fun F(0) -> 1; F(N) -> N * F(N - 1) end,          % 名前付き fun で再帰
    io:format("~p~n", [Fact(5)]).                            % 120
```

### エラー処理

想定内の失敗は `{error, 理由}` を返します。それ以外のエラーは `try ... catch` で捕まえられ、種類（クラス）は `error`・`throw`・`exit` の 3 つです。

```erlang
#!/usr/bin/env escript
main(_) ->
    io:format("~p~n", [safe_div(10, 2)]),     % {ok,5.0}
    io:format("~p~n", [safe_div(1, 0)]),      % {error,badarith}

    try
        throw(not_found)
    catch
        throw:Reason -> io:format("throw: ~p~n", [Reason])   % throw: not_found
    after
        io:format("後片付け~n")               % 例外があってもなくても実行
    end,

    io:format("~p~n", [to_int("abc")]),       % {error,not_a_number}

    case file:read_file("no_such_file.txt") of
        {ok, Bin} -> io:format("~s~n", [Bin]);
        {error, Why} -> io:format("~p~n", [Why])             % enoent
    end,

    try error({invalid_port, 70000})          % エラーと一緒に任意の値を投げる
    catch
        error:{invalid_port, P}:Stack ->      % :Stack でスタックトレースも受け取れる
            io:format("不正なポート ~p（~p 段）~n", [P, length(Stack)])
    end.

safe_div(A, B) ->
    try {ok, A / B}
    catch
        error:badarith -> {error, badarith}
    end.

to_int(Text) ->
    try list_to_integer(Text) of
        N -> {ok, N}                          % 成功したときの処理は of の後ろに書く
    catch
        error:badarg -> {error, not_a_number}
    end.
```

Erlang では「想定外のエラーは無理に処理せず、プロセスごと落として監視役に再起動させる」（Let it crash）という考え方をとります。

### プロセスとメッセージ

`spawn` で軽量プロセスを作り、`!` でメッセージを送り、`receive` で受け取ります。プロセスはメモリを共有しないので、データの受け渡しはすべてメッセージで行います。

```erlang
#!/usr/bin/env escript
main(_) ->
    Pid = spawn(fun() -> echo() end),
    Pid ! {self(), "hello"},                  % メッセージを送る（送るだけで待たない）
    receive
        {Pid, Reply} -> io:format("返事: ~s~n", [Reply])   % 返事: HELLO
    after 1000 ->
        io:format("タイムアウト~n")
    end,

    Parent = self(),
    Workers = [spawn(fun() -> Parent ! {done, N, N * N} end) || N <- [1, 2, 3]],
    Results = [receive {done, N, Sq} -> {N, Sq} end || N <- [1, 2, 3]],
    io:format("~p 個のプロセス: ~p~n", [length(Workers), Results]).
    % 3 個のプロセス: [{1,1},{2,4},{3,9}]

echo() ->
    receive
        {From, Text} ->
            From ! {self(), string:uppercase(Text)},
            echo()                            % 再帰で次のメッセージを待つ
    end.
```

`receive` はパターンに合うメッセージだけを取り出し、合わないものは郵便箱（メールボックス）に残ります。

### リンクとモニター

`spawn_link` で作ったプロセス同士は**リンク**され、片方が異常終了するともう片方にも伝わります。`monitor` は一方向に終了を知らせてもらう仕組みです。Supervisor はこれを使ってプロセスを見張っています。

```erlang
#!/usr/bin/env escript
main(_) ->
    {Pid, Ref} = spawn_monitor(fun() -> exit(boom) end),   % 作成と同時に監視
    receive
        {'DOWN', Ref, process, Pid, Reason} ->
            io:format("終了を検知: ~p~n", [Reason])         % 終了を検知: boom
    end,

    process_flag(trap_exit, true),            % リンク先の終了をメッセージとして受け取る
    Linked = spawn_link(fun() -> 1 / zero_div() end),
    receive
        {'EXIT', Linked, {badarith, _}} -> io:format("リンク先が badarith で落ちた~n")
    end.                                      % 落ちたプロセスのエラーレポートも表示される

zero_div() -> 0.
```

### gen_server

状態を持つサーバープロセスは、OTP の **gen_server** ビヘイビアで書きます。送受信やタイムアウトなどの定型処理は OTP が受け持ち、自分では「メッセージが来たときにどうするか」だけを書きます。これはモジュールとして `counter.erl` に保存します。

```erlang
-module(counter).
-behaviour(gen_server).

-export([start_link/1, increment/0, value/0]).
-export([init/1, handle_call/3, handle_cast/2]).

%% クライアント側の API
start_link(Initial) -> gen_server:start_link({local, ?MODULE}, ?MODULE, Initial, []).
increment() -> gen_server:cast(?MODULE, increment).   % 返事を待たない
value() -> gen_server:call(?MODULE, value).           % 返事を待つ

%% サーバー側のコールバック
init(Initial) -> {ok, Initial}.

handle_call(value, _From, Count) -> {reply, Count, Count}.

handle_cast(increment, Count) -> {noreply, Count + 1}.
```

```erlang
1> c(counter).                % シェルでコンパイルして読み込む
{ok,counter}
2> counter:start_link(10).
{ok,<0.92.0>}
3> counter:increment(), counter:increment().
ok
4> counter:value().
12
```

Pid の番号（`<0.92.0>`）は実行するたびに変わります。

### OTP アプリケーションの構成

実際のシステムは、gen_server などのワーカーを Supervisor の下に並べた**監視ツリー**として組み立てます。`rebar3 new app my_app` で作られる雛形の Supervisor は次のような形です（コマンドはこのページのチートシートを参照）。

```erlang
-module(my_app_sup).
-behaviour(supervisor).
-export([start_link/0, init/1]).

start_link() -> supervisor:start_link({local, ?MODULE}, ?MODULE, []).

init([]) ->
    SupFlags = #{strategy => one_for_one,   % 落ちた子だけを再起動
                 intensity => 5,            % 10 秒間に 5 回を超えて落ちたら自分も止まる
                 period => 10},
    Children = [#{id => counter,
                  start => {counter, start_link, [0]}}],
    {ok, {SupFlags, Children}}.
```

依存ライブラリは `rebar.config` に書き、Hex（Erlang と Elixir 共通のパッケージリポジトリ）から取得します。

```erlang
%% rebar.config
{deps, [
    cowboy,                % HTTP サーバー（名前だけなら最新版）
    {jsx, "~> 3.1"}        % JSON（バージョンの範囲を指定）
]}.
```

### よく使う標準ライブラリ

```erlang
#!/usr/bin/env escript
main(_) ->
    {{Y, M, D}, _Time} = calendar:local_time(),
    io:format("~p~n", [is_integer(Y + M + D)]),                       % true
    io:format("~p~n", [calendar:day_of_the_week({2026, 12, 12})]),    % 6（土曜日）

    {match, Found} = re:run("a1b22c333", "\\d+", [global, {capture, all, list}]),
    io:format("~p~n", [Found]),                                       % [["1"],["22"],["333"]]

    io:format("~s~n", [base64:encode("hello")]),                      % aGVsbG8=
    Hash = crypto:hash(sha256, "abc"),
    io:format("~s~n", [binary:part(binary:encode_hex(Hash, lowercase), 0, 16)]),  % ba7816bf8f01cfea

    io:format("~s~n", [json:encode(#{<<"name">> => <<"Ann">>, <<"tags">> => [1, 2]})]),
    % {"name":"Ann","tags":[1,2]}（OTP 27 以降の json モジュール）
    io:format("~p~n", [json:decode(<<"{\"ok\":true}">>)]),            % #{<<"ok">> => true}

    Path = filename:join(os:getenv("TMPDIR", "/tmp"), "note.txt"),
    ok = file:write_file(Path, <<"1行目\n2行目\n"/utf8>>),
    {ok, Bin} = file:read_file(Path),
    io:format("~p~n", [length(binary:split(Bin, <<"\n">>, [global, trim]))]),  % 2

    Tab = ets:new(cache, [set]),                                       % メモリ上の高速なテーブル
    ets:insert(Tab, {user_1, "Ann"}),
    io:format("~p~n", [ets:lookup(Tab, user_1)]).                     % [{user_1,"Ann"}]
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `top_words(Text, N)` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```erlang
#!/usr/bin/env escript
main(_) ->
    io:format("~p~n", [top_words("The cat and the hat. The END and the start", 3)]).
    % [{"the",4},{"and",2},{"cat",1}]

top_words(Text, N) ->
    {match, Words} = re:run(string:lowercase(Text), "[a-z']+",
                            [global, {capture, all, list}]),
    Counts = lists:foldl(fun([W], Acc) -> maps:update_with(W, fun(C) -> C + 1 end, 1, Acc) end,
                         #{}, Words),
    Sorted = lists:sort(fun({W1, C1}, {W2, C2}) -> {-C1, W1} =< {-C2, W2} end,
                        maps:to_list(Counts)),
    lists:sublist(Sorted, N).
```

</details>
