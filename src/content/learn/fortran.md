---
intro: Fortran の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは program 文を含む完全なプログラムなので、main.f90 に貼って gfortran main.f90 && ./a.out で実行できます。昔ながらの固定形式（FORTRAN 77）ではなく、Fortran 90 以降の自由形式と現代的な書き方を使います。
requires: gfortran 11 以降（Fortran 2008 の機能と一部の Fortran 2018 の機能を使うため）
playground: https://godbolt.org/
resources:
  - { label: fortran-lang.org のクイックスタート, url: https://fortran-lang.org/learn/quickstart/ }
  - { label: GNU Fortran のマニュアル, url: https://gcc.gnu.org/onlinedocs/gfortran/ }
  - { label: Fortran 標準ライブラリ（stdlib）, url: https://stdlib.fortran-lang.org/ }
---

### はじめの一歩

`main.f90` を作ってコンパイルし、実行します。プログラムは `program` 〜 `end program` で囲み、`print *` で値を出力します。

```f90
program hello
  implicit none
  print *, "Hello, World!"
  print '(a, a, a)', "こんにちは、", "Fortran", " さん"
end program hello
```

```sh
gfortran -o hello main.f90           # コンパイル
./hello
gfortran -O2 -Wall -fcheck=all main.f90  # 最適化・警告・実行時チェック付き
fpm new myapp && cd myapp && fpm run     # fpm（パッケージマネージャー）でプロジェクトを作って実行
```

`implicit none` は「宣言していない変数を使ったらエラーにする」指定です。古い Fortran の暗黙の型付け（i〜n で始まる名前は整数になる）を無効にするため、すべてのプログラムとモジュールの先頭に書くのが鉄則です。大文字と小文字は区別されず、`!` から行末までがコメントです。

### 変数と基本の型

変数は実行文より前にまとめて宣言します。浮動小数点数の精度は `iso_fortran_env` の `real64` などの「種別（kind）」で指定するのが現代的な書き方です。

```f90
program types
  use, intrinsic :: iso_fortran_env, only: dp => real64, int64
  implicit none
  integer :: count = 3
  real(dp) :: price = 1.5_dp          ! 倍精度（_dp を付けないと単精度の定数になる）
  logical :: ok = .true.
  character(len=8) :: title = "Fortran"
  integer(int64), parameter :: big = 1000000_int64  ! parameter は定数
  real(dp) :: x

  print *, count, price, ok, title    ! 出力の書式はコンパイラ任せ（リスト出力）
  print '(i0, 1x, f0.2, 1x, l1, 1x, a)', count, price, ok, trim(title) ! 3 1.50 T Fortran
  print '(i0, 1x, i0, 1x, f0.1, 1x, i0)', big, 7 / 2, 7 / 2.0_dp, mod(7, 2) ! 1000000 3 3.5 1
  x = real(count, dp) / 2             ! 型変換は real() / int()
  print '(f0.2, 1x, i0, 1x, i0)', x, int(3.9_dp), nint(3.9_dp) ! 1.50 3 4
  print '(i0, 1x, i0)', 2**10, huge(count) ! 1024 2147483647（** はべき乗）
end program types
```

宣言のときに初期値を書くと、その変数は暗黙に `save` 属性（呼び出しをまたいで値が残る）を持ちます。サブルーチンの中では、宣言と代入を分けて書くのが安全です。書式の `i0` は「必要な桁数で整数」、`f0.2` は「小数点以下 2 桁」、`a` は文字列、`1x` は空白 1 文字を表します。

### 文字列

`character(len=n)` は長さ固定の文字列です。長さを変えたいときは `character(len=:), allocatable` を使います。連結は `//` です。

```f90
program strings
  implicit none
  character(len=10) :: fixed = "abc"       ! 残りは空白で埋められる
  character(len=:), allocatable :: s
  character(len=20) :: buf
  character(len=4) :: digits = "42"
  integer :: n

  print '(a, "|")', fixed                  ! abc       |
  print '(i0, 1x, i0)', len(fixed), len_trim(fixed) ! 10 3
  s = trim(fixed) // "-" // "xyz"          ! 代入すると長さが自動で決まる
  print '(a, 1x, i0)', s, len(s)           ! abc-xyz 7
  print '(a)', s(1:3)                      ! abc（部分文字列）
  print '(i0)', index("hello world", "wor") ! 7（位置は 1 始まり）

  write(buf, '(a, i3.3)') "id-", 7         ! 内部ファイルへの write で数値 → 文字列
  print '(a)', trim(buf)                   ! id-007
  read(digits, *) n                        ! read で文字列 → 数値
  print '(i0)', n + 1                      ! 43

  print '(l1)', "abc" == "abc  "           ! T（比較では末尾の空白を無視する）
  print '(i0)', len("日本語")              ! 9（UTF-8 のバイト数）
end program strings
```

### 条件分岐とループ

`if` 〜 `then` 〜 `end if`、`select case`、`do` ループを使います。ループを抜ける `exit` と、次の回に進む `cycle` があります。

```f90
program control
  implicit none
  integer :: score = 72, i, n, day = 6

  if (score >= 80) then
    print '(a)', "A"
  else if (score >= 60) then
    print '(a)', "B"                   ! B
  else
    print '(a)', "C"
  end if

  do i = 1, 3                          ! 1, 2, 3（終わりを含む）
    write(*, '(i0, 1x)', advance='no') i
  end do
  print *
  do i = 10, 1, -4                     ! 10, 6, 2（増分を指定）
    write(*, '(i0, 1x)', advance='no') i
  end do
  print *

  n = 0
  do while (n < 10)
    n = n + 3
  end do
  print '(i0)', n                      ! 12

  outer: do i = 1, 10
    if (mod(i, 2) == 0) cycle outer    ! 偶数は飛ばす
    if (i > 5) exit outer              ! 5 を超えたら抜ける
    write(*, '(i0, 1x)', advance='no') i ! 1 3 5
  end do outer
  print *

  select case (day)
  case (0, 6)
    print '(a)', "週末"                ! 週末
  case (1:5)
    print '(a)', "平日"
  case default
    print '(a)', "不明"
  end select

  print '(a)', trim(merge("合格   ", "不合格", score >= 60)) ! 合格（2 つの文字列はバイト数をそろえる）
end program control
```

### 配列

配列の添字は既定で 1 から始まります。配列全体への演算や、`sum` などの組み込み関数がそのまま使えるのが Fortran の強みです。

```f90
program arrays
  implicit none
  integer :: nums(5) = [3, 1, 4, 1, 5]   ! [ ] で配列を作る
  real :: v(3)
  integer, allocatable :: squares(:)     ! 大きさを後で決める配列
  integer :: i

  print '(*(i0, 1x))', nums              ! 3 1 4 1 5（* は「必要なだけ繰り返す」）
  print '(i0, 1x, i0, 1x, i0)', size(nums), sum(nums), maxval(nums) ! 5 14 5
  print '(*(i0, 1x))', nums(2:4)         ! 1 4 1（部分配列）
  print '(*(i0, 1x))', nums(::2)         ! 3 4 5（1 つおき）
  print '(i0)', findloc(nums, 4, dim=1)  ! 3（値 4 の位置）

  v = [1.0, 2.0, 3.0]
  v = v * 2 + 1                          ! 要素ごとの演算（ループ不要）
  print '(*(f0.1, 1x))', v               ! 3.0 5.0 7.0
  print '(*(i0, 1x))', pack(nums, nums > 2) ! 3 4 5（条件に合う要素だけ）

  allocate(squares(4))
  squares = [(i * i, i = 1, 4)]          ! 暗黙の do で配列を作る
  print '(*(i0, 1x))', squares           ! 1 4 9 16
  squares = [squares, 25]                ! 要素を追加（自動で再確保される）
  print '(i0)', size(squares)            ! 5

  where (nums > 2)                       ! 条件付きの一括代入
    nums = 0
  end where
  print '(*(i0, 1x))', nums              ! 0 1 0 1 0
end program arrays
```

`allocatable` な配列はスコープを抜けると自動で解放されます。C のように `free` を呼ぶ必要はありません。

### 多次元配列と行列演算

多次元配列は「列優先」（column-major）でメモリに並びます。行列の積や転置は組み込み関数で計算できます。

```f90
program matrices
  implicit none
  real :: a(2, 3), b(3, 2), c(2, 2)
  integer :: i

  a = reshape([1, 2, 3, 4, 5, 6], [2, 3]) ! 列ごとに詰められる
  ! a = | 1 3 5 |
  !     | 2 4 6 |
  print '(3f5.1)', (a(i, :), i = 1, 2)   ! 1 行ずつ表示

  b = transpose(a)                       ! 転置（3 行 2 列）
  c = matmul(a, b)                       ! 行列の積
  print '(2f6.1)', (c(i, :), i = 1, 2)   ! 35.0 44.0 / 44.0 56.0
  print '(f0.1)', dot_product([1.0, 2.0], [3.0, 4.0]) ! 11.0
  print '(*(i0, 1x))', shape(a)          ! 2 3
  print '(*(f0.1, 1x))', sum(a, dim=1)   ! 3.0 7.0 11.0（列ごとの合計）
end program matrices
```

2 次元配列をループでたどるときは、内側のループを 1 つ目の添字（行）にするとメモリを順番に読むことになり、速くなります。

### 関数とサブルーチン

値を返すものを関数（`function`）、返さないものをサブルーチン（`subroutine`、`call` で呼ぶ）と呼びます。引数には `intent` で向きを指定します。

```f90
module mathutil
  implicit none
contains
  pure function square(x) result(y)       ! pure は副作用がないことを表す
    integer, intent(in) :: x
    integer :: y
    y = x * x
  end function square

  subroutine divmod(a, b, q, r)
    integer, intent(in) :: a, b
    integer, intent(out) :: q, r          ! 結果を書き込む引数
    q = a / b
    r = mod(a, b)
  end subroutine divmod

  elemental function celsius(f) result(c) ! 配列にも要素ごとに適用できる
    real, intent(in) :: f
    real :: c
    c = (f - 32) * 5 / 9
  end function celsius

  function greet(name, greeting) result(s)
    character(len=*), intent(in) :: name
    character(len=*), intent(in), optional :: greeting ! 省略できる引数
    character(len=:), allocatable :: s
    if (present(greeting)) then
      s = greeting // "、" // name
    else
      s = "こんにちは、" // name
    end if
  end function greet

  recursive function factorial(n) result(f)
    integer, intent(in) :: n
    integer :: f
    if (n <= 1) then
      f = 1
    else
      f = n * factorial(n - 1)
    end if
  end function factorial
end module mathutil

program procs
  use mathutil
  implicit none
  integer :: q, r

  call divmod(17, 5, q, r)
  print '(i0, 1x, i0, 1x, i0, 1x, i0)', square(4), q, r, factorial(5) ! 16 3 2 120
  print '(*(f0.1, 1x))', celsius([50.0, 212.0])  ! 10.0 100.0
  print '(a)', greet("Alice")                    ! こんにちは、Alice
  print '(a)', greet("Bob", greeting="やあ")     ! やあ、Bob（名前付き引数）
end program procs
```

引数は参照渡しなので、`intent(in)` を付けておくと誤って書き換えたときにコンパイルエラーになります。手続きはモジュールの中に置くと、呼び出し時に引数の型や数がチェックされます。

### モジュール

関連する定数・型・手続きはモジュールにまとめ、`use` で読み込みます。`private` を付けた名前はモジュールの外から見えません。

```f90
! greet_mod.f90
module greet_mod
  implicit none
  private                  ! 既定を非公開にして、公開するものだけ public にする
  public :: hello

  character(len=*), parameter :: prefix = "こんにちは、"
contains
  function hello(name) result(s)
    character(len=*), intent(in) :: name
    character(len=:), allocatable :: s
    s = prefix // name
  end function hello
end module greet_mod
```

```f90
! main.f90
program main
  use greet_mod, only: hello   ! 使う名前を限定する
  implicit none
  print '(a)', hello("Alice")  ! こんにちは、Alice
end program main
```

```sh
gfortran -c greet_mod.f90       # greet_mod.o と greet_mod.mod を作る
gfortran main.f90 greet_mod.o -o app
```

モジュールを使うファイルより先に、モジュールのファイルをコンパイルする必要があります。fpm を使うと、`src/` に置いたファイルの依存関係を自動で解決してくれます。

### 派生型

`type` で構造体（派生型）を定義します。`contains` の後ろに手続きを結び付けると、`obj%method()` の形で呼び出せます。`extends` で継承もできます。

```f90
module shapes
  implicit none
  real, parameter :: pi = acos(-1.0)

  type, abstract :: shape
  contains
    procedure(area_if), deferred :: area   ! 派生型で必ず実装する
  end type shape

  abstract interface
    real function area_if(self)
      import :: shape
      class(shape), intent(in) :: self
    end function area_if
  end interface

  type, extends(shape) :: rect
    real :: w, h
  contains
    procedure :: area => rect_area
  end type rect

  type, extends(shape) :: circle
    real :: r
  contains
    procedure :: area => circle_area
  end type circle
contains
  real function rect_area(self)
    class(rect), intent(in) :: self
    rect_area = self%w * self%h
  end function rect_area

  real function circle_area(self)
    class(circle), intent(in) :: self
    circle_area = pi * self%r**2
  end function circle_area
end module shapes

program derived
  use shapes
  implicit none
  type :: tool
    character(len=:), allocatable :: name
    integer :: stars = 0                   ! 既定値
  end type tool
  type(tool) :: hugo
  type(rect) :: r
  type(circle) :: c

  hugo = tool("hugo", 100)                 ! 構造体コンストラクタ
  hugo%stars = hugo%stars + 50             ! % でメンバーを参照
  print '(a, 1x, i0)', hugo%name, hugo%stars ! hugo 150

  r = rect(3.0, 4.0)
  c = circle(1.0)
  print '(f0.2, 1x, f0.2)', r%area(), c%area() ! 12.00 3.14
end program derived
```

### エラー処理

Fortran に例外はありません。入出力やメモリ確保では `iostat` / `stat` 引数で結果を受け取り、自分で確認します。続行できないときは `error stop` でプログラムを止めます。

```f90
program errors
  implicit none
  integer :: n, ios, stat
  character(len=200) :: msg
  character(len=10) :: text
  real, allocatable :: big(:)

  text = "http"
  read(text, *, iostat=ios) n              ! 失敗しても止まらず ios に結果が入る
  if (ios /= 0) print '(a)', "数値ではありません"   ! 数値ではありません

  text = "8080"
  read(text, *, iostat=ios) n
  if (ios == 0) print '(a, i0)', "port=", n         ! port=8080

  open(unit=10, file="/no/such/file", status="old", iostat=ios, iomsg=msg)
  if (ios /= 0) print '(a)', "開けません"           ! 開けません（詳細は msg に入る）

  allocate(big(1000), stat=stat, errmsg=msg)       ! メモリ確保の失敗も stat で受け取る
  if (stat /= 0) error stop "メモリ不足"
  print '(i0)', size(big)                          ! 1000

  if (n > 65535) error stop "範囲外のポート番号"      ! 異常終了（終了コードは 0 以外）
end program errors
```

`iostat` を付けないと、読み取りの失敗はその場でプログラムの異常終了になります。

### 並列計算

数値計算での並列化には、反復どうしが独立であることを示す `do concurrent`、ディレクティブで並列化する OpenMP、言語組み込みの分散並列（coarray）が使えます。

```f90
program parallel
  use omp_lib
  implicit none
  integer, parameter :: n = 1000000
  real(8), allocatable :: x(:), y(:)
  real(8) :: total
  integer :: i

  allocate(x(n), y(n))
  do concurrent (i = 1:n)          ! 各反復が独立していることをコンパイラに伝える
    x(i) = real(i, 8)
  end do

  total = 0
  !$omp parallel do reduction(+:total)
  do i = 1, n                      ! OpenMP でスレッドに分けて計算
    y(i) = 2 * x(i)
    total = total + y(i)
  end do
  !$omp end parallel do

  print '(f0.1)', total            ! 1000001000000.0
  print '(l1)', omp_get_max_threads() >= 1 ! T
end program parallel
```

```sh
gfortran -O2 -fopenmp main.f90 -o app   # OpenMP を有効にしてビルド
OMP_NUM_THREADS=4 ./app                 # スレッド数を指定して実行
```

`!$omp` で始まる行は、`-fopenmp` を付けないとただのコメントとして無視されます。スーパーコンピューターでは、これに MPI を組み合わせて複数のノードで計算するのが一般的です。

### C・Python との連携

`iso_c_binding` と `bind(C)` を使うと、C と互換性のある関数や型を定義できます。Python からは、C の関数として公開したものを ctypes などで呼べます（NumPy の f2py を使う方法もあります）。

```f90
module clib
  use, intrinsic :: iso_c_binding
  implicit none
  interface
    function c_strlen(s) bind(C, name="strlen") result(n) ! C の strlen を呼ぶ宣言
      import :: c_char, c_size_t
      character(kind=c_char), intent(in) :: s(*)
      integer(c_size_t) :: n
    end function c_strlen
  end interface
contains
  function dot(n, a, b) bind(C, name="dot") result(s)    ! C から dot(n, a, b) で呼べる
    integer(c_int), value, intent(in) :: n
    real(c_double), intent(in) :: a(n), b(n)
    real(c_double) :: s
    s = dot_product(a, b)
  end function dot
end module clib

program interop
  use clib
  implicit none
  print '(i0)', c_strlen("hello" // c_null_char)  ! 5（C の文字列は末尾が NUL）
  print '(f0.1)', dot(3, [1d0, 2d0, 3d0], [4d0, 5d0, 6d0]) ! 32.0
end program interop
```

```sh
gfortran -shared -fPIC -o libclib.so main.f90  # 共有ライブラリにすれば C や Python から読み込める
```

### よく使う組み込み関数とファイル入出力

```f90
program stdlib_demo
  implicit none
  integer :: u, ios, values(8)
  character(len=100) :: line
  real :: r(3)

  open(newunit=u, file="note.txt", status="replace", action="write") ! ファイルに書く
  write(u, '(a)') "1 行目"
  write(u, '(a)') "2 行目"
  close(u)

  open(newunit=u, file="note.txt", status="old", action="read")       ! 1 行ずつ読む
  do
    read(u, '(a)', iostat=ios) line
    if (ios /= 0) exit                     ! ファイルの終わり
    print '(3a)', "[", trim(line), "]"     ! [1 行目] / [2 行目]
  end do
  close(u, status="delete")                ! 閉じると同時に削除

  print '(f0.4, 1x, f0.4, 1x, f0.1)', sqrt(2.0), exp(1.0), abs(-3.5) ! 1.4142 2.7183 3.5
  print '(i0, 1x, i0)', minval([4, 2, 8]), product([1, 2, 3, 4])    ! 2 24
  print '(*(i0, 1x))', cshift([1, 2, 3, 4], 1)                       ! 2 3 4 1

  call random_number(r)                    ! 0 以上 1 未満の乱数
  print '(l1)', all(r >= 0 .and. r < 1)    ! T
  call date_and_time(values=values)        ! 現在の日時（values(1) が年）
  print '(l1)', values(1) >= 2026          ! T
end program stdlib_demo
```

`newunit=` を使うと、空いている装置番号をコンパイラが選んでくれます。

### 練習問題

エラトステネスのふるいで、2 以上 n 以下の素数をすべて求める関数 `primes_upto(n)` を書いてみましょう。結果は大きさが決まっていない整数の配列で返します。

<details>
<summary>解答例</summary>

```f90
module sieve
  implicit none
contains
  function primes_upto(n) result(primes)
    integer, intent(in) :: n
    integer, allocatable :: primes(:)
    logical :: is_prime(n)
    integer :: i

    is_prime = .true.
    is_prime(1) = .false.
    do i = 2, int(sqrt(real(n)))
      if (is_prime(i)) is_prime(i*i::i) = .false.  ! i の倍数をまとめて消す
    end do
    primes = pack([(i, i = 1, n)], is_prime)       ! 残った番号だけを集める
  end function primes_upto
end module sieve

program main
  use sieve
  implicit none
  print '(*(i0, 1x))', primes_upto(50)
  ! 2 3 5 7 11 13 17 19 23 29 31 37 41 43 47
end program main
```

</details>
