---
can:
  - { text: OS も標準ライブラリもない状態で起動し、最初に動くプログラムを作れる, see: OS なしで起動するプログラム }
  - { text: 動いている途中のプログラムに、新しい関数を機械語で作らせて呼べる, see: 実行中に関数を組み立てる }
  - { text: 何も一緒に配らずに動く、4.5 KB のコマンドを作れる, see: 改行を 32 バイトずつ数えるコマンド }
  - { text: Python の画像処理のうち、遅い 1 か所だけを 20 倍ほど速くできる, see: NumPy の配列を渡して速くする }
  - { text: ソースのない実行ファイルが、OS に何を頼んでいるかを調べられる, see: Capstone で実行ファイルを調べる }
note: 例は x86-64 の Linux と NASM（Intel 記法）です。`ymm` レジスタを使う例は AVX2 に対応した CPU で動きます。
checked: Linux x86-64 で実行。NASM 2.16.01、GCC 13.3、gdb 15.1、QEMU 8.2、Python 3.13、NumPy 2.5、Capstone 5.0、pyelftools 0.33。OS なしの例は QEMU だけで、実機では起動していない
---

## この言語ならではの書き方

### 繰り上がりを次の足し算に渡す

> 64 ビットに収まらない整数を、CPU のフラグに繰り上がりを残しながら何桁でも足す。

足し算の命令は、結果のほかに「桁があふれたか」をキャリーフラグ（CF）という 1 ビットに残します。`adc` は、2 つの値と CF をまとめて足す命令です。

```asm
; bignum.asm: 64 ビット × n 語の整数どうしを足す
        global  big_add
        section .text
big_add:                            ; int big_add(u64 *a, const u64 *b, long n)、n は 1 以上
        xor     eax, eax            ; 戻り値を 0 に。CF（繰り上がり）も 0 になる
.next:
        mov     rcx, [rsi]
        adc     [rdi], rcx          ; a[i] += b[i] + 前の桁からの繰り上がり
        lea     rdi, [rdi + 8]      ; add だと CF が上書きされるので lea で進める
        lea     rsi, [rsi + 8]
        dec     rdx                 ; dec は CF を変えない
        jnz     .next
        adc     eax, 0              ; 最後に残った繰り上がりを返す
        ret

        section .note.GNU-stack noalloc noexec nowrite progbits
```

```c
#include <stdint.h>
#include <stdio.h>

int big_add(uint64_t *a, const uint64_t *b, long n);

int main(void) {
    uint64_t a[4] = {UINT64_MAX, UINT64_MAX, 7, 0};   // 下の桁から並べる
    uint64_t b[4] = {1, 0, 0, 0};
    int carry = big_add(a, b, 4);
    printf("%lu %lu %lu %lu 繰り上がり %d\n", a[0], a[1], a[2], a[3], carry);
}
```

```sh
nasm -f elf64 bignum.asm && gcc main.c bignum.o -o bignum
./bignum   # 0 0 8 0 繰り上がり 0
```

C の普通の式からは CF を読めず、`a + b < a` のような比較であふれたかを調べ直します。暗号ライブラリが大きな整数の計算をアセンブリで書く理由の 1 つです。

どの命令がどのフラグを変えるかは、命令ごとに決まっています。`lea rdi, [rdi + 8]` を `add rdi, 8` に替えると、番地の足し算が CF を 0 に戻してしまいます。エラーは出ず、桁が 1 つ狂います。

```text
0 18446744073709551615 7 0 繰り上がり 0
```

### 番地を並べてプログラムにする

> 「次に飛ぶ場所」を配列に書き、条件分岐なしで処理を順につないでいく。

ラベルは番地につけた名前なので、数値と同じように `dq` で並べられます。下の `prog` は、番地と値を並べただけのデータです。

```asm
; threaded.asm: 番地の並びを順に実行する
        global  main
        extern  printf

        section .data
; 1200 円 × 3 個 + 送料 500 円
prog:   dq      num, 1200, num, 3, mult, num, 500, plus, show
fmt:    db      "%ld 円", 10, 0

%macro next 0                       ; 「次の処理へ」という 2 命令に名前を付ける
        add     rbx, 8
        jmp     [rbx - 8]           ; データに書いてある番地へ飛ぶ
%endmacro
        section .text
main:   push    rbx
        lea     rbx, [rel prog]     ; rbx = 次に読む場所
        next
num:    push    qword [rbx]         ; 番地の次に置いた値を積む
        add     rbx, 8
        next
mult:   pop     rax
        imul    rax, [rsp]
        mov     [rsp], rax          ; スタックの上の 2 つを、積に置き換える
        next
plus:   pop     rax
        add     [rsp], rax
        next
show:   pop     rsi
        lea     rdi, [rel fmt]
        xor     eax, eax
        call    printf wrt ..plt    ; 4100 円
        xor     eax, eax
        pop     rbx
        ret

        section .note.GNU-stack noalloc noexec nowrite progbits
```

```sh
nasm -f elf64 threaded.asm && gcc threaded.o -o threaded && ./threaded
```

`jmp` の行き先には、ラベルだけでなくメモリの中身も書けます。関数の `call` と `ret` を使わず、各処理の最後の 2 命令が次の処理へ直接飛びます。`prog` の並びを変えれば、命令を書き換えずに計算の内容が変わります。この形はスレッデッドコードと呼ばれ、Forth という言語の処理系で昔から使われています。

C コンパイラも、`case` が多い `switch` を、行き先の表と `jmp` に変えます。そこでは先に `cmp` と `ja` で範囲を確かめます。確かめずに表の外を読むと、そこにあった数を番地とみなして飛びます。

### 消えた割り算を読み解く

> `x / 10` が謎の掛け算になる理由を知り、逆アセンブルの結果から元の式へ戻る。

コンパイラは、遅い割り算や 2 回の比較を、同じ結果になる別の命令に置き換えます。

```c
unsigned tenth(unsigned x) { return x / 10; }
int is_digit(int c) { return c >= '0' && c <= '9'; }
```

```sh
gcc -O2 -S -masm=intel -fno-asynchronous-unwind-tables -fcf-protection=none idiom.c -o -
```

```asm
tenth:
	mov	eax, edi
	mov	edx, 3435973837
	imul	rax, rdx
	shr	rax, 35
	ret
is_digit:
	sub	edi, 48
	xor	eax, eax
	cmp	edi, 9
	setbe	al
	ret
```

`shr rax, 35` は 2 の 35 乗で割ることと同じです。3435973837 は 2 の 35 乗の 10 分の 1 を切り上げた数なので、掛けてからずらすと `x / 10` になります。元の割る数は、逆に計算すれば分かります。

```sh
python3 -c 'print(2**35 / 3435973837)'   # 9.999999999417923
```

`is_digit` は、先に `'0'`（48）を引いてから符号なしで 1 回だけ比べます。`'0'` より小さい文字は引くと負になり、符号なしでは大きな数に見えるので、上限の比較だけで両側を外せます。`setbe al` は、条件が真なら 1、偽なら 0 を入れる命令です。範囲の判定を自分で書くときも、この形なら分岐が要りません。

### 実行中に関数を組み立てる

> 命令はバイト列なので、プログラムが新しい関数をメモリに書いて、その場で呼べる。

`make_adder(3)` は「3 を足す関数」を作って返します。C のコンパイラは使わず、機械語の 8 バイトを直接書き込みます。

```asm
; adder.asm: 「n を足す関数」を機械語で組み立てて返す
        global  make_adder
        section .text
make_adder:                         ; long (*make_adder(int n))(long)
        push    rbx
        mov     ebx, edi            ; n を残しておく

        mov     eax, 9              ; mmap: 読み書きできるメモリを 1 ページもらう
        xor     edi, edi
        mov     esi, 4096
        mov     edx, 3              ; PROT_READ | PROT_WRITE
        mov     r10d, 0x22          ; MAP_PRIVATE | MAP_ANONYMOUS
        mov     r8, -1
        xor     r9d, r9d
        syscall
        test    rax, rax
        js      .fail

        mov     dword [rax], 0x00878D48   ; 48 8D 87 = lea rax, [rdi + 32 ビットの数]
        mov     [rax + 3], ebx            ; その数の 4 バイトに n を書く
        mov     byte [rax + 7], 0xC3      ; C3 = ret

        mov     rdi, rax
        mov     rbx, rax
        mov     eax, 10             ; mprotect: 書き込みをやめ、実行できるようにする
        mov     edx, 5              ; PROT_READ | PROT_EXEC
        syscall
        test    rax, rax
        js      .fail
        mov     rax, rbx            ; できた関数の番地を返す
        pop     rbx
        ret
.fail:  xor     eax, eax            ; mmap か mprotect が失敗したら 0 を返す
        pop     rbx
        ret

        section .note.GNU-stack noalloc noexec nowrite progbits
```

```c
#include <stdio.h>

typedef long (*fn)(long);
fn make_adder(int n);

int main(void) {
    fn plus3 = make_adder(3), minus100 = make_adder(-100);
    if (!plus3 || !minus100) return 1;            // 作れなかった関数は呼ばない
    printf("%ld %ld\n", plus3(4), minus100(4));   // 7 -96
}
```

```sh
nasm -f elf64 adder.asm && gcc main.c adder.o -o adder && ./adder
printf '\x48\x8d\x87\x03\x00\x00\x00\xc3' | ndisasm -b 64 -
# 00000000  488D8703000000    lea rax,[rdi+0x3]
# 00000007  C3                ret
```

書き込むバイト列は、`nasm -l 一覧.lst` で出るリストの左側から写せます。ブラウザの JavaScript エンジンも、よく使われる関数をこの仕組みで機械語に変えています（JIT コンパイル）。

データを置くメモリは、普通は実行できません。`mprotect` の 5 を 3（読み書き）に替えると、呼んだ瞬間に `Segmentation fault` で落ちます。書き込みと実行を同時に許すと、外から送られたデータを命令として動かす攻撃に使われるので、書き終えてから切り替えます。

## 一歩進んだ記法

### マクロで表を計算しておく

> 256 個の数の表を、手で書かず、実行時の計算もなしで持たせる。

`%` で始まる行は、アセンブルの前に NASM が処理します。変数も繰り返しも条件分岐もあり、残した行だけが命令やデータになります。下は、ZIP や PNG の破損検査に使う CRC-32 の表です。

```asm
; crc.asm: CRC-32 の表をアセンブル時に計算しておく
        default rel
        global  crc32
        section .rodata
table:
%assign i 0
%rep 256                            ; 256 回、下の行を並べる
  %assign c i
  %rep 8
    %if c & 1
      %assign c (c >> 1) ^ 0xEDB88320
    %else
      %assign c c >> 1
    %endif
  %endrep
        dd      c                   ; 出力に残るのは、この行だけ
  %assign i i + 1
%endrep

        section .text
crc32:                              ; unsigned crc32(const char *s, long n)、n は 1 以上
        lea     r8, [table]
        mov     eax, -1
.next:  movzx   ecx, byte [rdi]
        xor     cl, al
        shr     eax, 8
        xor     eax, [r8 + rcx*4]
        inc     rdi
        dec     rsi
        jnz     .next
        not     eax
        ret

        section .note.GNU-stack noalloc noexec nowrite progbits
```

```c
#include <stdio.h>
unsigned crc32(const char *s, long n);
int main(void) { printf("%08x\n", crc32("123456789", 9)); }
```

```sh
nasm -f elf64 crc.asm && gcc main.c crc.o -o crc && ./crc   # cbf43926
nasm -E crc.asm | grep -c dd                                # 256（展開した結果の dd の行数）
```

思った通りに展開されたかは `nasm -E` で確かめます。値に名前を付ける方法は 2 つあり、`%assign` は計算した結果を、`%define` は文字の並びをそのまま覚えます。

```asm
%define price  100 + 20
%assign total  100 + 20
        mov     eax, price * 3      ; 100 + 20 * 3 と展開されて 160
        mov     eax, total * 3      ; 120 * 3 で 360
```

### SIMD に条件を持ち込む

> 8 個ずつの計算の途中で、条件に合う値だけを分岐なしで選ぶ。

まとめて計算する SIMD 命令では、値ごとに違う場所へジャンプできません。代わりに、比較の結果を 0 と 1 の並び（マスク）で受け取り、ビット演算で値を残すか消すかを決めます。

```asm
; warm.asm: limit 以上の値だけを、if を使わずに 8 個ずつ足す
        global  sum_over
        section .text
sum_over:                           ; float sum_over(const float *x, long n, float limit)
        vbroadcastss ymm3, xmm0     ; 比べる値を 8 か所に並べる
        vxorps  ymm0, ymm0, ymm0    ; 合計 8 本を 0 に
.next:
        vmovups ymm1, [rdi]
        vcmpgeps ymm2, ymm1, ymm3   ; x >= limit の所は全ビット 1、ほかは全ビット 0
        vandps  ymm1, ymm1, ymm2    ; 1 の所は値が残り、0 の所は 0.0 になる
        vaddps  ymm0, ymm0, ymm1
        add     rdi, 32
        sub     rsi, 8
        jg      .next

        vextractf128 xmm1, ymm0, 1  ; 上半分の 4 本を取り出し、4 → 2 → 1 とたたむ
        vaddps  xmm0, xmm0, xmm1
        vhaddps xmm0, xmm0, xmm0
        vhaddps xmm0, xmm0, xmm0
        vzeroupper
        ret

        section .note.GNU-stack noalloc noexec nowrite progbits
```

```c
#include <stdio.h>
float sum_over(const float *x, long n, float limit);

int main(void) {
    float x[16] = {31, 18, 25, 40, -2, 30, 29, 10, 0, 35};   // 残りは 0
    printf("%g\n", sum_over(x, 16, 30));   // 136（31 + 40 + 30 + 35）
}
```

```sh
nasm -f elf64 warm.asm && gcc main.c warm.o -o warm && ./warm
```

小数の 0.0 は全ビットが 0 なので、マスクとの `and` だけで「条件に合わない値は 0 として足す」になります。別の値に置き換えるなら `vblendvps` を使います。

ばらばらな値 65,536 個で比べると、`if` を使った C のループ（GCC 13 の `-O2`）の数十倍の速さでした。小数の足し算は順番で誤差が変わるので、コンパイラは許可なしに 8 本の合計へ分けません。`-O3 -mavx2 -ffast-math` で許可すると、GCC も同じ種類の命令を出し、差はほぼなくなりました。手で書くのは、そうして出た命令を読んでも足りないときです。

`n` が 0 や 8 の倍数でない数だと配列の外まで読むので、空の配列と余りは呼ぶ側で処理します。

### C の中に書く拡張 asm

> 1 命令だけのために別ファイルを作らず、C の変数とレジスタを結び付けて書く。

GCC と Clang の機能です。命令のあとに、出力、入力、ほかに壊すものを `:` で区切って書きます。

```c
#include <stdio.h>

static long raw_write(int fd, const void *buf, long len) {
    long ret;
    asm volatile("syscall"
        : "=a"(ret)                                // 出力: rax の値を ret に入れる
        : "a"(1L), "D"((long)fd), "S"(buf), "d"(len)   // 入力: rax、rdi、rsi、rdx に入れておく
        : "rcx", "r11", "memory");                 // ほかに変わるもの
    return ret;
}

int main(void) {
    char msg[] = "0 行目\n";
    for (int i = 1; i <= 2; i++) {
        msg[0] = '0' + i;
        raw_write(1, msg, sizeof msg - 1);
    }
    printf("%ld\n", raw_write(99, "x", 1));        // -9（EBADF。開いていない番号）
}
```

```sh
gcc -O2 sys.c -o sys && ./sys
# 1 行目
# 2 行目
# -9
```

`"a"` は `rax`、`"D"` は `rdi`、`"S"` は `rsi`、`"d"` は `rdx` を指します。`"r"` と書けば、空いているレジスタをコンパイラが選びます。コンパイラは命令の中身を読まず、この宣言だけを信じて前後のコードを組み立てます。

そのため、書き忘れは警告になりません。`"memory"` を消すと、`msg` の中身を使うことがコンパイラに伝わらず、書き込みが後回しにされます。GCC 13 の `-O2` では、1 行目が古い内容のまま表示されました。

```text
0 行目
2 行目
-9
```

命令の書き方は、指定しなければ AT&T 記法です。SIMD や `cpuid` のように C から呼べる関数（`<immintrin.h>` など）が用意されている命令では、そちらを使えばこの宣言は要りません。

## 小さな実装例

### 改行を 32 バイトずつ数えるコマンド

> 標準ライブラリなしの 4.5 KB の実行ファイルで、169 MB の行数を 0.1 秒かけずに数える。

標準入力の改行を数える、`wc -l` と同じ仕事をするプログラムです。`lines.asm` として保存します。

```asm
; lines.asm: 標準入力の改行を数える（wc -l と同じ仕事）
        global  _start
SIZE:   equ     1 << 18             ; 一度に読む量（256 KiB）

        section .bss
        alignb  32
buf:    resb    SIZE + 32

        section .text
_start:
        xor     ebx, ebx            ; 改行の数
        mov     eax, 0x0A0A0A0A
        vmovd   xmm1, eax
        vpbroadcastd ymm1, xmm1     ; 改行コード 10 を 32 個並べる
.read:
        xor     eax, eax            ; read(0, buf, SIZE)
        xor     edi, edi
        lea     rsi, [rel buf]
        mov     edx, SIZE
        syscall
        test    rax, rax
        jle     .print              ; 0 は終わり、負はエラー
        vpxor   xmm0, xmm0, xmm0
        vmovdqu [rsi + rax], ymm0   ; 前回の残りを数えないよう、直後の 32 バイトを消す
        add     rax, rsi            ; rax = 読んだデータの終わり
.scan:
        vpcmpeqb ymm0, ymm1, [rsi]  ; 改行の所だけ 0xFF になる
        vpmovmskb ecx, ymm0         ; 32 バイトの最上位ビットを集め、32 ビットの数にする
        popcnt  ecx, ecx            ; 立っているビット = 改行の数
        add     rbx, rcx
        add     rsi, 32
        cmp     rsi, rax
        jb      .scan
        jmp     .read
.print:
        lea     rsi, [rel buf + 32] ; 数を後ろの桁から文字にする
        mov     byte [rsi], 10
        mov     rax, rbx
        mov     ecx, 10
.digit: xor     edx, edx
        div     rcx                 ; 商は rax、余り（一番下の桁）は rdx
        add     dl, '0'
        dec     rsi
        mov     [rsi], dl
        test    rax, rax
        jnz     .digit

        lea     rdx, [rel buf + 33]
        sub     rdx, rsi            ; 長さ
        mov     eax, 1              ; write(1, rsi, rdx)
        mov     edi, 1
        syscall
        mov     eax, 60             ; exit(0)
        xor     edi, edi
        syscall
```

```sh
nasm -f elf64 lines.asm && ld -s lines.o -o lines
seq 20000000 > big.txt           # 169 MB のファイルを作る
time ./lines < big.txt
```

```text
20000000

real	0m0.062s
```

GNU の `wc -l` は 0.057 秒、Python で 1 行ずつ数えると 1.4 秒でした（時間は環境で変わります）。`vpcmpeqb` で 32 文字を一度に比べ、`vpmovmskb` で結果を 32 ビットの数に縮め、`popcnt` で 1 の数を数えます。1 文字ごとの分岐はありません。

最後のかたまりは 32 バイトに満たないことが多く、バッファーの続きまで読みます。そこに前回読んだ改行が残っていると数えすぎるので、データの直後の 32 バイトを 0 で消しています。`SIZE + 32` と余分に確保しているのもこのためです。

### OS なしで起動するプログラム

> 電源を入れた直後の CPU で動き、使えるメモリの範囲を調べて画面に出す。

BIOS（パソコンの起動を担うプログラム）は、ディスクの先頭 512 バイトをメモリに読み込んで実行します。そこに置けるプログラムです。OS を起動するプログラムが最初のほうで行う、メモリの調査をします。`boot.asm` として保存します。

```asm
; boot.asm: OS なしで起動し、使えるメモリの一覧を表示する
        bits    16                  ; 電源を入れた直後の CPU は 16 ビットで動く
        org     0x7C00              ; BIOS は先頭の 512 バイトをこの番地に置く
entry:  equ     0x500               ; 空いている番地。ここに 1 件ずつ受け取る

start:  xor     ax, ax
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 0x7C00          ; スタックは自分より手前に伸ばす
        cld
        xor     ebx, ebx            ; 0 = 最初の 1 件から
.next:  mov     eax, 0xE820         ; BIOS に「メモリの地図」を 1 件ずつ聞く
        mov     edx, 0x534D4150     ; 決まりの合言葉 "SMAP"
        mov     ecx, 20
        mov     di, entry
        int     0x15
        jc      .halt
        mov     edx, [entry]        ; 始まりの番地（下位 32 ビット）
        call    hex
        mov     edx, [entry + 8]    ; 大きさ（下位 32 ビット）
        call    hex
        mov     al, [entry + 16]    ; 種類。1 = 自由に使える、2 = 予約済み
        add     al, '0'
        call    putc
        mov     al, 13
        call    putc
        mov     al, 10
        call    putc
        test    ebx, ebx            ; 次の番号。0 なら最後だった
        jnz     .next
.halt:  hlt                         ; 戻る先の OS はないので、止まり続ける
        jmp     .halt

hex:    mov     cx, 8               ; edx を 16 進 8 桁で出し、空白を 1 つ置く
.digit: rol     edx, 4              ; 一番上の 4 ビットを下へ回す
        mov     al, dl
        and     al, 15
        add     al, '0'
        cmp     al, '9'
        jbe     .put
        add     al, 7               ; 10〜15 は 'A'〜'F' にずらす
.put:   call    putc
        loop    .digit
        mov     al, ' '
putc:   push    bx
        mov     ah, 0x0E            ; BIOS の 1 文字表示
        xor     bx, bx
        int     0x10
        pop     bx
        ret

        times   510 - ($ - $$) db 0 ; 510 バイト目まで 0 で埋める
        dw      0xAA55              ; 起動できるディスクの目印
```

PC を丸ごと再現する QEMU で起動します（`sudo apt install qemu-system-x86`）。終わるときは Ctrl-A のあとに X を押します。

```sh
nasm -f bin boot.asm -o boot.img
qemu-system-x86_64 -m 128 -drive format=raw,file=boot.img -nographic
```

```text
Booting from Hard Disk...
00000000 0009FC00 1
0009FC00 00000400 2
000F0000 00010000 2
00100000 07EE0000 1
07FE0000 00020000 2
FFFC0000 00040000 2
00000000 00000000 2
```

`-f bin` は、ヘッダーなどを付けずに命令のバイトだけを書き出す形式です。リンカーもないので、置かれる番地を `org` で自分から伝えます。ファイルを開く、メモリを借りるといった OS の機能はなく、`int 0x10` や `int 0x15` で BIOS を直接呼びます。

4 行目の `00100000` から約 127 MB が、自由に使える本体のメモリです。最後の行は 4 GB より上にある予約済みの範囲で、下位 32 ビットだけを表示しているので 0 に見えます。最近の PC は BIOS の代わりに UEFI で起動するため、この形のままでは動かない機種があります。

## ライブラリと組み合わせる

### NumPy の配列を渡して速くする

> 画像 2 枚の差を、途中の配列を作らずに、1 命令で 32 バイトずつ求める。

```sh
pip install numpy
```

動画の圧縮では、2 つの画像がどれだけ違うかを「差の絶対値の合計」で測ります。x86 には、この計算だけのための `psadbw` という命令があります。

```asm
; sad.asm: 2 枚の画像の「差の絶対値」の合計
        global  sad
        section .text
sad:                                ; u64 sad(const u8 *a, const u8 *b, long n)
        vpxor   xmm0, xmm0, xmm0    ; 合計（64 ビット × 4 本）
.next:
        vmovdqu ymm1, [rdi]
        vpsadbw ymm1, ymm1, [rsi]   ; |a - b| を 32 個求め、8 個ずつ足す
        vpaddq  ymm0, ymm0, ymm1
        add     rdi, 32
        add     rsi, 32
        sub     rdx, 32
        jg      .next
        vextracti128 xmm1, ymm0, 1  ; 4 本の合計を 1 つにまとめる
        vpaddq  xmm0, xmm0, xmm1
        vpextrq rax, xmm0, 1
        vmovq   rdx, xmm0
        add     rax, rdx
        vzeroupper
        ret

        section .note.GNU-stack noalloc noexec nowrite progbits
```

共有ライブラリ（`.so`）にすると、Python に付属の `ctypes` から呼べます。

```python
import ctypes, time
import numpy as np

lib = ctypes.CDLL("./libsad.so")
u8 = np.ctypeslib.ndpointer(np.uint8, flags="C_CONTIGUOUS")
lib.sad.argtypes = [u8, u8, ctypes.c_long]
lib.sad.restype = ctypes.c_uint64

rng = np.random.default_rng(0)
a = rng.integers(0, 256, (1080, 1920, 3), dtype=np.uint8)      # フル HD の画像 1 枚分
b = a.copy()
b[100:200, 100:200] = 255 - b[100:200, 100:200]               # 一部だけ反転する

def with_numpy(a, b):
    return int(np.abs(a.astype(np.int16) - b).sum())

def with_asm(a, b):
    if a.shape != b.shape or a.size == 0 or a.size % 32:
        raise ValueError("同じ大きさで、要素数が 0 でない 32 の倍数の配列に限ります")
    return lib.sad(a, b, a.size)

for f in (with_numpy, with_asm):
    start = time.perf_counter()
    for _ in range(20):
        total = f(a, b)
    print(f.__name__, total, f"{(time.perf_counter() - start) / 20 * 1000:.2f} ms")

print(int(np.abs(a - b).sum()))
```

```sh
nasm -f elf64 sad.asm && gcc -shared -o libsad.so sad.o
python3 diff.py
# with_numpy 3848664 11.25 ms
# with_asm 3848664 0.53 ms
# 3827356
```

[NumPy](/entries/numpy/) の式は、演算子ごとに 600 万個の要素をなめ、途中の結果も配列に書き出します。アセンブリの関数は、配列の先頭の番地をそのまま受け取り、1 回の走査で合計まで出します。型と、要素が途切れず並んでいるかは `ndpointer` が確かめますが、長さの確認は自分で書きます。違う長さを渡すと、配列の外を読みます。

最後の行は、`uint8` のまま引いて間違えた例です。負になった差が 256 を足した数に化けます。`psadbw` は命令の中で絶対値を取るので、型を広げる必要がありません。

### Capstone で実行ファイルを調べる

> ソースのない実行ファイルから、OS に何を頼んでいるかを Python で拾い出す。

Capstone は、機械語を命令に戻す（逆アセンブルする）ライブラリです。pyelftools は、Linux の実行ファイルから命令の入った部分を取り出します。

```sh
pip install capstone pyelftools
```

次の `syscalls.py` は、`syscall` 命令の場所と、その直前に `eax` へ入れた番号を一覧にします。

```python
import sys
from capstone import CS_ARCH_X86, CS_MODE_64, Cs
from capstone.x86 import X86_OP_IMM, X86_OP_REG
from elftools.elf.elffile import ELFFile

NAMES = {0: "read", 1: "write", 9: "mmap", 10: "mprotect", 59: "execve", 60: "exit"}

with open(sys.argv[1], "rb") as f:
    text = ELFFile(f).get_section_by_name(".text")
    code, base = text.data(), text["sh_addr"]

md = Cs(CS_ARCH_X86, CS_MODE_64)
md.detail = True                                   # オペランドの中身も調べられるようにする
number = None                                      # 最後に eax へ入れた値
for ins in md.disasm(code, base):
    ops = ins.operands
    if ops and ops[0].type == X86_OP_REG and ins.reg_name(ops[0].reg) in ("eax", "rax"):
        if ins.mnemonic == "mov" and ops[1].type == X86_OP_IMM:
            number = ops[1].imm
        elif ins.mnemonic == "xor" and ops[0].reg == ops[1].reg:
            number = 0
        else:
            number = None                          # 計算で決まる値は追わない
    elif ins.mnemonic == "syscall":
        print(f"{ins.address:#x} {NAMES.get(number, number)}")
```

「改行を 32 バイトずつ数えるコマンド」で作った `lines` を調べた結果です。

```sh
python3 syscalls.py lines
# 0x401020 read
# 0x401085 write
# 0x40108e exit
```

`objdump` の出力は文字列なので、条件で探すには自分で切り分けます。Capstone は命令ごとに、オペランドの種類やレジスタの名前を値として返します。中身を読まずに全体を絞り込むときに向き、流れを追って読むときは [Ghidra](/entries/ghidra/) を使います。

x86 の命令は長さがそろっていないので、1 バイトずれた所から読むと、別の命令になります。

```python
from capstone import CS_ARCH_X86, CS_MODE_64, Cs

code = bytes.fromhex("b80f05c300c3")
for start in (0, 1):
    print(start, [f"{i.mnemonic} {i.op_str}".strip()
                  for i in Cs(CS_ARCH_X86, CS_MODE_64).disasm(code[start:], start)])
# 0 ['mov eax, 0xc3050f', 'ret']
# 1 ['syscall', 'ret', 'add bl, al']
```

`mov` に渡す数の中に、`syscall` と `ret` が隠れています。先頭から順に読む上の `syscalls.py` では、これを見つけられません。攻撃者は、既存のプログラムからこうした切れ端を集めてつなぐことがあり、ROP（リターン指向プログラミング）と呼ばれます。
