---
intro: PowerShell 7 の基本文法を、手を動かしながら上から順に読めるようにまとめています。コードはそのまま .ps1 ファイルに貼って pwsh で実行できます。
requires: PowerShell 7.6 以降（現在の LTS 版。Windows に標準で入っている Windows PowerShell 5.1 では三項演算子や ?? 演算子、ForEach-Object -Parallel が使えない）
resources:
  - { label: PowerShell ドキュメント（公式・日本語）, url: https://learn.microsoft.com/ja-jp/powershell/ }
  - { label: PowerShell 101（入門）, url: https://learn.microsoft.com/ja-jp/powershell/scripting/learn/ps101/00-introduction }
  - { label: about トピック（言語リファレンス）, url: https://learn.microsoft.com/ja-jp/powershell/module/microsoft.powershell.core/about/about }
  - { label: PowerShell Gallery, url: https://www.powershellgallery.com/ }
---

### はじめの一歩

`hello.ps1` を作って実行します。PowerShell のコマンドは「動詞-名詞」の形をしたコマンドレット（cmdlet）が基本です。

```powershell
Write-Output "Hello, World!"
$name = "PowerShell"
"こんにちは、$name さん"        # 値を書くだけでも出力される
Get-Date -Format "yyyy"          # 2026 など
```

```sh
pwsh ./hello.ps1                 # ファイルを実行
pwsh -c '1 + 2'                  # 1 行だけ実行
pwsh                             # 対話シェルを起動
```

コマンドレット名や変数名は大文字・小文字を区別しません。行末の `;` は不要で、ブロックは `{ }` で囲みます。`#` から行末まで、`<# ... #>` の範囲がコメントです。

### 変数と型

変数は `$` で始めます。型は値から決まりますが、`[int]` のように型を付けて宣言することもできます。

```powershell
$count = 3              # Int32
$price = 1.5            # Double
$title = "Stacklas"     # String
$ok = $true             # Boolean（$true / $false）
$nothing = $null        # 値がない
[int]$port = "8080"     # 型を指定すると変換される

$count.GetType().Name, $price.GetType().Name   # Int32 / Double（1 行ずつ）
7 / 2                   # 3.5
[math]::Floor(7 / 2)    # 3（.NET の静的メソッドは [型]::名前 で呼ぶ）
7 % 2                   # 1
[math]::Pow(2, 10)      # 1024
"42" + 1                # 421（左辺が文字列なら文字列の連結）
1 + "42"                # 43（左辺が数値なら数値の足し算）
$nothing ?? "既定値"    # 既定値
$port + 1               # 8081
```

演算の結果は**左辺の型**に合わせて変換されます。数値として計算したいときは `[int]` などで明示的に変換します。

### 文字列

ダブルクォートの中では変数や `$(式)` が展開され、シングルクォートではそのままです。

```powershell
$lang = "pwsh"
"$lang は $($lang.Length) 文字"        # pwsh は 4 文字
'そのまま $lang'                       # そのまま $lang
"{0:N2}|{1,5}|{2}" -f 3.14159, 42, "ok" # 3.14|   42|ok（-f は書式指定）

$s = "  a,b,c  "
$s.Trim().Split(",") -join "-"         # a-b-c
$lang.ToUpper()                        # PWSH
$lang.Contains("sh"), $lang.StartsWith("pw")   # True / True
$lang -replace "p", "P"                # Pwsh（-replace は正規表現）
$lang.Substring(1, 2)                  # ws
"日本語".Length                        # 3

$text = @"
ヒアストリングでは
$lang も展開されます
"@
$text
```

`-replace`・`-match`・`-split` などの演算子は正規表現を使い、大文字・小文字を区別しません。区別したいときは `-creplace`・`-cmatch` を使います。

### 比較演算子と条件分岐

比較には `==` や `<` ではなく、`-eq`・`-ne`・`-gt`・`-lt`・`-ge`・`-le` を使います（`>` はリダイレクトに使われるため）。

```powershell
$score = 72

if ($score -ge 80) {
    "A"
} elseif ($score -ge 60) {
    "B"                                   # B
} else {
    "C"
}

$score -ge 60 ? "合格" : "不合格"         # 合格（三項演算子）
"Stacklas" -like "stack*"                 # True（ワイルドカード）
"v1.2.3" -match '^v(\d+)'                 # True
$Matches[1]                               # 1（-match のキャプチャ）
1..5 -contains 3                          # True
"abc" -eq "ABC"                           # True（既定は大文字・小文字を区別しない）
"abc" -ceq "ABC"                          # False

switch ("POST") {
    { $_ -in "GET", "HEAD" } { "読み取り" }
    "POST"                   { "作成" }   # 作成
    default                  { "その他" }
}

switch -Regex ("error: disk full") {
    "^warn"  { "警告" }
    "^error" { "エラー" }                 # エラー
}
```

`switch` は一致したブロックをすべて実行します。最初の一致だけでよいときはブロックの中で `break` します。

### ループ

```powershell
foreach ($i in 1..3) {
    Write-Host -NoNewline "$i "            # 1 2 3
}
Write-Host

for ($i = 0; $i -lt 3; $i++) { Write-Host -NoNewline "$i " }  # 0 1 2
Write-Host

$n = 0
while ($n -lt 3) { $n++ }
$n                                          # 3

foreach ($x in 1..6) {
    if ($x % 2) { continue }               # 次の繰り返しへ
    if ($x -gt 4) { break }                # ループを抜ける
    Write-Host -NoNewline "$x "            # 2 4
}
Write-Host

1..3 | ForEach-Object { $_ * 10 }          # 10 / 20 / 30（パイプライン版）
(1..3).ForEach({ $_ * 2 }) -join ","       # 2,4,6
```

`Write-Host` は画面に直接表示するだけで、パイプラインには値を流しません。関数の結果として値を返したいときは、値をそのまま書くか `Write-Output` を使います。

### パイプラインとオブジェクト

PowerShell のパイプラインには、テキストではなく**オブジェクト**が流れます。`Where-Object` で絞り込み、`Sort-Object` で並べ替え、`Select-Object` で必要なプロパティだけを取り出します。

```powershell
$tools = @(
    [pscustomobject]@{ Name = "pwsh";   Stars = 48000; Lang = "C#" }
    [pscustomobject]@{ Name = "pester"; Stars = 3200;  Lang = "PowerShell" }
    [pscustomobject]@{ Name = "vscode"; Stars = 170000; Lang = "TypeScript" }
)

$tools |
    Where-Object Stars -gt 10000 |              # 条件で絞り込む
    Sort-Object Stars -Descending |
    Select-Object Name, Stars |
    Format-Table -AutoSize                      # vscode 170000 / pwsh 48000 の表を表示

$tools | Where-Object { $_.Lang -ne "C#" } | ForEach-Object Name   # pester / vscode
($tools | Measure-Object Stars -Sum -Maximum).Sum                  # 221200
$tools | Group-Object Lang | Select-Object Name, Count             # 言語ごとの件数（C# 1 / PowerShell 1 / TypeScript 1）
$tools | Select-Object Name, @{ Name = "K"; Expression = { $_.Stars / 1000 } } |
    ForEach-Object { "$($_.Name)=$($_.K)" }                        # pwsh=48 / pester=3.2 / vscode=170

Get-ChildItem $PSHOME -File | Get-Member -MemberType Property | Select-Object -First 3 Name  # Attributes / CreationTime / CreationTimeUtc
```

`$_`（または `$PSItem`）は、パイプラインで今処理しているオブジェクトです。どんなプロパティを持つかは `Get-Member` で調べられます。`Format-*` は表示用なので、パイプラインの最後でだけ使います。

### 配列とハッシュテーブル

```powershell
$nums = @(3, 1, 2)                  # 配列
$nums += 5                          # 追加（新しい配列が作られる）
$nums.Count                         # 4
$nums[0], $nums[-1]                 # 3 / 5
($nums | Sort-Object) -join ","     # 1,2,3,5
$nums[1..2] -join ","               # 1,2（範囲で取り出す）
$nums -gt 2                         # 3 / 5（配列に比較演算子を使うと絞り込みになる）

$list = [System.Collections.Generic.List[string]]::new()   # 要素を何度も足すならリスト
$list.Add("a"); $list.Add("b")
$list.Count                         # 2

$user = @{ Name = "Ann"; Age = 20 } # ハッシュテーブル
$user.Email = "ann@example.com"     # 追加
$user["Name"]                       # Ann
$user.ContainsKey("Age")            # True
$user.Remove("Email")
foreach ($key in $user.Keys | Sort-Object) {
    "$key=$($user[$key])"           # Age=20 / Name=Ann
}

$ordered = [ordered]@{ b = 2; a = 1 }   # 順序を保つハッシュテーブル
$ordered.Keys -join ","             # b,a
[pscustomobject]$ordered            # オブジェクトに変換（表示や CSV 出力に向く）
```

`+=` で配列に追加すると毎回コピーが作られます。大量の要素を追加するときは `List[T]` を使うか、ループの出力を `$result = foreach (...) { ... }` のように直接受け取ります。

### 関数とパラメーター

`function` で関数を定義し、`param()` で引数を宣言します。呼び出すときは、コマンドレットと同じく `-名前 値` の形で渡します。

```powershell
function Get-Greeting {
    param(
        [Parameter(Mandatory)]
        [string]$Name,

        [string]$Greeting = "こんにちは"
    )
    "$Greeting、$Name"
}

Get-Greeting -Name "Jeffrey"                   # こんにちは、Jeffrey
Get-Greeting "Ann" -Greeting "やあ"            # やあ、Ann（位置で渡すこともできる）

function Get-Total {
    [CmdletBinding()]                          # -Verbose などの共通パラメーターが使える
    param(
        [Parameter(ValueFromPipeline)]         # パイプラインから受け取る
        [ValidateRange(0, 1000)]               # 値の範囲を検証
        [int]$Value
    )
    begin   { $sum = 0 }
    process { $sum += $Value; Write-Verbose "加算: $Value" }   # 要素ごとに実行
    end     { $sum }
}

1..4 | Get-Total                               # 10
1, 2 | Get-Total -Verbose                      # VERBOSE: 加算: 1 … と表示して 3

function Test-Switch { param([switch]$Force) $Force.IsPresent }
Test-Switch -Force                             # True
```

関数の中で出力したものは**すべて**戻り値になります（`return` は途中で抜けるためのもの）。不要な出力は `$null = ...` や `| Out-Null` で捨てます。関数名は `Get-`・`Set-`・`New-` など承認された動詞（`Get-Verb` で一覧）を使うのが慣習です。

### エラー処理

PowerShell のエラーには、処理を止める「終了エラー」と、表示して続行する「非終了エラー」があります。`try` / `catch` で捕まえられるのは終了エラーなので、コマンドレットには `-ErrorAction Stop` を付けます。

```powershell
function ConvertTo-Port {
    param([string]$Text)
    $port = 0
    if (-not [int]::TryParse($Text, [ref]$port)) {
        throw "数値ではありません: $Text"
    }
    if ($port -lt 1 -or $port -gt 65535) {
        throw [System.ArgumentOutOfRangeException]::new("Text", "範囲外のポート番号: $port")
    }
    $port
}

foreach ($input_ in "8080", "http", "70000") {
    try {
        ConvertTo-Port $input_                       # 8080
    } catch [System.ArgumentOutOfRangeException] {
        "範囲エラー"                                 # 範囲エラー
    } catch {
        "エラー: $($_.Exception.Message)"            # エラー: 数値ではありません: http
    } finally {
        Write-Host "-- $input_ を処理しました"
    }
}

try {
    Get-Item "/no/such/file" -ErrorAction Stop       # 非終了エラーを終了エラーにする
} catch {
    "見つかりません: $($_.Exception.GetType().Name)" # 見つかりません: ItemNotFoundException
}

$ErrorActionPreference = "Stop"                      # スクリプト全体で既定を変える
```

`$_` は `catch` の中では捕まえたエラー（ErrorRecord）を表します。スクリプトの先頭で `$ErrorActionPreference = 'Stop'` と `Set-StrictMode -Version Latest` を書くと、Bash の `set -eu` に近い安全な動きになります。

### ファイル・JSON・CSV

オブジェクトのまま JSON や CSV に変換できるのが PowerShell の強みです。

```powershell
$dir = Join-Path ([System.IO.Path]::GetTempPath()) "pwsh-demo"
New-Item -ItemType Directory -Path $dir -Force | Out-Null
$path = Join-Path $dir "tools.json"

@{ tools = @("pwsh", "pester"); stars = 5 } | ConvertTo-Json | Set-Content $path
$data = Get-Content $path -Raw | ConvertFrom-Json
$data.tools[0]                                   # pwsh

$csv = Join-Path $dir "users.csv"
@(
    [pscustomobject]@{ Name = "Ann"; Age = 30 }
    [pscustomobject]@{ Name = "Bob"; Age = 25 }
) | Export-Csv $csv
Import-Csv $csv | Sort-Object { [int]$_.Age } | ForEach-Object Name   # Bob / Ann

"1行目", "ERROR 2行目" | Set-Content (Join-Path $dir "app.log")
Get-Content (Join-Path $dir "app.log") | Select-String "ERROR" | ForEach-Object Line  # ERROR 2行目
Get-ChildItem $dir -Filter *.csv | Select-Object -ExpandProperty Name   # users.csv
Test-Path $path                                  # True
Remove-Item $dir -Recurse
```

`Get-Content` はファイルを 1 行ずつの配列として読み、`-Raw` を付けると 1 つの文字列で読みます。PowerShell 7 の既定の文字コードは BOM なしの UTF-8 です。

### クラスと列挙型

PowerShell 5 以降では `class` と `enum` を定義できます。

```powershell
enum Status { Active; Archived }

class Counter {
    [int]$Value

    Counter() { $this.Value = 0 }
    Counter([int]$start) { $this.Value = $start }   # コンストラクタのオーバーロード

    [Counter] Increment([int]$step) {
        $this.Value += $step
        return $this                                # メソッドでは return が必須
    }

    [string] ToString() { return "Counter($($this.Value))" }
}

$c = [Counter]::new(1)
$c.Increment(2).Increment(3).ToString()             # Counter(6)

class Tool {
    [string]$Name
    [Status]$Status = [Status]::Active
    Tool([string]$name) { $this.Name = $name }
}

class Library : Tool {                              # 継承
    Library([string]$name) : base($name) {}
    [string] Describe() { return "$($this.Name) ($($this.Status))" }
}

[Library]::new("Pester").Describe()                 # Pester (Active)
[Status]"Archived" -eq [Status]::Archived           # True（文字列から変換）
```

ちょっとしたデータの入れ物なら、クラスを定義せずに `[pscustomobject]@{ ... }` で十分なことも多いです。

### スクリプトとモジュール

スクリプトの先頭に `param()` を書くと、コマンドラインから引数を受け取れます。関数をまとめて再利用するときは `.psm1` ファイルのモジュールにします。

```powershell
# Greet.ps1
param(
    [Parameter(Mandatory)][string]$Name,
    [int]$Count = 1
)
1..$Count | ForEach-Object { "Hello, $Name" }
```

```sh
pwsh ./Greet.ps1 -Name Ann -Count 2
# Hello, Ann
# Hello, Ann
```

```powershell
# MyTools/MyTools.psm1
function Get-Square {
    param([int]$N)
    $N * $N
}
function helper { }                        # 公開しない関数
Export-ModuleMember -Function Get-Square   # 公開する関数を指定
```

```powershell
Import-Module ./MyTools/MyTools.psm1
Get-Square -N 7                            # 49
Get-Command -Module MyTools                # Get-Square だけが見える
```

配布するモジュールには `New-ModuleManifest` でマニフェスト（`.psd1`）を作り、バージョンや依存関係を書きます。モジュールを `$env:PSModulePath` のフォルダーに置くと、`Import-Module` なしでも自動で読み込まれます。

### 並列処理とジョブ

PowerShell 7 の `ForEach-Object -Parallel` は、要素ごとの処理を別スレッドで並列に実行します。

```powershell
$results = 1..5 | ForEach-Object -Parallel {
    Start-Sleep -Milliseconds (100 * (6 - $_))
    "item $_ on thread $([System.Threading.Thread]::CurrentThread.ManagedThreadId)"
} -ThrottleLimit 5
$results.Count                                      # 5

$prefix = "id"
1..3 | ForEach-Object -Parallel { "$($using:prefix)-$_" } | Sort-Object   # id-1 / id-2 / id-3

$job = Start-ThreadJob { Start-Sleep 1; "ジョブ完了" }   # バックグラウンドジョブ
"待っている間に別の処理"
Receive-Job $job -Wait -AutoRemoveJob               # ジョブ完了
```

並列ブロックの中から外側の変数を参照するときは `$using:変数名` と書きます。

### よく使うコマンドレット

```powershell
Get-Date "2026-04-01 09:30" -Format "yyyy年MM月dd日 HH:mm"   # 2026年04月01日 09:30
(Get-Date "2026-04-01").AddDays(1).ToString("MM/dd")        # 04/02
Get-Process | Sort-Object CPU -Descending | Select-Object -First 3 Name, Id
Get-ChildItem -Recurse -Filter *.log | Measure-Object Length -Sum
Select-String -Path *.ps1 -Pattern "TODO"                    # grep に相当
Invoke-RestMethod https://api.github.com/repos/PowerShell/PowerShell |
    Select-Object full_name, stargazers_count               # JSON を自動でオブジェクトに
$env:PATH -split [IO.Path]::PathSeparator | Select-Object -First 2  # 環境変数
[guid]::NewGuid().ToString().Length                         # 36
Get-Random -Minimum 1 -Maximum 7                            # 1〜6 の乱数
Start-Process notepad                                        # アプリを起動（Windows）
```

`Invoke-RestMethod` は JSON の応答を自動でオブジェクトに変換するので、そのままパイプラインで加工できます。エイリアス（`ls`・`cat`・`%`・`?` など）は対話シェルでは便利ですが、スクリプトでは正式なコマンドレット名を書くのが推奨です。

### 練習問題

文章中の単語の出現回数を数え、多い順（同数なら単語の辞書順）に上位 3 件を `Word` と `Count` のプロパティを持つオブジェクトで返す関数 `Get-TopWord` を書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```powershell
function Get-TopWord {
    param(
        [Parameter(Mandatory)][string]$Text,
        [int]$Top = 3
    )
    [regex]::Matches($Text.ToLower(), "[a-z']+") |
        Group-Object Value |                       # 単語ごとにまとめる
        Sort-Object @{ Expression = "Count"; Descending = $true }, Name |
        Select-Object -First $Top @{ Name = "Word"; Expression = { $_.Name } }, Count
}

Get-TopWord "The cat and the hat. The END and the start"
# Word Count
# ---- -----
# the      4
# and      2
# cat      1
```

`Group-Object` は同じ値をまとめて、`Name`（値）と `Count`（個数）を持つオブジェクトを返します。`Sort-Object` にハッシュテーブルを渡すと、キーごとに昇順・降順を変えた複数キーの並べ替えができます。`Select-Object` の計算プロパティ `@{ Name = ...; Expression = ... }` でプロパティ名を付け替えています。

</details>
