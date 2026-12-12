---
intro: C++ の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは main 関数を含む完全なプログラムなので、main.cpp に貼って g++ -std=c++23 でコンパイルすれば実行できます。古い書き方ではなく、C++20 / 23 の標準ライブラリを使った今の書き方を中心にしています。
requires: GCC 15 以降（std::print と、vector などを {} でそのまま表示する range の書式化を使うため。Clang・MSVC は C++23 対応状況を確認）
playground: https://godbolt.org/
resources:
  - { label: cpprefjp（日本語の C++ リファレンス）, url: https://cpprefjp.github.io/ }
  - { label: C++ Core Guidelines, url: https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines }
  - { label: learncpp.com（英語のチュートリアル）, url: https://www.learncpp.com/ }
---

### はじめの一歩

`main.cpp` を作ってコンパイルし、実行します。C++23 の `std::println` を使うと、`{}` に値を埋め込んで 1 行出力できます。

```cpp
#include <print>

int main() {
    std::println("Hello, World!");
    std::println("こんにちは、{} さん", "C++");
}
```

```sh
g++ -std=c++23 -Wall -Wextra -o hello main.cpp   # コンパイル
./hello                                         # 実行
clang++ -std=c++23 -o hello main.cpp            # Clang でも同じ
```

標準ライブラリの名前は `std::` 名前空間に入っています。`main` は `return` を省略すると `0`（正常終了）を返します。古い教材の `std::cout << ... << std::endl` もまだ使えますが、新しく書くなら `std::print` / `std::println` が簡潔です。

### 変数と基本の型

`auto` を使うと型は右辺から推論されます。`{}` で初期化すると、精度が落ちる変換（縮小変換）をコンパイルエラーにしてくれます。

```cpp
#include <cstdint>
#include <print>

int main() {
    int count{3};             // {} による初期化
    double price = 1.5;
    auto title = "Stacklas";  // const char*（文字列リテラル）
    bool ok = true;
    std::int64_t big = 1'000'000; // ' で桁を区切れる
    const int limit = 10;         // 変更できない値
    constexpr int max_size = 100; // コンパイル時に決まる定数

    std::println("{} {} {} {}", count, price, title, ok); // 3 1.5 Stacklas true
    std::println("{} {} {}", big, limit, max_size);      // 1000000 10 100
    std::println("{} {} {}", 7 / 2, 7 / 2.0, 7 % 2);     // 3 3.5 1
    std::println("{}", static_cast<double>(count) / 2);  // 1.5（型変換は static_cast）

    int& ref = count; // 参照（count の別名）
    ref = 42;
    std::println("{}", count); // 42
    // int bad{price};  // エラー: double → int の縮小変換
}
```

参照（`T&`）は既存の変数の別名で、関数の引数でコピーを避けたり、呼び出し元の値を書き換えたりするのに使います。

### 文字列と書式化

文字列は `std::string` を使います。長さを持ち、`+` で連結でき、メモリも自動で管理されます。書式化は `std::format`（`std::print` と同じ書式）が便利です。

```cpp
#include <format>
#include <print>
#include <string>
#include <string_view>

int main() {
    std::string lang = "c++";
    lang += "23";
    std::println("{} は {} 文字", lang, lang.size()); // c++23 は 5 文字

    std::string s = std::format("{:.2f}|{:>5}|{:04}", 3.14159, "ab", 42);
    std::println("{}", s); // 3.14|   ab|0042

    std::println("{}", lang.substr(0, 3));                        // c++
    std::println("{}", lang.find("23"));                          // 3
    std::println("{} {}", lang.starts_with("c+"), lang.contains("++")); // true true（contains は C++23）

    int n = std::stoi("42");               // 文字列 → 数値
    std::string t = std::to_string(7) + "!"; // 数値 → 文字列
    std::println("{} {}", n + 1, t);         // 43 7!

    std::string_view view = lang; // コピーせずに文字列を参照する軽い型
    std::println("{}", view.substr(3)); // 23

    std::string jp = "日本語";
    std::println("{}", jp.size()); // 9（UTF-8 のバイト数）
}
```

`std::string_view` は「文字列の一部を指す窓」です。読み取り専用の引数に使うとコピーが減りますが、元の文字列より長生きさせてはいけません。

### 条件分岐とループ

`if` と `switch` には条件の前に初期化文を書けます。コンテナの全要素をたどるときは範囲 for を使います。

```cpp
#include <print>
#include <string>
#include <vector>

int main() {
    int score = 72;
    if (score >= 80) {
        std::println("A");
    } else if (score >= 60) {
        std::println("B"); // B
    } else {
        std::println("C");
    }

    if (std::string name = "gopher"; name.size() > 5) { // name はこの if の中だけ
        std::println("長い名前: {}", name);
    }

    for (int i = 0; i < 3; ++i) {
        std::print("{} ", i); // 0 1 2
    }
    std::println("");

    std::vector<std::string> fruits{"apple", "banana"};
    for (const auto& fruit : fruits) { // コピーを避けて const 参照で受ける
        std::println("{}", fruit);
    }

    switch (char grade = 'B'; grade) {
    case 'A':
    case 'B':
        std::println("合格"); // 合格
        break; // break を忘れると次の case に流れる
    default:
        std::println("不合格");
    }
}
```

### 関数とラムダ式

同じ名前で引数の型が違う関数を定義できます（オーバーロード）。`[](引数) { 本体 }` で書くラムダ式は、その場で関数を作るのに使います。

```cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

int add(int a, int b) { return a + b; }
double add(double a, double b) { return a + b; } // オーバーロード

std::string greet(const std::string& name, const std::string& greeting = "こんにちは") { // 既定値
    return greeting + "、" + name;
}

void twice(int& x) { x *= 2; } // 参照で受けて呼び出し元を書き換える

auto make_counter() {
    int count = 0;
    return [count]() mutable { return ++count; }; // count をコピーして持ち歩く
}

int main() {
    std::println("{} {}", add(1, 2), add(1.5, 2.0)); // 3 3.5
    std::println("{}", greet("Alice"));              // こんにちは、Alice
    std::println("{}", greet("Bob", "やあ"));         // やあ、Bob

    int v = 5;
    twice(v);
    std::println("{}", v); // 10

    auto next = make_counter();
    next();
    std::println("{}", next()); // 2

    int threshold = 3;
    std::vector<int> nums{1, 5, 2, 8};
    auto big = std::count_if(nums.begin(), nums.end(),
                             [threshold](int n) { return n > threshold; }); // threshold をキャプチャ
    std::println("{}", big); // 2
}
```

大きなオブジェクトは `const T&` で受け取るとコピーを避けられます。`int` などの小さな型は値渡しで十分です。

### vector と map

可変長の配列は `std::vector`、キーと値の組は `std::map`（キー順）か `std::unordered_map`（ハッシュ）です。構造化束縛で、組を一度に変数へ分解できます。

```cpp
#include <algorithm>
#include <map>
#include <print>
#include <string>
#include <vector>

int main() {
    std::vector<int> nums{3, 1, 2};
    nums.push_back(5);
    std::ranges::sort(nums);
    std::println("{} {} {}", nums, nums.size(), nums[1]); // [1, 2, 3, 5] 4 2
    std::println("{}", std::ranges::contains(nums, 3));    // true（C++23）

    nums.erase(nums.begin()); // 先頭を削除
    std::println("{} {}", nums.front(), nums.back()); // 2 5

    std::map<std::string, int> ages{{"Ann", 20}, {"Bob", 30}};
    ages["Cid"] = 40;
    ages.erase("Bob");
    if (!ages.contains("Dan")) { // C++20
        std::println("Dan は未登録");
    }
    for (const auto& [name, age] : ages) { // 構造化束縛
        std::println("{} {}", name, age); // Ann 20 / Cid 40（キー順）
    }

    if (auto it = ages.find("Ann"); it != ages.end()) {
        std::println("見つかった: {}", it->second); // 見つかった: 20
    }
}
```

`std::println("{}", nums)` のようにコンテナをそのまま表示できるのは C++23 からです（GCC 15 以降）。`ages["Dan"]` のように存在しないキーを `[]` で読むと、既定値の要素が追加されてしまいます。有無を調べるだけなら `contains` か `find` を使います。

### クラス

`class` でデータと操作をまとめます。コンストラクタのメンバー初期化子リストで値を設定し、値を変えないメンバー関数には `const` を付けます。

```cpp
#include <print>
#include <string>
#include <utility>

class Tool {
public:
    explicit Tool(std::string name, int stars = 0)
        : name_(std::move(name)), stars_(stars) {} // メンバー初期化子リスト

    void star(int n) { stars_ += n; }
    bool popular() const { return stars_ >= 10'000; } // const: メンバーを変更しない
    const std::string& name() const { return name_; }
    int stars() const { return stars_; }

    bool operator==(const Tool&) const = default; // 比較演算子を自動生成

private:
    std::string name_;
    int stars_;
};

struct Point { // メンバーが既定で public なのが struct
    int x = 0;
    int y = 0;
};

int main() {
    Tool hugo{"hugo"};
    hugo.star(80'000);
    std::println("{} {} {}", hugo.name(), hugo.stars(), hugo.popular()); // hugo 80000 true

    Tool a{"cmake", 1}, b{"cmake", 1};
    std::println("{}", a == b); // true

    Point p{.x = 1, .y = 2}; // 指示付き初期化（C++20）
    std::println("{} {}", p.x, p.y); // 1 2
}
```

`explicit` を付けると、`Tool t = "hugo";` のような意図しない暗黙の型変換を防げます。

### 継承と仮想関数

基底クラスの関数に `virtual` を付けると、派生クラスで上書き（`override`）した処理が実行時に選ばれます。基底クラスのデストラクタも `virtual` にしておきます。

```cpp
#include <memory>
#include <numbers>
#include <print>
#include <vector>

class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0; // 純粋仮想関数（派生クラスで必ず実装）
    virtual const char* kind() const { return "図形"; }
};

class Rect : public Shape {
public:
    Rect(double w, double h) : w_(w), h_(h) {}
    double area() const override { return w_ * h_; }
    const char* kind() const override { return "長方形"; }
private:
    double w_, h_;
};

class Circle : public Shape {
public:
    explicit Circle(double r) : r_(r) {}
    double area() const override { return std::numbers::pi * r_ * r_; }
private:
    double r_;
};

int main() {
    std::vector<std::unique_ptr<Shape>> shapes;
    shapes.push_back(std::make_unique<Rect>(3, 4));
    shapes.push_back(std::make_unique<Circle>(1));

    for (const auto& s : shapes) {
        std::println("{} {:.2f}", s->kind(), s->area()); // 長方形 12.00 / 図形 3.14
    }
}
```

`override` を書いておくと、基底クラスの関数名や引数を書き間違えたときにコンパイルエラーで気付けます。

### RAII とスマートポインタ

C++ ではオブジェクトがスコープを抜けると自動でデストラクタが呼ばれます。これを使って資源を確実に解放する考え方を RAII と呼びます。ヒープのオブジェクトは `new` / `delete` を直接使わず、スマートポインタで持ちます。

```cpp
#include <memory>
#include <print>
#include <string>

class Connection {
public:
    explicit Connection(std::string host) : host_(std::move(host)) {
        std::println("接続: {}", host_);
    }
    ~Connection() { std::println("切断: {}", host_); } // スコープを抜けると必ず呼ばれる
private:
    std::string host_;
};

int main() {
    {
        Connection c{"db1"};
        std::println("処理中");
    } // ここで「切断: db1」

    auto owner = std::make_unique<Connection>("db2"); // 所有者が 1 人だけのポインタ
    auto moved = std::move(owner);                    // 所有権を移す（コピーはできない）
    std::println("{}", owner == nullptr);             // true

    auto shared = std::make_shared<std::string>("共有データ"); // 参照カウント付き
    {
        auto another = shared;
        std::println("{}", shared.use_count()); // 2
    }
    std::println("{}", shared.use_count()); // 1
} // ここで「切断: db2」
```

出力は 接続: db1 → 処理中 → 切断: db1 → 接続: db2 → true → 2 → 1 → 切断: db2 の順です。ファイルやロックも同じ仕組みで、スコープを抜ければ閉じられ、解除されます。

### エラー処理

失敗を例外で知らせる方法と、C++23 の `std::expected` で「値かエラーか」を戻り値で返す方法があります。値が無いかもしれないだけなら `std::optional` を使います。

```cpp
#include <charconv>
#include <expected>
#include <optional>
#include <print>
#include <stdexcept>
#include <string>
#include <string_view>

std::expected<int, std::string> parse_port(std::string_view text) {
    int port{};
    auto [ptr, ec] = std::from_chars(text.data(), text.data() + text.size(), port);
    if (ec != std::errc{} || ptr != text.data() + text.size()) {
        return std::unexpected("数値ではありません: " + std::string(text));
    }
    if (port <= 0 || port >= 65536) {
        return std::unexpected("範囲外: " + std::to_string(port));
    }
    return port;
}

std::optional<std::string> find_user(int id) {
    if (id == 1) return "Alice";
    return std::nullopt; // 値なし
}

int main() {
    if (auto port = parse_port("8080")) {
        std::println("port={}", *port); // port=8080
    }
    if (auto port = parse_port("http"); !port) {
        std::println("{}", port.error()); // 数値ではありません: http
    }

    std::println("{}", find_user(2).value_or("ゲスト")); // ゲスト

    try {
        std::string s = "abc";
        std::println("{}", s.at(10)); // 範囲外アクセスで std::out_of_range を投げる
    } catch (const std::out_of_range&) {
        std::println("例外: 範囲外アクセス");
    }
}
```

コンストラクタの失敗のように戻り値で返せない場面では例外を使います。例外は値で投げて `const` 参照で受け取るのが定石です。

### テンプレートとコンセプト

テンプレートを使うと、型を引数にした関数やクラスを書けます。C++20 のコンセプトで、受け付ける型の条件を名前付きで表せます。

```cpp
#include <concepts>
#include <print>
#include <string>
#include <vector>

template <typename T>
T max_of(T a, T b) {
    return a > b ? a : b;
}

template <typename T>
concept Numeric = std::integral<T> || std::floating_point<T>;

Numeric auto twice(Numeric auto x) { // 数値型だけを受け付ける
    return x * 2;
}

template <typename T>
class Stack {
public:
    void push(T v) { items_.push_back(std::move(v)); }
    T pop() {
        T v = items_.back();
        items_.pop_back();
        return v;
    }
    bool empty() const { return items_.empty(); }
private:
    std::vector<T> items_;
};

int main() {
    std::println("{} {}", max_of(3, 7), max_of<std::string>("go", "rust")); // 7 rust
    std::println("{} {}", twice(21), twice(1.5)); // 42 3
    // twice("abc"); // エラー: Numeric を満たさない

    Stack<std::string> s;
    s.push("a");
    s.push("b");
    std::println("{}", s.pop()); // b
}
```

コンセプトを使うと、条件を満たさない型を渡したときのエラーメッセージが短く分かりやすくなります。

### ranges とアルゴリズム

`<algorithm>` と `<ranges>` には、並べ替え・検索・変換などの定番処理がそろっています。`|` でつなぐビュー（view）は、必要になったときに 1 要素ずつ計算されます。

```cpp
#include <algorithm>
#include <numeric>
#include <print>
#include <ranges>
#include <string>
#include <vector>

struct User {
    std::string name;
    int age;
};

int main() {
    std::vector<int> nums{5, 3, 8, 1, 4};
    auto evens_squared = nums
        | std::views::filter([](int n) { return n % 2 == 0; })
        | std::views::transform([](int n) { return n * n; });
    std::println("{}", evens_squared); // [64, 16]

    std::println("{}", std::accumulate(nums.begin(), nums.end(), 0)); // 21
    std::println("{}", std::ranges::max(nums));                       // 8

    std::vector<User> users{{"Bob", 30}, {"Ann", 20}, {"Cid", 25}};
    std::ranges::sort(users, {}, &User::age); // age で並べ替え（射影）
    for (const auto& u : users) std::print("{} ", u.name); // Ann Cid Bob
    std::println("");

    auto names = users | std::views::transform(&User::name)
                       | std::ranges::to<std::vector>(); // C++23: vector に集める
    std::println("{}", names); // ["Ann", "Cid", "Bob"]

    for (auto [i, n] : std::views::enumerate(nums) | std::views::take(2)) { // C++23
        std::print("{}:{} ", i, n); // 0:5 1:3
    }
    std::println("");
}
```

### ヘッダーとソースの分割

ファイルを分けるときは、クラスや関数の宣言をヘッダー（`.hpp`）に、実装をソース（`.cpp`）に書きます。名前の衝突を避けるため、自分のコードは名前空間に入れます。

```cpp
// greet.hpp
#pragma once // 二重インクルードを防ぐ
#include <string>

namespace app {
std::string greet(const std::string& name);
}
```

```cpp
// greet.cpp
#include "greet.hpp"

namespace app {
std::string greet(const std::string& name) {
    return "こんにちは、" + name;
}
}
```

```cpp
// main.cpp
#include <print>
#include "greet.hpp"

int main() {
    std::println("{}", app::greet("Alice")); // こんにちは、Alice
}
```

```sh
g++ -std=c++23 -c greet.cpp main.cpp
g++ -o app greet.o main.o
```

C++20 にはヘッダーに代わる「モジュール」（`import std;`）もありますが、コンパイラやビルドツールの対応にまだ差があります。実際のプロジェクトでは CMake でビルドを管理するのが一般的です。

### よく使う標準ライブラリ

```cpp
#include <chrono>
#include <filesystem>
#include <fstream>
#include <print>
#include <random>
#include <string>
#include <thread>

namespace fs = std::filesystem;

int main() {
    {
        std::ofstream out{"note.txt"}; // ファイルに書く（スコープを抜けると閉じる）
        out << "1 行目\n2 行目\n";
    }
    std::ifstream in{"note.txt"};
    for (std::string line; std::getline(in, line);) { // 1 行ずつ読む
        std::println("[{}]", line); // [1 行目] / [2 行目]
    }

    std::println("{} {}", fs::exists("note.txt"), fs::file_size("note.txt")); // true 18
    for (const auto& entry : fs::directory_iterator{"."}) { // ディレクトリの一覧
        if (entry.path().extension() == ".txt") std::println("{}", entry.path().filename().string());
    }

    auto start = std::chrono::steady_clock::now();
    std::this_thread::sleep_for(std::chrono::milliseconds(50));
    auto ms = std::chrono::duration_cast<std::chrono::milliseconds>(
        std::chrono::steady_clock::now() - start);
    std::println("{} 経過", ms.count() >= 50 ? "50ms 以上" : "?"); // 50ms 以上 経過

    std::mt19937 rng{std::random_device{}()}; // 乱数生成器
    std::uniform_int_distribution<int> dice{1, 6};
    std::println("サイコロ: {}", dice(rng));

    std::jthread worker{[] { std::println("別スレッドで実行"); }}; // スコープを抜けると join される
}
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を表示する関数 `top_words(std::string_view text, std::size_t n)` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```cpp
#include <algorithm>
#include <cctype>
#include <map>
#include <print>
#include <string>
#include <string_view>
#include <utility>
#include <vector>

std::vector<std::pair<std::string, int>> top_words(std::string_view text, std::size_t n) {
    std::map<std::string, int> counts;
    std::string word;
    for (char c : text) {
        if (std::isalpha(static_cast<unsigned char>(c)) || c == '\'') {
            word += static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
        } else if (!word.empty()) {
            ++counts[word];
            word.clear();
        }
    }
    if (!word.empty()) ++counts[word];

    std::vector<std::pair<std::string, int>> result(counts.begin(), counts.end());
    std::ranges::sort(result, [](const auto& a, const auto& b) {
        if (a.second != b.second) return a.second > b.second; // 回数の多い順
        return a.first < b.first;                             // 同数なら辞書順
    });
    result.resize(std::min(n, result.size()));
    return result;
}

int main() {
    for (const auto& [word, count] : top_words("The cat and the hat. The END and the start", 3)) {
        std::println("{} {}", word, count);
    }
    // the 4
    // and 2
    // cat 1
}
```

</details>
