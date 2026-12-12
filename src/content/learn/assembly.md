---
intro: x86-64 アセンブリの基本を、Linux 上の NASM（Intel 記法）で小さなプログラムを動かしながら上から順に読めるようにまとめています。前半はシステムコールだけで動く最小のプログラム、後半は C の printf を呼んだり C から呼ばれたりする関数を書き、最後に GNU as の AT&T 記法と ARM64 との違いを見ます。
requires: x86-64 の Linux（WSL2 も可）、NASM 2.15 以降、リンク用の GCC と binutils（ARM64 の例は aarch64 用 binutils と qemu-user で実行）
playground: https://godbolt.org/
resources:
  - { label: NASM マニュアル, url: https://nasm.us/docs.html }
  - { label: System V AMD64 ABI（呼び出し規約の仕様）, url: https://gitlab.com/x86-psABIs/x86-64-ABI }
  - { label: Intel 64 and IA-32 Architectures Software Developer's Manual, url: https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html }
---

### はじめの一歩

アセンブリは CPU の命令を 1 行ずつ書く言語です。CPU（x86-64 や ARM64）ごとに命令が違い、同じ x86-64 でもアセンブラによって書き方（記法）が違います。このガイドでは、命令の読みやすさから入門書でよく使われる NASM の Intel 記法（`mov 宛先, 元`）を使います。

まずは OS（Linux）のシステムコールだけで文字列を表示するプログラムです。`hello.asm` として保存します。

```asm
; hello.asm: 文字列を表示して終了する（Linux x86-64）
        global  _start              ; リンカーに入口の名前を公開する

        section .data               ; 初期値のあるデータ
msg:    db      "Hello, Assembly!", 10  ; 10 は改行コード
len:    equ     $ - msg             ; $ は現在の位置。差がバイト数になる

        section .text               ; 命令（コード）
_start:
        mov     rax, 1              ; システムコール番号 1 = write
        mov     rdi, 1              ; 第 1 引数: 1 = 標準出力
        lea     rsi, [rel msg]      ; 第 2 引数: 文字列のアドレス
        mov     rdx, len            ; 第 3 引数: バイト数
        syscall

        mov     rax, 60             ; 60 = exit
        xor     edi, edi            ; 終了コード 0（自分との xor で 0 にするのが定番）
        syscall
```

```sh
nasm -f elf64 hello.asm -o hello.o   # アセンブル（ELF 64 ビットのオブジェクトファイルを作る）
ld hello.o -o hello                  # リンクして実行ファイルにする
./hello                              # Hello, Assembly!
```

1 行は「ラベル: 命令 オペランド ; コメント」の形です。`section .data` にデータ、`section .text` に命令を置き、`_start` から実行が始まります。

### レジスタとデータの大きさ

計算は CPU の中にある「レジスタ」という変数のような場所で行います。x86-64 には 64 ビットの汎用レジスタが 16 個あり、下位の 32・16・8 ビットにも別の名前が付いています。

| 64 ビット | 下位 32 ビット | 下位 16 ビット | 下位 8 ビット |
| --- | --- | --- | --- |
| `rax` | `eax` | `ax` | `al` |
| `rbx` / `rcx` / `rdx` | `ebx` / `ecx` / `edx` | `bx` / `cx` / `dx` | `bl` / `cl` / `dl` |
| `rsi` / `rdi` | `esi` / `edi` | `si` / `di` | `sil` / `dil` |
| `rsp`（スタック）/ `rbp` | `esp` / `ebp` | `sp` / `bp` | `spl` / `bpl` |
| `r8`〜`r15` | `r8d`〜`r15d` | `r8w`〜`r15w` | `r8b`〜`r15b` |

一部だけを書き換えたときの動きに癖があります。終了コードで結果を確かめてみます。

```asm
; regs.asm: レジスタの一部を書き換える
        global  _start
        section .text
_start:
        mov     rax, 0x1122334455667788
        mov     al, 0xFF            ; 下位 8 ビットだけ変わる → 0x11223344556677FF
        mov     ax, 0x1234          ; 下位 16 ビットだけ変わる → 0x1122334455661234
        mov     eax, 42             ; 32 ビット名に書くと上位 32 ビットは 0 になる → 42
        mov     rdi, rax            ; 終了コードとして返す
        mov     rax, 60
        syscall
```

```sh
nasm -f elf64 regs.asm -o regs.o && ld regs.o -o regs
./regs; echo $?   # 42
```

ほかに、命令の位置を指す `rip`（命令ポインタ）と、比較結果などを記録する `rflags`（フラグレジスタ）があります。

### printf で値を表示する

数値を表示する処理を一から書くのは大変なので、以降の例では C 標準ライブラリの `printf` を呼びます。入口を `_start` ではなく `main` にして、リンクを gcc に任せます。

```asm
; show.asm: C の printf を呼ぶ
        default rel                 ; アドレスを rip 相対で計算する（PIE 対応）
        global  main
        extern  printf              ; 外部（libc）の関数を使う宣言

        section .rodata             ; 読み取り専用データ
fmt:    db      "%ld + %ld = %ld", 10, 0   ; C の文字列なので最後に 0 を置く

        section .text
main:
        sub     rsp, 8              ; 関数呼び出しの前に rsp を 16 の倍数にそろえる
        lea     rdi, [fmt]          ; 第 1 引数: 書式
        mov     rsi, 40             ; 第 2 引数
        mov     rdx, 2              ; 第 3 引数
        lea     rcx, [rsi + rdx]    ; 第 4 引数: lea で足し算もできる → 42
        xor     eax, eax            ; 可変長引数の関数では al = 使うベクトルレジスタの数
        call    printf wrt ..plt    ; 共有ライブラリの関数は PLT 経由で呼ぶ
        xor     eax, eax            ; main の戻り値 0
        add     rsp, 8
        ret

        section .note.GNU-stack noalloc noexec nowrite progbits   ; スタックを実行不可にする印
```

```sh
nasm -f elf64 show.asm -o show.o
gcc show.o -o show   # libc と C の起動コードを一緒にリンクする
./show               # 40 + 2 = 42
```

最後の `.note.GNU-stack` は、無いとリンク時に「実行可能スタック」の警告が出るので付けておく 1 行です。引数を渡すレジスタの順番（`rdi`、`rsi`、`rdx`、`rcx`、…）は後の「呼び出し規約」で詳しく扱います。

### データの定義とアドレッシング

データは大きさごとに `db`（1 バイト）、`dw`（2）、`dd`（4）、`dq`（8）で定義します。初期値の要らない領域は `section .bss` に `resb` / `resq` で確保します。メモリは `[ベース + インデックス*スケール + 変位]` の形で指定します。

```asm
; data.asm: データの定義とメモリの読み書き
        default rel
        global  main
        extern  printf

        section .data
nums:   dq      10, 20, 30, 40      ; 8 バイト整数 × 4
bytes:  db      0x41, 0x42, 0xFF    ; 1 バイト × 3
small:  dd      -5                  ; 4 バイト整数
fmt:    db      "%ld %ld %ld %ld %ld", 10, 0

        section .bss
buf:    resq    4                   ; 8 バイト × 4（0 で初期化される）

        section .text
main:
        sub     rsp, 8
        lea     rax, [nums]             ; lea はアドレスを計算するだけでメモリは読まない
        mov     rsi, [rax + 2*8]        ; nums[2] → 30
        mov     ecx, 3
        mov     rdx, [rax + rcx*8]      ; nums[3] → 40
        movzx   ecx, byte [bytes + 2]   ; 1 バイト読んでゼロ拡張 → 255
        movsx   r8, dword [small]       ; 4 バイト読んで符号拡張 → -5
        mov     qword [buf + 8], 7      ; 即値をメモリに書くときはサイズ指定が必要
        mov     r9, [buf + 8]           ; → 7
        lea     rdi, [fmt]
        xor     eax, eax
        call    printf wrt ..plt        ; 30 40 255 -5 7
        xor     eax, eax
        add     rsp, 8
        ret

        section .note.GNU-stack noalloc noexec nowrite progbits
```

`mov rax, [x]` は「x の中身」、`lea rax, [x]` は「x のアドレス」です。メモリからメモリへの直接の `mov` はできないので、いったんレジスタを経由します。

### 算術演算とビット演算

演算命令は「宛先 = 宛先 演算 元」の 2 オペランド形式が基本です。割り算の `idiv` は `rdx:rax` の 128 ビットを割る特殊な命令で、商が `rax`、余りが `rdx` に入ります。

```asm
; arith.asm: 四則演算とビット演算
        default rel
        global  main
        extern  printf

        section .rodata
fmt4:   db      "%ld %ld %ld %ld", 10, 0

        section .text
main:
        sub     rsp, 8
        mov     rax, 17
        cqo                         ; rax の符号を rdx に広げる（rdx:rax = 17）
        mov     rcx, 5
        idiv    rcx                 ; rax = 17 / 5 = 3、rdx = 17 % 5 = 2
        mov     rsi, rax
        mov     rcx, 6
        imul    rcx, rcx, 7         ; rcx = 6 * 7 = 42（3 オペランド形式）
        mov     r8, 1
        shl     r8, 10              ; 左シフト: 1 << 10 = 1024
        lea     rdi, [fmt4]
        xor     eax, eax
        call    printf wrt ..plt    ; 3 2 42 1024

        mov     rsi, 0b1100
        and     rsi, 0b1010         ; → 8
        mov     rdx, 0b1100
        or      rdx, 0b1010         ; → 14
        mov     rcx, -16
        sar     rcx, 2              ; 算術右シフト（符号を保つ）: -16 >> 2 = -4
        mov     r8, 5
        neg     r8                  ; 符号反転 → -5
        lea     rdi, [fmt4]
        xor     eax, eax
        call    printf wrt ..plt    ; 8 14 -4 -5
        xor     eax, eax
        add     rsp, 8
        ret

        section .note.GNU-stack noalloc noexec nowrite progbits
```

`call` の後は `rax`・`rcx`・`rdx`・`rsi`・`rdi`・`r8`〜`r11` が壊れている前提で書きます（呼び出し規約で決まっています）。符号なしの割り算は `xor edx, edx` で `rdx` を 0 にしてから `div` を使います。

### 比較と条件分岐

`cmp a, b` は `a - b` を計算して結果をフラグにだけ記録します。続く条件ジャンプ命令がフラグを見て分岐します。符号付きと符号なしで命令が違うので注意します。

| 条件 | 符号付き | 符号なし |
| --- | --- | --- |
| a < b | `jl` | `jb` |
| a <= b | `jle` | `jbe` |
| a > b | `jg` | `ja` |
| a >= b | `jge` | `jae` |
| a == b / a != b | `je` / `jne` | `je` / `jne` |

```asm
; branch.asm: if / else と cmov
        default rel
        global  main
        extern  printf, puts

        section .rodata
neg_s:  db      "負の数", 0
zero_s: db      "ゼロ", 0
pos_s:  db      "正の数", 0
fmt:    db      "max = %ld", 10, 0

        section .text
main:
        sub     rsp, 8
        mov     rax, -3
        cmp     rax, 0
        jl      .negative           ; 符号付きで rax < 0 なら
        je      .zero
        lea     rdi, [pos_s]
        jmp     .print
.negative:                          ; . で始まるラベルは直前のラベル内だけで有効
        lea     rdi, [neg_s]
        jmp     .print
.zero:
        lea     rdi, [zero_s]
.print:
        call    puts wrt ..plt      ; 負の数

        mov     rax, -1
        cmp     rax, 1
        ja      .unsigned_big       ; 符号なしで比べると -1 は最大値なので「大きい」
        jmp     .max
.unsigned_big:
        mov     rax, 1              ; ここに来る

.max:                               ; 分岐せずに max(a, b) を求める
        mov     rsi, 7              ; a
        mov     rdx, 12             ; b
        cmp     rsi, rdx
        cmovl   rsi, rdx            ; a < b なら a = b（条件付き mov）
        lea     rdi, [fmt]
        xor     eax, eax
        call    printf wrt ..plt    ; max = 12
        xor     eax, eax
        add     rsp, 8
        ret

        section .note.GNU-stack noalloc noexec nowrite progbits
```

`cmov` は分岐予測の失敗が起きないので、予測しにくい条件では速くなることがあります。

### ループ

ループ専用の構文はなく、比較と後ろ向きのジャンプで作ります。配列の合計と偶数の個数を数えてみます。

```asm
; loop.asm: 配列を 1 要素ずつ処理する
        default rel
        global  main
        extern  printf

        section .data
nums:   dq      3, 8, 5, 12, 7
N:      equ     ($ - nums) / 8      ; 要素数（アセンブル時に計算される定数）
fmt:    db      "合計 %ld、偶数 %ld 個", 10, 0

        section .text
main:
        sub     rsp, 8
        xor     esi, esi            ; 合計（32 ビット名で 0 にすると 64 ビット全体が 0）
        xor     edx, edx            ; 偶数の個数
        xor     ecx, ecx            ; i = 0
        lea     r8, [nums]
.loop:
        mov     rax, [r8 + rcx*8]   ; nums[i]
        add     rsi, rax
        test    al, 1               ; 最下位ビットを調べる（and と同じだが結果を捨てる）
        jnz     .odd
        inc     rdx
.odd:
        inc     rcx
        cmp     rcx, N
        jl      .loop               ; i < N なら繰り返す
        lea     rdi, [fmt]
        xor     eax, eax
        call    printf wrt ..plt    ; 合計 35、偶数 2 個
        xor     eax, eax
        add     rsp, 8
        ret

        section .note.GNU-stack noalloc noexec nowrite progbits
```

`loop` 命令（`rcx` を減らして 0 でなければジャンプ）もありますが、今の CPU では `dec` と `jnz` の組み合わせのほうが速いため、コンパイラはほとんど使いません。

### スタックと関数

`call` は戻り先のアドレスをスタックに積んでジャンプし、`ret` はそれを取り出して戻ります。スタックは `rsp` が指すメモリで、`push` で下（小さいアドレス）へ伸びます。再帰で階乗を計算する関数を書いてみます。

```asm
; fact.asm: 再帰呼び出しとスタックフレーム
        default rel
        global  main
        extern  printf

        section .rodata
fmt:    db      "%ld! = %ld", 10, 0

        section .text
; fact(n): 引数は rdi、戻り値は rax
fact:
        push    rbp                 ; 呼び出し元の rbp を保存
        mov     rbp, rsp            ; スタックフレームの基準を作る
        push    rbx                 ; rbx は呼ばれた側が保存する決まり
        sub     rsp, 8              ; rsp を 16 の倍数にそろえる
        mov     rbx, rdi            ; n を call の後まで残すため rbx に置く
        mov     eax, 1
        cmp     rdi, 1
        jle     .done               ; n <= 1 なら 1 を返す
        lea     rdi, [rbx - 1]
        call    fact                ; rax = fact(n - 1)
        imul    rax, rbx            ; rax = n * fact(n - 1)
.done:
        add     rsp, 8
        pop     rbx                 ; 積んだ順と逆に戻す
        pop     rbp
        ret

main:
        push    rbx                 ; main も rbx を使うので保存（これで 16 の倍数にそろう）
        mov     ebx, 5
.next:
        mov     rdi, rbx
        call    fact
        lea     rdi, [fmt]
        mov     rsi, rbx
        mov     rdx, rax
        xor     eax, eax
        call    printf wrt ..plt    ; 5! = 120、10! = 3628800、15! = …、20! = 2432902008176640000
        add     rbx, 5
        cmp     rbx, 20
        jle     .next
        xor     eax, eax
        pop     rbx
        ret

        section .note.GNU-stack noalloc noexec nowrite progbits
```

`call` の直前に `rsp` が 16 の倍数になっていないと、libc の関数が SSE 命令で落ちることがあります。関数の入口では戻り先アドレスの 8 バイト分ずれているので、`push` 1 回か `sub rsp, 8` で調整します。

### 呼び出し規約（System V AMD64 ABI）

Linux・macOS の x86-64 では、関数の引数と戻り値の受け渡し方が「System V AMD64 ABI」で決まっています。これを守れば C から呼べる関数をアセンブリで書けます（Windows は別の規約で、引数は `rcx`、`rdx`、`r8`、`r9` の順です）。

| 役割 | レジスタ |
| --- | --- |
| 整数・ポインタ引数（1〜6 番目） | `rdi`、`rsi`、`rdx`、`rcx`、`r8`、`r9`（7 番目以降はスタック） |
| 浮動小数点引数（1〜8 番目） | `xmm0`〜`xmm7` |
| 戻り値 | `rax`（浮動小数点は `xmm0`） |
| 呼ばれた側が保存して戻す | `rbx`、`rbp`、`r12`〜`r15`、`rsp` |
| 呼ばれた側が自由に壊してよい | 上記以外（`rax`、`rcx`、`rdx`、`rsi`、`rdi`、`r8`〜`r11` など） |

```asm
; funcs.asm: C から呼ぶ関数
        global  add3, clamp
        section .text

add3:                               ; long add3(long a, long b, long c)
        lea     rax, [rdi + rsi]
        add     rax, rdx
        ret

clamp:                              ; long clamp(long x, long lo, long hi)
        mov     rax, rdi
        cmp     rax, rsi
        cmovl   rax, rsi            ; x < lo なら lo
        cmp     rax, rdx
        cmovg   rax, rdx            ; x > hi なら hi
        ret

        section .note.GNU-stack noalloc noexec nowrite progbits
```

```c
// main.c
#include <stdio.h>

long add3(long a, long b, long c);  // 定義はアセンブリ側
long clamp(long x, long lo, long hi);

int main(void) {
    printf("%ld\n", add3(1, 2, 3));  // 6
    printf("%ld %ld %ld\n", clamp(-5, 0, 10), clamp(5, 0, 10), clamp(99, 0, 10));  // 0 5 10
    return 0;
}
```

```sh
nasm -f elf64 funcs.asm -o funcs.o
gcc main.c funcs.o -o app
./app
```

葉関数（ほかの関数を呼ばない関数）なら、スタックフレームを作らずに引数レジスタだけで計算して `ret` してかまいません。

### システムコールを直接呼ぶ

libc を使わずに OS の機能を使うときは `syscall` 命令を使います。番号を `rax`、引数を `rdi`、`rsi`、`rdx`、`r10`、`r8`、`r9` に入れます（4 番目が `rcx` ではなく `r10` なのが関数呼び出しとの違いです）。戻り値は `rax` に入り、負の値はエラー番号（`-errno`）です。

```asm
; upper.asm: 標準入力を読み、英小文字を大文字にして書き出す
        global  _start
        section .bss
buf:    resb    256

        section .text
_start:
.read:
        xor     eax, eax            ; 0 = read
        xor     edi, edi            ; fd 0 = 標準入力
        lea     rsi, [rel buf]
        mov     edx, 256
        syscall                     ; rax = 読んだバイト数（0 は終端、負はエラー）
        test    rax, rax
        jle     .exit
        mov     rdx, rax            ; write に渡すバイト数
        xor     ecx, ecx
.loop:
        mov     r8b, [rsi + rcx]
        cmp     r8b, 'a'
        jb      .next               ; 文字コードは符号なしで比べる
        cmp     r8b, 'z'
        ja      .next
        sub     r8b, 32             ; 'a' - 'A' = 32
        mov     [rsi + rcx], r8b
.next:
        inc     rcx
        cmp     rcx, rdx
        jb      .loop
        mov     eax, 1              ; 1 = write（rsi と rdx はそのまま使える）
        mov     edi, 1
        syscall
        jmp     .read
.exit:
        mov     eax, 60             ; 60 = exit
        xor     edi, edi
        syscall
```

```sh
nasm -f elf64 upper.asm -o upper.o && ld upper.o -o upper
echo "hello, nasm" | ./upper   # HELLO, NASM
```

`syscall` は `rax` のほか `rcx` と `r11` を壊します。番号の一覧は Linux のソースの `arch/x86/entry/syscalls/syscall_64.tbl` にあります。

### SIMD 命令でまとめて計算する

SSE・AVX の命令は 128 ビットの `xmm`、256 ビットの `ymm` レジスタを使い、複数のデータを 1 命令で処理します。float 4 個（SSE）と 8 個（AVX）をまとめて足す関数です。

```asm
; simd.asm: float 配列の足し算
        global  add4f, add8f
        section .text

add4f:                              ; void add4f(float *dst, const float *a, const float *b)
        movups  xmm0, [rsi]         ; float 4 個（16 バイト）を一度に読む
        movups  xmm1, [rdx]
        addps   xmm0, xmm1          ; 4 個同時に足す（ps = packed single）
        movups  [rdi], xmm0
        ret

add8f:                              ; AVX 版: float 8 個を同時に
        vmovups ymm0, [rsi]
        vaddps  ymm0, ymm0, [rdx]   ; AVX は 3 オペランド形式（宛先, 元1, 元2）
        vmovups [rdi], ymm0
        vzeroupper                  ; SSE 命令のコードに戻る前の作法
        ret

        section .note.GNU-stack noalloc noexec nowrite progbits
```

```c
// simd_main.c
#include <stdio.h>

void add4f(float *dst, const float *a, const float *b);
void add8f(float *dst, const float *a, const float *b);

int main(void) {
    float a[8] = {1, 2, 3, 4, 5, 6, 7, 8};
    float b[8] = {10, 20, 30, 40, 50, 60, 70, 80};
    float out[8];
    add4f(out, a, b);
    printf("%.0f %.0f %.0f %.0f\n", out[0], out[1], out[2], out[3]);  // 11 22 33 44
    if (__builtin_cpu_supports("avx")) {  // AVX が使える CPU か確認してから呼ぶ
        add8f(out, a, b);
        printf("%.0f %.0f\n", out[6], out[7]);  // 77 88
    }
    return 0;
}
```

`movups` の u は unaligned（16 バイト境界にそろっていなくてよい）の意味です。動画コーデックや暗号ライブラリでは、こうした SIMD のホットループだけをアセンブリで書き、残りを C で書く構成がよく見られます。

### C コンパイラの出力を読む

アセンブリを読む機会がいちばん多いのは、コンパイラが生成したコードやバイナリを調べるときです。`gcc -S` でアセンブリを出力できます。

```c
// sq.c
int square_plus(int x) {
    return x * x + 1;
}

long sum(const long *a, long n) {
    long s = 0;
    for (long i = 0; i < n; i++) s += a[i];
    return s;
}
```

```sh
gcc -O2 -S -masm=intel -fno-asynchronous-unwind-tables -fcf-protection=none sq.c -o -
```

出力の主要部分（GCC 13）です。引数が `edi` / `rdi`、戻り値が `eax` / `rax` に入っていることがわかります。

```asm
square_plus:
	imul	edi, edi
	lea	eax, 1[rdi]
	ret
sum:
	test	rsi, rsi
	jle	.L6
	lea	rdx, [rdi+rsi*8]
	xor	eax, eax
.L5:
	add	rax, QWORD PTR [rdi]
	add	rdi, 8
	cmp	rdi, rdx
	jne	.L5
	ret
.L6:
	xor	eax, eax
	ret
```

GCC の Intel 記法は GNU as 向けなので、`lea eax, 1[rdi]`（NASM なら `[rdi + 1]`）や `QWORD PTR` のように NASM と少し書き方が違います。実行ファイルの逆アセンブルとステップ実行は次のように行います。

```sh
objdump -d -M intel ./app | less         # 機械語とアセンブリを並べて表示
gdb -q ./app                             # デバッガーで 1 命令ずつ実行する
# (gdb) break clamp
# (gdb) run
# (gdb) layout asm                       # アセンブリ表示に切り替え
# (gdb) stepi                            # 1 命令進める
# (gdb) info registers rax rdi rsi       # レジスタの値を見る
```

### AT&T 記法と ARM64

GNU as（gcc が内部で使うアセンブラ）の既定は AT&T 記法で、オペランドの順番が Intel 記法と逆（`mov 元, 宛先`）になり、レジスタに `%`、即値に `$` が付きます。最初の hello を AT&T 記法で書くと次のとおりです。

```asm
# hello_att.s: GNU as の AT&T 記法（x86-64 Linux）
        .global _start
        .text
_start:
        mov     $1, %rax            # write
        mov     $1, %rdi
        lea     msg(%rip), %rsi     # rip 相対のアドレス
        mov     $len, %rdx
        syscall
        mov     $60, %rax           # exit
        xor     %edi, %edi
        syscall

        .data
msg:    .ascii  "Hello, AT&T!\n"
        len = . - msg
```

```sh
as hello_att.s -o hello_att.o && ld hello_att.o -o hello_att
./hello_att   # Hello, AT&T!
```

ARM64（AArch64）は Apple シリコンの Mac、スマートフォン、AWS Graviton などで使われる別の命令セットです。命令は 4 バイト固定長で、レジスタは `x0`〜`x30`（下位 32 ビットは `w0`〜`w30`）、メモリの読み書きは `ldr` / `str` だけが行うロード・ストア型です。Linux の ARM64 では、システムコール番号を `x8` に入れて `svc #0` を実行します。

```asm
// hello_a64.s: ARM64 Linux（GNU as）
        .global _start
        .text
_start:
        mov     x0, #1              // fd = 1（標準出力）
        adr     x1, msg             // 文字列のアドレス
        mov     x2, #len            // バイト数
        mov     x8, #64             // write のシステムコール番号
        svc     #0
        mov     x0, #0              // 終了コード
        mov     x8, #93             // exit
        svc     #0

        .data
msg:    .ascii  "Hello, ARM64!\n"
        len = . - msg
```

```sh
# x86-64 の Linux 上でクロスアセンブルし、qemu で実行する例
aarch64-linux-gnu-as hello_a64.s -o hello_a64.o
aarch64-linux-gnu-ld hello_a64.o -o hello_a64
qemu-aarch64 ./hello_a64   # Hello, ARM64!
```

ARM64 の関数呼び出しでは引数が `x0`〜`x7`、戻り値が `x0`、戻り先アドレスが `x30`（リンクレジスタ）に入ります。macOS ではシステムコールの番号や呼び出し方が Linux と異なり、直接呼ぶことは推奨されていません。

### 練習問題

符号付き 64 ビット整数の配列から最大値を返す関数 `long array_max(const long *a, long n)` をアセンブリで書き、C から呼んでみましょう。`n` は 1 以上とします。

<details>
<summary>解答例</summary>

```asm
; array_max.asm
        global  array_max
        section .text

array_max:                          ; rdi = a、rsi = n
        mov     rax, [rdi]          ; 最大値の候補 = a[0]
        mov     ecx, 1              ; i = 1
.loop:
        cmp     rcx, rsi
        jge     .done               ; i >= n なら終わり
        mov     rdx, [rdi + rcx*8]
        cmp     rdx, rax
        cmovg   rax, rdx            ; a[i] > max なら更新
        inc     rcx
        jmp     .loop
.done:
        ret

        section .note.GNU-stack noalloc noexec nowrite progbits
```

```c
// max_main.c
#include <stdio.h>

long array_max(const long *a, long n);

int main(void) {
    long a[] = {-7, 42, 3, 41, -100};
    long b[] = {-5};
    printf("%ld %ld\n", array_max(a, 5), array_max(b, 1));  // 42 -5
    return 0;
}
```

```sh
nasm -f elf64 array_max.asm -o array_max.o
gcc max_main.c array_max.o -o max && ./max
```

</details>
