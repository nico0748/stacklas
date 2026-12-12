---
intro: MATLAB の基本文法を、手を動かしながら上から順に読めるようにまとめています。MATLAB はすべての値を行列として扱う、数値計算向けの言語です。コードはコマンドウィンドウに貼るか、.m ファイル（スクリプト）に保存して実行できます。ライセンスがない場合は、多くのコードが互換のオープンソース実装 GNU Octave でも動きます（string 型・table・dictionary・arguments ブロックなどは Octave では未対応か一部のみ対応）。
requires: MATLAB R2022b 以降（dictionary、arguments ブロック、スクリプト内のローカル関数を使うため）
playground: https://matlab.mathworks.com/
resources:
  - { label: MATLAB 入門（MATLAB Onramp・無料の対話型講座）, url: https://matlabacademy.mathworks.com/ }
  - { label: MATLAB ドキュメント（日本語）, url: https://jp.mathworks.com/help/matlab/ }
  - { label: GNU Octave ドキュメント, url: https://docs.octave.org/latest/ }
---

### はじめの一歩

デスクトップ版のほか、ブラウザで動く MATLAB Online（無料枠あり）でも試せます。コマンドウィンドウに式を打つとすぐ結果が表示され、文末に `;` を付けると表示を省略します。

```matlab
disp("Hello, World!")
name = "MATLAB";
fprintf("こんにちは、%s さん\n", name)
x = 3 + 4          % ; がないので「x = 7」と表示される
```

コードを `hello.m` に保存し、コマンドウィンドウで `hello` と打つとスクリプトとして実行されます。コメントは `%`、複数行のコメントは `%{ ... %}` です。ターミナルからは `matlab -batch "hello"` で GUI なしに実行できます。

### 変数と基本の型

数値は既定ですべて倍精度浮動小数点数（`double`）です。`class()` で型を確かめられます。

```matlab
count = 3;              % double（整数に見えても double）
n = int32(7);           % 整数型は明示的に作る
ok = true;              % logical
s = "text";             % string（ダブルクォート）
c = 'text';             % char 配列（シングルクォート、古くからの文字列）

class(count)            % 'double'
7 / 2                   % 3.5000
idivide(int32(7), int32(2))   % 3（整数の割り算は切り捨てを指定）
mod(7, 2)               % 1
2^10                    % 1024
pi                      % 3.1416（format long で桁数を増やせる）
```

値を表示しなかった式の結果は、自動的に変数 `ans` に入ります。

### 行列とベクトル

`[ ]` の中で、スペースかカンマで列を、`;` で行を区切ります。添字は 1 から始まり、`end` で最後の要素を指せます。

```matlab
v = [3 1 4 1 5];        % 行ベクトル（1×5）
w = [1; 2; 3];          % 列ベクトル（3×1）
r = 1:5;                % [1 2 3 4 5]
t = 0:0.25:1;           % 0 から 1 まで 0.25 刻み
lin = linspace(0, 1, 5);

v(1)                    % 3
v(end)                  % 5
v(2:3)                  % [1 4]
v(v > 2)                % [3 4 5]（論理インデックス）
numel(v), sum(v), mean(v)   % 5, 14, 2.8

A = [1 2; 3 4];
size(A)                 % [2 2]
A'                      % 転置 [1 3; 2 4]
A * A                   % 行列の積 [7 10; 15 22]
A .* A                  % 要素ごとの積 [1 4; 9 16]
A \ [5; 6]              % 連立方程式 A x = b の解 [-4; 4.5]
zeros(2, 3), ones(2), eye(3), rand(2)
```

`*`、`/`、`^` は行列演算、前に `.` を付けた `.*`、`./`、`.^` は要素ごとの演算です。この区別が MATLAB で最初につまずきやすい点です。

### 文字列

`"..."` の string は `+` で連結でき、配列にもできます。書式付きの文字列は `sprintf` や `compose` で作ります。

```matlab
lang = "matlab";
upper(lang)                       % "MATLAB"
strlength(lang)                   % 6
"Hello, " + lang                  % "Hello, matlab"
sprintf("%s は %d 歳、%.1f%%", "Alice", 31, 12.345)   % "Alice は 31 歳、12.3%"

parts = split("a,b,c", ",")       % 3×1 の string 配列 ["a"; "b"; "c"]
join(parts, "-")                  % "a-b-c"
contains(lang, "lab")             % true（logical 1）
replace(lang, "mat", "MAT")       % "MATlab"
string(42) + "!"                  % "42!"
str2double("3.14") * 2            % 6.2800
```

`'...'` の char 配列は文字の行ベクトルで、`['abc' 'def']` のように `[ ]` で連結します。古いコードや Octave では char 配列が主流です。

### 条件分岐とループ

ブロックは `end` で閉じます。「等しくない」は `~=`、否定は `~` です。

```matlab
score = 72;
if score >= 80
    grade = "A";
elseif score >= 60
    grade = "B";
else
    grade = "C";
end
disp(grade)                       % B

for i = 1:3
    fprintf("%d ", i)             % 1 2 3
end
fprintf("\n")

n = 0;
while n < 3
    n = n + 1;
end

switch "b"
    case "a"
        disp("りんご")
    case {"b", "c"}
        disp("バナナかチェリー")  % バナナかチェリー
    otherwise
        disp("その他")
end
```

MATLAB では、ループよりも行列演算（ベクトル化）で書くほうが簡潔で速くなります。たとえば合格者数は `sum(scores >= 60)` で数えられます。

### 関数

関数は `function 出力 = 名前(入力)` で定義します。ファイル名と同じ名前の関数を `.m` ファイルに書くか、スクリプトの末尾にローカル関数として書きます。出力を複数返せるのが特徴です。

```matlab
% stats.m（またはスクリプトの末尾）
function [m, s] = stats(x)
    m = mean(x);
    s = std(x);
end
```

```matlab
[m, s] = stats([2 4 4 4 5 5 7 9])    % m = 5, s = 2.1381
m = stats([1 2 3])                   % 出力を 1 つだけ受け取る

square = @(x) x.^2;                  % 無名関数（関数ハンドル）
square(1:4)                          % [1 4 9 16]
arrayfun(@(k) k * 10, 1:3)           % [10 20 30]
```

R2019b 以降は `arguments` ブロックで引数の型・サイズ・既定値・検証を宣言できます。

```matlab
function out = greet(name, greeting)
    arguments
        name (1,1) string
        greeting (1,1) string = "こんにちは"
    end
    out = greeting + "、" + name;
end
```

### セル配列と構造体

型や大きさの違う値をまとめるには、セル配列 `{ }` か構造体を使います。

```matlab
c = {42, "text", [1 2 3]};      % セル配列
c{2}                            % "text"（中身を取り出すのは { }）
numel(c)                        % 3

user.name = "Alice";            % 構造体はフィールドに代入するだけで作れる
user.age = 31;
user.tags = ["admin", "dev"];
user.tags(2)                    % "dev"
fieldnames(user)                % {'name'; 'age'; 'tags'}
isfield(user, "email")          % false

people = struct("name", {"Ann", "Bob"}, "age", {20, 30});   % 構造体配列
[people.age]                    % [20 30]
```

### table と dictionary

表形式のデータは `table` で扱います。列名でアクセスでき、CSV の読み書きやグループ集計の関数が揃っています。

```matlab
T = table(["Alice"; "Bob"; "Carol"; "Dave"], ["dev"; "sales"; "dev"; "sales"], ...
          [88; 72; 95; 60], 'VariableNames', ["name", "dept", "score"]);

T.score'                        % [88 72 95 60]
T(T.score >= 70, ["name", "score"])     % 70 点以上の行
sortrows(T, "score", "descend")
groupsummary(T, "dept", "mean", "score")   % dept ごとの平均（dev 91.5 / sales 66）

writetable(T, "scores.csv");
T2 = readtable("scores.csv");
```

キーと値の対応表は R2022b からの `dictionary` を使います（それ以前は `containers.Map`）。

```matlab
prices = dictionary(["apple", "kiwi"], [120, 80]);
prices("banana") = 100;
prices("kiwi")                  % 80
isKey(prices, "grape")          % false
keys(prices)                    % キーの一覧（string 配列）
```

### グラフ描画

数行でグラフを描けるのが MATLAB の強みです。

```matlab
x = linspace(0, 2*pi, 100);
plot(x, sin(x), "LineWidth", 1.5)
hold on                         % 同じ図に重ねる
plot(x, cos(x), "--")
hold off
xlabel("x"), ylabel("y"), title("sin と cos")
legend("sin", "cos"), grid on

tiledlayout(1, 2)               % 図を 1×2 に分割
nexttile, histogram(randn(1000, 1))
nexttile, scatter(rand(50, 1), rand(50, 1))

exportgraphics(gcf, "plot.png", "Resolution", 150)   % 画像に保存
```

### エラー処理

エラーは `error` で投げ、`try` / `catch` で受け止めます。エラー情報は `MException` オブジェクトとして受け取れます。

```matlab
function port = parse_port(text)
    port = str2double(text);              % 数値でなければ NaN
    if isnan(port)
        error("myapp:notNumber", "数値ではありません: %s", text);
    end
    if port <= 0 || port >= 65536
        error("myapp:outOfRange", "範囲外のポート番号: %d", port);
    end
end
```

```matlab
try
    parse_port("http");
catch ME
    disp("エラー: " + ME.message)         % エラー: 数値ではありません: http
    disp(ME.identifier)                   % myapp:notNumber
end
```

`&&` と `||` はスカラーの条件用（短絡評価）、`&` と `|` は配列の要素ごとの論理演算です。警告は `warning(...)` で出します。

### クラス

`classdef` でクラスを定義します。既定は値クラス（代入でコピーされる）で、`< handle` を付けると参照で共有されるハンドルクラスになります。

```matlab
% BankAccount.m
classdef BankAccount < handle
    properties
        Owner string
        Balance (1,1) double = 0
    end

    methods
        function obj = BankAccount(owner)
            obj.Owner = owner;
        end

        function deposit(obj, amount)
            arguments
                obj
                amount (1,1) double {mustBePositive}
            end
            obj.Balance = obj.Balance + amount;
        end
    end
end
```

```matlab
acc = BankAccount("Alice");
acc.deposit(100);
acc.Balance                     % 100
acc2 = acc;                     % ハンドルクラスなので同じオブジェクトを指す
acc2.deposit(50);
acc.Balance                     % 150
```

### 速く書くコツ（事前確保とベクトル化）

ループで配列を 1 要素ずつ伸ばすと、そのたびにメモリの確保し直しが起きて遅くなります。先に大きさを確保するか、ループ自体をベクトル演算に置き換えます。

```matlab
n = 1e6;

tic
y = zeros(1, n);                % 事前確保
for k = 1:n
    y(k) = k^2;
end
toc                             % 経過時間を表示

tic
y2 = (1:n).^2;                  % ベクトル化（さらに速い）
toc

isequal(y, y2)                  % true
```

処理のどこが遅いかは `profile on` → 実行 → `profile viewer` で調べられます。

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を table で返す関数 `top_words(text, n)` を書いてみましょう。大文字・小文字は区別せず、同数の場合はアルファベット順にします。

<details>
<summary>解答例</summary>

```matlab
function top = top_words(text, n)
    arguments
        text (1,1) string
        n (1,1) double = 3
    end
    words = regexp(lower(text), "[a-z']+", "match");
    [u, ~, idx] = unique(words);
    counts = accumarray(idx(:), 1);
    T = table(u(:), counts, 'VariableNames', ["word", "count"]);
    T = sortrows(T, ["count", "word"], ["descend", "ascend"]);
    top = T(1:min(n, height(T)), :);
end

% top_words("The cat and the hat. The END and the start")
% → the 4 / and 2 / cat 1 の 3 行の table
```

</details>
