---
can:
  - { text: ファイルの読み込みと計算を、CPU の数だけスレッドに分けて進められる, see: 中身が同じファイルを並列に探す }
  - { text: 列の型を書くだけで、その型専用の読み取りコードをコンパイラに作らせられる, see: 列の型を指定して CSV を読む }
  - { text: 計算をコンパイル時に終わらせ、間違いを実行前にエラーにできる, see: コンパイル時に計算して検査する }
  - { text: 数式どおりに書いた行列計算を、途中の配列を作らないループに変えられる, see: Eigen で行列計算を数式どおりに書く }
  - { text: C++ のクラスを、Python のモジュールとして配れる, see: pybind11 で Python のモジュールにする }
checked: GCC 16.2（-std=c++23 -Wall -Wextra）と x86-64 の Linux で実行。リフレクションは -std=c++26 -freflection。CMake 4.5、nlohmann/json 3.12、Catch2 3.16、Eigen 5.0 と 3.4、pybind11 3.1 と Python 3.13
---

## この言語ならではの書き方

### 初期化の {} と () の違い

> 同じ値を渡しても、かっこの種類で別のコンストラクタが選ばれることを見分ける。

```cpp
#include <print>
#include <string>
#include <vector>

struct Timer {
    int seconds = 60;
};

int main() {
    std::vector<int> a(3, 1);          // 1 を 3 個
    std::vector<int> b{3, 1};          // 要素が 3 と 1
    std::println("{} {}", a, b);       // [1, 1, 1] [3, 1]

    std::vector<std::string> c{3, "x"}; // int は文字列にできないので、() と同じ意味になる
    std::println("{}", c);             // ["x", "x", "x"]

    std::string line{3, '-'};          // 文字コード 3 の文字と '-' の 2 文字
    std::println("{} {}", line.size(), std::string(3, '-')); // 2 ---

    Timer t1();                        // 変数ではなく、Timer を返す関数の宣言
    Timer t2{};
    std::println("{}", t2.seconds);    // 60
    // t1.seconds;  // error: request for member 'seconds' in 't1',
    //              //        which is of non-class type 'Timer()'
}
```

`{}` で初期化すると、`std::initializer_list`（値の並び）を受け取るコンストラクタが最優先で選ばれます。値の並びとして解釈できないときだけ、ほかのコンストラクタが候補になります。`std::vector<int>{3, 1}` と `std::vector<std::string>{3, "x"}` で意味が違うのはこのためです。

`Timer t1();` は、C から続く「宣言として読めるものは宣言とみなす」という規則で関数の宣言になります。GCC は `-Wall` で `-Wvexing-parse` の警告を出します。中身を並べるときは `{}`、個数や大きさを渡すときは `()` と使い分けると、読む側も迷いません。

### ムーブで中身を引き渡す

> 大きなデータを写さずに渡す仕組みと、写してしまう書き方の見分け方。

```cpp
#include <print>
#include <string>
#include <utility>
#include <vector>

struct Image {
    std::vector<int> pixels;
    explicit Image(std::size_t n) : pixels(n) {}
    Image(const Image& o) : pixels(o.pixels) { std::println("コピー"); }
    Image(Image&& o) noexcept : pixels(std::move(o.pixels)) { std::println("ムーブ"); }
};

Image load() {
    Image img{1'000'000};
    return img;                          // std::move は付けない
}

int main() {
    Image a = load();                    // （何も出ない。直接 a の場所に作られる）
    Image b = a;                         // コピー
    Image c = std::move(a);              // ムーブ
    std::println("{} {}", a.pixels.size(), c.pixels.size()); // 0 1000000

    const Image d{10};
    Image e = std::move(d);              // コピー（const からは奪えない）

    std::vector<Image> album;
    album.push_back(std::move(b));       // ムーブ
    album.push_back(std::move(c));       // ムーブ、ムーブ（場所を広げるため 1 枚目も動く）
}
```

`std::move` は何も動かしません。「もう使わないので中身を奪ってよい」という印を付けるだけで、実際に奪うのは、印の付いた値（`Image&&`）を受け取るコンストラクタです。`vector` のムーブは内部のポインタの付け替えなので、100 万要素でも写しません。

`noexcept` を外すと、最後の行は「ムーブ、コピー」に変わります。`vector` は、広げている途中で例外が起きても元に戻せるように、例外を投げるかもしれないムーブを避けるからです。

ただし、この 2 つのコンストラクタを自分で書くのは、動きを見たいときだけです。メンバーが `vector` や `string` なら、1 つも書かなければコンパイラが正しいものを作ります（ゼロの規則）。

### unique_ptr に C の資源を預ける

> `fclose` のような後始末を型に覚えさせ、例外が飛んでも必ず呼ばせる。

```cpp
#include <cstdio>
#include <memory>
#include <print>
#include <stdexcept>
#include <string>

struct FileCloser {
    void operator()(std::FILE* f) const {
        std::println("fclose");
        std::fclose(f);
    }
};
using File = std::unique_ptr<std::FILE, FileCloser>;

File open_file(const std::string& path) {
    File f{std::fopen(path.c_str(), "r")};
    if (!f) throw std::runtime_error{"開けません: " + path};
    return f;                                      // 持ち主が呼び出し元へ移る
}

int main() {
    try {
        File host = open_file("/etc/hostname");
        std::println("{}", sizeof host == sizeof(std::FILE*)); // true
        File none = open_file("/no/such/file");    // ここで例外 → fclose
    } catch (const std::exception& e) {
        std::println("{}", e.what());              // 開けません: /no/such/file
    }
}
// true → fclose → 開けません: /no/such/file の順に出る
```

例外が飛ぶと、`catch` に着くまでに、作り終えた変数が逆の順に片付けられます。`finally` という構文が C++ にないのは、後始末を変数のデストラクタに書くからです。`unique_ptr` の 2 番目の型引数に「消し方」を渡すと、`delete` の代わりにそれが使われます。空のクラスなので、大きさは生のポインタと同じ 8 バイトのままです。

`sqlite3_close` や `curl_easy_cleanup` など、C のライブラリはこの形で包めます。ポインタではなく番号（ファイル記述子など）を扱う資源には向かないので、デストラクタを持つ小さなクラスを書きます。

### 演算子とリテラルを自分の型に付ける

> `1.5_km + 300_m` のように、単位の付いた計算を型で守る。

```cpp
#include <chrono>
#include <compare>
#include <print>

class Length {
public:
    explicit constexpr Length(double m) : m_(m) {}
    constexpr double meters() const { return m_; }
    friend constexpr Length operator+(Length a, Length b) { return Length{a.m_ + b.m_}; }
    friend constexpr double operator/(Length a, Length b) { return a.m_ / b.m_; }
    auto operator<=>(const Length&) const = default;   // < <= > >= == != がそろう
private:
    double m_;
};
constexpr Length operator""_m(unsigned long long v) { return Length{static_cast<double>(v)}; }
constexpr Length operator""_km(long double v) { return Length{static_cast<double>(v) * 1000}; }

int main() {
    Length route = 1.5_km + 300_m;
    std::println("{} {}", route.meters(), route > 1.7_km);  // 1800 true
    std::println("{}", route / 100_m);                      // 18（割合なので単位が消える）
    // route + 5;  // error: no match for 'operator+' (operand types are 'Length' and 'int')

    using namespace std::chrono_literals;                   // 標準の時間も同じ仕組み
    auto wait = 1h + 30min;
    std::println("{} {}", wait, wait > 5000s);              // 90min true
}
```

`+` や `<` は、決まった名前の関数として自分の型に定義できます。`operator""_km` は数値の後ろに付ける接尾辞の定義で、下線なしの名前は標準ライブラリ用に予約されています。`<=>` は大小を一度に返す比較演算子で、`= default` と書くとメンバーを上から順に比べます。

整数と小数で別の関数が選ばれます。この例の `_km` は小数用だけなので、`1_km` はコンパイルエラーです。単位を型に入れておけば、メートルと秒を足す間違いはコンパイルの時点で止まり、実行時の大きさは `double` 1 個のままです。演算子を定義するのは、見ただけで意味が決まる場合に限ります。

### variant で型ごとに処理を分ける

> 継承を使わずに「どれか 1 つの型」を表し、処理の書き忘れをエラーにする。

```cpp
#include <format>
#include <print>
#include <string>
#include <variant>
#include <vector>

struct Click { int x, y; };
struct Key { std::string name; };
struct Close {};
using Event = std::variant<Click, Key, Close>;

template <typename... Fs>
struct overloaded : Fs... {              // 渡されたラムダ全部を継承する
    using Fs::operator()...;             // それぞれの () を同じ名前で並べる
};

int main() {
    std::vector<Event> events{Click{10, 20}, Key{"Enter"}, Close{}};
    for (const Event& event : events) {
        const std::string text = std::visit(overloaded{
            [](const Click& c) { return std::format("({}, {}) をクリック", c.x, c.y); },
            [](const Key& k) { return k.name + " キー"; },
            [](Close) { return std::string{"閉じる"}; },
        }, event);
        std::println("{}", text);
    }
    std::println("{} {}", events[1].index(), std::holds_alternative<Close>(events[2])); // 1 true
}
// (10, 20) をクリック
// Enter キー
// 閉じる
// 1 true
```

ラムダ式は、`operator()` を持つ名前のないクラスの値です。そのクラスをまとめて継承すると、引数の型ごとに呼び分けられる 1 つの関数オブジェクトになります。`Fs...` は、いくつあってもよい型の並びを表します。

`Close` の行を消すとコンパイルが通りません。種類を増やしたときに、直すべき場所をコンパイラがすべて教えてくれます。値は `variant` の中に直接置かれ、`new` は要りません。種類が決まっているなら `variant`、あとから別の人が種類を足すなら仮想関数が向いています。

### 参照とイテレーターが無効になるとき

> `vector` に足したあとで手元の参照が壊れる理由と、壊れない書き方。

```cpp
#include <print>
#include <vector>

int main() {
    std::vector<int> nums{1, 2, 3};
    int& first = nums[0];
    nums.push_back(4);                   // 置き場所を引っ越す
    std::println("{}", first);           // 引っ越し前の場所を読む（未定義動作）
}
```

```sh
g++ -std=c++23 -g -fsanitize=address main.cpp -o app && ./app
# ERROR: AddressSanitizer: heap-use-after-free on address …
```

`vector` は要素を隙間なく並べるので、空きがなくなると、より大きな領域へ全部を移します。参照、ポインタ、イテレーター、`string_view` は元の場所を指したままです。サニタイザーなしでは、たまたま正しい値が出ることもあります。範囲 `for` の中で `push_back` や `erase` をするのも同じ間違いです。

```cpp
#include <list>
#include <print>
#include <vector>

int main() {
    std::vector<int> nums{1, 2, 3, 4, 5, 6};
    std::size_t first = 0;               // 位置で覚えておけば、引っ越しても使える
    nums.push_back(7);
    std::println("{}", nums[first]);     // 1

    auto removed = std::erase_if(nums, [](int n) { return n % 2 == 0; });
    std::println("{} {}", removed, nums); // 3 [1, 3, 5, 7]

    for (auto it = nums.begin(); it != nums.end();) {
        if (*it == 5) it = nums.erase(it); // 消したあとの次の位置が返る
        else ++it;
    }
    std::println("{}", nums);            // [1, 3, 7]

    std::list<int> log{10, 20};
    int& oldest = log.front();
    for (int i = 0; i < 1000; ++i) log.push_back(i);
    std::println("{}", oldest);          // 10（list の要素は動かない）
}
```

どの操作で無効になるかはコンテナごとに決まっています。`std::map` と `std::list` では、消した要素を指すものだけが無効になります。

## 一歩進んだ記法

### コンパイル時に計算して検査する

> 表の作成や入力の検査を実行前に終わらせ、間違いをビルドで止める。

```cpp
#include <array>
#include <cstdint>
#include <print>
#include <string_view>

consteval std::array<std::uint32_t, 256> make_table() {
    std::array<std::uint32_t, 256> table{};
    for (std::uint32_t i = 0; i < 256; ++i) {
        std::uint32_t c = i;
        for (int k = 0; k < 8; ++k) c = c & 1 ? 0xEDB88320 ^ (c >> 1) : c >> 1;
        table[i] = c;
    }
    return table;
}
constexpr auto table = make_table();             // 表は計算済みの状態で実行ファイルに入る

constexpr std::uint32_t crc32(std::string_view text) {
    std::uint32_t crc = 0xFFFFFFFF;
    for (unsigned char ch : text) crc = table[(crc ^ ch) & 0xFF] ^ (crc >> 8);
    return ~crc;
}
static_assert(crc32("123456789") == 0xCBF43926); // CRC-32 の検査値。違えばビルドが止まる

int main(int argc, char* argv[]) {
    std::println("{:08x}", crc32(argc > 1 ? argv[1] : "abc")); // 352441c2（実行時の値にも使える）
}
```

`constexpr` 関数は、定数が必要な場所ではコンパイル時に、それ以外では実行時に動きます。`consteval` 関数は、必ずコンパイル時に動きます。どちらの中でも、普通のループや `std::array` が使えます。

コンパイル時に `throw` に行き着くと、それがコンパイルエラーになります。リテラルの書き間違いを見つける型を、これで作れます。

```cpp
#include <print>
#include <string_view>

struct Color {
    unsigned rgb = 0;
    consteval Color(std::string_view s) {
        if (s.size() != 7 || s[0] != '#') throw "#rrggbb の形で書く";
        for (char c : s.substr(1))
            rgb = rgb * 16 + static_cast<unsigned>(c >= '0' && c <= '9' ? c - '0'
                                                 : c >= 'a' && c <= 'f' ? c - 'a' + 10
                                                 : throw "0-9 と a-f だけ");
    }
};

int main() {
    Color blue{"#2563eb"};
    std::println("{}", blue.rgb >> 16);  // 37
    // Color red{"#ff00zz"};
    // error: call to consteval function 'red.Color::Color(…)' is not a constant expression
    // error: expression '<throw-expression>' is not a constant expression
}
```

`std::println("{} {}", 1)` のような引数の足りない書式がコンパイルエラーになるのも、書式文字列を `consteval` のコンストラクタで調べているからです。実行時に決まる文字列は `Color` に渡せません。

### 可変長テンプレートと畳み込み式

> 何個でも、どの型でも受け取り、受け取ったままの形で次の関数へ渡す。

```cpp
#include <print>
#include <string>
#include <utility>
#include <vector>

template <typename... Ts>
bool all_positive(const Ts&... values) {
    return (... && (values > 0));                 // ((a > 0) && (b > 0)) && (c > 0)
}

template <typename T, typename... Args>
void push_all(std::vector<T>& out, Args&&... args) {
    out.reserve(out.size() + sizeof...(args));    // 引数の個数
    (out.push_back(std::forward<Args>(args)), ...); // カンマで畳み込み、左から順に実行
}

int main() {
    std::println("{} {}", all_positive(1, 2.5, 3L), all_positive(1, -2)); // true false

    std::string name = "clang";
    std::vector<std::string> tools;
    push_all(tools, "gcc", name, std::move(name));
    std::println("{} {}", tools, name.empty());   // ["gcc", "clang", "clang"] true
}
```

`typename... Ts` は 0 個以上の型を受け取り、`...` を付けた場所で展開します。`(... && 式)` は畳み込み式で、並びの間に演算子を挟んだ 1 つの式になります。C の `printf` のような可変長引数と違い、型の情報が残ります。

テンプレートの引数に付いた `&&` は、普通の値も、`std::move` された値も受け取る印です。`std::forward` は、受け取ったときの区別を保って次へ渡します。上の例で最後の `name` だけがムーブされ、空になっているのがその結果です（規格が約束するのは「使っても壊れない状態」までで、空になるとは限りません）。`forward` を忘れて `args` とだけ書くと、名前の付いた変数とみなされて必ずコピーになります。

### 自作の型を println と範囲 for に対応させる

> 標準ライブラリが決めた場所に数行を足し、組み込みの型と同じ書き方で使う。

```cpp
#include <format>
#include <map>
#include <print>
#include <string>
#include <string_view>

struct Version { int major, minor, patch; };

template <>
struct std::formatter<Version> : std::formatter<std::string_view> { // {:>10} などの書式を引き継ぐ
    auto format(const Version& v, std::format_context& ctx) const {
        const std::string text = std::format("v{}.{}.{}", v.major, v.minor, v.patch);
        return std::formatter<std::string_view>::format(text, ctx);
    }
};

class Lockfile {
public:
    template <typename Self>
    auto& operator[](this Self& self, const std::string& name) { return self.items_[name]; }
    auto begin() const { return items_.begin(); }
    auto end() const { return items_.end(); }
private:
    std::map<std::string, Version> items_;
};

int main() {
    Lockfile lock;
    lock["fmt"] = {12, 2, 1};
    lock["catch2"] = {3, 16, 1};
    for (const auto& [name, version] : lock) std::println("{:<8}{:>10}", name, version);
}
// catch2     v3.16.1
// fmt        v12.2.1
```

`std::formatter<Version>` のように、標準のテンプレートを特定の型のときだけ別の中身にすることを特殊化と呼びます。継承した `formatter<std::string_view>` が `{:>10}` の解釈を受け持つので、文字列にする部分だけを書けば済みます。範囲 `for` は `begin()` と `end()` を呼ぶだけの構文で、共通の基底クラスは要りません。

`this Self& self` は、呼び出した側のオブジェクトを引数として受け取る C++23 の書き方です（GCC 14 以降）。`Self` が `Lockfile` か `const Lockfile` かに推論されるので、`const` 用とそうでない用の 2 つを書かずに済みます。特殊化がない型を `println` に渡すと、`std::formatter must be specialized for the type of each format arg` というコンパイルエラーになります。

### コルーチンで値を少しずつ返す

> 終わりのない並びや木の探索を、途中で止まれる関数 1 つで書く。

`std::generator` は C++23 の機能で、GCC 14 以降で使えます。

```cpp
#include <filesystem>
#include <generator>
#include <print>
#include <ranges>
#include <string>
#include <vector>

struct Node {
    std::string name;
    std::vector<Node> children;
};

std::generator<std::string> walk(const Node& node, std::string prefix = "") {
    co_yield prefix + node.name;                  // 1 つ返して、ここで止まる
    for (const Node& child : node.children)
        co_yield std::ranges::elements_of(walk(child, prefix + node.name + "/")); // 再帰
}

std::generator<int> retry_delays() {
    for (int ms = 100;; ms *= 2) co_yield ms;
}

int main() {
    const Node root{"src", {{"app", {{"main.cpp", {}}}}, {"lib.cpp", {}}}};
    for (const std::string& path : walk(root)) std::println("{}", path);
    // src
    // src/app
    // src/app/main.cpp
    // src/lib.cpp

    for (int ms : retry_delays() | std::views::take(4)) std::print("{} ", ms); // 100 200 400 800
    std::println("");
}
```

`co_yield` を含む関数はコルーチンになり、呼んでも本体はまだ動きません。`for` が次の値を求めるたびに、止まった場所から再開します。木のどこまで進んだかを覚えるスタックや、`begin()` / `end()` を持つクラスを自分で書く必要がなくなります。

`walk` は引数の `node` を参照で覚えています。一時的な値を渡して `generator` だけを変数に入れると、動き出すころには参照先が消えています。上の `main` の中身を次の 2 行に替えると、サニタイザーが止めます。

```cpp
auto files = walk(Node{"tmp", {}});               // Node はこの行の終わりで消える
for (const std::string& path : files) std::println("{}", path);
// ERROR: AddressSanitizer: stack-use-after-scope（-fsanitize=address で実行）
```

値で受け取れば（`Node node`）、コルーチンの中に保存されるので安全です。

### リフレクションで構造体と列挙型を調べる

> メンバーの名前を書き並べずに、どんな構造体も「名前=値」で表示する。

C++26 の機能です。GCC 16 以降で `-std=c++26 -freflection` を付けて使います。

```cpp
#include <meta>
#include <print>
#include <string>
#include <string_view>
#include <type_traits>

template <typename E> requires std::is_enum_v<E>
constexpr std::string_view enum_name(E value) {
    template for (constexpr auto e : std::define_static_array(std::meta::enumerators_of(^^E)))
        if (value == [:e:]) return std::meta::identifier_of(e);
    return "?";
}

template <typename T>
void dump(const T& object) {
    constexpr auto access = std::meta::access_context::current();
    template for (constexpr auto m : std::define_static_array(
                      std::meta::nonstatic_data_members_of(^^T, access))) {
        const auto& value = object.[:m:];                     // メンバー m を読む
        if constexpr (std::is_enum_v<typename [:std::meta::type_of(m):]>)
            std::print("{}={} ", std::meta::identifier_of(m), enum_name(value));
        else
            std::print("{}={} ", std::meta::identifier_of(m), value);
    }
    std::println("");
}

enum class Level { debug, info, error };
struct Log { Level level; int line; std::string text; };

int main() {
    dump(Log{Level::error, 42, "timeout"});  // level=error line=42 text=timeout
    std::println("{}", enum_name(Level::info)); // info
}
```

`^^T` は型 `T` の情報を値として取り出し、`[: :]` はその値を元の型やメンバーへ戻します。`template for` は、並びの要素ごとに本体をコンパイル時に展開するループです。実行時に名前を探す Java や C# のリフレクションと違い、できあがるのは `value == Level::info` を並べて手で書いたときと同じコードです。

C++23 までは、列挙型の名前や JSON への変換のために、マクロで一覧を作るか、コードを生成する道具を使います。`access_context::current()` はこの関数から見えるメンバーだけを返すので、`private` のメンバーは出ません。

## 小さな実装例

### 中身が同じファイルを並列に探す

> フォルダーの走査、ハッシュ計算、集計を標準ライブラリだけで書き、全コアを使う。

フォルダーの中から、中身が同じファイルの組を探すコマンドです。`dupes.cpp` として保存します。

```cpp
#include <algorithm>
#include <atomic>
#include <cstdint>
#include <filesystem>
#include <fstream>
#include <map>
#include <optional>
#include <print>
#include <thread>
#include <utility>
#include <vector>

namespace fs = std::filesystem;
struct File { fs::path path; std::uintmax_t size; std::optional<std::uint64_t> hash{}; };

std::optional<std::uint64_t> hash_file(const fs::path& path) { // FNV-1a
    std::ifstream in{path, std::ios::binary};
    if (!in) return std::nullopt;                          // 開けないファイル
    std::vector<char> buf(1 << 16);
    std::uint64_t hash = 14695981039346656037u;
    while (in.read(buf.data(), std::ssize(buf)), in.gcount() > 0)
        for (std::streamsize i = 0; i < in.gcount(); ++i)
            hash = (hash ^ static_cast<unsigned char>(buf[i])) * 1099511628211u;
    return hash;
}

int main(int argc, char* argv[]) {
    std::vector<File> files;
    std::map<std::uintmax_t, int> same_size;
    for (const auto& e : fs::recursive_directory_iterator{argc > 1 ? argv[1] : "."}) {
        if (!e.is_regular_file() || e.is_symlink()) continue;
        files.push_back({e.path(), e.file_size()});
        ++same_size[e.file_size()];
    }
    std::erase_if(files, [&](const File& f) { return same_size[f.size] == 1; }); // 読むまでもない

    std::atomic<std::size_t> next = 0;
    {
        std::vector<std::jthread> workers;
        for (unsigned i = 0; i < std::max(1u, std::thread::hardware_concurrency()); ++i)
            workers.emplace_back([&] {
                for (std::size_t n; (n = next++) < files.size();)
                    files[n].hash = hash_file(files[n].path);
            });
    }                                                      // ここで全スレッドの終わりを待つ

    std::map<std::pair<std::uintmax_t, std::uint64_t>, std::vector<fs::path>> groups;
    for (const File& f : files) {
        if (f.hash) groups[{f.size, *f.hash}].push_back(f.path);
        else std::println(stderr, "開けません: {}", f.path.string());
    }
    for (auto& [key, paths] : groups) {
        if (paths.size() < 2) continue;
        std::ranges::sort(paths);
        std::println("{} バイト x {}", key.first, paths.size());
        for (const auto& path : paths) std::println("  {}", path.string());
    }
}
```

```sh
g++ -std=c++23 -O2 -Wall -Wextra dupes.cpp -o dupes
./dupes photos
```

```text
5 バイト x 2
  photos/2025/memo.txt
  photos/2026/memo.txt
300000 バイト x 2
  photos/2025/sea.jpg
  photos/2026/backup/IMG_0012.jpg
```

各スレッドは `next++` で番号を 1 つずつ取り、自分の番号の `files[n]` だけに書きます。同じ要素を 2 つのスレッドが触らないので、ロックは要りません。`jthread` はデストラクタで終わりを待つため、`{}` を抜けた時点で全部の結果がそろっています。

ハッシュが同じで中身が違う可能性は残るので、削除まで行うなら、最後に 1 バイトずつ比べます。

### 列の型を指定して CSV を読む

> 型の並びを渡すだけで、列ごとの変換と検査を済ませた行が返る。

CSV を読み、列ごとに指定した型へ変換して集計するプログラムです。例を短くするため、`"Osaka, Japan"` のような引用符で囲んだ欄には対応せず、カンマの位置でそのまま区切ります。`sales.cpp` として保存します。

```cpp
#include <charconv>
#include <format>
#include <fstream>
#include <map>
#include <print>
#include <stdexcept>
#include <string>
#include <string_view>
#include <tuple>
#include <type_traits>
#include <vector>

template <typename T>
T parse(std::string_view cell) {
    if constexpr (std::is_same_v<T, std::string>) {
        return std::string{cell};
    } else {
        T value{};
        const char* last = cell.data() + cell.size();
        auto [end, ec] = std::from_chars(cell.data(), last, value);
        if (ec != std::errc{} || end != last)
            throw std::runtime_error{std::format("数値ではありません: '{}'", cell)};
        return value;
    }
}

template <typename... Cols>
std::vector<std::tuple<Cols...>> read_csv(const std::string& path) {
    std::ifstream in{path};
    if (!in) throw std::runtime_error{std::format("開けません: {}", path)};
    std::vector<std::tuple<Cols...>> rows;
    std::string line;
    std::getline(in, line);                                // 見出しを読み飛ばす
    for (int number = 2; std::getline(in, line); ++number) {
        std::string_view rest = line;
        auto next_cell = [&rest] {
            const auto comma = rest.find(',');
            const auto cell = rest.substr(0, comma);
            rest.remove_prefix(comma == rest.npos ? rest.size() : comma + 1);
            return cell;
        };
        try {
            rows.push_back(std::tuple<Cols...>{parse<Cols>(next_cell())...});
        } catch (const std::exception& e) {
            throw std::runtime_error{std::format("{} 行目: {}", number, e.what())};
        }
    }
    return rows;
}

int main(int argc, char* argv[]) try {
    std::map<std::string, double> totals;
    for (const auto& [store, item, count, price] :
         read_csv<std::string, std::string, int, double>(argc > 1 ? argv[1] : "sales.csv"))
        totals[store] += count * price;
    for (const auto& [store, total] : totals) std::println("{} {:.1f}", store, total);
} catch (const std::exception& e) {
    std::println(stderr, "{}", e.what());
    return 1;
}
```

```text
store,item,count,price
東京,本,3,1200
大阪,本,2,1200
東京,ペン,10,99.5
```

この内容の `sales.csv` と、4 行目の `10` を `十` に変えた `bad.csv` を読ませます。

```sh
g++ -std=c++23 -Wall -Wextra sales.cpp -o sales
./sales sales.csv
./sales bad.csv
```

```text
大阪 2400.0
東京 4595.0
4 行目: 数値ではありません: '十'
```

`parse<Cols>(next_cell())...` は、列の型の数だけ `parse<std::string>(…), parse<std::string>(…), parse<int>(…), …` と並んだコードに展開されます。`if constexpr` は選ばれなかった側をコンパイルしないので、`std::string` を `from_chars` に渡すエラーは起きません。行の型は `tuple<string, string, int, double>` と決まっていて、`store * price` と書けばコンパイルの時点で止まります。

`std::tuple<Cols...>{…}` の `{}` には意味があります。`{}` の中は左から順に評価されると決まっていますが、関数の引数の `()` では順番が決まっていません。`std::make_tuple(parse<Cols>(next_cell())...)` に替えると、GCC では右の列から先に読みました。

### 使われた順に捨てるキャッシュ

> どんなキーと値にも使える部品を、2 つのコンテナの組み合わせで作る。

決めた件数を超えると、いちばん長く使われていないものから捨てるキャッシュです。`lru.cpp` として保存します。

```cpp
#include <concepts>
#include <functional>
#include <list>
#include <print>
#include <ranges>
#include <stdexcept>
#include <string>
#include <unordered_map>
#include <utility>

template <typename K, typename V>
class LruCache {
public:
    explicit LruCache(std::size_t capacity) : capacity_{capacity} {
        if (capacity == 0) throw std::invalid_argument{"容量は 1 以上"};
    }
    LruCache(const LruCache&) = delete;                    // コピーの index_ は元の items_ を指す
    LruCache& operator=(const LruCache&) = delete;

    template <std::invocable<const K&> F>                  // K を渡して呼べるものなら何でも
        requires std::convertible_to<std::invoke_result_t<F, const K&>, V>
    const V& get(const K& key, F&& load) {
        if (auto it = index_.find(key); it != index_.end()) {
            items_.splice(items_.begin(), items_, it->second); // 先頭へつなぎ替えるだけ
            return it->second->second;
        }
        items_.emplace_front(key, std::invoke(std::forward<F>(load), key));
        index_[key] = items_.begin();
        if (items_.size() > capacity_) {
            index_.erase(items_.back().first);
            items_.pop_back();
        }
        return items_.front().second;
    }
    auto keys() const { return items_ | std::views::keys; }

private:
    std::size_t capacity_;
    std::list<std::pair<K, V>> items_;                     // 先頭ほど最近使った
    std::unordered_map<K, typename std::list<std::pair<K, V>>::iterator> index_;
};

int main() {
    LruCache<std::string, std::size_t> cache{2};
    auto load = [](const std::string& path) {
        std::println("読み込み: {}", path);
        return path.size();
    };
    cache.get("a.txt", load);
    cache.get("b.txt", load);
    cache.get("a.txt", load);                              // 読み込まない
    cache.get("c.txt", load);                              // b.txt を捨てる
    std::println("{}", cache.keys());
}
```

```sh
g++ -std=c++23 -Wall -Wextra lru.cpp -o lru && ./lru
```

```text
読み込み: a.txt
読み込み: b.txt
読み込み: c.txt
["c.txt", "a.txt"]
```

`unordered_map` で場所を引き、`list` で順番を持ちます。`list` のイテレーターは、ほかの要素を足しても消しても有効なままなので、`index_` にしまっておけます。`splice` はノードのつなぎ替えだけで、値のコピーもメモリの確保もしません。`vector` に替えると、足した時点で `index_` の中身がすべて無効になります。

テンプレートなので、`LruCache<int, Image>` と書けばその型専用のクラスができ、値は箱に包まれずそのままノードに入ります。`std::invocable` の条件があると、合わない関数を渡したときのエラーが `get` の呼び出しの行に出ます。`get` が返す参照は、その項目が捨てられると無効になります。

## ライブラリと組み合わせる

### CMake で nlohmann/json を取り込む

> ライブラリの取得からリンクまでを `CMakeLists.txt` に書き、JSON を構造体に変える。

[CMake](/entries/cmake/) の `FetchContent` は、ビルドの準備中にライブラリのソースを取ってきます。パッケージ管理ツールは要りません。

```cmake
cmake_minimum_required(VERSION 3.28)
project(tools LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include(FetchContent)
FetchContent_Declare(json
  URL https://github.com/nlohmann/json/releases/download/v3.12.0/json.tar.xz
  URL_HASH SHA256=42f6e95cad6ec532fd372391373363b62a14af6d771056dbfc86160e6dfff7aa)
FetchContent_MakeAvailable(json)

add_executable(tools main.cpp)
target_link_libraries(tools PRIVATE nlohmann_json::nlohmann_json)
```

```cpp
#include <nlohmann/json.hpp>
#include <print>
#include <string>
#include <vector>

using nlohmann::json;

struct Tool {
    std::string name;
    int stars = 0;
    std::vector<std::string> tags;
};
NLOHMANN_DEFINE_TYPE_NON_INTRUSIVE_WITH_DEFAULT(Tool, name, stars, tags)

int main() {
    const char* text = R"([
        {"name": "fmt", "stars": 20000, "tags": ["format"]},
        {"name": "zlib"}
    ])";
    auto tools = json::parse(text).get<std::vector<Tool>>();   // 構造体の配列になる
    tools[1].tags.push_back("compress");
    std::println("{}", json(tools[1]).dump());  // {"name":"zlib","stars":0,"tags":["compress"]}

    json config = {{"port", 8080}, {"hosts", {"a.example", "b.example"}}};
    config["debug"] = true;
    std::println("{}", config.dump());
    // {"debug":true,"hosts":["a.example","b.example"],"port":8080}

    try {
        json::parse(R"({"stars": "many"})").get<Tool>();
    } catch (const json::exception& e) {
        std::println("{}", e.what());
        // [json.exception.type_error.302] type must be number, but is string
    }
}
```

```sh
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build
./build/tools
```

C++ の標準ライブラリに JSON はなく、構造体のメンバーを実行時に列挙する機能もありません。そこで nlohmann/json は、メンバーの名前を並べたマクロから変換関数を作ります。`target_link_libraries` は、リンクだけでなくヘッダーの場所とコンパイルの設定も `tools` に伝えます。`g++ -I… -l…` を手で並べる書き方と違い、依存先を増やしても 1 行ずつで済みます。

`{{"port", 8080}, …}` は JSON の構文ではなく、値の並び（`std::initializer_list`）を受け取るコンストラクタです。中身がすべて「文字列と値」の 2 個組ならオブジェクト、そうでなければ配列とみなします。そのため、2 個組の文字列の配列は `{{"a", "b"}, {"c", "d"}}` と書いてもオブジェクトになります。配列にしたいときは `json::array({…})` と書きます。

### Catch2 で 1 つの準備から枝分かれするテスト

> 同じ準備を写さずに、状況ごとのテストを入れ子で書く。

文書の編集を元に戻す `History` をテストします。

```cpp
// history.hpp
#pragma once
#include <string>
#include <vector>

class History {
public:
    void set(std::string text) {
        states_.resize(pos_ + 1);        // やり直し用の未来を捨てる
        states_.push_back(std::move(text));
        ++pos_;
    }
    bool undo() { return pos_ > 0 && (--pos_, true); }
    bool redo() { return pos_ + 1 < states_.size() && (++pos_, true); }
    const std::string& text() const { return states_[pos_]; }
private:
    std::vector<std::string> states_{""};
    std::size_t pos_ = 0;
};
```

```cpp
// history_test.cpp
#include <catch2/catch_test_macros.hpp>
#include "history.hpp"

TEST_CASE("編集を元に戻す") {
    History h;                           // どの SECTION でも、ここからやり直す
    h.set("a");
    h.set("b");

    SECTION("undo で 1 つ前に戻る") {
        REQUIRE(h.undo());
        CHECK(h.text() == "a");

        SECTION("redo で進む") {
            REQUIRE(h.redo());
            CHECK(h.text() == "b");
        }
        SECTION("新しく書くと redo できない") {
            h.set("c");
            CHECK_FALSE(h.redo());
            CHECK(h.text() == "c");
        }
    }
    SECTION("最初の状態より前には戻らない") {
        while (h.undo()) { }
        CHECK(h.text() == "");
    }
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(history LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 23)

include(FetchContent)
FetchContent_Declare(Catch2 URL https://github.com/catchorg/Catch2/archive/refs/tags/v3.16.1.tar.gz)
FetchContent_MakeAvailable(Catch2)

add_executable(history_test history_test.cpp)
target_link_libraries(history_test PRIVATE Catch2::Catch2WithMain)   # main 関数も入っている
```

```sh
cmake -S . -B build && cmake --build build && ./build/history_test
# All tests passed (9 assertions in 1 test case)
```

`TEST_CASE` は末端の `SECTION` の数だけ、先頭から実行し直されます。上の例では 3 回です。準備の変更がほかの `SECTION` に漏れないので、`setUp` の関数やテスト用のクラスが要りません。

標準の `assert(h.text() == "a")` は、失敗すると式の文字列だけを出してプログラムを止めます。Catch2 の `CHECK` は比較の両側の値を表示し、続きも実行します。`set` の `resize` の行を消すと、次のように出ます。

```text
編集を元に戻す
  undo で 1 つ前に戻る
  新しく書くと redo できない
（中略）
history_test.cpp:20: FAILED:
  CHECK_FALSE( h.redo() )
with expansion:
  !true
```

`CHECK(a && b)` のように `&&` を直接書くと、値に分解できずコンパイルエラーになります。2 つの `CHECK` に分けます。

### Eigen で行列計算を数式どおりに書く

> 最小二乗法や要素ごとの計算を、添字のループを書かずに数式の形で書く。

```sh
sudo apt install libeigen3-dev   # Debian / Ubuntu。ヘッダーだけなのでリンクは不要
g++ -std=c++23 -O2 -I/usr/include/eigen3 main.cpp -o app
```

広告費と売上の測定値に直線を当てはめ、次の売上を見積もります。

```cpp
#include <Eigen/Dense>
#include <print>

int main() {
    Eigen::VectorXd cost(5), sales(5);
    cost << 1, 2, 3, 4, 5;                        // << とカンマで要素を並べる
    sales << 3.1, 4.9, 7.2, 8.8, 11.1;

    Eigen::MatrixXd a(cost.size(), 2);
    a << Eigen::VectorXd::Ones(cost.size()), cost;         // 1 の列と cost の列をつなぐ
    const Eigen::Vector2d w = a.colPivHouseholderQr().solve(sales);
    std::println("sales = {:.2f} + {:.2f} * cost", w(0), w(1)); // sales = 1.05 + 1.99 * cost

    const Eigen::VectorXd error = sales - a * w;
    std::println("{:.3f}", error.norm());                  // 0.327
    std::println("{:.2f}", Eigen::Vector2d{1, 6}.dot(w));  // 12.99

    const auto scaled = (cost.array() - cost.mean()) / cost.maxCoeff(); // 要素ごとの計算
    std::println("{:.1f} {:.1f}", scaled(0), scaled(4));   // -0.4 0.4
}
```

素の C++ で `a + b - c` を書けるベクトルのクラスを作ると、`operator+` と `operator-` がそれぞれ新しい配列を作って返す形になりがちです。Eigen の `+` や `-` は計算をせず、「何と何を足すか」を表す型の値を返します。`VectorXd` で受け取った時点で、その型から 1 回のループを作ります。この仕組みは式テンプレートと呼ばれます。

そのため、`auto` で受け取ると、計算結果ではなく計算式が入ります。

```cpp
#include <Eigen/Dense>
#include <print>

int main() {
    Eigen::Vector2d a{1, 2}, b{10, 20};
    auto lazy = a + b;                   // 式のまま。a と b を参照している
    Eigen::Vector2d sum = a + b;         // ここで計算する
    a(0) = 100;
    std::println("{} {}", lazy(0), sum(0)); // 110 11

    Eigen::Matrix2d m{{1, 2}, {3, 4}};
    m.transposeInPlace();                // その場で転置する
    std::println("{} {}", m(0, 1), m(1, 0)); // 3 2
}
```

結果は `auto` ではなく `VectorXd` などの型で受け取るか、`(a + b).eval()` と書きます。`m = m.transpose()` も同じ理由で、`m` を読みながら上書きします。通常のビルドでは `aliasing detected during transposition` と出て止まり、`-DNDEBUG` を付けると `2 2` という間違った値になります。

### pybind11 で Python のモジュールにする

> C++ のクラスを、Python から `import` して使えるようにする。

```sh
pip install pybind11
```

並べ替えた単語の一覧から、前方が一致するものを二分探索で返すクラスです。`completer.cpp` として保存します。

```cpp
#include <algorithm>
#include <pybind11/pybind11.h>
#include <pybind11/stl.h>                // list と vector などの変換
#include <stdexcept>
#include <string>
#include <vector>

namespace py = pybind11;

class Completer {
public:
    explicit Completer(std::vector<std::string> words) : words_(std::move(words)) {
        std::ranges::sort(words_);
    }
    std::vector<std::string> find(const std::string& prefix, std::size_t limit) const {
        if (prefix.empty()) throw std::invalid_argument{"prefix が空です"};
        std::vector<std::string> found;
        for (auto it = std::ranges::lower_bound(words_, prefix);
             it != words_.end() && it->starts_with(prefix) && found.size() < limit; ++it)
            found.push_back(*it);
        return found;
    }
    std::size_t size() const { return words_.size(); }
private:
    std::vector<std::string> words_;
};

PYBIND11_MODULE(completer, m) {          // completer はファイル名と同じにする
    py::class_<Completer>(m, "Completer")
        .def(py::init<std::vector<std::string>>(), py::arg("words"))
        .def("find", &Completer::find, py::arg("prefix"), py::kw_only(), py::arg("limit") = 5)
        .def("__len__", &Completer::size);
}
```

```sh
g++ -std=c++23 -O2 -shared -fPIC $(python3 -m pybind11 --includes) completer.cpp \
  -o completer$(python3 -m pybind11 --extension-suffix)
```

```python
from completer import Completer

c = Completer(["react", "redis", "vite", "remix"])
print(len(c), c.find("re"), c.find("re", limit=1))
for bad in ("", 3):
    try:
        c.find(bad)
    except (ValueError, TypeError) as e:
        print(type(e).__name__, str(e).splitlines()[0])
```

```text
4 ['react', 'redis', 'remix'] ['react']
ValueError prefix が空です
TypeError find(): incompatible function arguments. The following argument types are supported:
```

ctypes で C の関数を呼ぶ方法では、引数の型を Python の側にもう一度書き、メモリの解放も自分で呼びます。pybind11 は `&Completer::find` の型をテンプレートで読み取り、変換と検査のコードをコンパイル時に作ります。C++ の `std::invalid_argument` は Python の `ValueError` に変わり、Python がオブジェクトを捨てるとデストラクタが呼ばれます。

`stl.h` の変換は、渡すたびに `list` と `vector` を作り直します。大きな数値の配列には、写さずに渡せる `py::array_t<double>`（[NumPy](/entries/numpy/) の配列）を使います。配布するときは、上のコマンドの代わりに CMake の `pybind11_add_module` と scikit-build-core でビルドします。
