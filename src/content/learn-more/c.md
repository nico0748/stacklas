---
can:
  - { text: プロセス、パイプ、メモリの割り当てといった OS の機能を、間に何も挟まずに呼べる, see: パイプでコマンドをつなぐ小さなシェル }
  - { text: 画像や通信データのバイト列を、コピーせずにその場で読み取れる, see: mmap で PNG の寸法を読む }
  - { text: メモリをいつ、どこに、何バイト取るかを自分で設計できる, see: アリーナで確保と解放をまとめる }
  - { text: SQLite のようなデータベースを、サーバーなしでアプリの中に組み込める, see: SQLite をアプリに組み込む }
  - { text: 書いた関数を、Python やブラウザの JavaScript から呼べる部品にできる, see: Python から C の関数を呼ぶ }
checked: GCC 16.2（-std=c23 -Wall -Wextra）と x86-64 の Linux で実行。C23 の #embed を除く例は Clang 18 でも確認。SQLite 3.55、libcurl 8.24、Python 3.13、NumPy 2.5、WebAssembly は Clang 18 と Node.js 22・Chromium
---

## この言語ならではの書き方

### 宣言を「使うときの形」で読む

> `*`、`[]`、`()` が混ざった型が、配列なのかポインタなのかを見分ける。

```c
#include <stdio.h>

static int add(int a, int b) { return a + b; }
static int mul(int a, int b) { return a * b; }

int main(void) {
    int grid[2][3] = {{1, 2, 3}, {4, 5, 6}};

    int *cells[2] = {grid[0], grid[1]};  // *cells[i] が int → ポインタ 2 個の配列
    int (*row)[3] = grid;                // (*row)[i] が int → int 3 個の配列を指すポインタ
    int (*ops[])(int, int) = {add, mul}; // (*ops[i])(a, b) が int → 関数ポインタの配列

    printf("%d %d %d\n", *cells[1], (*row)[2], ops[1](3, 4)); // 4 3 12
    printf("%zu %zu\n", sizeof cells, sizeof row);            // 16 8
    row++;                                                    // int 3 個ぶん進む
    printf("%d\n", (*row)[0]);                                // 4

    int* a, b;                                                // b はポインタではなく int
    printf("%zu %zu\n", sizeof a, sizeof b);                  // 8 4
}
```

C の宣言は「この式を書くと、左端の型になる」という形をしています。`int *cells[2]` は「`*cells[i]` と書けば `int`」です。式と同じく `[]` と `()` は `*` より先に結び付くので、配列へのポインタにしたいときは `(*row)` とかっこで囲みます。`int* a, b;` の `*` が `a` にしか掛からないのも、同じ読み方の結果です。

関数ポインタを受け取って関数ポインタを返すような型は、`typedef` で段階に分けます。C23 の `typeof` には型も書けるので、左から順に読める形にもできます。

```c
#include <stdio.h>
#include <stdlib.h>

typedef int binop(int, int);             // 「int を 2 つ取り int を返す関数」という型

static int add(int a, int b) { return a + b; }

int main(void) {
    binop *ops[] = {add};
    typeof(int *[2]) cells = {};         // C23。int *cells[2] と同じ
    printf("%d %d\n", ops[0](1, 2), cells[1] == nullptr); // 3 1

    size_t rows = 2, cols = 3;           // 大きさが実行時に決まる 2 次元配列
    int (*m)[cols] = calloc(rows, sizeof *m);
    if (!m) return 1;
    m[1][2] = 7;
    printf("%zu %d\n", sizeof *m, m[1][2]); // 12 7
    free(m);
}
```

最後の `int (*m)[cols]` は、行ごとに `malloc` を呼ばずに `m[y][x]` と書ける 2 次元配列を作る定番の形です。

### 代入を条件に書くループ

> 読む、しまう、終わりを確かめる、の 3 つを `while` の条件 1 か所で済ませる。

```c
#include <stdio.h>

static void copy(char *dst, const char *src) {
    while ((*dst++ = *src++)) { }        // '\0' を写した時点で条件が 0 になる
}

int main(void) {
    char buf[8];
    copy(buf, "hello");
    puts(buf);                           // hello

    int nums[] = {10, 20};
    int *p = nums;
    int v = *p++;                        // 今の値を取り出し、p を次へ進める
    printf("%d %d\n", v, *p);            // 10 20
    v = (*p)++;                          // 指す先の値を増やす。p は動かない
    printf("%d %d\n", v, nums[1]);       // 20 21
}
```

C の代入は、代入した値を返す式です。`*p++` は `++` が先に `p` に付き、進める前の `p` が指す値を取り出します。`=` と `==` の書き間違いではないことを示すため、代入を条件に使うときは二重のかっこで囲みます。囲まないと `-Wall` が警告します。

ファイルを 1 文字ずつ読むループも同じ形ですが、変数の型を間違えると途中で止まります。

```c
#include <stdio.h>

int main(void) {
    FILE *f = tmpfile();
    if (!f) return 1;
    fputs("ab\xFFz", f);                 // 4 バイト。3 つ目は 0xFF

    int count = 0;
    rewind(f);
    for (int c; (c = getc(f)) != EOF;) count++;
    printf("%d\n", count);               // 4

    count = 0;
    rewind(f);
    for (char c; (c = getc(f)) != EOF;) count++;
    printf("%d\n", count);               // 2（0xFF を終わりと取り違えた）
    fclose(f);
}
```

`getc` が `char` ではなく `int` を返すのは、256 通りのバイトのほかに `EOF`（-1）を表すためです。`char` に入れると、`0xFF` も -1 になります。`char` に符号がない ARM の Linux では逆に、いつまでも `EOF` と等しくならず、ループが終わりません。

### 複合リテラルで名前付き引数をまねる

> `send_request(.url = "…", .timeout_ms = 500)` のように、必要な項目だけを書いて呼ぶ。

```c
#include <stdio.h>

struct request { const char *url, *method; int timeout_ms; bool verbose; };

static void send_request(struct request r) {
    const char *method = r.method ? r.method : "GET";
    int timeout = r.timeout_ms ? r.timeout_ms : 3000;
    printf("%s %s %d %d\n", method, r.url, timeout, r.verbose);
}
#define send_request(...) send_request((struct request){__VA_ARGS__})

static int sum(size_t n, const int nums[n]) {
    int total = 0;
    for (size_t i = 0; i < n; i++) total += nums[i];
    return total;
}
#define SUM(...) sum(sizeof((int[]){__VA_ARGS__}) / sizeof(int), (int[]){__VA_ARGS__})

int main(void) {
    send_request(.url = "/tools");       // GET /tools 3000 0
    send_request(.url = "/login", .method = "POST", .timeout_ms = 500); // POST /login 500 0
    printf("%d\n", SUM(1, 2, 3, 4));     // 10
}
```

`(型){…}` は複合リテラルという、名前のない変数をその場で作る書き方です。書かなかった項目は必ず 0 になるので、「0 なら既定値」と決めておけば省略できる引数になります。マクロは自分自身の名前を再び展開しないため、関数と同じ名前を付けられます。0 と「指定なし」を区別したい項目には向きません。

複合リテラルの寿命は、それを書いた `{}` の終わりまでです。`malloc` した領域のつもりで持ち出すと、消えた変数を指します。

```c
#include <stdio.h>

int main(void) {
    const int *ids = nullptr;
    if (!ids) {
        ids = (int[]){1, 2, 3};          // この } で消える
    }
    printf("%d\n", ids[0]);
}
```

GCC は `-Wall` で `-Wdangling-pointer` の警告を出します。`gcc -g -fsanitize=address` でコンパイルして動かすと、`ERROR: AddressSanitizer: stack-use-after-scope` で止まります。

### 関数ポインタの表でメソッドを作る

> 書き込み先が画面でもメモリでも同じ呼び方で済む、差し替えのきく部品を作る。

```c
#include <stdio.h>

struct sink;
struct sink_ops { void (*write)(struct sink *, const char *); };
struct sink { const struct sink_ops *ops; };                // どの sink にも共通の部分

struct console { struct sink base; int lines; };
static void console_write(struct sink *s, const char *text) {
    struct console *c = (struct console *)s;                // 先頭のメンバーなので同じアドレス
    printf("%d: %s\n", ++c->lines, text);
}
static const struct sink_ops console_ops = {.write = console_write};

struct memory { struct sink base; char data[64]; size_t len; };
static void memory_write(struct sink *s, const char *text) {
    struct memory *m = (struct memory *)s;
    int n = snprintf(m->data + m->len, sizeof m->data - m->len, "%s;", text);
    if (n > 0 && (size_t)n < sizeof m->data - m->len) m->len += (size_t)n;
}
static const struct sink_ops memory_ops = {.write = memory_write};

static void report(struct sink *out) {                      // 相手が何かを知らない
    out->ops->write(out, "start");
    out->ops->write(out, "done");
}

int main(void) {
    struct console c = {.base.ops = &console_ops};
    struct memory m = {.base.ops = &memory_ops};
    report(&c.base);                                        // 1: start / 2: done
    report(&m.base);
    puts(m.data);                                           // start;done;
}
```

ほかの言語のインターフェースに当たるものを、関数ポインタを並べた構造体で自分で作ります。C++ の仮想関数も、多くのコンパイラでは内部にこれと同じ表を持ちます。Linux カーネルの `struct file_operations` は、デバイスごとに `read` や `write` を差し替えるための表です。

構造体の先頭のメンバーは、構造体そのものと同じアドレスにあると規格で決まっています。`struct sink *` から `struct console *` へ戻せるのはこのためで、`base` を 2 番目に移すとキャストは黙って間違った場所を指します。差し替える関数が 1 つだけなら、`qsort` のように関数ポインタを直接渡せば足ります。

### goto で後片付けを 1 か所に集める

> 途中のどこで失敗しても、そこまでに開いたものだけを逆の順に閉じる。

```c
#include <stdio.h>
#include <stdlib.h>

static int copy_file(const char *from, const char *to) {
    int result = -1;                     // 最後まで行けたときだけ 0 にする
    FILE *in = nullptr, *out = nullptr;
    char *buf = nullptr;
    size_t n;

    if (!(in = fopen(from, "rb"))) goto done;
    if (!(out = fopen(to, "wb"))) goto done;
    if (!(buf = malloc(65536))) goto done;

    while ((n = fread(buf, 1, 65536, in)) > 0) {
        if (fwrite(buf, 1, n, out) != n) goto done;
    }
    if (ferror(in)) goto done;
    result = 0;
done:
    free(buf);                           // free(nullptr) は何もしない
    if (out && fclose(out) != 0) result = -1; // 書き残しの失敗はここで分かる
    if (in) fclose(in);
    return result;
}

int main(void) {
    printf("%d\n", copy_file("/etc/hostname", "copy.txt")); // 0
    printf("%d\n", copy_file("/no/such/file", "copy.txt")); // -1
    printf("%d\n", copy_file("/etc/hostname", "/dev/full")); // -1（空きがない装置）
}
```

C には `finally` もデストラクタもないので、前へ飛ぶ `goto` がその役をします。変数は最初の `goto` より前で `nullptr` にしておきます。飛び越えた宣言の初期化は実行されず、後片付けがでたらめなポインタを `free` するからです。

GCC と Clang には、スコープを抜けるときに関数を呼ぶ拡張 `cleanup` もあります。標準の C ではないので、MSVC でもコンパイルするコードには使えません。

```c
#include <stdio.h>

static void close_file(FILE **f) { if (*f) { puts("close"); fclose(*f); } }

int main(void) {
    [[gnu::cleanup(close_file)]] FILE *f = fopen("/etc/hostname", "r");
    if (!f) return 1;
    puts("body");
}                                        // body → close
```

### 未定義動作と最適化

> デバッグ中は動くのに `-O2` で結果が変わる、その理由と見つけ方。

```c
#include <limits.h>
#include <stdio.h>

static bool can_increment(int x) {
    int next = x + 1;
    return next > x;                     // あふれたら負になるはず、というつもり
}

int main(void) {
    printf("%d\n", can_increment(INT_MAX));
}
```

```sh
gcc -std=c23 -O0 main.c -o app && ./app   # 0
gcc -std=c23 -O2 main.c -o app && ./app   # 1
gcc -std=c23 -g -fsanitize=undefined main.c -o app && ./app
# main.c:5:9: runtime error: signed integer overflow:
#   2147483647 + 1 cannot be represented in type 'int'
# 0
```

符号付き整数のあふれは未定義動作、つまり「起きたときに何をしてもよい」と規格が定めた操作です。コンパイラは起きない前提で式を変形するので、`-O2` では `x + 1 > x` が常に真とみなされ、検査が消えます。範囲外の読み書きや、解放した領域の使用も同じ扱いです。符号なし整数のあふれは未定義ではなく、0 に戻ります。

あふれは、起きる前に調べます。C23 の `<stdckdint.h>` は、計算とあふれの検査を一度に行います。

```c
#include <limits.h>
#include <stdckdint.h>
#include <stdint.h>
#include <stdio.h>

int main(void) {
    int next;
    if (ckd_add(&next, INT_MAX, 1)) puts("あふれます");              // あふれます
    if (!ckd_add(&next, 41, 1)) printf("%d\n", next);               // 42

    size_t bytes, count = SIZE_MAX / 4;                              // 外から来た個数のつもり
    if (ckd_mul(&bytes, count, sizeof(double))) puts("大きすぎます"); // 大きすぎます
}
```

## 一歩進んだ記法

### 構造体の並びと隙間

> メンバーの順番でメモリの使用量が変わる仕組みと、バイト列として扱うときの注意。

```c
#include <stddef.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>

struct loose { char kind; double value; char flag; };
struct tight { double value; char kind; char flag; };

int main(void) {
    printf("%zu %zu\n", sizeof(struct loose), sizeof(struct tight));   // 24 16
    printf("%zu %zu\n", offsetof(struct loose, value), alignof(double)); // 8 8

    struct loose a, b;
    memset(&a, 0x00, sizeof a);
    memset(&b, 0xFF, sizeof b);
    a.kind = b.kind = 'x'; a.value = b.value = 1.5; a.flag = b.flag = 1;
    printf("%d\n", memcmp(&a, &b, sizeof a) == 0); // 0（メンバーは同じでも隙間が違う）

    uint32_t n = 0x11223344;
    const unsigned char *bytes = (const unsigned char *)&n;
    printf("%02x %02x\n", bytes[0], bytes[3]);     // 44 11（x86 と多くの ARM。下の桁が先）

    float f = 1.0f;
    uint32_t bits;
    memcpy(&bits, &f, sizeof bits);                // ビットの並びをそのまま読む
    printf("%08x\n", bits);                        // 3f800000
}
```

`double` は 8 の倍数のアドレスに置く決まり（アラインメント）なので、`kind` のあとに 7 バイトの隙間が空きます。コンパイラは順番を入れ替えないため、大きいメンバーから並べると小さくなります。100 万件の配列なら、この 2 つの差は 8 MB です。

構造体をそのまま `fwrite` すると、隙間とバイトの順番までファイルに入り、別の環境では読めなくなります。保存や通信には、1 バイトずつ順番を決めて書き出します。

`float` のビットを `*(uint32_t *)&f` と読むのは未定義動作です。違う型のポインタは同じ場所を指さない、とコンパイラが仮定するからです。`memcpy` なら定義どおりに動き、最適化で関数呼び出しも消えます。例外は `char` や `unsigned char` のポインタで、どの型の中身もバイト列として読めます。

### X マクロで一覧を 1 つにする

> 列挙型、表示名、文字列からの変換を、1 つの一覧から作ってずれを防ぐ。

```c
#include <stdio.h>
#include <string.h>

#define LEVELS(X) \
    X(DEBUG, "\x1b[90m") \
    X(INFO,  "\x1b[32m") \
    X(ERROR, "\x1b[31m")

enum level {
#define X(name, color) LEVEL_##name,
    LEVELS(X)
#undef X
    LEVEL_COUNT
};

#define X(name, color) [LEVEL_##name] = {#name, color},
static const struct { const char *name, *color; } levels[] = { LEVELS(X) };
#undef X

static int parse_level(const char *text) {
    for (int i = 0; i < LEVEL_COUNT; i++)
        if (strcmp(levels[i].name, text) == 0) return i;
    return -1;
}

int main(void) {
    printf("%s %d\n", levels[LEVEL_ERROR].name, LEVEL_COUNT);          // ERROR 3
    printf("%d %d\n", parse_level("INFO"), parse_level("TRACE"));      // 1 -1
}
```

`LEVELS(X)` は一覧だけを持ち、各行をどう展開するかは直前の `#define X` で決めます。`##` は 2 つの語をつないで 1 つの名前にし、`#` は引数を文字列にします。実行時に列挙型の名前を調べる機能が C にないので、一覧をコンパイル前に 2 度展開して補っています。`gcc -E main.c` で展開後のコードを確認できます。

`#` と `##` は、引数がマクロでも展開せず、書かれた文字をそのまま使います。値を文字列にしたいときは、もう 1 段マクロを挟みます。

```c
#include <stdio.h>
#define MAJOR 3
#define STR_RAW(x) #x
#define STR(x) STR_RAW(x)

int main(void) {
    printf("%s %s\n", STR_RAW(MAJOR), STR(MAJOR)); // MAJOR 3
}
```

### _Generic で式の型を見分ける

> 渡した値の型ごとに別の関数を選ぶマクロを作り、見えない型変換も確かめる。

```c
#include <math.h>
#include <stdio.h>

#define TYPE(x) _Generic((x), \
    char: "char", int: "int", unsigned: "unsigned", \
    long: "long", double: "double", char *: "char *", default: "その他")

#define cbrt_of(x) _Generic((x), float: cbrtf, long double: cbrtl, default: cbrt)(x)

int main(void) {
    char c = 'a';
    puts(TYPE(c));                       // char
    puts(TYPE('a'));                     // int
    puts(TYPE(c + c));                   // int
    puts(TYPE(-1 + 1u));                 // unsigned
    puts(TYPE("text"));                  // char *
    printf("%zu %zu\n", sizeof cbrt_of(8.0f), sizeof cbrt_of(8.0)); // 4 8（float 版と double 版）

    unsigned len = 0;
    for (unsigned i = 0; i < 3 && i < len - 1; i++) printf("%u ", i); // 0 1 2
    printf("\n%d\n", -1 < 1u);           // 0
}
```

`_Generic` はコンパイル時に型を見て、並べた式の 1 つを選びます。実行時の分岐ではありません。C にオーバーロードはありませんが、標準の `<tgmath.h>` の `sqrt` のように、1 つの名前で型ごとに関数を選ばせられます。

これを使うと、暗黙の変換が見えます。`char` や `short` は計算の前に `int` へ広げられ、`int` と `unsigned` を混ぜると `unsigned` になります。`-1 < 1u` が偽なのは、-1 が 4294967295 に変わるからです。同じ理由で、長さ 0 のときの `len - 1` は巨大な数になり、空の配列を読みに行きます。`i + 1 < len` と、引き算をしない形に直します。`-Wextra` は `-1 < 1u` を警告しますが、`len - 1` のほうは警告しません。

### container_of で外側の構造体へ戻る

> 1 つのデータを、追加の確保なしで複数のリストに同時につなぐ。

```c
#include <stddef.h>
#include <stdio.h>

#define container_of(ptr, type, member) \
    ((type *)((char *)(ptr) - offsetof(type, member)))

struct link { struct link *next; };      // つなぐための部品だけ。中身の型を知らない

struct task {
    const char *name;
    struct link all;                     // 全件のリスト用
    struct link urgent;                  // 急ぎのリスト用
};

static void push(struct link **head, struct link *item) {
    item->next = *head;
    *head = item;
}

int main(void) {
    struct task build = {.name = "build"}, deploy = {.name = "deploy"}, clean = {.name = "clean"};
    struct link *all = nullptr, *urgent = nullptr;

    push(&all, &build.all);
    push(&all, &deploy.all);
    push(&all, &clean.all);
    push(&urgent, &deploy.urgent);       // 同じ deploy が 2 つのリストに入る

    for (struct link *p = all; p; p = p->next)
        printf("%s ", container_of(p, struct task, all)->name);     // clean deploy build
    printf("\n");
    for (struct link *p = urgent; p; p = p->next)
        printf("%s\n", container_of(p, struct task, urgent)->name); // deploy
}
```

多くの言語のリストは、要素を指す入れ物を別に確保します。ここでは逆に、要素の中へつなぎ目を埋め込みます。`container_of` は、メンバーのアドレスからそのメンバーの位置（`offsetof`）を引いて、外側の構造体の先頭を求めます。Linux カーネルのリスト `list_head` はこの作りです。

確保の失敗を考えずに追加できる代わりに、1 つの `link` は 1 つのリストにしか入れません。`container_of` にメンバー名を取り違えて渡しても型は合ってしまい、コンパイラは気づきません。

### _Atomic とスレッド

> 複数のスレッドから同じ変数を足しても、数え落とさないようにする。

```c
#include <pthread.h>
#include <stdatomic.h>
#include <stdio.h>

static int plain;                        // 保護なし
static _Atomic int safe;                 // 1 回の操作が割り込まれない
static _Atomic int half;

static void *work(void *) {
    for (int i = 0; i < 1'000'000; i++) {
        plain++;
        safe++;                          // 読む、足す、書くが 1 つの操作になる
        half = half + 1;                 // 読む操作と書く操作の 2 つに分かれる
    }
    return nullptr;
}

int main(void) {
    pthread_t t[4];
    for (int i = 0; i < 4; i++) pthread_create(&t[i], nullptr, work, nullptr);
    for (int i = 0; i < 4; i++) pthread_join(t[i], nullptr);
    printf("%d %d %d\n", plain, safe, half);
}
```

```text
3965612 4000000 3823857
```

最初と最後の値は、動かすたびに変わります。2 つのスレッドが同じ値を読んでから書くと、片方の足し算が消えるからです。`_Atomic` を付けても、`half = half + 1` は読みと書きの間に割り込まれます。`safe++`、`safe += 1`、`atomic_fetch_add(&safe, 1)` の形で書きます。

`plain` のように保護なしで同時に読み書きするのはデータ競合という未定義動作で、値がずれるだけでは済まないことがあります。`gcc -g -fsanitize=thread` で動かすと、`WARNING: ThreadSanitizer: data race` と、ぶつかった行が出ます。2 つ以上の変数をそろえて変えるときは、アトミックでは足りず、`pthread_mutex_t` のロックで囲みます。C11 には標準の `<threads.h>` もありますが、macOS にはなく、ThreadSanitizer も対応していないので、POSIX の `pthread` を使っています。

## 小さな実装例

### パイプでコマンドをつなぐ小さなシェル

> `fork`、`pipe`、`exec` を直接呼び、シェルの `|` がしていることを自分で書く。

1 行読むたびに、`|` で区切ったコマンドを同時に起動してつなぐシェルです。`minish.c` として保存します（Linux、macOS）。

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>

static void exec_command(char *text) {
    char *argv[32], *save;
    int argc = 0;
    for (char *w = strtok_r(text, " ", &save); w && argc < 31; w = strtok_r(nullptr, " ", &save))
        argv[argc++] = w;
    argv[argc] = nullptr;
    if (argc == 0) _exit(0);
    execvp(argv[0], argv);               // 成功すると、このプロセスが別のプログラムに変わる
    perror(argv[0]);                     // ここへ来るのは失敗したときだけ
    _exit(127);
}

static int run(char *line) {
    int input = STDIN_FILENO, status = 0;
    pid_t last = -1;
    char *save;
    for (char *cmd = strtok_r(line, "|", &save), *next; cmd; cmd = next) {
        next = strtok_r(nullptr, "|", &save);
        int fd[2] = {-1, -1};
        if (next && pipe(fd) == -1) { perror("pipe"); status = 1; last = -1; break; }

        last = fork();                   // ここから 2 つのプロセスが続きを実行する
        if (last == -1) {
            perror("fork"); status = 1;
            if (next) { close(fd[0]); close(fd[1]); }
            break;
        }
        if (last == 0) {                 // 子
            if (input != STDIN_FILENO) { dup2(input, STDIN_FILENO); close(input); }
            if (next) { dup2(fd[1], STDOUT_FILENO); close(fd[0]); close(fd[1]); }
            exec_command(cmd);
        }
        if (input != STDIN_FILENO) close(input);  // 親
        if (next) close(fd[1]);          // 閉じないと、次のコマンドが終わりを検出できない
        input = fd[0];
    }
    if (input > STDIN_FILENO) close(input);  // 途中でやめたとき。閉じないと wait が終わらない
    int st;
    for (pid_t pid; (pid = wait(&st)) > 0;)
        if (pid == last) status = WIFEXITED(st) ? WEXITSTATUS(st) : 128 + WTERMSIG(st);
    return status;
}

int main(void) {
    char *line = nullptr;
    size_t cap = 0;
    while (fputs("$ ", stderr), getline(&line, &cap, stdin) > 0) {
        line[strcspn(line, "\n")] = '\0';
        int status = run(line);
        if (status) fprintf(stderr, "[終了コード %d]\n", status);
    }
    free(line);
}
```

```sh
gcc -std=gnu23 -Wall -Wextra -o minish minish.c   # gnu23 は getline などの POSIX の関数も使う指定
./minish
```

```text
$ printf cherry\napple\nbanana\napple\n | sort | uniq -c
      2 apple
      1 banana
      1 cherry
$ ls /nothing
ls: cannot access '/nothing': No such file or directory
[終了コード 2]
$ nocommand
nocommand: No such file or directory
[終了コード 127]
```

`fork` は今のプロセスの複製を作り、`execvp` はその中身を別のプログラムに置き換えます。2 つに分かれているので、その間に標準入出力の行き先を `dup2` でつなぎ替えられます。`sort` の側は、出力先がパイプになったことを知りません。`cd` はこのシェルにはありません。子のプロセスで移動しても親には影響しないため、本物のシェルでは `cd` だけを自分の中で実行します。

### mmap で PNG の寸法を読む

> ファイルをメモリに重ね、必要なバイトだけを構造体なしで直接読む。

PNG ファイルの幅、高さ、内側のブロック（チャンク）の一覧を出すコマンドです。`pnginfo.c` として保存します（Linux、macOS）。

```c
#include <fcntl.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#include <sys/mman.h>
#include <sys/stat.h>
#include <unistd.h>

static uint32_t be32(const unsigned char *p) {   // PNG は上の桁が先
    return (uint32_t)p[0] << 24 | (uint32_t)p[1] << 16 | (uint32_t)p[2] << 8 | p[3];
}

static int show(const char *name, const unsigned char *data, size_t size) {
    if (size < 33 || memcmp(data, "\x89PNG\r\n\x1a\n", 8) != 0) {
        fprintf(stderr, "%s: PNG ではありません\n", name);
        return 1;
    }
    printf("%s: %u x %u、%d ビット\n", name, be32(data + 16), be32(data + 20), data[24]);

    size_t pos = 8;
    while (size - pos >= 12) {                   // 長さ 4 + 種類 4 + 検査値 4
        uint32_t len = be32(data + pos);
        if (len > size - pos - 12) {
            fprintf(stderr, "%s: 途中で切れています\n", name);
            return 1;
        }
        printf("  %.4s %u バイト\n", (const char *)data + pos + 4, len);
        pos += 12 + (size_t)len;
    }
    return 0;
}

int main(int argc, char *argv[]) {
    int failed = 0;
    for (int i = 1; i < argc; i++) {
        struct stat st;
        int fd = open(argv[i], O_RDONLY);
        if (fd == -1 || fstat(fd, &st) == -1) { perror(argv[i]); return 1; }
        void *data = mmap(nullptr, (size_t)st.st_size, PROT_READ, MAP_PRIVATE, fd, 0);
        close(fd);                               // 重ねたあとは、ファイルを閉じてもよい
        if (data == MAP_FAILED) { perror(argv[i]); return 1; }
        failed |= show(argv[i], data, (size_t)st.st_size);
        munmap(data, (size_t)st.st_size);
    }
    return failed;
}
```

```sh
gcc -std=gnu23 -Wall -Wextra -O2 -o pnginfo pnginfo.c
./pnginfo icon.png broken.png note.txt
```

```text
icon.png: 64 x 64、8 ビット
  IHDR 13 バイト
  tEXt 13 バイト
  IDAT 4841 バイト
  IEND 0 バイト
broken.png: 64 x 64、8 ビット
  IHDR 13 バイト
  tEXt 13 バイト
broken.png: 途中で切れています
note.txt: PNG ではありません
```

`mmap` はファイルの中身をメモリのアドレスに対応づけます。`fread` で写す代わりに、触れたところだけを OS が読み込むので、大きなファイルでも、読み飛ばした画像データの部分は使いません。`%.4s` は、終端の `'\0'` がない 4 文字をそのまま表示する書き方です。

長さの検査は `pos + 12 + len > size` とせず、引き算の形にしています。`len` はファイルを作った人が決められる値で、足し算の側があふれると検査を通り抜けるからです。C で書かれた画像ライブラリの脆弱性には、この種のあふれが何度も出てきます。

### アリーナで確保と解放をまとめる

> 部品ごとの `free` をやめ、1 回の解放で全部を片付けるメモリの持ち方。

設定ファイルを読み、`キー=値` の連結リストにして表示するプログラムです。`conf.c` として保存します。

```c
#include <stddef.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct arena {
    size_t used, cap;
    alignas(max_align_t) unsigned char data[];   // 長さを決めない配列。構造体の後ろに続く
};

static struct arena *arena_new(size_t cap) {
    struct arena *a = malloc(sizeof *a + cap);
    if (a) *a = (struct arena){.cap = cap};
    return a;
}

static void *arena_alloc(struct arena *a, size_t size) {
    size_t start = (a->used + 15) & ~(size_t)15;           // 16 の倍数へ切り上げ
    if (start > a->cap || size > a->cap - start) {
        fprintf(stderr, "アリーナが足りません\n");
        exit(1);
    }
    a->used = start + size;
    return a->data + start;
}

static char *arena_copy(struct arena *a, const char *text, size_t len) {
    char *s = arena_alloc(a, len + 1);
    memcpy(s, text, len);
    s[len] = '\0';
    return s;
}

struct entry { const char *key, *value; struct entry *next; };

static struct entry *parse(struct arena *a, FILE *in) {
    struct entry *head = nullptr, **tail = &head;          // 次につなぐ場所を指す
    char line[256];
    while (fgets(line, sizeof line, in)) {
        size_t key_len = strcspn(line, "=#\n");
        if (line[key_len] != '=') continue;                // 空行とコメント
        const char *value = line + key_len + 1;
        *tail = arena_alloc(a, sizeof **tail);
        **tail = (struct entry){
            .key = arena_copy(a, line, key_len),
            .value = arena_copy(a, value, strcspn(value, "\n")),
        };
        tail = &(*tail)->next;
    }
    return head;
}

int main(void) {
    struct arena *a = arena_new(64 * 1024);
    if (!a) return 1;
    for (struct entry *e = parse(a, stdin); e; e = e->next)
        printf("%s → %s\n", e->key, e->value);
    fprintf(stderr, "%zu バイト使用\n", a->used);
    free(a);                                               // リストも文字列もまとめて消える
}
```

```sh
gcc -std=c23 -g -fsanitize=address,undefined -o conf conf.c
printf '# サーバー\nhost=example.com\nport=8080\n' | ./conf
```

```text
host → example.com
port → 8080
117 バイト使用
```

確保は `used` を進める足し算だけで、`free` は 1 か所なので、項目ごとの解放の漏れや二重の解放が起きません。代わりに、途中の 1 件だけを返すことはできません。1 回のリクエストや 1 つのファイルのように、終わりがそろうデータに向いています。

`**tail` は「次のポインタをしまう場所」を指すポインタです。最初の 1 件だけ `head` に入れる、という場合分けがなくなります。

## ライブラリと組み合わせる

### SQLite をアプリに組み込む

> サーバーを立てず、関数呼び出しだけで SQL が使えるデータベースを持つ。

```sh
sudo apt install libsqlite3-dev   # Debian / Ubuntu
```

テーブルの定義は SQL のまま別のファイルに置きます。

```sql
CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, title TEXT NOT NULL, stars INTEGER);
```

```c
#include <sqlite3.h>
#include <stdio.h>

static const char schema[] = {
#embed "schema.sql"
    , 0                                          // 文字列として使うための終端
};

int main(void) {
    sqlite3 *db = nullptr;
    sqlite3_stmt *add = nullptr, *list = nullptr;
    int rc = 1;
    if (sqlite3_open(":memory:", &db)) goto done;                 // ファイル名なら保存される
    if (sqlite3_exec(db, schema, nullptr, nullptr, nullptr)) goto done; // 0 以外は失敗

    const char *insert = "INSERT INTO notes (title, stars) VALUES (?1, ?2)";
    if (sqlite3_prepare_v2(db, insert, -1, &add, nullptr)) goto done;
    const char *titles[] = {"C23", "x'); DROP TABLE notes; --"};
    for (int i = 0; i < 2; i++) {
        sqlite3_bind_text(add, 1, titles[i], -1, SQLITE_STATIC);  // 番号は 1 から
        sqlite3_bind_int(add, 2, i + 3);
        if (sqlite3_step(add) != SQLITE_DONE) goto done;
        sqlite3_reset(add);                                       // 同じ文をもう一度使う
    }

    const char *select = "SELECT title, stars FROM notes ORDER BY stars DESC";
    if (sqlite3_prepare_v2(db, select, -1, &list, nullptr)) goto done;
    int step;
    while ((step = sqlite3_step(list)) == SQLITE_ROW)
        printf("%d %s\n", sqlite3_column_int(list, 1), (const char *)sqlite3_column_text(list, 0));
    if (step != SQLITE_DONE) goto done;                           // 途中の失敗を見落とさない
    rc = 0;
done:
    if (rc) fprintf(stderr, "SQLite: %s\n", sqlite3_errmsg(db));
    sqlite3_finalize(add);
    sqlite3_finalize(list);
    sqlite3_close(db);
    return rc;
}
// 4 x'); DROP TABLE notes; --
// 3 C23
```

```sh
gcc -std=c23 -Wall -Wextra main.c -lsqlite3 -o notes
```

[SQLite](/entries/sqlite/) は C で書かれたライブラリなので、データベースが自分のプロセスの中で動きます。`sqlite3` はヘッダーに中身が書かれていない「不完全型」で、使う側はポインタでしか持てません。中の構成を変えても、使う側を作り直さずに済むようにする C の定番の形です。結果はコールバックや配列ではなく、`sqlite3_step` で 1 行ずつ取り出します。

`#embed`（C23、GCC 15 以降と Clang 19 以降）は、ファイルの中身をコンパイル時に数の並びとして埋め込みます。実行ファイル 1 つを配るだけで、`schema.sql` は要りません。`sqlite3_column_text` が返すポインタは、次の `sqlite3_step` で無効になります。あとで使う文字列は `strdup` で写します。

### libcurl で届いた分から処理する

> 応答をためずに、受け取るたびに自分の関数を呼んでもらう。

```sh
sudo apt install libcurl4-openssl-dev   # Debian / Ubuntu
```

```c
#include <curl/curl.h>
#include <stdio.h>

struct progress { size_t bytes, lines; };

static size_t on_data(char *data, size_t size, size_t count, void *user) {
    struct progress *p = user;                   // 渡しておいたポインタが戻ってくる
    size_t n = size * count;
    for (size_t i = 0; i < n; i++) p->lines += data[i] == '\n';
    p->bytes += n;
    return n;                                    // n 以外を返すと通信を中止する
}

int main(int argc, char *argv[]) {
    if (argc < 2) return 2;
    curl_global_init(CURL_GLOBAL_DEFAULT);
    CURL *curl = curl_easy_init();
    if (!curl) return 1;

    struct progress p = {};
    curl_easy_setopt(curl, CURLOPT_URL, argv[1]);
    curl_easy_setopt(curl, CURLOPT_WRITEFUNCTION, on_data);
    curl_easy_setopt(curl, CURLOPT_WRITEDATA, &p);
    curl_easy_setopt(curl, CURLOPT_FAILONERROR, 1L);      // 404 なども失敗として扱う
    curl_easy_setopt(curl, CURLOPT_TIMEOUT, 10L);

    CURLcode rc = curl_easy_perform(curl);
    if (rc == CURLE_OK) printf("%zu バイト、%zu 行\n", p.bytes, p.lines);
    else fprintf(stderr, "%s\n", curl_easy_strerror(rc));
    curl_easy_cleanup(curl);
    curl_global_cleanup();
    return rc != CURLE_OK;
}
```

```sh
gcc -std=c23 -Wall -Wextra main.c -lcurl -o fetch
seq 1000000 > numbers.txt
python3 -m http.server 8000 &     # 試すための相手

./fetch http://localhost:8000/numbers.txt   # 6888896 バイト、1000000 行
./fetch http://localhost:8000/none          # HTTP response code said error
```

標準の C には HTTP も TLS もなく、素で書くとソケットを開いて要求の文字列を組み立てるところから始まります。libcurl は設定を `curl_easy_setopt` で 1 つずつ積み、`curl_easy_perform` で実行します。

C の関数ポインタは、外側の変数を持ち歩けません。そこで「何でも指せるポインタ」の `void *` を一緒に登録し、呼び出しのたびに返してもらいます。`CURLOPT_WRITEDATA` に渡した `&p` が `user` に届くのがそれで、C のライブラリのコールバックはほとんどこの形です。`void *` の先は型の検査を受けないため、別の構造体を渡してもコンパイルは通ります。`curl_easy_setopt` の数値は `1L` と `long` で渡します。引数の型が決まっていない関数なので、`int` のままだと環境によって値が壊れます。

### Python から C の関数を呼ぶ

> 遅いループだけを C に移し、配列をコピーせずに渡して速くする。

ctypes は Python に同梱されています。[NumPy](/entries/numpy/) は配列を渡すために使います。

```sh
pip install numpy
```

波形のデータを平らにならす、前の結果に頼るため NumPy の一括計算に直しにくい処理です。

```c
#include <stddef.h>

// 指数移動平均。values をその場で書き換え、最大値を返す
double smooth(double *values, size_t n, double alpha) {
    if (n == 0) return 0;                        // 空なら values[0] を読まない
    double max = values[0];
    for (size_t i = 1; i < n; i++) {
        values[i] = alpha * values[i] + (1 - alpha) * values[i - 1];
        if (values[i] > max) max = values[i];
    }
    return max;
}
```

```sh
gcc -std=c23 -O2 -shared -fPIC smooth.c -o libsmooth.so
```

```python
import ctypes, time
import numpy as np

lib = ctypes.CDLL("./libsmooth.so")
lib.smooth.argtypes = [np.ctypeslib.ndpointer(np.float64, flags="C_CONTIGUOUS"),
                       ctypes.c_size_t, ctypes.c_double]
lib.smooth.restype = ctypes.c_double

def smooth_py(values, alpha):
    top = values[0]
    for i in range(1, len(values)):
        values[i] = alpha * values[i] + (1 - alpha) * values[i - 1]
        top = max(top, values[i])
    return top

data = np.random.default_rng(1).normal(size=1_000_000)
for name, fn in [("Python", lambda: smooth_py(data.tolist(), 0.1)),
                 ("C", lambda: lib.smooth(data.copy(), len(data), 0.1))]:
    start = time.perf_counter()
    top = fn()
    print(f"{name}: {top:.6f}、{(time.perf_counter() - start) * 1000:.1f} ms")
```

```text
Python: 1.170868、159.2 ms
C: 1.170868、6.3 ms
```

時間は環境で変わります。C のコードには Python の都合が 1 行も入っていません。共有ライブラリの関数は名前とアドレスだけで呼べるので、同じ `libsmooth.so` を Ruby や Go からも使えます。多くの言語が C の呼び出し規約に合わせているからです。

型の情報は `.so` に残らないので、`argtypes` と `restype` は自分で書きます。`restype` を省くと戻り値は `int` とみなされ、エラーも出ずにでたらめな数が返ります。

```python
raw = ctypes.CDLL("./libsmooth.so")
buf = (ctypes.c_double * 3)(1, 2, 3)
print(raw.smooth(buf, ctypes.c_size_t(3), ctypes.c_double(0.5)))
# -244987032（毎回変わる。正しくは 2.25）
```

Python のオブジェクトを直接作ったり例外を投げたりする拡張には、Python C API か cffi を使います。

### WebAssembly にしてブラウザで動かす

> 同じ C のコードを、サーバーもプラグインも使わずに Web ページの中で動かす。

Clang と LLD（リンカー）だけで作れます。標準ライブラリは使いません。

```sh
sudo apt install clang lld        # Debian / Ubuntu。macOS は brew install llvm lld
```

画像の明るさの差から輪郭を取り出す関数です。

```c
#define WIDTH 256
#define HEIGHT 256
static unsigned char pixels[WIDTH * HEIGHT * 4];  // Canvas と同じ RGBA の並び

__attribute__((export_name("buffer"))) unsigned char *buffer(void) { return pixels; }

static int gray(int x, int y) {
    const unsigned char *p = pixels + (y * WIDTH + x) * 4;
    return (p[0] * 3 + p[1] * 6 + p[2]) / 10;
}

__attribute__((export_name("edges"))) void edges(void) {
    for (int y = 0; y < HEIGHT - 1; y++) {
        for (int x = 0; x < WIDTH - 1; x++) {
            int dx = gray(x + 1, y) - gray(x, y), dy = gray(x, y + 1) - gray(x, y);
            int sum = (dx < 0 ? -dx : dx) + (dy < 0 ? -dy : dy);
            unsigned char *p = pixels + (y * WIDTH + x) * 4;
            p[0] = p[1] = p[2] = (unsigned char)(sum > 255 ? 255 : sum); // 右と下しか見ないので上書きできる
            p[3] = 255;                                                  // 不透明にする
        }
    }
}
```

```sh
clang --target=wasm32 -std=c23 -O2 -nostdlib -Wl,--no-entry edges.c -o edges.wasm
```

```html
<!doctype html>
<meta charset="utf-8">
<canvas id="view" width="256" height="256"></canvas>
<script type="module">
  const ctx = document.getElementById("view").getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(64, 64, 128, 128);                    // 白い四角を描いておく
  const image = ctx.getImageData(0, 0, 256, 256);

  const { instance } = await WebAssembly.instantiateStreaming(fetch("edges.wasm"));
  const { memory, buffer, edges } = instance.exports;
  const shared = new Uint8ClampedArray(memory.buffer, buffer(), image.data.length);
  shared.set(image.data);
  edges();                                           // C の関数を呼ぶ
  image.data.set(shared);
  ctx.putImageData(image, 0, 0);                     // 黒地に、四角の輪郭が白く残る
</script>
```

`python3 -m http.server` などで配信して開きます。`file://` では `fetch` が失敗します。できた `edges.wasm` は 502 バイトでした。

C のポインタは、[WebAssembly](/entries/webassembly/) では 1 本の大きな配列の添字になります。`buffer()` が返すのもただの数なので、JavaScript からは `memory.buffer` のその位置を直接読み書きできます。素の C と違って `printf` や `malloc` はなく、使うには標準ライブラリごと移植した Emscripten か WASI SDK でコンパイルします。
