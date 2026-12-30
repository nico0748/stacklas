---
can:
  - { text: 雑音に埋もれた振動の波形から、どの周波数が含まれるかを数行で調べられる, see: 雑音に埋もれた振動数を見つける }
  - { text: 物理の運動方程式を書き写し、着地の瞬間まで計算して軌道を描ける, see: 空気抵抗のある打球の飛距離 }
  - { text: 教科書の行列の式を 1 行ずつ写して、位置の測定から速度を推定できる, see: 揺れる位置の測定から速度を出す }
  - { text: 写真に写った部品の数を数え、直径を測れる, see: 画像処理ツールボックスで部品を数える }
  - { text: 制御系のブロック線図を組み立て、設定を変えながら何度も動かせる, see: Simulink のモデルをコードで動かす }
note: 出力は GNU Octave で動かして確かめた値です。MATLAB でしか動かないコードは本文でそう断り、出力は載せていません。
checked: GNU Octave 8.4 と 11.3 で実行（画像の節は 8.4 と image 2.14、Python 側は Python 3.13 と scikit-learn 1.10）。arguments、timetable、Simulink の組み立て、uifigure、Python の呼び出しの 5 節は MATLAB が必要なため動かさず、MathWorks の公式文書で書き方を確かめた
---

## この言語ならではの書き方

### end と [] で行列を作り変える

> 列を足す、行を消す、条件に合う値だけ書き換える、といった編集を代入だけで済ませる。

```matlab
A = [1 2 3; 4 5 6];
A(end+1, :) = [7 8 9];        % 下に 1 行足す
A(:, 2) = [];                 % 2 列目を消す → [1 3; 4 6; 7 9]
A(:)'                         % [1 4 7 3 6 9]（列の順に 1 本へ伸ばす）
A(5)                          % 6（列の順に数えて 5 番目）
A(A > 6) = 6;                 % 6 を超える値だけ書き換える → [1 3; 4 6; 6 6]
A(:, end+1) = sum(A, 2)       % 右に合計の列を足す → [1 3 4; 4 6 10; 6 6 12]
A(:, [3 1 2])                 % 列を並べ替える → [4 1 3; 10 4 6; 12 6 6]

v = 10:10:50;
v(end:-1:1)                   % [50 40 30 20 10]
v([1 end]) = []               % [20 30 40]（両端を消す）

B = eye(2);
B(3, 4) = 7                   % [1 0 0 0; 0 1 0 0; 0 0 0 7]（エラーにならず広がる）
```

`end` は「この次元の最後の番号」を表す数で、`end+1` や `end/2` のように計算にも使えます。存在しない場所へ代入すると行列のほうが広がり、間は 0 で埋まります。空の行列 `[]` を代入すると、その行や列が消えます。消した後の行列は自動で詰まるので、`for` の中で 1 行ずつ消すと番号がずれます。条件に合う行は `A(A(:, 1) > 3, :) = []` とまとめて消します。

範囲の外を読むとエラーになりますが、書き込みは止めてくれません。添字の書き間違いは、最後の `B` のように大きさが変わって初めて分かります。大きさの決まった行列に代入するときは、`size` で確かめる 1 行を入れておくと早く気づけます。

### 行ベクトルと列ベクトルの組み合わせ

> 総当たりの差の表や、列ごとの平均を引いた表を、ループなしの 1 行で作る。

```matlab
X = [170 60; 160 50; 180 82];      % 1 行が 1 人、1 列目が身長、2 列目が体重
X - mean(X)                        % [0 -4; -10 -14; 10 18]（各列の平均を引く）

place = [1 4 9];
abs(place - place')                % [0 3 8; 3 0 5; 8 5 0]（総当たりの距離）

price = [100; 250];                % 縦に商品、横に個数
price .* [1 5 10]                  % [100 500 1000; 250 1250 2500]
```

`mean(X)` は 1×2 の行ベクトルで、3×2 の `X` とは大きさが違います。片方の長さが 1 の向きは、もう片方に合わせて繰り返されるので、平均がすべての行から引かれます。横と縦のベクトルを計算すると、両方の向きに伸びて表になります。R2016b より前のコードにある `bsxfun(@minus, X, mean(X))` は、同じことを明示的に書いた形です。

困るのは、縦と横が混ざっていてもエラーにならない点です。

```matlab
actual = [10; 20; 30];             % 列
pred   = [11 19 30];               % 行
sqrt(mean((actual - pred).^2))           % [12.1518 8.2260 12.9099]（3×3 の差から計算された）
sqrt(mean((actual(:) - pred(:)).^2))     % 0.8165
```

ベクトルの向きが分からないときは、`x(:)` で列ベクトルにそろえてから計算します。

### バックスラッシュで式を当てはめる

> 測った値に一番よく合う係数を、行列の割り算 1 つで求める。

車の速さと停止距離から、`距離 = b(1)×速さ + b(2)×速さ²` の係数を求めます。

```matlab
v = [20 40 60 80 100]';            % 速さ（km/h）
d = [9 22 44 76 112]';             % 停止距離（m）

b = [v v.^2] \ d                   % [0.1933; 0.0093]
[120 120^2] * b                    % 157.0174（120 km/h のときの予測）

size(v' \ d')                      % [5 5]（行ベクトルのまま割った場合）
```

`X \ d` は「`X * b` が `d` になる `b`」を求める演算子です。式の数と未知数の数が同じなら連立方程式を解き、上のように測定のほうが多いときは、ずれの 2 乗の合計が最も小さくなる `b` を返します。`X` の列には好きな式を並べられるので、`[ones(size(t)) t sin(t)]` とすれば、直線に波を足した式も当てはめられます。多項式だけなら `polyfit` でも書けますが、定数項を外したこの例のような式は `\` で書きます。

教科書の公式どおりに `inv(X'*X) * X' * d` と書くこともできますが、誤差が大きくなりやすいので使いません。測定値を行ベクトルのまま渡すと、エラーにならずに 5×5 の行列が返ります。

### 受け取る数で変わる戻り値

> 代入なしなら図を描き、2 つ目の結果は求められたときだけ計算する関数を作る。

```matlab
% trend.m
function [slope, residual] = trend(t, y)
    p = polyfit(t, y, 1);
    if nargout == 0                      % 受け取る変数がない → 図を描く
        plot(t, y, "o", t, polyval(p, t), "-")
        title(sprintf("傾き %.2f", p(1)))
        return
    end
    slope = p(1);
    if nargout > 1                       % 2 つ目がほしいときだけ計算する
        residual = y - polyval(p, t);
    end
end
```

```matlab
t = 0:4;
y = [1.0 2.1 2.9 4.2 4.8];
trend(t, y)                              % 図だけが出る
slope = trend(t, y)                      % 0.9700
[~, residual] = trend(t, y)              % [-0.0600 0.0700 -0.1000 0.2300 -0.1400]

[top, where] = max([3 9 4])              % top = 9, where = 2
[rows, cols] = size(zeros(2, 3, 4))      % rows = 2, cols = 12
[rows, cols, ~] = size(zeros(2, 3, 4))   % rows = 2, cols = 3
```

関数は、呼び出し側がいくつ受け取るかを `nargout` で知ることができます。戻り値は 1 つの組ではなく別々の値なので、`max` は 1 つで受ければ最大値だけ、2 つで受ければ位置も返します。Control System Toolbox の `bode` のように、代入しなければ図を描き、代入すれば数値を返す関数も、この仕組みで作られています。要らない戻り値の位置には `~` を置きます。

同じ関数でも、受け取る数によって値の意味が変わることがあります。`size` を 2 つで受けると、最後の変数には残りの次元をすべて掛けた数が入ります。カラー画像は縦×横×3 なので、`[h, w] = size(img)` では幅が 3 倍になります。

### c{:} と s.name で引数に広げる

> 構造体の配列から 1 項目を取り出し、図の設定をまとめて関数へ渡す。

```matlab
runs = struct("name", {"a.csv", "b.csv", "c.csv"}, "bytes", {120, 4500, 80});
total = sum([runs.bytes])                % 4700
big = runs([runs.bytes] > 100);          % 大きいものだけ残す
{big.name}                               % {"a.csv", "b.csv"}
[runs.done] = deal(false);               % 全員に同じ項目を足す

style = {"LineWidth", 2, "Color", "r"};
plot([3 1 2], style{:})                  % plot([3 1 2], "LineWidth", 2, "Color", "r")

A = cat(3, [1 2; 3 4], [5 6; 7 8]);      % 2×2×2 の配列
index = repmat({":"}, 1, ndims(A));      % {":", ":", ":"}
index{3} = 2;                            % 何番目の次元で切るかを、変数で決める
A(index{:})                              % [5 6; 7 8]
```

`runs.bytes` や `style{:}` は 1 つの値ではなく、カンマで区切った値の並びとしてその場に置かれます。`[runs.bytes]` は `[120, 4500, 80]` と、`plot(x, style{:})` は引数を 1 つずつ書いたのと同じです。左辺の `[runs.done]` は、代入先を 3 つ並べた形になります。フォルダの中身を返す `dir("*.csv")` も構造体の配列なので、`{files.name}` でファイル名の一覧になります。

最後の例のように、添字も丸ごとセル配列から広げられます。何次元の配列が来るか分からない関数で、`A(:, :, 2)` と `A(:, 2)` を書き分けずに済みます。

`isempty(runs.name)` は、引数を 3 つ渡したことになってエラーになります。1 つだけ調べるなら `isempty(runs(1).name)` と番号を付けます。

### かっこのない呼び出しと空白

> `hold on` が動く理由を知り、変数名がただの文字として渡る間違いを防ぐ。

```matlab
x = 1:3;
name = "run1.mat";
save(name, "x")
clear x                    % clear('x') と同じ
try
    load name              % load('name') と同じ。変数の中身は使われない
catch
    disp("name という名前のファイルはありません")
end
load(name)
disp(x)                    % 1 2 3

a = 5;
[a - 1]                    % 4
[a -1]                     % [5 -1]（空白で区切られた 2 つの値）
```

関数名の後ろに空白を置いて語を並べると、残りの語がそのまま文字として渡されます。`hold on` は `hold('on')`、`format long` は `format('long')`、`close all` は `close('all')` です。打つ文字を減らすための形なので、変数の値を渡すとき、戻り値を受け取るときは、かっこを付けて呼びます。

`[ ]` の中では、空白が列の区切りにもなります。`-` の左にだけ空白があると、引き算ではなく「5 と -1」と読まれます。式を入れるときは、両側に空白を置くか、両側とも詰めます。

## 一歩進んだ記法

### 式を関数ハンドルで解法に渡す

> 方程式、積分、曲線の当てはめを、式を 1 行書いて標準の関数に解かせる。

```matlab
g = 9.81;
fall = @(t) g * t.^2 / 2;                % t 秒で落ちる距離。g の値はここで固定される
g = 1.62;                                % 後から変えても影響しない
fall(2)                                  % 19.6200
fzero(@(t) fall(t) - 100, [0 10])        % 4.5152（100 m 落ちる時刻）
integral(@(x) exp(-x.^2), -Inf, Inf)     % 1.7725

t = 0:5;                                 % 薬の血中濃度を 1 時間ごとに測った
y = [90 63 45 32 22 16];
model = @(p, t) p(1) * exp(-p(2) * t);
cost  = @(p) sum((y - model(p, t)).^2);
p = fminsearch(cost, [50 0.1])           % [89.8217 0.3475]
half_life = log(2) / p(2)                % 1.9947
```

`@(t) 式` で作った関数は、値として変数に入れたり、ほかの関数に渡したりできます。式の中の `g` は作った瞬間の値で固定され、後の代入に左右されません。`fall` を `@(t) fall(t) - 100` と包み直しているように、引数の形を相手に合わせるときにも使います。`fzero` は値が 0 になる点を、`fminsearch` は値が最も小さくなる点を探します。

`integral` は計算する点をベクトルでまとめて渡してきます。`@(x) x^2` と書くと、行列のべき乗とみなされて次のエラーになります（Octave の文面）。渡す式には `.^` や `.*` を使います。

```text
for x^y, only square matrix arguments are permitted and one argument must be scalar.  Use .^ for elementwise power.
```

### diff で連続した区間を切り出す

> しきい値を超えていた時間帯の始まり、長さ、最高値を、ループなしで求める。

```matlab
temp = [68 71 75 80 82 79 70 66 77 83 81 69];   % 10 分ごとの温度
hot = temp > 72;                                % 0 0 1 1 1 1 0 0 1 1 1 0

turn  = diff([false hot false]);                % 入った所が 1、出た所が -1
first = find(turn == 1);
last  = find(turn == -1) - 1;
count = last - first + 1;
[first; last; count]                            % [3 9; 6 11; 4 3]

group = cumsum(turn(1:end-1) == 1);             % 何回目の区間かを表す番号
peak  = accumarray(group(hot)', temp(hot)', [], @max)'   % [82 83]
fprintf("%d 番目から %d 点、最高 %d 度\n", [first; count; peak]);
% 3 番目から 4 点、最高 82 度
% 9 番目から 3 点、最高 83 度
```

`hot` は 0 と 1 の列なので、隣との差を取る `diff` を当てると、変わり目だけが 1 か -1 になります。両端に `false` を足すのは、最初や最後から超えている場合にも変わり目を作るためです。始まりの印を `cumsum` で足し上げれば区間の番号になり、`accumarray` が番号ごとに値を集めて `@max` に渡します。

`fprintf` は、行列を渡すと列の順に値を取り出し、書式を必要なだけ繰り返します。1 区間分の値を縦に並べて渡すと、区間の数だけ行が出ます。

### arguments で名前付き引数を受け取る

> `Window=9` のように名前で渡せる引数を作り、間違った値を呼び出しの時点で止める。

`Method="median"` のような呼び方は、R2021a 以降の MATLAB の機能です（`arguments` ブロックは R2019b から）。このコードは Octave では動きません。

```matlab
% smooth_signal.m
function y = smooth_signal(x, options)
    arguments
        x (1,:) double {mustBeFinite}
        options.Window (1,1) double {mustBeInteger, mustBePositive} = 5
        options.Method (1,1) string ...
            {mustBeMember(options.Method, ["mean", "median"])} = "mean"
        options.Label (1,1) string
    end
    if options.Method == "mean"
        y = movmean(x, options.Window);
    else
        y = movmedian(x, options.Window);
    end
    if isfield(options, "Label")             % 既定値がないので、渡されたかを調べる
        plot(y), title(options.Label)
    end
end
```

```matlab
x = randn(200, 1);
y = smooth_signal(x);                                   % 全部既定値
y = smooth_signal(x, Method="median", Window=9);        % 順番は自由
y = smooth_signal(x, "Window", 9);                      % R2020b までの書き方
y = smooth_signal(x, Window=2.5);                       % エラー: 整数でない
```

`options.Window` のように、構造体の項目の形で宣言した引数が、名前で渡す引数になります。`Color` や `LineWidth` を受け取る `plot` と同じ呼び方を、自分の関数にも付けられます。既定値のない項目は、渡されなければ構造体の中に現れません。

宣言は検査だけでなく変換もします。`(1,:)` と書いた `x` に列ベクトルを渡すと、行ベクトルに直されて届きます。形を変えずに止めたいときは、`x double {mustBeRow}`（R2024b 以降）のように検査の関数だけを使います。

### + や < の意味をクラスで決める

> 誤差付きの測定値を普通の数と同じ式で計算し、誤差も一緒に伝える。

```matlab
% Measured.m
classdef Measured
    properties (SetAccess = private)
        Value
        Err
    end
    methods
        function obj = Measured(value, err)
            obj.Value = value;
            obj.Err = err;
        end
        function r = plus(a, b)                 % a + b
            r = Measured(a.Value + b.Value, hypot(a.Err, b.Err));
        end
        function r = mtimes(a, b)               % a * b
            v = a.Value * b.Value;
            r = Measured(v, hypot(b.Value * a.Err, a.Value * b.Err));   % 値が 0 でも割らない
        end
        function r = lt(a, b)                   % a < b（誤差の 2 倍を見込んでも小さいか）
            r = a.Value + 2 * a.Err < b.Value - 2 * b.Err;
        end
        function disp(obj)                      % 表示のしかた
            fprintf("%.2f ± %.2f\n", obj.Value, obj.Err);
        end
    end
end
```

```matlab
w = Measured(12.0, 0.1);
h = Measured(5.0, 0.2);
disp(w + h)                      % 17.00 ± 0.22
disp(w * h)                      % 60.00 ± 2.45
h < w                            % 1
w < Measured(12.3, 0.1)          % 0（誤差の範囲で区別できない）
```

演算子には 1 つずつ関数の名前があり、`+` は `plus`、`*` は `mtimes`、`.*` は `times`、`<` は `lt`、`[a, b]` は `horzcat` です。同じ名前のメソッドを書くと、演算子がそのメソッドを呼びます。`handle` を継承していないクラスの値は、数と同じように代入でコピーされるので、計算の結果は新しい `Measured` として返します。

`2 * w` でも `mtimes` が呼ばれますが、`a` はただの数で `a.Value` がないため、エラーになります。数とも計算したいなら、メソッドの先頭で `if ~isa(a, "Measured"), a = Measured(a, 0); end` と変換します。`w - h` には `minus` が別に要ります。

### timetable で測定時刻をそろえる

> 測った間隔の違う 2 つの記録を、1 時間ごとの 1 枚の表にまとめる。

MATLAB の機能で、Octave では動きません。`temp.csv` は 10 分ごとの室温、`power.csv` は不定期に記録した消費電力（列は `Time,Watt`）です。

```text
Time,Temp
2026-07-01 09:00:00,24.1
2026-07-01 09:10:00,24.3
```

```matlab
temp  = readtimetable("temp.csv");       % 日時の列が、行のラベルになる
watt  = readtimetable("power.csv");

hourly = retime(temp, "hourly", "mean");            % 1 時間ごとの平均
both = synchronize(temp, watt, "hourly", "mean");  % 2 つを同じ時刻の行に並べる

morning = both(timerange("2026-07-01 09:00", "2026-07-01 12:00"), :);
both.Smooth = movmean(both.Temp, hours(3), "SamplePoints", both.Time);

plot(both.Time, both.Temp)
yyaxis right                             % 右側に別の目盛りを作る
plot(both.Time, both.Watt)
```

`timetable` は、行の番号の代わりに日時を持つ表です。`retime` は時刻の刻みを変え、`synchronize` は 2 つの表の時刻を合わせてから横につなぎます。`"mean"` を `"linear"` にすると、平均の代わりに前後の値から補間します。`"hourly"` だけで方法を書かないと、ちょうど 9:00:00 に測った行しか使われず、ほかの時刻は `NaN` になります。

幅は点の数ではなく時間で指定できます。`hours(3)` は「3 時間」という長さの型です。各時刻を中心にした 3 時間の幅に入る行だけを平均するので、途中に欠けた時刻があっても、遠い時刻の値は混ざりません。`timerange` の範囲は、始まりを含み、終わりを含みません。

## 小さな実装例

### 雑音に埋もれた振動数を見つける

> 波形を見ても分からない回転のむらや唸りを、周波数ごとの強さに直して探す。

機械の振動を 2 秒間測ったと想定し、含まれる周波数を強い順に 3 つ出すプログラムです。`vibration.m` として保存し、`vibration` と打って実行します。

```matlab
fs = 1000;                              % 1 秒間に測る回数
t = (0 : 1/fs : 2 - 1/fs)';
x = sin(2*pi*50*t) + 0.3 * sin(2*pi*120*t) + randn(size(t));   % 測定値の代わり

n = numel(x);
amp = 2 * abs(fft(x)) / n;              % fft の結果は複素数。大きさだけを取り出す
f = (0:n-1)' * fs / n;                  % 各要素が何 Hz にあたるか
amp = amp(f < fs/2);                    % 後ろ半分は前半を裏返したものなので捨てる
f = f(f < fs/2);

[~, order] = sort(amp, "descend");
top = order(1:3);
fprintf("%5.1f Hz  振幅 %.2f\n", [f(top) amp(top)]');

subplot(2, 1, 1)
plot(t(1:200), x(1:200)), xlabel("秒"), title("測った波形")
subplot(2, 1, 2)
plot(f, amp), xlabel("Hz"), title("周波数ごとの強さ")
saveas(gcf, "vibration.png")
```

```text
 50.0 Hz  振幅 0.99
120.0 Hz  振幅 0.32
231.5 Hz  振幅 0.11
```

`randn` で雑音を足しているので、値は実行のたびに変わり、3 行目はそのとき一番強かった雑音です。50 Hz と 120 Hz は、波形の図では雑音に隠れて見えませんが、下の図では 2 本の線として立ちます。

実際の測定では、`x` を作る行を `readmatrix("sensor.csv")` などに替えます。見分けられる細かさは測った時間で決まり、2 秒なら 0.5 Hz 刻みです。`fs` の半分より速い振動は、別の遅い振動に化けます。`fs = 1000` で 900 Hz の波を測ると、結果には 100 Hz と出ます。

### 空気抵抗のある打球の飛距離

> 運動方程式をそのまま関数に書き、地面に落ちる瞬間で計算を止める。

時速 144 km の打球について、一番遠くまで飛ぶ角度を、空気抵抗がある場合とない場合で比べるプログラムです。`ball.m` として保存し、`ball` と打って実行します。

```matlab
function ball()
    speed = 40;                                         % m/s
    opts = odeset("Events", @landing, "RelTol", 1e-8);
    for k = [0 0.0055]                                  % 空気抵抗の係数
        best = 0;
        for angle = 25:50
            start = [0; 1; speed * cosd(angle); speed * sind(angle)];
            [t, s] = ode45(@(t, s) motion(s, k), [0 20], start, opts);
            if s(end, 1) > best
                best = s(end, 1);
                flight = s;
                label = sprintf("%d 度で %.1f m、%.1f 秒", angle, best, t(end));
            end
        end
        fprintf("k = %.4f: %s\n", k, label);
        plot(flight(:, 1), flight(:, 2)), hold on
    end
    hold off, xlabel("距離 (m)"), ylabel("高さ (m)")
    saveas(gcf, "ball.png")
end

function ds = motion(s, k)                 % s = [x; 高さ; x の速度; 高さの速度]
    v = s(3:4);
    ds = [v; [0; -9.81] - k * norm(v) * v];
end

function [height, stop, direction] = landing(~, s)
    height = s(2);                         % この値が 0 になる時刻を探す
    stop = true;                           % 見つかったら計算を終える
    direction = -1;                        % 上から下へ通るときだけ
end
```

```text
k = 0.0000: 45 度で 164.1 m、5.8 秒
k = 0.0055: 41 度で 101.4 m、4.7 秒
```

`ode45` に渡すのは「今の状態から、変化の速さを返す関数」だけです。時間の刻みは、誤差が `RelTol` に収まるように自動で選ばれます。`Events` に渡した関数の値が 0 になる時刻も、刻みの間を補って求めるので、`s(end, :)` がちょうど着地の瞬間になります。

`ode45` が関数に渡す引数は、時刻と状態の 2 つと決まっています。係数 `k` は、無名関数 `@(t, s) motion(s, k)` に閉じ込めて渡します。ばねと摩擦が混ざるような、速い変化と遅い変化が同居する式では刻みが細かくなりすぎるので、同じ呼び方の `ode15s` に替えます。

### 揺れる位置の測定から速度を出す

> 予測と測定を混ぜる計算を、教科書の行列の式と同じ並びで書く。

誤差のある位置の測定（GPS など）から、車の位置と速度を推定するカルマンフィルターです。`track.m` として保存します。

```matlab
dt = 1;  n = 60;                              % 1 秒ごとに 60 回
speed = [12 * ones(1, 30), 20 * ones(1, 30)]; % 本当の速度（途中で速くなる）
truth = cumsum(speed * dt);
z = truth + 8 * randn(1, n);                  % 測定値。標準偏差 8 m の誤差

F = [1 dt; 0 1];                              % 位置は速度の分だけ進む
H = [1 0];                                    % 測れるのは位置だけ
Q = 0.5 * [dt^3/3 dt^2/2; dt^2/2 dt];         % 加速や減速によるずれ
R = 8^2;                                      % 測定の誤差

x = [z(1); 0];                                % 推定（位置と速度）
P = diag([R 100]);                            % 推定の不確かさ
est = zeros(2, n);
est(:, 1) = x;
for k = 2:n
    x = F * x;                                % 予測する
    P = F * P * F' + Q;
    K = P * H' / (H * P * H' + R);            % 測定をどれだけ信じるか
    x = x + K * (z(k) - H * x);               % 測定値で直す
    P = (eye(size(P)) - K * H) * P;
    est(:, k) = x;
end

rmse = @(e) sqrt(mean(e.^2));
fprintf("位置の誤差: 測定 %.1f m、推定 %.1f m\n", ...
        rmse(z - truth), rmse(est(1, :) - truth));
fprintf("速度の誤差: 差分 %.1f m/s、推定 %.1f m/s\n", ...
        rmse(diff(z) / dt - speed(2:n)), rmse(est(2, 2:n) - speed(2:n)));
```

```text
位置の誤差: 測定 9.0 m、推定 5.5 m
速度の誤差: 差分 13.0 m/s、推定 2.0 m/s
```

値は実行のたびに変わります。隣どうしの測定の差で速度を出すと、位置の誤差がそのまま乗って使い物になりませんが、推定した速度の誤差はその数分の 1 です。

`for` の中の 5 行は、論文や教科書の式と 1 対 1 に対応します。`*` が行列の積、`'` が転置で、行列の大きさを宣言する必要もないので、式を見比べながら確かめられます。状態に加速度を足すときは、`F`、`H`、`Q`、`x`、`P`、`est` の大きさを変えれば済み、ループの中は変わりません。`Q` を大きくすると測定への追従が速くなり、小さくすると滑らかになります。

## ライブラリと組み合わせる

### 画像処理ツールボックスで部品を数える

> 写真を明暗で切り分け、つながったかたまりごとに位置と大きさを測る。

Image Processing Toolbox は有料の追加製品で、MATLAB の「アドオン エクスプローラー」から入れます。Octave では、同じ名前の関数を集めた image パッケージを使います（`sudo apt install octave-image` で入れ、先頭に `pkg load image` と書く）。試すための画像 `parts.png` を作ります。

```matlab
[X, Y] = meshgrid(1:320, 1:240);
I = 60 + 0.15 * X;                               % 右ほど明るい背景
parts = [50 60 18; 120 50 18; 200 70 30; 280 60 18; 70 170 30; 160 180 18; 250 175 30];
for p = parts'                                   % 1 行ずつ [x; y; 半径]
    I(hypot(X - p(1), Y - p(2)) < p(3)) = 190;
end
imwrite(uint8(I + 12 * randn(size(I))), "parts.png")
```

```matlab
I = imread("parts.png");                 % 0〜255 の整数の行列
BW = I > graythresh(I) * 255;            % 明暗の境目を画像から決めて切り分ける
BW = bwareaopen(BW, 50);                 % 50 画素より小さい点を消す
BW = imfill(BW, "holes");                % 部品の中に空いた穴を埋める

s = regionprops(BW, "Area", "Centroid"); % かたまりごとに 1 つの構造体
d = 2 * sqrt([s.Area] / pi);             % 面積から直径を求める
fprintf("%d 個（大 %d、小 %d）\n", numel(s), sum(d > 50), sum(d <= 50));
fprintf("%.0f ", d), fprintf("\n")

xy = vertcat(s.Centroid);
imshow(I), hold on
plot(xy(:, 1), xy(:, 2), "r+"), hold off
```

```text
7 個（大 3、小 4）
36 60 36 36 60 60 36
```

画像は、縦×横の普通の行列として読み込まれます。`I > 値` で得られる 0 と 1 の行列が、そのまま次の関数への入力になります。ツールボックスなしで同じことをするには、隣り合う 1 をたどって番号を付ける処理から自分で書くことになります。MATLAB では、2 行目を `BW = imbinarize(I);` と 1 つの関数でも書けます。

`regionprops` の `Centroid` は `[x y]` の順です。行列の添字は `I(行, 列)`、つまり `I(y, x)` なので、画素の値を読むときは順番を入れ替えます。部品どうしが触れていると 1 個と数えられるため、その場合は `imerode` で細らせてから数えます。

### Simulink のモデルをコードで動かす

> モーターの速度制御をブロック線図で組み、制御の強さを変えて結果を重ねる。

Simulink は、線でつないだブロックを時間に沿って計算する有料の追加製品です。Octave では動きません。普段は画面でブロックを並べますが、同じ操作をコードでも書けます。

```matlab
mdl = "motor";
new_system(mdl);
add_block("simulink/Sources/Step", mdl + "/Target", Time="0");
add_block("simulink/Math Operations/Sum", mdl + "/Error", Inputs="+-");
add_block("simulink/Math Operations/Gain", mdl + "/Control", Gain="Kp");
add_block("simulink/Continuous/Transfer Fcn", mdl + "/Motor", ...
          Numerator="[2]", Denominator="[0.5 1]");
add_block("simulink/Sinks/Out1", mdl + "/Speed");

add_line(mdl, "Target/1", "Error/1");           % ブロック名/端子の番号
add_line(mdl, "Error/1", "Control/1");
add_line(mdl, "Control/1", "Motor/1");
add_line(mdl, "Motor/1", "Speed/1");
add_line(mdl, "Motor/1", "Error/2", autorouting="smart");   % 結果を入口へ戻す

for Kp = [1 5 20]
    in = Simulink.SimulationInput(mdl);
    in = setVariable(in, "Kp", Kp);             % このときだけの値
    in = setModelParameter(in, StopTime="1");
    out = sim(in);
    y = out.yout{1}.Values;                     % 1 つ目の出力端子の記録
    plot(y.Time, y.Data), hold on
end
```

ブロックの設定値は、数値ではなく文字列で渡します。`"Kp"` は実行するときに評価される式なので、線図を変えずに値だけを差し替えられます。`SimulationInput` に入れた変更は 1 回の実行だけに効き、モデルには残りません。組んだ線図は `open_system(mdl)` で開けます。

同じ制御を素の MATLAB で書くと、線図を微分方程式 1 本に手で直すことになります。この部分は Octave でも動きます。

```matlab
for Kp = [1 5 20]
    [t, w] = ode45(@(t, w) (2 * Kp * (1 - w) - w) / 0.5, [0 1], 0);
    fprintf("Kp = %2d: 1 秒後の速度 %.3f\n", Kp, w(end));
end
```

```text
Kp =  1: 1 秒後の速度 0.665
Kp =  5: 1 秒後の速度 0.909
Kp = 20: 1 秒後の速度 0.976
```

目標は 1 ですが、目標との差に比例した力で回すだけの制御では、`Kp` を上げても届き切りません。ブロックが数個のうちは式のほうが短く済みます。飽和や遅れ、切り替えが増え、式に直しにくくなるほど Simulink が向きます。

### uifigure で調整用の画面を作る

> スライダーを動かすと図が変わる画面を作り、値の決め方を目で確かめる。

MATLAB に同梱の機能で、Octave では動きません。波形を何点で平均するかを、スライダーで選ぶ画面です。`smoother.m` として保存し、`smoother` と打つと開きます。

```matlab
function smoother()
    t = 0:0.002:1;
    x = sin(2*pi*3*t) + 0.5 * randn(size(t));

    fig = uifigure(Name="移動平均の幅を決める");
    rows = uigridlayout(fig, [2 1]);             % 縦に 2 段
    rows.RowHeight = {'1x', 'fit'};              % 下の段は中身の高さに合わせる
    ax = uiaxes(rows);
    slider = uislider(rows, Limits=[1 51], Value=1);
    slider.ValueChangingFcn = @(~, event) redraw(event.Value);

    plot(ax, t, x, Color=[0.8 0.8 0.8])
    hold(ax, "on")
    curve = plot(ax, t, x, LineWidth=2);
    hold(ax, "off")

    function redraw(value)                       % 外側の x、ax、curve が見える
        n = round(value);
        curve.YData = movmean(x, n);
        title(ax, n + " 点の平均")
    end
end
```

`redraw` は `smoother` の中に書いた入れ子の関数で、外側の変数を共有します。`smoother` の実行が終わっても、画面が開いている間は `x` や `curve` が残ります。`end` の外に出して並べると別々の関数になり、`curve` は見えません。

`ValueChangingFcn` はドラッグの途中で何度も、`ValueChangedFcn` は指を離したときに 1 回呼ばれます。途中の値は `event.Value` に入っています。図は描き直さず、線の `YData` だけを差し替えます。

部品をマウスで並べたいときは `appdesigner` と打って App Designer を開きます。並べた部品から、同じ `uifigure` や `uislider` を使うクラスのコードが作られます。

### MATLAB の行列を Python に渡す

> Python にしかないライブラリを、MATLAB のデータのまま呼び出して結果を受け取る。

MATLAB の機能で、Octave では動きません。[Python](/entries/python/) 本体と、使うパッケージは別に用意します。ここでは [scikit-learn](/entries/scikit-learn/) で、行ごとの外れ具合を求めます。

```sh
python3 -m venv ~/mlenv
~/mlenv/bin/pip install scikit-learn
```

```python
# outliers.py（MATLAB の作業フォルダに置く）
from sklearn.ensemble import IsolationForest

def score(x, trees):
    model = IsolationForest(n_estimators=trees, random_state=0).fit(x)
    return -model.score_samples(x)       # 大きいほど、ほかの行から外れている
```

```matlab
pyenv(Version=fullfile(getenv("HOME"), "mlenv/bin/python"));   % 最初に 1 回だけ
insert(py.sys.path, int32(0), pwd);      % 作業フォルダの .py を探せるようにする

X = [randn(100, 2); 6 6];                % 101 行目だけ離れた値
score = double(py.outliers.score(X, int32(200)));
[~, row] = max(score);
X(row, :)                                % 一番外れている行

py.str("a-b-c").split("-")               % Python の値は、Python のメソッドを持つ
```

使える Python の版は、MATLAB の版ごとに決まっています。`py.` の後ろに、モジュール名と関数名を続けて書きます。行列は NumPy の配列に変換されて渡り、戻ってきた配列は `double()` で MATLAB の行列に直します。関数を 1 つ呼ぶだけなら、ファイルに書き出して別のコマンドを起動するより手数が減ります。

MATLAB の `200` は小数の型なので、Python には `200.0` として届きます。整数を求める引数に渡すと、scikit-learn は次のエラーを出します。`int32(200)` と書いて整数で渡します。

```text
The 'n_estimators' parameter of IsolationForest must be an int in the range [1, inf). Got 200.0 instead.
```

Python を一度読み込んだ後は、`pyenv` で別の Python に変えられません。MATLAB を起動し直すか、`ExecutionMode="OutOfProcess"` を付けて別のプロセスで動かします。
