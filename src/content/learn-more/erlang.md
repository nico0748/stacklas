---
can:
  - { text: ヘッダーをビット単位で書いた通りに読み、通信の記録や独自の電文を解析できる, see: 通信の記録から接続の拒否を数える }
  - { text: 状態を持って動いているプロセスを止めずに、コードだけを新しくできる, see: 動いたままコードを差し替える }
  - { text: 数千人がつなぎ、1 人の異常がほかへ広がらない通信サーバーを 1 ファイルで書ける, see: 1 接続 1 プロセスのチャットサーバー }
  - { text: 別のマシンのプロセスに、手元と同じ書き方でメッセージを送れる, see: 別のノードのプロセスに送る }
checked: Erlang/OTP 29.2 で実行。rebar3 3.28、Cowboy 2.23、PropEr 1.5。Cowboy と PropEr は GitHub のリリースタグから取得し、Hex からの導入は未実行
---

## この言語ならではの書き方

### ビット単位で電文を組み立てて読む

> 仕様書のビットの並びをそのまま式に書き、組み立てにも読み取りにも使う。

```erlang
#!/usr/bin/env escript
%% 版 3 ビット | 警報 1 ビット | 番号 12 ビット | 温度×10 16 ビット | 名前の長さ 8 ビット | 名前
main(_) ->
    Packet = encode(#{id => 300, alarm => 1, temp => -12.5, name => <<"boiler">>}),
    io:format("~p~n", [Packet]),                        % <<49,44,255,131,6,98,111,105,108,101,114>>
    io:format("~p~n", [decode(<<Packet/binary, 1, 2>>)]),
    % {ok,#{id => 300,name => <<"boiler">>,alarm => 1,temp => -12.5},<<1,2>>}
    io:format("~p~n", [decode(<<7:3, 0:13>>)]),         % {error,{unsupported,7}}

    io:format("~p~n", [[Bit || <<Bit:1>> <= <<16#A5>>]]),  % [1,0,1,0,0,1,0,1]
    Hidden = << <<(Byte bxor 42)>> || <<Byte>> <= <<"secret">> >>,
    io:format("~p~n", [Hidden]).                        % <<"YOIXO^">>

encode(#{id := Id, alarm := Alarm, temp := Temp, name := Name})
  when Id >= 0, Id < 4096, byte_size(Name) < 256 ->     % 欄に入らない値は断る
    <<1:3, Alarm:1, Id:12, (round(Temp * 10)):16/signed, (byte_size(Name)):8, Name/binary>>.

decode(<<1:3, Alarm:1, Id:12, Temp:16/signed, Len:8, Name:Len/binary, Rest/binary>>) ->
    {ok, #{id => Id, alarm => Alarm, temp => Temp / 10, name => Name}, Rest};
decode(<<Version:3, _/bitstring>>) ->
    {error, {unsupported, Version}}.
```

`値:ビット数/型` を並べるだけで、バイトの境目をまたぐ項目も扱えます。シフトやマスクの計算は書きません。`Name:Len/binary` は、直前に読んだ `Len` の長さだけを切り出します。版が 1 でない電文は最初の節に合わないので、次の節へ進みます。組み立てでは、欄に入らない上位ビットが黙って捨てられます（`<<300:8>>` は 44）。`encode` の `when` はその確認です。`<=` は内包表記でバイナリを端から読む矢印で、`<< … >>` で囲めば結果もバイナリになります。

変数に入れるときは、`=` と `<<` の間を空けます。

```erlang
B=<<1, 2>>,
% syntax error before: '<'（=< が「以下」の比較として読まれる）
```

### 動いたままコードを差し替える

> 合計を持って動き続けるプロセスに、止めずに新しい計算方法を使わせる。

```erlang
-module(meter).
-export([start/0, loop/1]).

start() -> spawn(?MODULE, loop, [0]).

loop(Total) ->
    receive
        {add, N} -> loop(Total + N);
        {show, From} -> From ! {total, Total}, loop(Total);
        upgrade -> ?MODULE:loop(Total)          % モジュール名を付けて呼ぶと、最新のコードへ移る
    end.
```

`erl` のシェルから動かします。5 の前に、ファイルの `loop(Total + N)` を `loop(Total + N * 10)` に書き換えて保存しました。

```erlang
1> c(meter).
{ok,meter}
2> P = meter:start().
<0.92.0>
3> P ! {add, 5}, P ! {show, self()}.
{show,<0.85.0>}
4> flush().
Shell got {total,5}
ok
5> c(meter).                                    % 書き換えたファイルを読み込む
{ok,meter}
6> P ! {add, 5}, P ! {show, self()}.
{show,<0.85.0>}
7> flush().
Shell got {total,10}                            % P はまだ古いコードで動いている
ok
8> P ! upgrade, P ! {add, 5}, P ! {show, self()}.
{show,<0.85.0>}
9> flush().
Shell got {total,60}                            % 合計 10 のまま、10 倍する計算に移った
ok
```

Erlang の仮想マシン（VM）は、1 つのモジュールにつき新旧 2 つの版を持てます。`loop(…)` は今動いている版の中で呼び、`?MODULE:loop(…)` は最新の版を呼びます。移るきっかけをメッセージにしておくと、処理の途中で版が変わりません。状態の形も変える場合、gen_server ではリリースを使った更新の中で `code_change/3` コールバックが呼ばれ、古い状態を作り直します。

8 で `upgrade` を送らずに、もう一度 `c(meter)` を実行すると、2 つ前の版が消され、その版で動いていた `P` も終了します（`is_process_alive(P)` が `false` になります）。

### 文字列はリスト、出力は iolist

> 部品を連結せずに入れ子のリストのまま渡し、HTML や応答を書き出す。

```erlang
#!/usr/bin/env escript
main(_) ->
    Scores = [{"Ann", 90}, {"Bob", 75}],
    Html = [<<"<ul>">>,
            [["<li>", Name, $:, integer_to_list(N), "</li>"] || {Name, N} <- Scores],
            "</ul>\n"],
    io:put_chars(Html),                         % <ul><li>Ann:90</li><li>Bob:75</li></ul>
    io:format("~p~n", [iolist_size(Html)]),     % 40
    ok = file:write_file("scores.html", Html),

    io:format("~p ~p ~w~n", [[72, 105], [1, 2], "Hi"]).   % "Hi" [1,2] [72,105]
```

バイト、文字列、バイナリを好きな深さで入れ子にしたリストを iolist と呼びます。ファイルやソケットへ書く関数は、これを端から順に書き出します。`++` でつなぐと左側のリストを毎回コピーしますが、iolist は `[]` で包むだけです。1 本のバイナリがほしいときに、最後に 1 回だけ `iolist_to_binary` を呼びます。

文字列はただの整数のリストなので、`[72, 105]` は `"Hi"` と表示されます。数値のリストをログに出すときは `~w` を使います。iolist に入れられる整数は 0〜255 までで、日本語の文字列はそのままでは渡せません。

```erlang
iolist_to_binary(["日本"]).
% exception error: bad argument
unicode:characters_to_binary(["日本", <<"語"/utf8>>]).
% <<230,151,165,230,156,172,232,170,158>>
```

固定の文言は、`<<"日本"/utf8>>` のように最初からバイナリで書いておきます。iolist はエスケープをしません。名前を利用者から受け取るページでは、`<` や `&` を置き換えてから入れます。

### 返事だけを選んで待つ receive

> ほかのメッセージが先に届いていても、自分の質問への返事だけを受け取る。

```erlang
#!/usr/bin/env escript
-mode(compile).

main(_) ->
    self() ! {mail, 1},                                 % 関係のないメッセージが先にある
    Server = spawn(fun server/0),
    io:format("~p~n", [call(Server, {double, 21})]),    % {ok,42}
    io:format("~p~n", [call(Server, slow)]),            % {error,timeout}
    timer:sleep(200),
    io:format("~p~n", [process_info(self(), messages)]),  % {messages,[{mail,1}]}
    io:format("~p~n", [call(Server, crash)]).           % {error,crashed}

call(Pid, Request) ->
    Ref = monitor(process, Pid, [{alias, reply_demonitor}]),
    Pid ! {Ref, Request},
    receive
        {Ref, Reply} -> {ok, Reply};
        {'DOWN', Ref, process, Pid, Reason} -> {error, Reason}
    after 100 ->
        demonitor(Ref, [flush]),
        {error, timeout}
    end.

server() ->
    receive
        {From, {double, N}} -> From ! {From, N * 2};
        {From, slow} -> timer:sleep(200), From ! {From, late};
        {_, crash} -> exit(crashed)
    end,
    server().
```

`receive` は郵便箱を古い順に見て、パターンに合う最初の 1 通を取り出します。`Ref` はほかと重ならない値で、束縛済みの変数はパターンの中で「等しいか」の比較になるため、この質問への返事だけが合います。同じ `Ref` で相手の終了も見張っているので、相手が落ちても待ち続けません。`alias` を付けた `Ref` は宛先にもなり、時間切れのあとに届いた `late` は捨てられます。

`gen_server:call` の中身もこの形なので、実際の開発では自分で書かずにそちらを使います。どのパターンにも合わないメッセージは郵便箱に残り、メモリを使い続けます。長く動くプロセスには、何にでも合う節を最後に置いて捨てます。

## 一歩進んだ記法

### gen_statem で状態ごとに関数を分ける

> 「開いている」「ロック中」で同じ操作への答えが変わる機械を、表のように書く。

gen_statem は OTP に同梱されています。3 回間違えると 0.5 秒受け付けなくなるドアです。

```erlang
#!/usr/bin/env escript
-module(door).
-mode(compile).
-behaviour(gen_statem).
-export([main/1, init/1, callback_mode/0, closed/3, open/3, blocked/3]).

main(_) ->
    {ok, Door} = gen_statem:start_link(?MODULE, <<"1234">>, []),
    Try = fun(Code) -> gen_statem:call(Door, {code, Code}) end,
    io:format("~p~n", [[Try(<<"0000">>), Try(<<"1111">>), Try(<<"2222">>)]]),
    {Us, Reply} = timer:tc(fun() -> Try(<<"1234">>) end),
    io:format("~p（~p ms 待った）~n", [Reply, Us div 1000]),
    timer:sleep(300),
    io:format("~p~n", [element(1, sys:get_state(Door))]).

callback_mode() -> state_functions.
init(Secret) -> {ok, closed, #{secret => Secret, misses => 0}}.

closed({call, From}, {code, Code}, #{secret := Code} = Data) ->
    {next_state, open, Data#{misses := 0}, [{reply, From, opened}, {state_timeout, 200, close}]};
closed({call, From}, {code, _}, #{misses := 2} = Data) ->
    {next_state, blocked, Data#{misses := 0}, [{reply, From, blocked}, {state_timeout, 500, retry}]};
closed({call, From}, {code, _}, #{misses := N} = Data) ->
    {keep_state, Data#{misses := N + 1}, [{reply, From, wrong}]}.

open(state_timeout, close, Data) -> {next_state, closed, Data};
open({call, From}, _, _) -> {keep_state_and_data, [{reply, From, opened}]}.

blocked({call, _}, _, _) -> {keep_state_and_data, [postpone]};
blocked(state_timeout, retry, Data) -> {next_state, closed, Data}.
```

```text
[wrong,wrong,blocked]
opened（492 ms 待った）
closed
```

状態の名前がそのまま関数の名前になり、引数は「出来事の種類、内容、データ」の 3 つです。戻り値の最後のリストには、返事や時間切れの予約を並べます。`state_timeout` は、別の状態へ移ると自動で取り消されます。1 つ目の節では、`Code` が 2 か所に出てくることで「入力が暗証番号と同じ」という条件になります。

`postpone` は、今は扱えない出来事を取っておき、状態が変わったときに届き直させる指定です。ロック中に来た正しい番号は、約 0.5 秒後に `closed` の関数が受け取りました（待った時間は毎回変わります）。状態が 1 つしかないものは gen_server で書きます。

### ETS を fun2ms の条件で検索する

> メモリ上の表から、条件に合う行だけを取り出したり消したりする。

```erlang
#!/usr/bin/env escript
-include_lib("stdlib/include/ms_transform.hrl").

main(_) ->
    T = ets:new(sessions, [set, public, {write_concurrency, true}]),
    true = ets:insert(T, [{"ann", admin, 3}, {"bob", guest, 0}, {"cid", guest, 41}]),

    Busy = ets:fun2ms(fun({Name, Role, Hits}) when Role =:= guest, Hits > 10 -> {Name, Hits} end),
    io:format("~p~n", [Busy]),
    % [{{'$1','$2','$3'},[{'=:=','$2',guest},{'>','$3',10}],[{{'$1','$3'}}]}]
    io:format("~p~n", [ets:select(T, Busy)]),            % [{"cid",41}]

    Idle = ets:fun2ms(fun({_, _, 0}) -> true end),
    io:format("~p~n", [ets:select_delete(T, Idle)]),     % 1（消した行の数）

    Me = self(),
    [spawn(fun() -> ets:update_counter(T, "ann", {3, 1}), Me ! done end) || _ <- lists:seq(1, 1000)],
    [receive done -> ok end || _ <- lists:seq(1, 1000)],
    io:format("~p~n", [ets:lookup(T, "ann")]).           % [{"ann",admin,1003}]
```

ETS の行を読むと、プロセスの側へコピーされます。`ets:select` に条件を渡せば、VM の中で選り分けて、合った行だけをコピーします。その条件は match spec というデータで、手で書くと最初の出力のようになります。`fun2ms` は、`fun` をコンパイル中にこのデータへ書き換える印で、`fun` は実行されません。

そのため、`fun` を変数に入れて渡すと `Parameter of ets/dbg:fun2ms/1 is not a literal fun` というコンパイルエラーになります。ガードに書けるのも、普通のガードと同じ範囲の式だけです。

最後の部分は、1000 個のプロセスが同じ行を同時に増やしています。`update_counter` は読み取りと加算を 1 回の操作で行うので、数え落としがありません。`lookup` してから `insert` すると、間にほかのプロセスが入り込みます。

### 別のノードのプロセスに送る

> 別の VM で動くプロセスを、手元のプロセスと同じ `!` と `monitor` で扱う。

```erlang
-module(tally).
-export([main/0, loop/1]).

main() ->
    {ok, Peer, Osaka} = peer:start(#{name => osaka, args => ["-pa", "."]}),   % 2 つ目の VM
    Here = spawn(?MODULE, loop, [0]),
    There = spawn(Osaka, ?MODULE, loop, [0]),
    [ask(Pid) || Pid <- [Here, There]],

    monitor(process, There),
    peer:stop(Peer),
    receive
        {'DOWN', _, process, There, Reason} -> io:format("停止: ~p~n", [Reason])
    end,
    There ! {add, 1},                                    % 相手がいなくてもエラーにならない
    halt().

ask(Pid) ->
    Pid ! {add, 5},
    Pid ! {add, 7},
    Pid ! {show, self()},
    receive {total, N, Node} -> io:format("~p ~p ~p~n", [Pid, N, Node]) end.

loop(Total) ->
    receive
        {add, N} -> loop(Total + N);
        {show, From} -> From ! {total, Total, node()}, loop(Total)
    end.
```

```sh
erlc tally.erl && erl -noshell -sname tokyo -s tally main
```

```text
<0.93.0> 12 tokyo@vm
<10390.94.0> 12 osaka@vm
停止: noconnection
```

名前を付けて起動した VM をノードと呼びます。Pid にはノードの情報が入っているので、`ask` は相手がどちらの VM にいるかを気にせずに書けます（Pid とホスト名は環境で変わります）。通信が切れたことも、プロセスの終了と同じ `'DOWN'` で届き、理由が `noconnection` になります。上の例は 1 台の中に 2 つ起動しましたが、別のマシンでも書き方は同じです。

`!` は届いたかどうかを知らせません。最後の行のように相手が消えていてもエラーにならないので、確認が要るときは返事を待つ `gen_server:call` を使います。ノード同士は、同じ合言葉（cookie）を持つ相手に、任意のコードの実行まで許します。接続用のポートをインターネットに開かず、信頼できるネットワークの中だけで使います。

## 小さな実装例

### 通信の記録から接続の拒否を数える

> パケットの記録ファイルをヘッダーまで解き、サーバーごとの失敗を集計する。

`tcpdump` の記録から、接続の申し込み（SYN）と拒否（RST）、通信量を、サーバーとポートごとに数えるプログラムです。`pcap.erl` として保存します。

```erlang
#!/usr/bin/env escript
main([File]) ->
    {ok, <<16#A1B2C3D4:32/little, _:16/binary, 1:32/little, Records/binary>>} = file:read_file(File),
    Stats = packets(Records, #{}),
    [io:format("~s:~p  申し込み ~p  拒否 ~p  ~p バイト~n", [inet:ntoa(Ip), Port, Syn, Rst, Bytes])
     || {{Ip, Port}, {Syn, Rst, Bytes}} <- lists:reverse(lists:keysort(2, maps:to_list(Stats)))].

%% 1 件ずつ: 時刻 8 バイト | 保存した長さ | 元の長さ | 中身
packets(<<_Time:8/binary, Len:32/little, _:32, Frame:Len/binary, Rest/binary>>, Stats) ->
    packets(Rest, count(Frame, Stats));
packets(<<>>, Stats) ->
    Stats.

count(<<_Mac:12/binary, 16#0800:16,                                % Ethernet、中身は IPv4
        4:4, Ihl:4, _, Size:16, _:5/binary, 6, _:16,               % IPv4、中身は TCP（6）
        A, B, C, D, E, F, G, H, _Options:(Ihl - 5)/binary-unit:32,
        From:16, To:16, _:9/binary,                                % TCP
        _:3, Ack:1, _:1, Rst:1, Syn:1, _:1, _/binary>>, Stats) ->
    Server = if From < To -> {{A, B, C, D}, From}; true -> {{E, F, G, H}, To} end,
    First = Syn * (1 - Ack),
    maps:update_with(Server, fun({S, R, Bytes}) -> {S + First, R + Rst, Bytes + Size} end,
                     {First, Rst, Size}, Stats);
count(_, Stats) ->                                                 % UDP や IPv6 は数えない
    Stats.
```

`lo` の通信を記録しながら、8099 番のサーバーに 4 回、誰も待っていない 8098 番に 2 回つないだ結果です。

```sh
tcpdump -i lo -w trace.pcap 'port 8098 or port 8099'
escript pcap.erl trace.pcap
```

```text
127.0.0.1:8099  申し込み 4  拒否 0  204234 バイト
127.0.0.1:8098  申し込み 2  拒否 2  200 バイト
```

`count` の引数が、そのまま 3 つのヘッダーの図になっています。IPv4 のオプションは長さが変わりますが、`(Ihl - 5)/binary-unit:32` と、直前に読んだ値の計算で長さを決められます。TCP の旗は 1 ビットずつ、0 か 1 の数値として変数に入るので、そのまま足せます。途中のどこかが合わないパケットは、最後の節が受けて読み飛ばします。`tcpdump` の記録には管理者の権限が要ります。

サーバーがどちら側かは、ポート番号の小さいほうと決めました。「拒否」は RST の数なので、通信の途中で打ち切られた分も含みます。読めるのは、Ethernet を記録した pcap 形式だけです。[Wireshark](/entries/wireshark/) が既定で保存する pcapng 形式では先頭の値が合わず、`badmatch` で止まります。

### 1 接続 1 プロセスのチャットサーバー

> 接続ごとに独立したプロセスを立て、1 人の異常終了をほかの人に広げない。

つないだ人の発言を全員に配り、`/roll 6` でサイコロを振るサーバーです。`chat.erl` として保存し、`escript chat.erl` で起動します。

```erlang
#!/usr/bin/env escript
-mode(compile).

main(_) ->
    {ok, _} = pg:start_link(),
    Options = [binary, {packet, line}, {active, false}, {reuseaddr, true},
               {backlog, 1024}, {ip, {127, 0, 0, 1}}],        % 自分のマシンからだけ受ける
    {ok, Listen} = gen_tcp:listen(4040, Options),
    spawn(fun() -> accept(Listen) end),
    timer:sleep(infinity).

accept(Listen) ->
    {ok, Socket} = gen_tcp:accept(Listen),
    spawn(fun() -> accept(Listen) end),          % 次の人を待つ係を作り、自分はこの人の担当になる
    ok = gen_tcp:send(Socket, <<"名前: "/utf8>>),
    {ok, Line} = gen_tcp:recv(Socket, 0),
    Name = string:trim(Line),
    ok = pg:join(room, self()),
    say([Name, <<" が入室\n"/utf8>>]),
    ok = inet:setopts(Socket, [{active, once}]),
    loop(Socket, Name).

loop(Socket, Name) ->
    receive
        {say, Text} ->                           % ほかのプロセスから
            ok = gen_tcp:send(Socket, Text),
            loop(Socket, Name);
        {tcp, Socket, Line} ->                   % この人の端末から
            say([Name, ": ", reply(Line)]),
            ok = inet:setopts(Socket, [{active, once}]),
            loop(Socket, Name);
        {tcp_closed, Socket} ->
            pg:leave(room, self()),
            say([Name, <<" が退室\n"/utf8>>])
    end.

reply(<<"/roll ", Max/binary>>) ->
    N = rand:uniform(binary_to_integer(string:trim(Max))),
    [<<"サイコロの目は "/utf8>>, integer_to_list(N), "\n"];
reply(Line) -> Line.

say(Text) -> [Pid ! {say, Text} || Pid <- pg:get_members(room)].
```

別の端末から `nc localhost 4040` でつなぎます。Ann の画面です。

```text
名前: Ann
Ann が入室
Bob が入室
こんにちは
Ann: こんにちは
/roll 6
Ann: サイコロの目は 2
```

`{active, once}` は、届いた 1 行を `{tcp, Socket, Line}` というメッセージに変える指定です。端末からの入力とほかの人の発言が同じ郵便箱に入るので、1 つの `receive` で両方を待てます。1 回ごとに指定し直すため、送りすぎる端末があっても、その入力は郵便箱にたまらず TCP の側で待たされます。`pg` は同梱のプロセスの名簿で、終わったプロセスは自動で外れます。

Bob が `/roll abc` と打つと、`binary_to_integer` の `badarg` で Bob のプロセスが落ち、Bob の接続だけが切れます。入力の検査を書いていなくても、Ann の会話は続き、新しい人も入れます。ただし、落ちたプロセスは `say` まで進まないので、Bob の「退室」は出ません。手元で 5,000 本つないで名前を待たせると、VM のメモリは 1 本あたり約 19 KB 増えました（環境で変わります）。

## ライブラリと組み合わせる

### Cowboy 2 で計測値を WebSocket に配る

> HTTP で届いた計測値を、見ている人ごとに違う条件で選んで送る。

Cowboy は、接続ごとにプロセスを立てる HTTP サーバーです。`rebar3 new app board` でひな形を作り、`rebar.config` を `{deps, [{cowboy, "2.23.0"}]}.` に、`src/board.app.src` の `applications` を `[kernel, stdlib, cowboy]` にします。`src/board_sup.erl` の `ChildSpecs` には、見ている人の名簿を足します。

```erlang
ChildSpecs = [#{id => pg, start => {pg, start_link, []}}],
```

残りは 3 つのファイルです。

```erlang
%% src/board_app.erl
-module(board_app).
-behaviour(application).
-export([start/2, stop/1]).

start(_Type, _Args) ->
    Dispatch = cowboy_router:compile([{'_', [
        {"/temps/:room", temp_h, []},
        {"/live", live_h, []}
    ]}]),
    {ok, _} = cowboy:start_clear(http, [{port, 8080}], #{env => #{dispatch => Dispatch}}),
    board_sup:start_link().

stop(_State) -> cowboy:stop_listener(http).
```

```erlang
%% src/temp_h.erl
-module(temp_h).
-export([init/2]).

init(#{method := <<"POST">>, bindings := #{room := Room}} = Req0, State) ->
    {ok, Body, Req} = cowboy_req:read_body(Req0),
    #{<<"temp">> := Temp} = json:decode(Body),
    [Pid ! {temp, Room, Temp} || Pid <- pg:get_members(viewers)],
    {ok, cowboy_req:reply(204, Req), State};
init(Req, State) ->
    {ok, cowboy_req:reply(405, Req), State}.
```

```erlang
%% src/live_h.erl
-module(live_h).
-behaviour(cowboy_websocket).
-export([init/2, websocket_init/1, websocket_handle/2, websocket_info/2]).

init(Req, _State) -> {cowboy_websocket, Req, 30}.                    % 状態は「何度から知らせるか」
websocket_init(Limit) -> pg:join(viewers, self()), {[], Limit}.

websocket_handle({text, New}, _) -> {[], binary_to_integer(New)};    % ブラウザから
websocket_handle(_, Limit) -> {[], Limit}.

websocket_info({temp, Room, Temp}, Limit) when Temp >= Limit ->      % ほかのプロセスから
    {[{text, json:encode(#{room => Room, temp => Temp})}], Limit};
websocket_info(_, Limit) -> {[], Limit}.
```

`rebar3 shell` で起動します。WebSocket で `/live` につないだ 2 人のうち、B だけが `20` を送ってから、計測値を届けた結果です（JSON の項目の順は、起動ごとに変わることがあります）。

```sh
curl localhost:8080/temps/kitchen -d '{"temp": 25}'     # B に {"room":"kitchen","temp":25}
curl localhost:8080/temps/server -d '{"temp": 41.5}'    # A と B に {"room":"server","temp":41.5}
```

URL の `:room` もリクエストの種類も、`init` の引数のパターンで受け取ります。`gen_tcp` だけで書くと `receive` の繰り返しを自分で持ちますが、ここでは届いたメッセージごとに `websocket_info` が呼ばれ、送りたいものを戻り値のリストで返します。`Limit` は接続ごとのプロセスが持つので、誰の設定かを管理する表は要りません。

B が `abc` を送ると、B の接続だけが番号 1011（サーバーの異常）で閉じ、A には届き続けます。JSON の形が違う POST には 500 が返り、サーバーは動き続けます。

### EUnit と PropEr で反例を見つける

> 「変換して戻すと元通り」という性質だけを書き、壊れる入力を自動で探す。

EUnit は OTP に同梱、PropEr は `rebar.config` に書いて追加します。

```erlang
{profiles, [{test, [{deps, [{proper, "1.5.0"}]}]}]}.
```

```erlang
%% src/tags.erl
-module(tags).
-export([encode/1, decode/1]).

encode(Tags) -> iolist_to_binary(lists:join(",", Tags)).
decode(Text) -> binary:split(Text, <<",">>, [global]).
```

```erlang
%% test/tags_tests.erl
-module(tags_tests).
-include_lib("proper/include/proper.hrl").     % eunit.hrl より先に書く
-include_lib("eunit/include/eunit.hrl").

example_test() ->
    ?assertEqual([<<"otp">>, <<"web">>], tags:decode(tags:encode([<<"otp">>, <<"web">>]))).

prop_round_trip() ->
    ?FORALL(Tags, list(binary()), Tags =:= tags:decode(tags:encode(Tags))).

property_test() ->
    ?assert(proper:quickcheck(prop_round_trip(), [{to_file, user}])).
```

`rebar3 eunit` を実行すると、例を 1 つ書いた `example_test` は通り、性質のほうが失敗します。

```text
Failed: After 2 test(s).
[]
```

空のリストが `[<<>>]` になって戻っていました。`list(binary())` を `non_empty(list(binary()))` に変えて空を除くと、次の反例が出ます。

```text
Failed: After 29 test(s).
[<<167,187,166,180,…>>, …]           （10 個のバイナリ）

Shrinking .....(5 time(s))
[<<44>>]
```

`44` はカンマの文字コードです。PropEr は、見つけた大きな入力を、失敗したまま小さくしていきます（入力は毎回変わります）。区切り文字をやめ、長さを先に書く形に直すと、100 件の入力がすべて通ります。

```erlang
encode(Tags) -> << <<(byte_size(T)):32, T/binary>> || T <- Tags >>.
decode(Text) -> [T || <<Len:32, T:Len/binary>> <= Text].
% OK: Passed 100 test(s).
```

長さの欄は 32 ビットです。16 ビットでは、65,536 バイトのタグの長さが 0 として書かれます。

EUnit だけなら、思いついた入力を 1 つずつ書くことになります。性質が言葉にできる変換や並べ替えには PropEr、決まった値を確かめたい計算には EUnit の例を使います。
