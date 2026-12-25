---
can:
  - { text: 消す・書き換えるコマンドに「実行前の確認だけ」の動きを付けて、安全に配れる, see: 自作の関数に -WhatIf を付ける }
  - { text: 複数のサーバーで同じ処理を動かし、結果をサーバー名付きの 1 つの表で受け取れる, see: SSH の先でスクリプトブロックを動かす }
  - { text: 証明書の期限切れのような点検を、追加のツールなしで何十台分も並べて進められる, see: 証明書の期限をまとめて調べる }
  - { text: ログや CSV から、HTML の報告書や集計表付きの Excel ファイルを作れる, see: バッチのログを HTML の報告書にする }
  - { text: Web API の JSON を、数値や日付のまま並べ替えて集計できる, see: Invoke-RestMethod で API を集計 }
checked: PowerShell 7.7.0（Linux）で実行。Pester 6.2.0、ImportExcel 7.8.10、PSScriptAnalyzer 1.25.0。PowerShell Gallery につながらない環境のため、Pester は NuGet、残りの 2 つは公式リポジトリから入れた。Install-PSResource、Windows だけの機能、GitHub Actions 上の動作は確かめていない。Excel ファイルの表示は LibreOffice で確認
---

## この言語ならではの書き方

### ほどける配列と @( )

> 結果が 0 個、1 個、2 個以上で型が変わる動きを読み解き、いつも配列で受け取る。

```powershell
function Find-File($pattern) {
    "app.log", "db.log", "readme.md" | Where-Object { $_ -like $pattern }
}
(Find-File "*.log").GetType().Name       # Object[]
(Find-File "*.md").GetType().Name        # String（1 個だと、配列ではなく中身そのもの）
$null -eq (Find-File "*.csv")            # True

(Find-File "*.md")[0]                    # r（文字列の 1 文字目）
@(Find-File "*.md")[0]                   # readme.md

ConvertTo-Json -Compress @{ files = Find-File "*.md" }     # {"files":"readme.md"}
ConvertTo-Json -Compress @{ files = @(Find-File "*.md") }  # {"files":["readme.md"]}
```

PowerShell の関数は「戻り値を 1 つ返す」のではなく、値を 1 つずつパイプラインへ流します。受け取る側は、流れてきた数を見て、0 個なら `$null`、1 個ならその値、2 個以上なら配列にします。テストでは複数あったファイルが本番では 1 個だった、というときに動きが変わるのはこのためです。

数が決まっていない結果は `@( )` で囲むと、いつも配列になります。逆に、配列を 1 個の値として流したいときは、先頭にカンマを付けます。

```powershell
@(1, 2) | ForEach-Object { "[$_]" }      # [1]
                                         # [2]
, @(1, 2) | ForEach-Object { "[$_]" }    # [1 2]
```

`, $x` は「`$x` だけを要素に持つ配列」です。外側の 1 重だけがほどけて、中の配列が残ります。関数から配列をそのまま返したいときも `return , $list` と書きます。

### @ で引数をまとめて渡す

> 条件によって増える引数や、受け取った引数を、別のコマンドへそのまま渡す。

```powershell
"app", "db" | ForEach-Object { Set-Content "$_.log" "x" }

$options = @{ Path = "."; Filter = "*.log"; File = $true }
if ($env:DEEP) { $options.Recurse = $true }      # 条件に合うときだけ引数を足す
(Get-ChildItem @options).Name                    # app.log
                                                 # db.log

function Copy-Log {
    [CmdletBinding()]
    param([Parameter(Mandatory)][string]$Path, [switch]$Force)
    $null = New-Item -ItemType Directory backup -Force
    Copy-Item @PSBoundParameters -Destination backup    # 呼び出しで指定された引数だけが入っている
}
Copy-Log -Path app.log -Force
(Get-ChildItem backup).Name                      # app.log
```

ハッシュテーブルの変数を `$` ではなく `@` で書くと、キーが引数名、値が引数の値として渡されます（スプラッティング）。`File` のようなスイッチは `$true` で付けます。`$PSBoundParameters` は、呼び出し側が実際に指定した引数だけを持つ変数で、既存のコマンドを包む関数を書くときに使います。

キーの打ち間違いは、実行したときにエラーになります。

```powershell
$options = @{ Path = "app.log"; Destnation = "backup" }
Copy-Item @options
# Copy-Item: A parameter cannot be found that matches parameter name 'Destnation'.
```

配列を `@` で渡すと、名前ではなく順番で割り当てられます。`git @gitArgs` のように、外部コマンドへ引数を並べて渡すときはこちらを使います。

### 1 件ごとに計算する { } の引数

> ループを書かずに、流れてくるファイルごとに違う名前や行き先を渡す。

```powershell
$null = New-Item -ItemType Directory photos -Force
1..3 | ForEach-Object { Set-Content "photos/IMG_$_.jpeg" "x" }

Get-ChildItem photos |
    Rename-Item -NewName { $_.Name -replace '^IMG_(\d+)\.jpeg$', 'trip-0$1.jpg' }
(Get-ChildItem photos).Name -join " "     # trip-01.jpg trip-02.jpg trip-03.jpg
```

`-NewName` は本来、文字列を受け取る引数です。パイプラインから値を受け取れる引数に `{ }` を渡すと、PowerShell が 1 件ごとに中身を実行し、その結果を引数に使います。`$_` には、いま流れてきたファイルが入ります。`Copy-Item -Destination { … }` でも同じ書き方ができます。

`{ }` はスクリプトブロックという値で、変数に入れて `&` で実行できます。中の変数を読むのは、作ったときではなく実行したときです。

```powershell
$checks = foreach ($n in 1..3) { { "check $n" } }
($checks | ForEach-Object { & $_ }) -join ", "        # check 3, check 3, check 3

$checks = foreach ($n in 1..3) { { "check $n" }.GetNewClosure() }
($checks | ForEach-Object { & $_ }) -join ", "        # check 1, check 2, check 3
```

作った時点の値を覚えさせるには `.GetNewClosure()` を付けます。また、`-NewName { … }` の中は 1 件ごとに別のスコープなので、`$i++` と書いても外の `$i` は増えません。連番にするときは `$script:i++` と書きます。

### 列名で埋まるパイプラインの引数

> CSV の見出しと引数名をそろえるだけで、1 行ずつコマンドを呼び出せる。

```powershell
Set-Content users.csv "Name,Team,Limit", "ann,web,5", "bob,db,10"

function New-Account {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory, ValueFromPipelineByPropertyName)][string]$Name,
        [Parameter(ValueFromPipelineByPropertyName)][Alias("Group")][string]$Team = "guest",
        [Parameter(ValueFromPipelineByPropertyName)][int]$Limit = 1
    )
    process { "$Name を $Team に追加（上限 $($Limit * 2)）" }
}

Import-Csv users.csv | New-Account
# ann を web に追加（上限 10）
# bob を db に追加（上限 20）
[pscustomobject]@{ Name = "eve"; Group = "ops" } | New-Account
# eve を ops に追加（上限 2）
```

流れてきたオブジェクトのプロパティ名が引数名（または `Alias`）と同じなら、値が自動で割り当てられます。`Get-ChildItem | Get-FileHash` や `Import-Csv | New-ADUser` が引数なしで動くのも、この仕組みです。CSV の値は文字列ですが、`[int]$Limit` と型を付けてあるので数値に変わってから届きます。

名前の合うプロパティがない値を流すと、次のエラーになります。

```powershell
"dan" | New-Account
# New-Account: The input object cannot be bound to any parameters for the command either because …
```

文字列そのものも受け取りたい引数には、`ValueFromPipeline` を並べて付けます。

### 環境変数も関数もドライブとして扱う

> ファイルと同じ `Get-ChildItem` や `Test-Path` で、環境変数や関数を調べて書き換える。

```powershell
$env:APP_PORT = 8080
$env:APP_MODE = "dev"
Get-ChildItem Env:APP_* | ForEach-Object { "$($_.Name)=$($_.Value)" }
# APP_MODE=dev
# APP_PORT=8080
Test-Path Env:APP_DEBUG                  # False
$env:APP_PORT + 1                        # 80801（環境変数はいつも文字列）
Remove-Item Env:APP_*                    # まとめて消す

function Get-Hello { "hello" }
${function:Get-Hello}                    #  "hello"（関数の中身を読む）
Set-Item Function:Get-Hello { "やあ" }   # 中身を差し替える
Get-Hello                                # やあ

$null = New-Item -ItemType Directory work/logs -Force
$null = New-PSDrive -Name Work -PSProvider FileSystem -Root ./work
Set-Content Work:/logs/a.txt "メモ"
${Work:/logs/a.txt}                      # メモ
```

`Env:`、`Function:`、`Variable:`、`Alias:` は、`C:` と同じ「ドライブ」です。中身を読み書きする部品（プロバイダー）がドライブごとに違うだけで、コマンドレットは共通です。Windows では、レジストリも `HKCU:` や `HKLM:` として同じように扱えます。`$env:APP_MODE` という書き方は、`Env:` ドライブの `APP_MODE` の中身を変数として読む `${ドライブ:パス}` の形で、最後の行のようにファイルにも使えます。

### 結果と混ざらない 6 本の出力

> 警告や進捗を画面に出しながら、変数には結果だけを受け取る。

```powershell
function Invoke-Build {
    [CmdletBinding()] param()
    Write-Verbose "設定を読みました"
    Write-Warning "x は使われていません"
    Write-Error "テストが 2 件失敗"
    [pscustomobject]@{ Output = "app.zip"; Size = 1200 }
}

$result = Invoke-Build 3> warn.log 2> $null    # 警告はファイルへ、エラーは捨てる
$result.Size                                   # 1200
Get-Content warn.log                           # x は使われていません

$all = Invoke-Build -Verbose *>&1              # 全部を 1 本にまとめる
$all | ForEach-Object { $_.GetType().Name }
# VerboseRecord
# WarningRecord
# ErrorRecord
# PSCustomObject
```

出力の行き先は 6 本あります。1 が結果、2 がエラー、3 が警告、4 が詳細（Verbose）、5 がデバッグ、6 が情報（`Write-Host` もここ）です。`3>` のように番号で向きを変えられます。まとめたあとも、それぞれ別の型のオブジェクトなので、`Where-Object { $_ -is [System.Management.Automation.WarningRecord] }` で警告だけを取り出せます。画面に出さずに変数で受けるなら、`-WarningVariable` や `-ErrorVariable` もあります。

外部コマンドの失敗は、エラーの出力とは別扱いです。

```powershell
$ErrorActionPreference = "Stop"
try { sh -c "exit 3"; "続いた: $LASTEXITCODE" } catch { "捕まえた" }     # 続いた: 3

$PSNativeCommandUseErrorActionPreference = $true
try { sh -c "exit 3"; "続いた" } catch { "捕まえた: $_" }
# 捕まえた: Program "sh" ended with non-zero exit code: 3 (0x03).
```

`git` や `npm` を並べるスクリプトでは、2 つ目の設定も先頭に書いておきます（PowerShell 7.4 以降）。

## 一歩進んだ記法

### 自作の関数に -WhatIf を付ける

> 何が消えるかを、消さずに確かめられるコマンドにする。

```powershell
function Remove-OldLog {
    [CmdletBinding(SupportsShouldProcess)]
    param([Parameter(Mandatory)][string]$Path, [int]$Days = 30)

    $limit = (Get-Date).AddDays(-$Days)
    foreach ($file in Get-ChildItem $Path -Filter *.log | Where-Object LastWriteTime -lt $limit) {
        if ($PSCmdlet.ShouldProcess($file.Name, "$Days 日より古いログを削除")) {
            Remove-Item $file
            "消した: $($file.Name)"
        }
    }
}

$null = New-Item -ItemType Directory logs -Force
"old", "new" | ForEach-Object { Set-Content "logs/$_.log" "x" }
(Get-Item logs/old.log).LastWriteTime = (Get-Date).AddDays(-90)

Remove-OldLog logs -WhatIf
# What if: Performing the operation "30 日より古いログを削除" on target "old.log".
Remove-OldLog logs                       # 消した: old.log
```

`SupportsShouldProcess` と書くと、`-WhatIf` と `-Confirm` という引数が自動で増えます。`ShouldProcess` は、普段は `$true` を返します。`-WhatIf` のときは予定を表示して `$false` を返し、`-Confirm` のときは利用者に尋ねます。`-WhatIf` は関数の中のコマンドレットにも伝わるので、囲み忘れた `Set-Content` や `Remove-Item` も止まります。

伝わらない相手もあります。

```powershell
function Clear-Work {
    [CmdletBinding(SupportsShouldProcess)] param()
    Set-Content a.txt "空"
    [System.IO.File]::WriteAllText("$PWD/b.txt", "空")
}
Clear-Work -WhatIf
# What if: Performing the operation "Set Content" on target "Path: …/a.txt".
Test-Path a.txt, b.txt                   # False
                                         # True（書き込まれてしまった）
```

.NET のメソッドと `git` などの外部コマンドは `-WhatIf` を知りません。これらは必ず `ShouldProcess` の `if` で囲みます。

### 属性で引数を検査し、補完も出す

> `if` で確かめる代わりに宣言を書き、間違った値を実行前に止める。

```powershell
function Publish-App {
    param(
        [Parameter(Mandatory)][ValidateSet("staging", "production")][string]$Env,

        [ValidatePattern("^\d+\.\d+\.\d+$", ErrorMessage = "'{0}' は 1.2.3 の形で書いてください")]
        [string]$Version = "1.0.0",

        [ArgumentCompleter({
            param($command, $parameter, $word)
            Get-ChildItem releases -Name | Where-Object { $_ -like "$word*" }
        })][string]$Package
    )
    "$Env に $Version を公開"
}

Publish-App production 1.4.0             # production に 1.4.0 を公開
Publish-App staging v1.4
# Publish-App: Cannot validate argument on parameter 'Version'. 'v1.4' は 1.2.3 の形で書いてください
Publish-App prod
# Publish-App: Cannot validate argument on parameter 'Env'.
#   The argument "prod" does not belong to the set …
```

`[ ]` で書く属性は、値が入る前に働きます。検査に落ちると、関数の本体は 1 行も動きません。`ValidateSet` に書いた値は、`-Env ` のあとで Tab を押すと候補に出ます。候補が毎回変わるなら `ArgumentCompleter` に `{ }` を渡し、その場のファイルやサーバーの一覧から作ります。こちらは候補を出すだけで、ほかの値も受け付けます。

検査は普通の変数にも付けられて、あとからの代入でも働きます。

```powershell
[ValidateRange(1, 65535)][int]$port = 8080
$port = 70000
# The variable cannot be validated because the value 70000 is not a valid value
#   for the port variable.
$port                                    # 8080
```

### 途中で止まるパイプラインと clean

> 必要な件数がそろったら上流の処理も止め、接続は必ず閉じる。

`clean` ブロックは PowerShell 7.3 からの機能です。

```powershell
function Read-Page {
    [CmdletBinding()]
    param([Parameter(ValueFromPipeline)][int]$Page)
    begin   { Write-Host "接続を開く" }
    process { Write-Host "GET ?page=$Page"; 1..3 | ForEach-Object { "$Page-$_" } }
    end     { Write-Host "全部読んだ" }
    clean   { Write-Host "接続を閉じる" }
}

1..100 | Read-Page | Select-Object -First 4
# 接続を開く
# GET ?page=1
# 1-1
# 1-2
# 1-3
# GET ?page=2
# 2-1
# 接続を閉じる
```

値は 1 つずつ下流へ流れます。`Select-Object -First 4` は 4 個目を受け取ると、パイプライン全体を止めます。3 ページ目以降は読まず、`end` も動きません。後片付けを `end` に書くと、このときや、下流で例外が起きたときに飛ばされます。`clean` は、どの終わり方でも最後に動きます。

全部そろうまで待つコマンドを挟むと、途中で止める効果はなくなります。`Sort-Object` や `Group-Object` のほか、パイプラインをかっこで囲んだときと、`foreach` 文に渡したときも同じです。

```powershell
foreach ($row in 1..3 | Read-Page) { $row; break }
# 接続を開く
# GET ?page=1
# GET ?page=2
# GET ?page=3
# 全部読んだ
# 接続を閉じる
# 1-1
```

### SSH の先でスクリプトブロックを動かす

> 手元で書いた `{ }` を何台ものサーバーで実行し、オブジェクトのまま受け取る。

接続先にも PowerShell 7 を入れ、`sshd_config` に `Subsystem powershell /usr/bin/pwsh -sshs` を足しておきます。

```powershell
$limit = 1
$disks = Invoke-Command -HostName web1, web2 {
    Get-PSDrive / |
        Select-Object @{ n = "UsedGB"; e = { [math]::Round($_.Used / 1GB) } } |
        Where-Object UsedGB -ge $using:limit      # $using: で手元の変数を送る
}
$disks | Sort-Object PSComputerName | Format-Table PSComputerName, UsedGB
# PSComputerName UsedGB
# -------------- ------
# web1           237.00
# web2           237.00
```

ブロックの中は相手のサーバーで動き、結果はいったん XML に直されて手元に届きます。どのサーバーの結果かは、自動で付く `PSComputerName` で分かります。手元の変数は相手側にはないので、`$using:` を付けないと `$null` です。

届くのはプロパティの値を写したもので、元のオブジェクトではありません。

```powershell
$process = Invoke-Command -HostName web1 { Get-Process -Id $PID }
$process.PSObject.TypeNames[0]           # Deserialized.System.Diagnostics.Process
$process.ProcessName                     # pwsh
$process.Kill()
# Method invocation failed because [Deserialized.System.Diagnostics.Process]
#   does not contain a method named 'Kill'.
```

止める、書き換えるといった操作は、ブロックの中で済ませます。続けて何度も使う相手には `New-PSSession -HostName web1` で接続を作っておくと、変数も次の `Invoke-Command` まで残ります。Windows どうしで WinRM を使う場合は、`-HostName` の代わりに `-ComputerName` です。

### 遅い部分だけ C# で書く

> スクリプトに C# のソースを埋め込み、その場でコンパイルして呼び出す。

```powershell
Add-Type -TypeDefinition @"
public static class Fnv {
    public static uint Hash(string text) {
        uint h = 2166136261;
        foreach (var b in System.Text.Encoding.UTF8.GetBytes(text)) h = (h ^ b) * 16777619;
        return h;
    }
}
"@

function Get-FnvHash([string]$Text) {
    [uint32]$h = 2166136261
    foreach ($b in [System.Text.Encoding]::UTF8.GetBytes($Text)) {
        $h = ([uint64]($h -bxor $b) * 16777619) % 4294967296      # あふれた分を自分で落とす
    }
    $h
}

[Fnv]::Hash("stacklas"), (Get-FnvHash "stacklas") -join " "       # 2996442609 2996442609

$text = "x" * 200000
(Measure-Command { Get-FnvHash $text }).TotalMilliseconds          # 93.6
(Measure-Command { [Fnv]::Hash($text) }).TotalMilliseconds         # 3.1
```

PowerShell は .NET の上で動いているので、C# で作った型もその場で `[Fnv]` として使えます。1 文字ずつの計算や大きな二重ループのように、パイプラインに向かない処理だけを移します。時間は実行するたびに変わりますが、この例では差が 1 けた以上つきます。C# の `uint` の掛け算はあふれた分を捨てるのに対し、PowerShell は型を広げるので、同じ計算でも `%` が要ります。

同じセッションでは、一度作った型を作り直せません。ソースを直して `Add-Type` をもう一度実行すると、`Cannot add type. The type name 'Fnv' already exists.` になります。直しながら試すときは、`pwsh` を新しく起動します。NuGet などで手に入れた DLL は `Add-Type -Path` で読み込めます。

## 小さな実装例

### 重複したファイルを探して消す

> サイズ、ハッシュの順にふるいにかけて、中身が同じファイルだけを見つける。

フォルダーの中から同じ内容のファイルを探し、`-Remove` を付けると古いものを 1 つ残して消すスクリプトです。`Find-Duplicate.ps1` として保存します。

```powershell
[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory)][string]$Path,
    [switch]$Remove
)

Get-ChildItem $Path -File -Recurse |
    Group-Object Length | Where-Object Count -gt 1 |      # サイズが同じものだけを残す
    ForEach-Object { $_.Group } |
    Get-FileHash |                                        # 残ったファイルだけ、中身を読む
    Group-Object Hash | Where-Object Count -gt 1 |
    ForEach-Object {
        $keep, $extra = $_.Group | Get-Item | Sort-Object LastWriteTime
        foreach ($file in $extra) {
            if ($Remove -and $PSCmdlet.ShouldProcess($file.Name, "重複ファイルを削除")) {
                Remove-Item -LiteralPath $file.FullName
            }
            [pscustomobject]@{
                Keep      = $keep.Name
                Duplicate = $file.Name
                KB        = [math]::Round($file.Length / 1KB, 1)
            }
        }
    }
```

```powershell
./Find-Duplicate.ps1 photos
# Keep     Duplicate        KB
# ----     ---------        --
# trip.jpg trip (1).jpg  29.30
# trip.jpg trip-copy.jpg 29.30

(./Find-Duplicate.ps1 photos | Measure-Object KB -Sum).Sum     # 58.6
./Find-Duplicate.ps1 photos -Remove -WhatIf | Out-Null
# What if: Performing the operation "重複ファイルを削除" on target "trip (1).jpg".
# What if: Performing the operation "重複ファイルを削除" on target "trip-copy.jpg".
```

`Group-Object` が返すのは件数だけでなく、`Group` に元のファイルが入ったまとまりです。そのため、数で絞ったあとも `Get-FileHash` や `Get-Item` にそのまま渡せます。`$keep, $extra = …` は、先頭の 1 個と残り全部に分ける代入です。ファイル名を文字列として切り出す箇所がないので、空白やかっこを含む名前でも動きます。

`ForEach-Object { $_.Group }` は `ForEach-Object Group` とも書けますが、短い形は `-WhatIf` の対象になります。このスクリプトで使うと、`-WhatIf` のときに値が流れず、何も見つからなかったように見えます。

### 証明書の期限をまとめて調べる

> 何十台ものサーバーに同時に接続し、残り日数の少ない順に並べる。

HTTPS のサーバー証明書を読み、残りの日数と検証の結果を返すスクリプトです。`Get-CertExpiry.ps1` として保存し、`servers.txt` には `example.com` や `example.com:8443` を 1 行ずつ書きます。

```powershell
param(
    [Parameter(Mandatory)][string[]]$Server,
    [int]$TimeoutSec = 5
)

$Server | ForEach-Object -ThrottleLimit 20 -Parallel {
    $name, $port = $_ -split ":"
    $result = [ordered]@{ Server = $_; Days = $null; Expires = $null; Problem = "None" }
    $client = [System.Net.Sockets.TcpClient]::new()
    try {
        if (-not $client.ConnectAsync($name, $port ?? 443).Wait($using:TimeoutSec * 1000)) {
            throw "時間切れ"
        }
        $check = {
            param($source, $certificate, $chain, $errors)
            $result.Problem = "$errors"        # 検証の結果を記録してから、
            $true                              # 期限切れでも証明書は読めるように通す
        }
        $tls = [System.Net.Security.SslStream]::new($client.GetStream(), $false, $check)
        $tls.ReadTimeout = $using:TimeoutSec * 1000    # 握手の途中で黙った相手を打ち切る
        $tls.AuthenticateAsClient($name)
        $result.Expires = $tls.RemoteCertificate.NotAfter.Date
        $result.Days = ($result.Expires - (Get-Date).Date).Days
    } catch {
        $result.Problem = $_.Exception.GetBaseException().Message
    } finally {
        $client.Dispose()
    }
    [pscustomobject]$result
}
```

試験用のサーバーを 4 つ立てて実行した結果です。

```powershell
./Get-CertExpiry.ps1 (Get-Content servers.txt) |
    Sort-Object Days | Format-Table Server, Days, Problem
# Server         Days Problem
# ------         ---- -------
# localhost:8444  -54 RemoteCertificateChainErrors
# localhost:9999      Connection refused
# localhost:8442    9 None
# localhost:8441   66 None
# localhost:8443  280 RemoteCertificateNameMismatch
```

通信は .NET の `TcpClient` と `SslStream` を直接使っています。`SslStream` は検証用の関数を引数に取りますが、PowerShell は `{ }` をその形に変換して渡します。検証を素通りさせるのは、証明書を読むだけでデータを送らないからです。値を送るスクリプトに、この `$check` を流用してはいけません。

`ReadTimeout` は、1 回の読み取りで待つ時間の上限です。少しずつ返してくる相手だと、握手全体は `-TimeoutSec` より長くかかることがあります。

結果はオブジェクトなので、`Where-Object Days -lt 30` で絞り込み、`Export-Csv` や `ConvertTo-Json` につなげます。

### バッチのログを HTML の報告書にする

> 開始と終了の行を組にして所要時間を出し、失敗した行に色を付ける。

夜間バッチのログを読み、所要時間と結果の表を HTML に書き出すスクリプトです。`New-BatchReport.ps1` として保存します。

```powershell
param([Parameter(Mandatory)][string]$LogPath, [string]$OutFile = "report.html")

$running = @{}
$jobs = @(switch -Regex -File $LogPath {
    "^(?<time>\S+ \S+) START (?<name>\S+)" {
        $running[$Matches.name] = [datetime]$Matches.time
    }
    "^(?<time>\S+ \S+) END (?<name>\S+) (?<result>.+)" {
        $start = $running[$Matches.name]
        $running.Remove($Matches.name)
        [pscustomobject]@{
            Job     = $Matches.name
            Start   = $start
            Minutes = [math]::Round(([datetime]$Matches.time - $start).TotalMinutes, 1)
            Result  = $Matches.result
        }
    }
    default { Write-Warning "読めない行: $_" }
})
$jobs += foreach ($name in $running.Keys) {
    [pscustomobject]@{ Job = $name; Start = $running[$name]; Minutes = $null; Result = "終わっていない" }
}

$head = "<title>バッチの結果</title><style>td, th { padding: 4px 12px } .ng { background: #fdd }</style>"
$summary = "<h1>失敗 $(@($jobs | Where-Object Result -ne ok).Count) 件 / 全 $($jobs.Count) 件</h1>"
$jobs | Sort-Object Start |
    ConvertTo-Html -Head $head -PreContent $summary |
    ForEach-Object { $_ -replace '<tr>(?=.*<td>(?!ok<)[^<]*</td></tr>)', '<tr class="ng">' } |
    Set-Content $OutFile
$jobs
```

```text
2026-04-01 02:00:00 START backup
2026-04-01 02:00:01 START report
2026-04-01 02:03:20 END report ok
2026-04-01 02:12:45 END backup ok
2026-04-01 03:00:00 START sync
2026-04-01 03:00:09 END sync error: timeout
2026-04-01 04:00:00 START cleanup
```

```powershell
./New-BatchReport.ps1 batch.log | Format-Table Job, Minutes, Result
# Job     Minutes Result
# ---     ------- ------
# report     3.30 ok
# backup    12.80 ok
# sync       0.10 error: timeout
# cleanup         終わっていない
```

`switch` に `-File` を付けると、ファイルを 1 行ずつ読んで条件と照らします。一致した部分は `$Matches` に入り、`(?<name>…)` と名前を付けたものは `$Matches.name` で読めます。`switch` もほかの文と同じく値を流すので、出てきたオブジェクトがそのまま `$jobs` に集まります。`[datetime]` 同士の引き算は時間の長さになり、日付をまたいでも計算は変わりません。

`ConvertTo-Html` は、オブジェクトの列をそのまま表にします。行ごとの色付けの機能はないので、流れてくる HTML を 1 行ずつ `-replace` で直しています。

## ライブラリと組み合わせる

### Invoke-RestMethod で API を集計

> JSON の応答を数値や日付のまま受け取り、並べ替えて引き算する。

PowerShell に同梱されています。npm のパッケージ検索 API から、`shellcheck` というキーワードの付いたものをすべて取り、ダウンロード数の多い 3 件と、最後の公開からの日数を表示します。

```powershell
$api = "https://registry.npmjs.org/-/v1/search"
$total = 1
$all = for ($from = 0; $from -lt $total; $from += 10) {
    $query = @{ text = "keywords:shellcheck"; size = 10; from = $from }
    $page = Invoke-RestMethod $api -Body $query -MaximumRetryCount 3
    $total = $page.total
    $page.objects
}

"$($all.Count) 件"                       # 29 件（2026 年 12 月の結果）
$all | Sort-Object { $_.downloads.weekly } -Descending |
    Select-Object -First 3 @{ n = "Name"; e = { $_.package.name } },
        @{ n = "Weekly"; e = { $_.downloads.weekly } },
        @{ n = "Days"; e = { ((Get-Date) - $_.package.date).Days } }
# Name               Weekly Days
# ----               ------ ----
# shellcheck          76710  499
# @trunkio/launcher   38568  778
# @kjanat/actionlint  26731   45
```

GET のときの `-Body` は、URL の `?text=…&size=10` に直されます。応答の JSON はオブジェクトになり、日時の形をした文字列は `[datetime]` になるので、日数は引き算で出せます。`Invoke-WebRequest` なら応答の本文を文字列で受け取り、`ConvertFrom-Json` を自分で通します。

応答が配列のときは、1 個の値として流れてきます。

```powershell
$url = "https://rubygems.org/api/v1/versions/sinatra.json"
(Invoke-RestMethod $url | Where-Object number -eq "4.0.0").Count      # 0
((Invoke-RestMethod $url) | Where-Object number -eq "4.0.0").number   # 4.0.0

$body = Invoke-RestMethod https://registry.npmjs.org/no-such-package-xyz `
    -SkipHttpErrorCheck -StatusCodeVariable code
"$code $($body.error)"                   # 404 Not found
```

パイプでつなぐ前に `( )` で囲むと、配列がほどけて 1 件ずつ流れます。404 や 500 は例外になります。失敗の応答も読みたいときは、`-SkipHttpErrorCheck` で例外を止め、状態コードを変数で受け取ります。

### Pester 6 で日付と通信を差し替える

> 「毎月 1 日だけ動きが変わる」処理を、その日を待たずにテストする。

```powershell
Install-PSResource Pester
```

```powershell
# Get-NextVersion.ps1
function Get-NextVersion {
    param([Parameter(Mandatory)][string]$App)
    $latest = Invoke-RestMethod "https://api.example.com/$App/latest"
    [int]$major, [int]$minor, [int]$patch = $latest.tag.TrimStart("v") -split "\."

    if ((Get-Date).Day -eq 1) { "$major.$($minor + 1).0" }     # 毎月 1 日だけ、マイナーを上げる
    else { "$major.$minor.$($patch + 1)" }
}
```

```powershell
# Get-NextVersion.Tests.ps1
BeforeAll { . $PSScriptRoot/Get-NextVersion.ps1 }

Describe "Get-NextVersion" {
    BeforeEach {
        Mock Invoke-RestMethod { [pscustomobject]@{ tag = "v1.9.3" } }
    }

    It "<Today> に出すと <Expected>" -ForEach @(
        @{ Today = "2026-04-01"; Expected = "1.10.0" }
        @{ Today = "2026-04-02"; Expected = "1.9.4" }
    ) {
        Mock Get-Date { [datetime]$Today }

        Get-NextVersion web | Should-Be $Expected
        Should-Invoke Invoke-RestMethod -Exactly 1 -ParameterFilter { $Uri -like "*/web/latest" }
    }
}
```

```powershell
Invoke-Pester ./Get-NextVersion.Tests.ps1 -Output Detailed
# Describing Get-NextVersion
#   [+] 2026-04-01 に出すと 1.10.0 994ms
#   [+] 2026-04-02 に出すと 1.9.4 48ms
```

`Mock` は、テストの間だけ同じ名前のコマンドを `{ }` に置き換えます。`Get-NextVersion` は中でコマンドを名前で呼んでいるだけなので、差し替えのための引数を足す必要がありません。`-ForEach` に渡したハッシュテーブルのキーは、テストの中の変数と `<Today>` の両方になります。

`Should-Be` はハイフンでつないだ 1 つのコマンドです。Pester 5 までの記事では、`Should -Be` と空白を入れた書き方が使われています。6 でも動きますが、新しいテストでは `Should-Be` の仲間にそろえます。

`Mock` の `{ }` の中では、元のコマンドの引数名が変数になります。`$Today` を `$Date` という名前にすると、`Get-Date` の `-Date` 引数（指定なしなので空）とぶつかり、`Cannot convert null to type "System.DateTime".` で失敗します。

### ImportExcel でピボット表を作る

> Excel を入れていないサーバーで、色分けとピボットテーブルの入ったファイルを書き出す。

```powershell
Install-PSResource ImportExcel
```

```powershell
$sales = @(
    [pscustomobject]@{ Store = "東京"; Month = "1月"; Yen = 1200000 }
    [pscustomobject]@{ Store = "東京"; Month = "2月"; Yen = 900000 }
    [pscustomobject]@{ Store = "大阪"; Month = "1月"; Yen = 700000 }
    [pscustomobject]@{ Store = "大阪"; Month = "2月"; Yen = 1500000 }
)
$book = @{
    Path              = "sales.xlsx"
    WorksheetName     = "明細"
    TableName         = "Sales"                 # 絞り込みボタンの付いた表にする
    FreezeTopRow      = $true
    ConditionalText   = New-ConditionalText -Range "C2:C99" -ConditionalType LessThan 1000000
    IncludePivotTable = $true                   # 別のシートに、店 × 月の集計表を作る
    PivotTableName    = "集計"
    PivotRows         = "Store"
    PivotColumns      = "Month"
    PivotData         = @{ Yen = "Sum" }
}
$sales | Export-Excel @book

Import-Excel sales.xlsx -WorksheetName 明細 | Where-Object Yen -lt 1000000 |
    ForEach-Object { "$($_.Store) $($_.Month): $($_.Yen)" }
# 東京 2月: 900000
# 大阪 1月: 700000
```

同梱の `Export-Csv` と使い方は同じで、オブジェクトを流し込みます。CSV では消えてしまう数値と文字列の区別や書式が残り、`Import-Excel` で読み戻すと `Yen` は数値のままです。引数が多いので、ハッシュテーブルにまとめて `@book` で渡しています。

数字だけの文字列は、数値に変えて書き込まれます。

```powershell
[pscustomobject]@{ Zip = "0600000" } | Export-Excel zip.xlsx
(Import-Excel zip.xlsx).Zip              # 600000（先頭の 0 が消えた）
[pscustomobject]@{ Zip = "0600000" } | Export-Excel zip2.xlsx -NoNumberConversion Zip
(Import-Excel zip2.xlsx).Zip             # 0600000
```

郵便番号、電話番号、社員番号の列は `-NoNumberConversion` に並べます。列幅を合わせる `-AutoSize` は、Linux では `libgdiplus` を入れないと働きません。

### PSScriptAnalyzer に自分の規則を足す

> 書き間違いの検査に、チームの約束ごとを PowerShell の関数として加える。

```powershell
Install-PSResource PSScriptAnalyzer
```

次の `Backup.ps1` を調べます。

```powershell
function Load-Setting($Path) {
    $files = gci $Path
    if ($files -eq $null) { return }
    foreach ($file in $files) { Invoke-RestMethod "https://example.com/$($file.Name)" }
}
```

「通信には時間切れの指定を付ける」という規則を `rules/Rules.psm1` に書きます。

```powershell
using namespace System.Management.Automation.Language

function Measure-WebTimeout {
    param([ScriptBlockAst]$ScriptBlockAst)

    $calls = $ScriptBlockAst.FindAll({
        param($node)
        $node -is [CommandAst] -and
            $node.GetCommandName() -in "Invoke-RestMethod", "Invoke-WebRequest"
    }, $false)

    foreach ($call in $calls) {
        $names = ($call.CommandElements |
            Where-Object { $_ -is [CommandParameterAst] }).ParameterName
        if (-not ($names -like "*Timeout*")) {       # 配列に -like を使うと、一致した要素が返る
            [pscustomobject]@{
                RuleName = "TimeoutRequired"; Severity = "Warning"
                Message  = "-TimeoutSec などを付けてください"; Extent = $call.Extent
            }
        }
    }
}
Export-ModuleMember -Function Measure-*
```

```powershell
Invoke-ScriptAnalyzer Backup.ps1 -CustomRulePath ./rules/Rules.psm1 -IncludeDefaultRules |
    Sort-Object Line | Format-Table Line, RuleName
# Line RuleName
# ---- --------
#    1 PSUseApprovedVerbs
#    2 PSAvoidUsingCmdletAliases
#    3 PSPossibleIncorrectComparisonWithNull
#    4 TimeoutRequired
```

PowerShell は、読み込んだソースを木の形（AST）にして、スクリプトから触れるようにしています。`CommandAst` はコマンドの呼び出し 1 つ分です。文字列の検索と違い、コメントの中の `Invoke-RestMethod` や、改行で分けた引数を取り違えません。

3 行目の指摘は、見た目の好みではありません。左側が配列だと `-eq` は「一致する要素を取り出す」働きになり、`$files -eq $null` は真偽値を返しません。`$null -eq $files` と、`$null` を左に書きます。

CI では `Invoke-ScriptAnalyzer . -Recurse -EnableExit` と書くと、指摘の数が終了ステータスになり、1 件でもあれば失敗します。[GitHub Actions](/entries/github-actions/) なら `shell: pwsh` を指定した `run` に書きます。
