---
intro: C の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは main 関数を含む完全なプログラムなので、main.c に貼って gcc でコンパイルすれば実行できます。規格は現行の C23 を前提にしています。
requires: GCC 15 以降（C23 が既定）または Clang 19 以降に -std=c23 を付けて使う
playground: https://godbolt.org/
resources:
  - { label: cppreference.com の C リファレンス, url: https://en.cppreference.com/w/c }
  - { label: C 言語のドキュメント（Microsoft Learn）, url: https://learn.microsoft.com/ja-jp/cpp/c-language/ }
  - { label: GCC のマニュアル, url: https://gcc.gnu.org/onlinedocs/ }
---

### はじめの一歩

`main.c` を作ってコンパイルし、できた実行ファイルを動かします。実行の入口は `main` 関数で、戻り値の `0` は「正常終了」を表します。

```c
#include <stdio.h>

int main(void) {
    printf("Hello, World!\n");
    printf("こんにちは、%s さん\n", "C");
    return 0;
}
```

```sh
gcc -Wall -Wextra -o hello main.c   # 警告を多めに出してコンパイル
./hello                            # 実行（Windows では hello.exe）
gcc -std=c23 -O2 -o hello main.c   # 規格と最適化レベルを指定
```

`#include` はヘッダーファイル（関数の宣言）を取り込む命令です。`printf` を使うには `<stdio.h>` が必要です。文末の `;` は省略できません。

### 変数と基本の型

変数は「型 名前 = 値;」で宣言します。整数の大きさは環境によって変わるので、ビット数を決めたいときは `<stdint.h>` の `int32_t` などを使います。

```c
#include <stdint.h>
#include <stdio.h>

int main(void) {
    int count = 3;           // 整数（多くの環境で 32 ビット）
    double price = 1.5;      // 倍精度の浮動小数点数
    char initial = 'C';      // 1 バイトの文字（実体は小さな整数）
    bool ok = true;          // C23 から bool / true / false はキーワード
    int64_t big = 1'000'000; // C23 から ' で桁を区切れる
    constexpr int max_size = 100; // C23 のコンパイル時定数

    printf("%d %.1f %c %d\n", count, price, initial, ok); // 3 1.5 C 1
    printf("%lld %d\n", (long long)big, max_size);       // 1000000 100
    printf("%zu %zu\n", sizeof(int), sizeof(double));    // 4 8（環境による）
    printf("%d %.1f %d\n", 7 / 2, 7 / 2.0, 7 % 2);       // 3 3.5 1
    printf("%.2f\n", (double)count / 2);                 // 1.50（キャストで型変換）

    int uninit; // 初期化しないローカル変数の中身は不定（読むのは未定義動作）
    (void)uninit;
    return 0;
}
```

`printf` の書式は型に合わせます（`%d` は int、`%f` は double、`%c` は char、`%zu` は `sizeof` の結果の `size_t`）。ずれると正しく表示されないので、`-Wall` の警告を必ず確認しましょう。

### 文字列と文字配列

C の文字列は「最後が `'\0'` の char 配列」です。長さを持った文字列型はなく、`<string.h>` の関数で操作します。

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char name[16] = "gopher"; // 7 バイト（終端の '\0' を含む）+ 余り
    printf("%s は %zu 文字\n", name, strlen(name)); // gopher は 6 文字

    name[0] = 'G'; // 配列なので 1 文字ずつ書き換えられる
    printf("%s\n", name); // Gopher

    char buf[32];
    snprintf(buf, sizeof buf, "%s-%03d", "id", 7); // 書式付きで安全に書き込む
    printf("%s\n", buf); // id-007

    strncat(buf, "!", sizeof buf - strlen(buf) - 1); // 連結（はみ出さないよう長さを指定）
    printf("%s\n", buf); // id-007!

    printf("%d\n", strcmp("apple", "banana") < 0); // 1（== ではなく strcmp で比べる）
    printf("%s\n", strstr("hello world", "wor"));  // world（見つかった位置から）

    const char *jp = "日本語"; // 文字列リテラルは書き換え禁止なので const で受ける
    printf("%zu\n", strlen(jp)); // 9（UTF-8 のバイト数）
    return 0;
}
```

`strcpy` や `strcat` は書き込み先の大きさを確認しないため、バッファオーバーフローの原因になります。サイズを渡せる `snprintf` を使うのが安全です。

### 条件分岐とループ

`if`・`for`・`while`・`switch` は多くの言語の元になった書き方です。条件式は「0 なら偽、それ以外は真」として扱われます。

```c
#include <stdio.h>

int main(void) {
    int score = 72;
    if (score >= 80) {
        printf("A\n");
    } else if (score >= 60) {
        printf("B\n"); // B
    } else {
        printf("C\n");
    }

    for (int i = 0; i < 3; i++) {
        printf("%d ", i); // 0 1 2
    }
    printf("\n");

    int n = 0;
    while (n < 3) {
        n++;
    }

    do { // 最低 1 回は実行する
        n--;
    } while (n > 0);

    char grade = 'B';
    switch (grade) {
    case 'A':
    case 'B':
        printf("合格\n"); // 合格
        break;            // break がないと次の case に流れ込む
    default:
        printf("不合格\n");
    }

    const char *label = score >= 60 ? "pass" : "fail"; // 三項演算子
    printf("%s\n", label); // pass
    return 0;
}
```

### 関数とプロトタイプ

関数は使う前に宣言（プロトタイプ）が必要です。引数は常に値渡しなので、呼び出し元の変数を書き換えたいときはポインタを渡します。

```c
#include <stdio.h>

int add(int a, int b); // プロトタイプ宣言（定義は後ろにあってよい）

static int square(int x) { // static はこのファイル内だけで使う関数
    return x * x;
}

void divmod(int a, int b, int *q, int *r) { // 結果をポインタ経由で 2 つ返す
    *q = a / b;
    *r = a % b;
}

int factorial(int n) { // 再帰
    return n <= 1 ? 1 : n * factorial(n - 1);
}

int counter(void) {
    static int count = 0; // 関数内の static 変数は呼び出しをまたいで値が残る
    return ++count;
}

int main(void) {
    int q, r;
    divmod(17, 5, &q, &r); // & で変数のアドレスを渡す
    printf("%d %d %d %d\n", add(1, 2), square(4), q, r); // 3 16 3 2
    printf("%d\n", factorial(5)); // 120

    counter();
    printf("%d\n", counter()); // 2
    return 0;
}

int add(int a, int b) {
    return a + b;
}
```

引数を取らない関数は `int f(void)` と書きます。C23 では `int f()` も「引数なし」の意味になりましたが、古いコンパイラとの互換性を考えて `void` を書くのが無難です。

### 配列

配列は同じ型の値を連続したメモリに並べたものです。長さは後から変えられず、範囲外のアクセスもチェックされません。

```c
#include <stdio.h>

#define COUNT_OF(a) (sizeof(a) / sizeof((a)[0])) // 要素数を求める定番マクロ

int sum(const int *nums, size_t len) { // 配列は先頭へのポインタとして渡る
    int total = 0;
    for (size_t i = 0; i < len; i++) {
        total += nums[i];
    }
    return total;
}

int main(void) {
    int nums[] = {3, 1, 4, 1, 5}; // 要素数は初期化子から決まる
    printf("%zu %d\n", COUNT_OF(nums), sum(nums, COUNT_OF(nums))); // 5 14

    int zeros[5] = {0}; // 残りの要素は 0 で埋まる
    int days[12] = {[0] = 31, [1] = 28}; // 指示付き初期化子
    printf("%d %d %d\n", zeros[4], days[1], days[2]); // 0 28 0

    int grid[2][3] = {{1, 2, 3}, {4, 5, 6}}; // 2 次元配列
    printf("%d\n", grid[1][2]); // 6
    return 0;
}
```

関数に渡した配列は「先頭要素へのポインタ」になり、関数の中では `sizeof` で長さが分かりません。長さは別の引数で渡すのが C の流儀です。

### ポインタ

ポインタは「メモリ上のアドレス」を持つ変数です。`&` でアドレスを取り、`*` でその先の値を読み書きします。

```c
#include <stdio.h>

void swap(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

int main(void) {
    int x = 10;
    int *p = &x;  // p は x のアドレスを指す
    *p = 20;      // p の指す先（つまり x）を書き換える
    printf("%d %d\n", x, *p); // 20 20

    int a = 1, b = 2;
    swap(&a, &b);
    printf("%d %d\n", a, b); // 2 1

    int nums[] = {10, 20, 30};
    int *q = nums;           // 配列名は先頭要素のアドレス
    printf("%d %d\n", *(q + 1), q[2]); // 20 30（q[i] は *(q + i) と同じ）

    const int *ro = &x;  // 指す先を書き換えられないポインタ
    int *np = nullptr;   // C23 の nullptr（以前は NULL）
    if (np == nullptr) {
        printf("どこも指していない %d\n", *ro); // どこも指していない 20
    }
    return 0;
}
```

解放済みのメモリや `nullptr` を `*` で読むと未定義動作になり、クラッシュや脆弱性の原因になります。ポインタを使う前に「何を指しているか」を常に意識しましょう。

### 構造体と列挙型

関連する値は `struct` にまとめます。`typedef` で別名を付けると、毎回 `struct` と書かずに済みます。

```c
#include <stdio.h>

typedef enum { RED, GREEN, BLUE } Color; // 0, 1, 2 が割り当てられる

typedef struct {
    char name[32];
    int stars;
    Color color;
} Tool;

void star(Tool *t, int n) { // 書き換えるときはポインタで受け取る
    t->stars += n;          // ポインタ経由のメンバーは -> で参照
}

int main(void) {
    Tool hugo = {.name = "hugo", .stars = 100, .color = BLUE}; // 指示付き初期化子
    star(&hugo, 50);
    printf("%s %d %d\n", hugo.name, hugo.stars, hugo.color); // hugo 150 2

    Tool copy = hugo; // 構造体は代入で丸ごとコピーされる
    copy.stars = 0;
    printf("%d %d\n", hugo.stars, copy.stars); // 150 0

    Tool tools[] = {{"make", 10, RED}, {"cmake", 20, GREEN}};
    for (int i = 0; i < 2; i++) {
        printf("%s:%d ", tools[i].name, tools[i].stars); // make:10 cmake:20
    }
    printf("\n");
    return 0;
}
```

C にはクラスやメソッドはありません。「構造体へのポインタを第 1 引数に取る関数」を並べるのが、C でオブジェクト指向風に書くときの基本形です。

### 動的メモリ確保

実行時に大きさが決まるデータは `malloc` でヒープに確保し、使い終わったら `free` で返します。ガベージコレクションはありません。

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int *items;
    size_t len;
    size_t cap;
} IntList;

bool push(IntList *list, int value) {
    if (list->len == list->cap) { // 足りなくなったら 2 倍に広げる
        size_t new_cap = list->cap ? list->cap * 2 : 4;
        int *p = realloc(list->items, new_cap * sizeof *p);
        if (p == nullptr) {
            return false; // 確保失敗（元の items はそのまま残る）
        }
        list->items = p;
        list->cap = new_cap;
    }
    list->items[list->len++] = value;
    return true;
}

int main(void) {
    IntList list = {0};
    for (int i = 1; i <= 10; i++) {
        push(&list, i * i);
    }
    printf("%zu %zu %d\n", list.len, list.cap, list.items[9]); // 10 16 100

    free(list.items); // 確保したら必ず解放する
    list.items = nullptr; // 解放済みポインタを使わないように消しておく
    return 0;
}
```

`free` し忘れはメモリリーク、二重の `free` や解放後の使用はクラッシュや脆弱性につながります。開発中は `gcc -fsanitize=address,undefined` でコンパイルすると、こうしたミスを実行時に検出できます。

### エラー処理

例外はなく、戻り値でエラーを知らせます。標準ライブラリの多くは失敗時に `errno` を設定するので、`perror` や `strerror` でメッセージにできます。

```c
#include <errno.h>
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// 成功したら 0、失敗したら -1 を返し、結果は out に書く
int parse_port(const char *text, int *out) {
    char *end;
    errno = 0;
    long value = strtol(text, &end, 10);
    if (end == text || *end != '\0' || errno == ERANGE) {
        return -1; // 数値でない・余計な文字がある・桁あふれ
    }
    if (value <= 0 || value > 65535) {
        return -1;
    }
    *out = (int)value;
    return 0;
}

int main(void) {
    int port;
    if (parse_port("8080", &port) == 0) {
        printf("port=%d\n", port); // port=8080
    }
    if (parse_port("http", &port) != 0) {
        printf("不正なポート番号\n"); // 不正なポート番号
    }

    FILE *f = fopen("/no/such/file", "r");
    if (f == nullptr) {
        printf("開けません: %s\n", strerror(errno)); // 開けません: No such file or directory
        return EXIT_FAILURE; // 異常終了（1）
    }
    fclose(f);
    return EXIT_SUCCESS;
}
```

`atoi` は失敗を区別できないので、入力を検証するときは `strtol` を使います。確保やオープンが複数あるときは、失敗時に `goto cleanup;` で後片付けの場所へ飛ぶ書き方もよく使われます。

### ヘッダーと分割コンパイル

ファイルを分けるときは、宣言をヘッダー（`.h`）に、定義をソース（`.c`）に書きます。ヘッダーにはインクルードガードを付けて、二重に取り込まれても問題ないようにします。

```c
// greet.h
#ifndef GREET_H
#define GREET_H

void greet(const char *name); // 公開する関数の宣言

#endif
```

```c
// greet.c
#include <stdio.h>
#include "greet.h" // 自分のヘッダーは "" で囲む

static int called = 0; // static にするとこのファイルの外からは見えない

void greet(const char *name) {
    called++;
    printf("こんにちは、%s さん（%d 回目）\n", name, called);
}
```

```c
// main.c
#include "greet.h"

int main(void) {
    greet("Alice"); // こんにちは、Alice さん（1 回目）
    greet("Bob");   // こんにちは、Bob さん（2 回目）
    return 0;
}
```

```sh
gcc -c greet.c             # greet.o を作る
gcc -c main.c              # main.o を作る
gcc -o app main.o greet.o  # リンクして実行ファイルにする
```

ファイルが増えたら、変更のあったものだけを再コンパイルするために Make や CMake を使います。

### プリプロセッサとマクロ

`#` で始まる行はコンパイル前に処理されるテキスト置換です。定数には `constexpr` や `enum`、処理には関数を使い、マクロは本当に必要なときだけにします。

```c
#include <stdio.h>

#define SQUARE_BAD(x) x * x          // 括弧がないと展開結果がずれる
#define SQUARE(x) ((x) * (x))
#define LOG(msg) printf("[%s:%d] %s\n", __FILE__, __LINE__, msg)

#ifndef VERSION
#define VERSION "dev" // gcc -DVERSION='"1.0"' で外から指定できる
#endif

int main(void) {
    printf("%d %d\n", SQUARE_BAD(1 + 2), SQUARE(1 + 2)); // 5 9
    LOG("起動しました"); // [main.c:13] 起動しました

#ifdef _WIN32
    printf("Windows 向け\n");
#else
    printf("Windows 以外 %s\n", VERSION); // Windows 以外 dev
#endif
    return 0;
}
```

`SQUARE(i++)` のように副作用のある式を渡すと 2 回評価される点にも注意してください。

### C23 の新しい書き方

C23 では、ほかの言語で当たり前になっていた機能がいくつも標準に入りました。

```c
#include <stdbit.h>
#include <stdio.h>

[[nodiscard]] int must_check(void) { // 戻り値を無視すると警告
    return 42;
}

int main(void) {
    auto n = 10;           // 型推論（ここでは int）
    typeof(n) m = 20;      // 式と同じ型の変数を宣言
    int mask = 0b1010'1010; // 2 進数リテラルと桁区切り
    printf("%d %d %d\n", n, m, mask); // 10 20 170

    printf("%u\n", stdc_count_ones(255u)); // 8（立っているビットの数）
    static_assert(sizeof(int) >= 4, "int は 32 ビット以上が前提"); // コンパイル時に検査

    int v = must_check();
    printf("%d\n", v); // 42

    enum : unsigned char { SMALL = 1, LARGE = 2 } size = LARGE; // 列挙型の基底型を指定
    printf("%zu %d\n", sizeof size, size); // 1 2
    return 0;
}
```

ほかにも、バイナリファイルをそのまま配列に埋め込む `#embed` などが加わりました。古いコンパイラでは `-std=c2x` を指定すると一部が使えます。

### よく使う標準ライブラリ

```c
#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

int compare_int(const void *a, const void *b) { // qsort に渡す比較関数
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int nums[] = {5, 2, 9, 1};
    qsort(nums, 4, sizeof nums[0], compare_int); // 並べ替え
    for (int i = 0; i < 4; i++) printf("%d ", nums[i]); // 1 2 5 9
    printf("\n");

    char word[] = "Hello";
    for (char *c = word; *c; c++) *c = (char)toupper((unsigned char)*c);
    printf("%s %d\n", word, isdigit('7') != 0); // HELLO 1

    FILE *out = fopen("note.txt", "w"); // ファイルに書く
    if (out == nullptr) return 1;
    fprintf(out, "1 行目\n2 行目\n");
    fclose(out);

    FILE *in = fopen("note.txt", "r"); // 1 行ずつ読む
    if (in == nullptr) return 1;
    char line[128];
    while (fgets(line, sizeof line, in)) {
        line[strcspn(line, "\n")] = '\0'; // 末尾の改行を取り除く
        printf("[%s]\n", line); // [1 行目] / [2 行目]
    }
    fclose(in);

    char date[32];
    time_t now = time(nullptr);
    strftime(date, sizeof date, "%Y-%m-%d", localtime(&now)); // 日付の書式化
    printf("%s\n", date);
    return 0;
}
```

### 練習問題

英文に含まれるアルファベットを大文字・小文字を区別せずに数え、多い順に上位 3 文字を表示する関数 `print_top_letters(const char *text, int n)` を書いてみましょう。回数が同じときはアルファベット順に並べます。

<details>
<summary>解答例</summary>

```c
#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    char letter;
    int count;
} LetterCount;

int by_count_desc(const void *a, const void *b) {
    const LetterCount *x = a, *y = b;
    if (x->count != y->count) {
        return y->count - x->count; // 回数の多い順
    }
    return x->letter - y->letter; // 同数ならアルファベット順
}

void print_top_letters(const char *text, int n) {
    LetterCount counts[26];
    for (int i = 0; i < 26; i++) {
        counts[i] = (LetterCount){.letter = (char)('a' + i), .count = 0};
    }
    for (const char *p = text; *p; p++) {
        unsigned char c = (unsigned char)*p;
        if (isalpha(c)) {
            counts[tolower(c) - 'a'].count++;
        }
    }
    qsort(counts, 26, sizeof counts[0], by_count_desc);
    for (int i = 0; i < n && counts[i].count > 0; i++) {
        printf("%c: %d\n", counts[i].letter, counts[i].count);
    }
}

int main(void) {
    print_top_letters("Hello, World! Programming in C", 3);
    // l: 3
    // o: 3
    // r: 3
}
```

</details>
