---
can:
  - { text: 差分の式を配列のまま書いて波のシミュレーションを回し、結果を画像にできる, see: 二重スリットを通る波を画像にする }
  - { text: 桁の位置で項目が決まる観測データや座標データを、書式 1 行で読める, see: タンパク質の結合を座標から探す }
  - { text: 1980 年代に書かれた計算コードを、書き換えずに今のプログラムから使える, see: 固定形式の古いコードを呼ぶ }
  - { text: 1 つの配列を複数のプロセスに分け、隣の値を代入文だけで読み書きできる, see: coarray で複数のプロセスに分ける }
  - { text: NumPy の配列を受け取る Python の部品を、ラッパーを書かずに作れる, see: Python の遅いループを f2py で置き換える }
checked: GNU Fortran 13.3 で実行（coarray は OpenCoarrays 2.10.2 と Open MPI）。coarray と f2py 以外は 16.2 でも実行。fpm 0.14、stdlib 0.8.1、LAPACK 3.12、NumPy 2.5.5。GCC 16 の -lcaf_shmem は動かしていない
---

## この言語ならではの書き方

### 添字の範囲を自分で決める

> 端の外に境界用のマスを足す、-2 から 2 までの番号で引く、といった数式どおりの配列を作る。

```f90
program bounds
  implicit none
  integer, parameter :: n = 5
  real :: u(0:n+1) = 0                       ! 1〜5 が棒、0 と 6 は両側の壁
  real :: hist(-2:2) = [1.0, 4.0, 9.0, 3.0, 2.0]
  integer :: step

  u(0) = 100                                 ! 左の壁だけ熱い
  do step = 1, 3
    u(1:n) = u(1:n) + 0.25 * (u(0:n-1) - 2 * u(1:n) + u(2:n+1))
  end do
  print '(*(f5.1, 1x))', u                   ! 100.0  45.3  12.5   1.6   0.0   0.0   0.0

  print '(i0)', maxloc(hist)                 ! 3（hist(0) のことなのに）
  print '(i0)', maxloc(hist) + lbound(hist) - 1   ! 0
  call from_one(hist)                        ! 1 5
  call keep(hist, lbound(hist, 1))           ! -2 2
contains
  subroutine from_one(x)
    real, intent(in) :: x(:)
    print '(i0, 1x, i0)', lbound(x), ubound(x)
  end subroutine from_one
  subroutine keep(x, lo)
    integer, intent(in) :: lo
    real, intent(in) :: x(lo:)               ! 始まりだけ受け取る。終わりは要素数から決まる
    print '(i0, 1x, i0)', lbound(x), ubound(x)
  end subroutine keep
end program bounds
```

`u(0:n+1)` と宣言すると、添字は 0 から始まります。壁の分を両端に足しておけば、棒の端のマスも中央と同じ 1 行の式で計算でき、`if (i == 1)` のような場合分けが要りません。流体や気象のコードに `0:nx+1` や `-1:nx+2` が多いのは、このためです。

範囲は、配列の中身ではなく変数に付いています。`x(:)` で受け取ると番号は 1 から振り直され、`maxloc` も「先頭から何番目か」を返します。`hist(maxloc(hist, 1))` と書くと `hist(3)` になり、範囲の外を読みます。`-fcheck=all` を付けてコンパイルしておくと、実行時に止まります。

### 配列のまま代入して並べ替える

> ずらす、入れ替える、順位で並べ直す、条件に合う分だけ合計する処理を、ループなしで書く。

```f90
program whole_array
  implicit none
  integer :: a(5) = [1, 2, 3, 4, 5], b(5) = [1, 2, 3, 4, 5], i
  character(len=3) :: name(4) = ["Ann", "Bob", "Cho", "Dan"]
  integer :: score(4) = [70, 90, 85, 60]
  real :: votes(2, 3) = reshape([10, 40, 30, 40, 60, 20], [2, 3])

  a(2:5) = a(1:4)                      ! 右辺をすべて読んでから書き込む
  do i = 2, 5
    b(i) = b(i - 1)                    ! 書き換えたばかりの値を読んでしまう
  end do
  print '(5(i0, 1x))', a               ! 1 1 2 3 4
  print '(5(i0, 1x))', b               ! 1 1 1 1 1

  print '(*(a, 1x))', name([2, 3, 1, 4])           ! Bob Cho Ann Dan
  score([1, 4]) = score([4, 1])                    ! 1 番目と 4 番目を入れ替える
  print '(*(i0, 1x))', score                       ! 60 90 85 70
  print '(i0)', sum(score, mask=score >= 70)       ! 245

  votes = votes / spread(sum(votes, dim=2), dim=2, ncopies=3)   ! 行ごとの割合にする
  print '(3f5.2)', transpose(votes)                ! 0.10 0.30 0.60 / 0.40 0.40 0.20
end program whole_array
```

配列の代入は、ループの省略記法ではありません。「右辺を全部計算し終えてから、左辺に入れる」と決まっているので、同じ配列をずらす代入も、`score` の入れ替えも、作業用の変数なしで書けます。ループに書き直すと、回す向きによって `b` のように結果が変わります。

`name([2, 3, 1, 4])` のように、添字の位置には番号の配列を置けます。形の違う配列どうしは、NumPy や MATLAB のようには自動でそろいません。`votes(2,3)` を行の合計（要素 2 つ）で割るには、`spread` で合計を 3 列に複製して同じ形にします。

### ドットで囲んだ演算子を作る

> 外積を `arm .cross. force` と書けるようにし、計算を教科書の式に近い形にする。

```f90
module vectors
  implicit none
  interface operator(.cross.)
    module procedure cross
  end interface
  interface operator(.unit.)
    module procedure unit
  end interface
contains
  pure function cross(a, b) result(c)
    real, intent(in) :: a(3), b(3)
    real :: c(3)
    c = cshift(a, 1) * cshift(b, -1) - cshift(a, -1) * cshift(b, 1)
  end function cross

  pure function unit(a) result(u)
    real, intent(in) :: a(3)
    real :: u(3)
    u = a / norm2(a)
  end function unit
end module vectors

program torque
  use vectors
  implicit none
  real, dimension(3) :: arm = [0.3, 0.0, 0.0], force = [0.0, 40.0, 30.0]
  real, dimension(3) :: rest = [0.0, 0.0, 1.0]

  print '(3f7.2)', .unit. force                 ! 0.00   0.80   0.60
  print '(3f7.2)', (arm .cross. force) + rest   ! 0.00  -9.00  13.00
  print '(3f7.2)', arm .cross. force + rest     ! 0.00  -9.30  12.00
end program torque
```

英字だけの名前をドットで囲むと、自作の演算子になります。引数が 2 つの関数なら `a .cross. b`、1 つなら `.unit. a` の形で使います。`interface operator(+)` と書けば、派生型の足し算も同じ方法で決められます。組み込みの `.and.` や、古いコードの `.gt.` がドット付きなのも同じ記法です。

最後の 2 行で結果が違うのは、自作の 2 項演算子の優先順位が、足し算や比較を含むすべての演算子の中で最も低いためです。かっこなしの式は `arm .cross. (force + rest)` と読まれます。エラーは出ないので、ほかの演算と混ぜるときは必ずかっこを付けます。

### namelist で設定ファイルを読む

> 計算の条件を書いたテキストファイルを、解析処理を書かずに変数へ読み込む。

```f90
program simulate
  implicit none
  integer :: nx = 100, steps = 1000, u, ios      ! 宣言時の値が既定値になる
  real :: dt = 0.01, wind(3) = 0
  character(len=20) :: scheme = "euler"
  character(len=200) :: msg
  namelist /run/ nx, steps, dt, wind, scheme     ! 読み書きする変数の一覧

  open(newunit=u, file="run.nml", status="old", action="read")
  read(u, nml=run, iostat=ios, iomsg=msg)
  close(u)
  if (ios /= 0) error stop trim(msg)
  write(*, nml=run)                              ! 使った条件を記録に残す
end program simulate
```

`run.nml` には、変えたい項目だけを書きます。

```text
&run
  nx = 400, dt = 2.5e-3
  wind(2) = 1.5        ! 2 番目の要素だけ
  scheme = "rk4"
/
```

```text
&RUN
 NX=400        ,
 STEPS=1000       ,
 DT=  2.49999994E-03,
 WIND=  0.00000000    ,  1.50000000    ,  0.00000000    ,
 SCHEME="rk4                 ",
 /
```

`namelist` は、変数の名前をファイルの中の名前としてそのまま使う入出力です。読む側は `read` の 1 行で、ファイルにない項目は元の値のまま残ります。`write` した出力は同じ形式なので、保存しておけば同じ条件で計算し直せます。数値計算のコードに付いてくる `.nml` ファイルの多くがこれです。

名前を間違えると、`iomsg` に `Cannot match namelist object name schema` と入ります。ただし、上の例で `scheme` を `schema` と書き間違えると、出るのは `Bad data for namelist object wind` です。配列の続きの値だと思って読もうとするためで、名前の出た項目の次の行も確かめます。

## 一歩進んだ記法

### 固定形式の古いコードを呼ぶ

> 数十年前の `.f` ファイルを書き換えずに、型の検査を付けて今のプログラムから使う。

次の `clip.f` は、上限を超えた値を切りそろえる FORTRAN 77 風のコードです。新しく書く形ではありませんが、研究室や数値計算ライブラリには今も残っています。

```f77
C     上限を超えた値を切り、個数と超過分の合計を COMMON に残す
      SUBROUTINE CLIP(N, X, XMAX)
      DIMENSION X(N)
      COMMON /CSTAT/ NCLIP, OVER
      NCLIP = 0
      OVER = 0.0
      DO 20 I = 1, N
         IF (X(I) .LE. XMAX) GOTO 20
         NCLIP = NCLIP + 1
         OVER = OVER
     &        + X(I) - XMAX
         X(I) = XMAX
   20 CONTINUE
      RETURN
      END
```

1 行を紙のカード 1 枚に打っていた頃の形で、桁の位置に意味があります。1 桁目の `C` はコメント、1〜5 桁目はラベル（`GOTO` などの行き先の番号）、7〜72 桁目が本文で、6 桁目に文字があれば前の行の続きです。73 桁目から先は捨てられます。型の宣言がない変数は、名前が I〜N で始まれば整数、ほかは単精度の実数です。`COMMON` は、手続きの間で共有するメモリの区画です。

```f90
program main
  implicit none
  interface
    subroutine clip(n, x, xmax)          ! 引数の型を書き写す
      integer, intent(in) :: n
      real, intent(inout) :: x(n)
      real, intent(in) :: xmax
    end subroutine clip
  end interface
  integer :: nclip
  real :: over, load(5) = [3.0, 12.0, 7.5, 10.5, 9.0]
  common /cstat/ nclip, over             ! 名前ではなく、並び順と型で対応する

  call clip(size(load), load, 10.0)
  print '(*(f0.1, 1x))', load            ! 3.0 10.0 7.5 10.0 9.0
  print '(i0, 1x, f0.1)', nclip, over    ! 2 2.5
end program main
```

```sh
gfortran -std=legacy -c clip.f           # 拡張子 .f は固定形式として読まれる
gfortran main.f90 clip.o -o main
```

`interface` を省いてもリンクは通りますが、引数の検査がなくなります。`load` を `real(8)` に変えると、`interface` があれば `Type mismatch in argument 'x' at (1); passed REAL(8) to REAL(4)` でコンパイルが止まります。なければ警告も出ず、`load` は 1 つも切られず、`nclip` は 0 のまま終わりました。

### 式のほうを引数で渡す

> 方程式を解く手順を 1 度だけ書き、解きたい式を呼び出しのたびに差し替える。

```f90
module roots
  use, intrinsic :: iso_fortran_env, only: dp => real64
  implicit none
  abstract interface
    real(dp) function curve(x)                 ! 受け取る関数の形を決める
      import :: dp
      real(dp), intent(in) :: x
    end function curve
  end interface
contains
  real(dp) function bisect(f, lo, hi)          ! f(x) = 0 になる x を挟み込んで探す
    procedure(curve) :: f
    real(dp), value :: lo, hi                  ! value: 書き換えても呼び出し側は変わらない
    do while (hi - lo > 1e-12_dp)
      bisect = (lo + hi) / 2
      if (f(lo) * f(bisect) <= 0) then
        hi = bisect
      else
        lo = bisect
      end if
    end do
  end function bisect
end module roots
```

```f90
program pipe
  use roots
  implicit none
  real(dp) :: re, rough = 1e-4_dp
  integer :: i

  do i = 4, 7                                  ! 管の摩擦係数を、レイノルズ数ごとに求める
    re = 10.0_dp**i
    print '(es8.1, f9.5)', re, bisect(colebrook, 0.001_dp, 0.1_dp)
  end do
contains
  real(dp) function colebrook(f)               ! re と rough は外側の変数を読む
    real(dp), intent(in) :: f
    colebrook = 1 / sqrt(f) + 2 * log10(rough / 3.7_dp + 2.51_dp / (re * sqrt(f)))
  end function colebrook
end program pipe
!  1.0E+04  0.03104
!  1.0E+05  0.01851
!  1.0E+06  0.01344
!  1.0E+07  0.01217
```

`abstract interface` は関数の引数と戻り値の形だけを決めたもので、`procedure(curve) :: f` と書くと、その形の手続きだけを受け取ります。形の合わない関数を渡すとコンパイルエラーになります。

無名関数はありませんが、`contains` の下に書いた内部手続きは、外側の `re` や `rough` を読めます。解く側の `bisect` は、式にどんなパラメーターがあるかを知らずに済みます。gfortran では、内部手続きを渡すと `requires executable stack` というリンク時の警告が出ます。GCC 14 以降なら、`-ftrampoline-impl=heap` を付けると出なくなります。

### coarray で複数のプロセスに分ける

> 通信の手続きを呼ばずに、`u(1)[2]` と書くだけで隣のプロセスの配列を読む。

```f90
program heat
  implicit none
  integer, parameter :: nx = 20
  real :: u(0:nx+1)[*]                    ! [*] を付けると、ほかのイメージから読める
  real :: total
  integer :: me, np, step

  me = this_image()                       ! 自分の番号（1 から）
  np = num_images()
  u = merge(100.0, 0.0, me == 1)          ! 長い棒の左端の区間だけが熱い
  do step = 1, 500
    sync all                              ! 全員がここへ来るまで待つ
    if (me > 1)  u(0) = u(nx)[me-1]       ! 左隣の右端
    if (me < np) u(nx+1) = u(1)[me+1]     ! 右隣の左端
    sync all
    if (me == 1)  u(0) = u(1)             ! 棒の両端からは熱が逃げない
    if (me == np) u(nx+1) = u(nx)
    u(1:nx) = u(1:nx) + 0.4 * (u(0:nx-1) - 2 * u(1:nx) + u(2:nx+1))
  end do

  print '(a, i0, 2f7.2)', "image ", me, u(1), u(nx)
  total = sum(u(1:nx))
  call co_sum(total)                      ! 全イメージの合計を取る
  if (me == 1) print '(a, f0.1)', "合計 ", total
end program heat
```

Ubuntu では、OpenCoarrays の `caf`（コンパイル）と `cafrun`（起動）を使います。

```sh
sudo apt install libcoarrays-openmpi-dev libopenmpi-dev
caf -O2 heat.f90 -o heat
cafrun -np 4 ./heat
```

```text
image 3  15.15   2.41
image 4   2.14   0.27
image 1  68.24  48.59
合計 2000.0
image 2  46.86  16.34
```

同じプログラムが 4 つ起動し、それぞれが自分の `u` を持ちます。この 1 つ 1 つを「イメージ」と呼びます。表示の順番は実行のたびに変わります。`[ ]` のない `u` は自分の配列、`u(1)[me+1]` は右隣のイメージの配列です。別の計算機にいる相手でも書き方は変わりません。熱の合計は最初の 2000 のまま保たれます。

`sync all` を忘れてもエラーにはならず、隣の古い値や計算途中の値を読みます。2 か所とも消して実行すると、合計は 2000 にならず、512.6 や 1602.6 になりました。値は実行によって変わります。何も付けずに `gfortran heat.f90` とすると、`Coarrays disabled at (1), use '-fcoarray=' to enable` と出ます。GCC 16 からは、1 台の中で動かす用の `caf_shmem` ライブラリも付属し、`-fcoarray=lib` と `-lcaf_shmem` を付けて使います。1 台のコアを使うだけなら、OpenMP のほうが少ない変更で済みます。

## 小さな実装例

### 二重スリットを通る波を画像にする

> 差分の式を配列のまま書いて全コアで計算し、画像まで標準の機能だけで書き出す。

すき間が 2 つある壁に水面の波を当て、干渉の様子を画像にするプログラムです。`slit.f90` として保存します。

```f90
program slit
  implicit none
  integer, parameter :: nx = 300, ny = 400, steps = 650
  real, allocatable, dimension(:,:) :: h, old, new, tmp
  logical :: wall(nx, ny) = .false.
  integer :: j, step, u

  allocate(h(0:nx+1, 0:ny+1), source=0.0)         ! 水面の高さ。周囲に 1 マスの縁
  allocate(old, new, source=h)
  wall(100:102, :) = .true.                       ! 壁を立て、すき間を 2 つ開ける
  wall(100:102, 171:178) = .false.
  wall(100:102, 223:230) = .false.

  do step = 1, steps
    h(1, :) = sin(0.25 * step)                    ! 左端を揺らして波を送る
    !$omp parallel do
    do j = 1, ny
      new(1:nx, j) = h(1:nx, j) - old(1:nx, j) + 0.25 * (h(0:nx-1, j) &
        + h(2:nx+1, j) + h(1:nx, j-1) + h(1:nx, j+1))
      where (wall(:, j)) new(1:nx, j) = 0         ! 壁の中は揺れない
    end do
    call move_alloc(old, tmp)                     ! 3 枚の役割を入れ替える
    call move_alloc(h, old)
    call move_alloc(new, h)
    call move_alloc(tmp, new)
  end do

  open(newunit=u, file="slit.pgm", access="stream", status="replace")
  write(u) "P5 300 400 255 "                      ! 形式、幅、高さ、最大値
  write(u) achar(nint(127 + 127 * max(-1.0, min(1.0, 2 * h(1:nx, 1:ny)))))
  close(u)
  do j = 201, 393, 16                             ! 右側の波の強さを、中央から下へ調べる
    print '(i4, 1x, a)', j, repeat("#", nint(50 * maxval(abs(h(240:270, j)))))
  end do
end program slit
```

```sh
gfortran -O2 -fopenmp slit.f90 -o slit && ./slit
```

```text
 201 ######################
 217 ######
 233 ###################
 249 #################
 265 ########
 281 #################
 297 ###############
 313 #######
 329 ##########
 345 #######
 361 ######
 377 ######
 393 ###
```

`#` の長さが、波の強め合う場所と打ち消し合う場所を表しています。`slit.pgm` は GIMP や ImageMagick で開ける白黒画像で、しま模様が見えます。

1 マスの更新式は、横の並びを部分配列で書いた 1 文です。列（`j`）ごとの計算は互いに独立なので、OpenMP の 1 行で分担できます。`move_alloc` は確保済みのメモリを別の変数へ引き渡す命令で、12 万個の値をコピーせずに「今」「1 つ前」「次」を入れ替えます。引き渡したほうの変数は、未確保の状態に戻ります。

2 次元配列は 1 つ目の添字が隣どうしに並ぶので、`h(x, y)` をそのまま書き出すと、横 300、縦 400 の画像になります。

### タンパク質の結合を座標から探す

> 桁の位置で項目が決まるデータを、区切り文字を探さずに書式 1 行で構造体に読み込む。

タンパク質の立体構造を収めた PDB ファイルから、硫黄原子どうしが近い組（ジスルフィド結合）を探すプログラムです。`ssbond.f90` として保存します。

```f90
program ssbond
  implicit none
  type :: atom
    character(len=4) :: name
    character(len=3) :: residue
    character(len=1) :: chain
    integer :: number
    real :: pos(3)
  end type atom
  character(len=*), parameter :: layout = '(12x, a4, 1x, a3, 1x, a1, i4, 4x, 3f8.3)'
  type(atom), allocatable :: s(:)
  type(atom) :: a
  character(len=80) :: line
  integer :: ios, i, j
  real :: d

  allocate(s(0))
  do
    read(*, '(a)', iostat=ios) line
    if (ios /= 0) exit
    if (line(1:6) /= "ATOM") cycle
    read(line, layout) a                          ! 構造体の全項目に順に入る
    if (a%residue == "CYS" .and. a%name == " SG") s = [s, a]
  end do

  do i = 1, size(s)
    do j = i + 1, size(s)
      d = norm2(s(i)%pos - s(j)%pos)
      if (d < 2.5) print '(2(a, i0), f6.2, a)', "CYS ", s(i)%number, &
        " - CYS ", s(j)%number, d, " Å"
    end do
  end do
end program ssbond
```

植物の種のタンパク質クランビン（1CRN）で試します。

```sh
curl -O https://files.rcsb.org/download/1CRN.pdb
gfortran ssbond.f90 -o ssbond && ./ssbond < 1CRN.pdb
```

```text
CYS 3 - CYS 40  2.00 Å
CYS 4 - CYS 32  2.03 Å
CYS 16 - CYS 26  2.05 Å
```

PDB 形式は「31〜38 桁目が x 座標」のように桁で決まっていて、隣の項目との間に空白があるとは限りません。`-10.500-123.456` と詰まった行は、空白で区切る読み方だと 1 つの項目になります。書式の `3f8.3` は「8 桁ずつ 3 つの実数」、`4x` は「4 桁読み飛ばす」という意味で、仕様書の表をそのまま写せます。構造体を 1 つ渡すと、書式の項目が宣言の順に中へ入ります。構造データの保管庫 PDB の標準形式は、いまは mmCIF です。桁で区切る PDB 形式は更新が止まっていますが、小さな構造なら今も配られています。

`f8.3` で読むとき、値に小数点がなければ右から 3 桁が小数とみなされます。`"   12345"` は `12.345` です。桁を節約するために小数点を省いたデータを読むための決まりです。

## ライブラリと組み合わせる

### LAPACK で建物の揺れ方を求める

> 固有値の計算を数値計算ライブラリに任せ、揺れやすい周波数と揺れの形を出す。

LAPACK は、連立方程式や固有値を解く Fortran のライブラリです。NumPy や R も内部で使っています。Ubuntu では次のように入れます。

```sh
sudo apt install liblapack-dev
gfortran building.f90 -o building -llapack -lblas
```

3 階建ての建物を「重さと柱のばね」とみなし、揺れ方を調べます。

```f90
program building
  implicit none
  external :: dsyev                              ! LAPACK の手続き
  integer, parameter :: dp = kind(1d0), n = 3
  real(dp) :: a(n, n) = 0, w(n), best(1)
  real(dp), allocatable :: work(:)
  integer :: info, i

  do i = 1, n                                    ! 柱の硬さ ÷ 各階の重さ
    a(i, i) = merge(900, 1800, i == n)
    if (i > 1) a(i-1, i) = -900                  ! 対称なので、上半分だけ入れる
  end do

  call dsyev("V", "U", n, a, n, w, best, -1, info)      ! -1: 作業領域の大きさを聞く
  allocate(work(int(best(1))))
  call dsyev("V", "U", n, a, n, w, work, size(work), info)
  if (info /= 0) error stop "固有値を求められませんでした"

  do i = 1, n                                    ! a は揺れの形で上書きされている
    print '(f5.2, a, 3f6.2)', sqrt(w(i)) / (2 * acos(-1.0_dp)), " Hz ", a(:, i) / a(n, i)
  end do
end program building
!  2.12 Hz   0.45  0.80  1.00
!  5.95 Hz  -1.25 -0.55  1.00
!  8.60 Hz   1.80 -2.25  1.00
```

右の 3 つの数は、1〜3 階の揺れの大きさです。2.12 Hz では全体が同じ向きに、8.60 Hz では階ごとに逆向きに揺れます。手続きの名前は、`d`（倍精度）、`sy`（対称行列）、`ev`（固有値）をつないだものです。行列が一般の形なら `dgeev`、単精度なら `ssyev` になります。作業用の配列は呼ぶ側が用意する決まりで、大きさに `-1` を渡すと、必要な要素数だけが返ります。

コミュニティが作る標準ライブラリ stdlib は、この手順を 1 つの手続きに包んでいます。fpm のプロジェクトなら、`fpm.toml` の `[dependencies]` に `stdlib = "*"` と書くと使えます。

```f90
program building
  use stdlib_kinds, only: dp
  use stdlib_linalg, only: eigh, diag
  implicit none
  real(dp) :: a(3, 3), w(3), modes(3, 3), off(2) = -1
  integer :: i

  a = 900 * (diag([2.0_dp, 2.0_dp, 1.0_dp]) + diag(off, k=1) + diag(off, k=-1))
  call eigh(a, w, vectors=modes)                 ! a は元のまま残る
  w = sqrt(w) / (2 * acos(-1.0_dp))
  print '(f5.2, a, 3f6.2)', (w(i), " Hz ", modes(:, i) / modes(3, i), i = 1, 3)
end program building
```

精度は配列の型から選ばれるので、`d` や `s` を使い分ける必要がありません。型の検査も効きます。LAPACK を直接呼ぶほうは、`external` と書いただけでは引数の型を調べられません。`a` だけを単精度にしてもコンパイルは通り、試した実行ではエラーにならずに `NaN` が並びました。

### Python の遅いループを f2py で置き換える

> 前の結果を次に使う計算だけを Fortran で書き、NumPy の関数のように呼ぶ。

[NumPy](/entries/numpy/) に付属する f2py は、Fortran のソースから Python の拡張モジュールを作ります。gfortran のほかに、次のパッケージを使います。

```sh
pip install numpy meson ninja charset-normalizer
python -m numpy.f2py -c smooth.f90 -m smooth
```

```f90
subroutine ema(x, alpha, y, n, m)                ! 指数移動平均。1 列が 1 系列
  implicit none
  integer, intent(in) :: n, m
  real(8), intent(in) :: x(n, m), alpha
  real(8), intent(out) :: y(n, m)
  integer :: i, j

  do j = 1, m
    y(1, j) = x(1, j)
    do i = 2, n
      y(i, j) = alpha * x(i, j) + (1 - alpha) * y(i-1, j)
    end do
  end do
end subroutine ema
```

```python
import numpy as np
import smooth

print(smooth.ema.__doc__.splitlines()[0])   # y = ema(x,alpha,[n,m])
x = np.array([[0.0, 5.0], [10.0, 5.0], [10.0, 9.0]])
print(smooth.ema(x, 0.5))
# [[0.  5. ]
#  [5.  5. ]
#  [7.5 7. ]]

big = np.random.default_rng(0).random((500_000, 4))
fast = np.asfortranarray(big)               # 列の順に並べ直した配列
print(np.array_equal(smooth.ema(big, 0.1), smooth.ema(fast, 0.1)))  # True
```

`intent(out)` の引数は戻り値になり、配列の大きさ `n` と `m` は `x` の形から決まるので、省略できます。1 つ前の結果を使う計算は NumPy の配列演算にまとめられず、Python では 50 万回のループになります。手元では、1 行ずつ計算する Python のループが約 950 ms、`ema(big, 0.1)` が約 16 ms でした。

NumPy の配列は既定で行の順に並ぶので、f2py は渡されるたびに Fortran の並びのコピーを作ります。`np.asfortranarray` で並べ直しておくとコピーが省かれ、同じ計算が約 4 ms になりました。日本語のコメントがあるソースは、`charset-normalizer` を入れておかないと `'ascii' codec can't decode byte 0xe6` で変換に失敗します。
