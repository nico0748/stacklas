---
intro: Visual Basic（VB.NET）の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは Program.vb 1 ファイルで完結するので、dotnet new console -lang VB で作ったプロジェクトの Program.vb を置き換えて dotnet run で実行できます。Excel などの VBA とは別の言語ですが、文法の多くは共通しています。
requires: .NET 8 SDK 以降（VB の言語仕様は 16.9 以降ほぼ固定。最新の言語バージョンは 17.13）
playground: https://dotnetfiddle.net/
resources:
  - { label: Visual Basic のドキュメント（Microsoft Learn・日本語）, url: https://learn.microsoft.com/ja-jp/dotnet/visual-basic/ }
  - { label: Visual Basic 言語リファレンス, url: https://learn.microsoft.com/ja-jp/dotnet/visual-basic/language-reference/ }
  - { label: .NET API ブラウザー, url: https://learn.microsoft.com/ja-jp/dotnet/api/ }
  - { label: Visual Basic の言語戦略, url: https://learn.microsoft.com/ja-jp/dotnet/fundamentals/languages }
---

### はじめの一歩

プロジェクトを作って実行します。プログラムの入口は `Module` の中の `Sub Main` です。

```sh
dotnet new console -lang VB -o HelloVB   # VB のコンソールアプリを作る
cd HelloVB
dotnet run                               # ビルドして実行
```

```vb
Option Strict On   ' 暗黙の型変換を禁止する（新しく書くコードでは付けておく）

Module Program
    Sub Main()
        Console.WriteLine("Hello, World!")
        Dim name = "VB"
        Console.WriteLine($"こんにちは、{name} さん")
    End Sub
End Module
```

1 行が 1 つの文で、文末の記号は不要です。ブロックは `If ... End If` のように `End 〇〇` で閉じます。大文字・小文字は区別されず、`'` から行末まではコメントです。

### 変数と基本の型

`Dim 名前 As 型` で変数を宣言します。初期値を書けば `As` を省略しても型が推論されます（`Option Infer`）。整数の割り算は `\`、余りは `Mod`、べき乗は `^` です。

```vb
Option Strict On

Module Program
    Sub Main()
        Dim count As Integer = 3       ' 32 ビット整数
        Dim big As Long = 10_000_000_000
        Dim ratio = 1.5                ' Double と推論される
        Dim price As Decimal = 0.1D + 0.2D ' 10 進数（お金の計算向け）
        Dim ok As Boolean = True
        Dim initial As Char = "V"c     ' c を付けると Char
        Dim title = "Stacklas"
        Const Max As Integer = 100

        Console.WriteLine($"{7 / 2} {7 \ 2} {7 Mod 2} {2 ^ 10}") ' 3.5 3 1 1024
        Console.WriteLine(0.1 + 0.2)                          ' 0.30000000000000004
        Console.WriteLine(price)                              ' 0.3
        Console.WriteLine(CInt(3.6))                          ' 4（CInt は四捨五入。偶数丸め）
        Console.WriteLine(CInt(Math.Truncate(3.99)))          ' 3（切り捨て）
        Console.WriteLine(Integer.Parse("42") + 1)            ' 43
        Dim n As Integer
        Console.WriteLine(Integer.TryParse("abc", n))         ' False
        Console.WriteLine($"{count} {big} {ratio} {ok} {initial} {title} {Max}")
        ' 3 10000000000 1.5 True V Stacklas 100
    End Sub
End Module
```

`/` は整数同士でも小数の結果（`Double`）を返します。整数の割り算が欲しいときは `\` を使います。

### 文字列

`$"..."` の中に `{式}` を書くと値を埋め込めます。文字列の連結には `&` を使います（`+` でも連結できますが、数値と混ざると意図しない動きになることがあります）。

```vb
Option Strict On

Module Program
    Sub Main()
        Dim lang = "visual basic"
        Console.WriteLine($"{lang.ToUpper()} は {lang.Length} 文字")  ' VISUAL BASIC は 12 文字
        Console.WriteLine($"{3.14159:F2}|{42,5}|{1234567:N0}")        ' 3.14|   42|1,234,567
        Console.WriteLine("VB" & " " & 16.9)                          ' VB 16.9（& は文字列に変換して連結）

        Console.WriteLine(String.Join("-", {"a", "b", "c"}))          ' a-b-c
        Console.WriteLine("a,b,c".Split(","c).Length)                 ' 3
        Console.WriteLine("  hi  ".Trim() & "!")                      ' hi!
        Console.WriteLine($"{lang.Contains("basic")} {lang.Substring(0, 6)}") ' True visual
        Console.WriteLine("abc" = "ABC".ToLower())                    ' True（= で中身を比較）
        Console.WriteLine(String.Equals("abc", "ABC", StringComparison.OrdinalIgnoreCase)) ' True

        Dim quote = "彼は ""こんにちは"" と言った"                     ' " は 2 つ重ねる
        Console.WriteLine(quote)                                      ' 彼は "こんにちは" と言った

        Dim json = "{
  ""name"": ""Ann""
}"                                                                    ' 文字列はそのまま複数行に書ける
        Console.WriteLine(json)

        Dim sb As New System.Text.StringBuilder()                     ' 繰り返し連結するときは StringBuilder
        For i = 0 To 2
            sb.Append(i).Append(","c)
        Next
        Console.WriteLine(sb.ToString())                              ' 0,1,2,
    End Sub
End Module
```

### 条件分岐

`If ... Then ... ElseIf ... Else ... End If` で分岐します。`Select Case` では、値の範囲（`To`）や比較（`Is`）で分岐できます。比較の `=` と代入の `=` は同じ記号で、文脈で区別されます。

```vb
Option Strict On

Module Program
    Sub Main()
        Dim score = 72
        If score >= 80 Then
            Console.WriteLine("A")
        ElseIf score >= 60 Then
            Console.WriteLine("B")
        Else
            Console.WriteLine("C")
        End If

        Select Case score
            Case Is >= 90
                Console.WriteLine("大")
            Case 50 To 89                 ' 範囲
                Console.WriteLine("中")
            Case Else
                Console.WriteLine("小")
        End Select                        ' 中

        Dim day = "sat"
        Select Case day
            Case "sat", "sun"             ' 複数の値
                Console.WriteLine("週末")
            Case Else
                Console.WriteLine("平日")
        End Select                        ' 週末

        Dim label = If(score >= 60, "合格", "不合格") ' 三項演算子に当たる If()
        Console.WriteLine(label)          ' 合格

        If score > 50 AndAlso score < 100 Then ' AndAlso / OrElse は短絡評価
            Console.WriteLine("範囲内")
        End If
        Console.WriteLine(Not (score = 72)) ' False（等しくないは <>）
    End Sub
End Module
```

条件をつなぐときは、左辺だけで結果が決まれば右辺を評価しない `AndAlso` / `OrElse` を使います。`And` / `Or` は両辺を必ず評価します。

### ループ

回数が決まっているなら `For ... Next`、コレクションなら `For Each`、条件で繰り返すなら `Do While ... Loop` を使います。途中で抜けるには `Exit For` / `Exit Do`、次の周回へ進むには `Continue For` を使います。ループ変数の名前が既存の名前（VB 組み込みの関数 `Input` など）と重なると、新しい変数にならずにエラーになるので、迷ったら `For Each item As String In ...` のように `As` を付けて宣言します。

```vb
Option Strict On

Module Program
    Sub Main()
        For i = 0 To 2                    ' 終端の 2 を含む
            Console.Write($"{i} ")        ' 0 1 2
        Next
        Console.WriteLine()

        For i = 10 To 0 Step -5           ' 増分を指定
            Console.Write($"{i} ")        ' 10 5 0
        Next
        Console.WriteLine()

        For Each fruit In {"apple", "banana"}
            Console.WriteLine(fruit)
        Next

        Dim n = 0
        Do While n < 3
            n += 1
        Loop
        Console.WriteLine(n)              ' 3

        For i = 1 To 10
            If i Mod 2 = 0 Then Continue For ' 偶数は飛ばす
            If i > 7 Then Exit For         ' 7 を超えたら抜ける
            Console.Write($"{i} ")         ' 1 3 5 7
        Next
        Console.WriteLine()
    End Sub
End Module
```

### Sub と Function

値を返さない処理は `Sub`、値を返す処理は `Function` で定義します。引数は既定で値渡し（`ByVal`）で、`ByRef` を付けると呼び出し元の変数を書き換えられます。

```vb
Option Strict On

Module Program
    Function Add(a As Integer, b As Integer) As Integer
        Return a + b
    End Function

    Function Greet(name As String, Optional greeting As String = "こんにちは") As String
        Return $"{greeting}、{name} さん"
    End Function

    Function Sum(ParamArray nums As Integer()) As Integer ' 可変長引数
        Return nums.Sum()
    End Function

    Function DivMod(a As Integer, b As Integer) As (Quotient As Integer, Remainder As Integer)
        Return (a \ b, a Mod b)                ' タプルで複数の値を返す
    End Function

    Sub DoubleIt(ByRef v As Integer)           ' 参照渡し
        v *= 2
    End Sub

    Sub Main()
        Console.WriteLine(Add(1, 2))                      ' 3
        Console.WriteLine(Greet("Ann"))                   ' こんにちは、Ann さん
        Console.WriteLine(Greet("Bob", greeting:="やあ")) ' やあ、Bob さん（名前付き引数は :=）
        Console.WriteLine(Sum(4, 5, 6))                   ' 15

        Dim result = DivMod(17, 5)
        Console.WriteLine($"{result.Quotient} {result.Remainder}") ' 3 2

        Dim x = 10
        DoubleIt(x)
        Console.WriteLine(x)                              ' 20
    End Sub
End Module
```

### 配列とコレクション

配列は `Dim arr(2) As Integer` のように宣言しますが、`(2)` は要素数ではなく「最後の添字」なので、要素は 3 つになります。可変長のリストは `List(Of T)`、キーと値の組は `Dictionary(Of TKey, TValue)` を使います。

```vb
Option Strict On

Module Program
    Sub Main()
        Dim arr(2) As Integer                 ' 添字 0〜2 の 3 要素
        arr(0) = 10                           ' 添字はかっこ（角かっこではない）
        Console.WriteLine(arr.Length)         ' 3

        Dim primes = {2, 3, 5, 7}             ' 配列リテラル
        Array.Reverse(primes)
        Console.WriteLine(String.Join(",", primes)) ' 7,5,3,2

        Dim nums As New List(Of Integer) From {3, 1, 2} ' コレクション初期化子
        nums.Add(5)
        nums.Sort()
        Console.WriteLine($"[{String.Join(", ", nums)}] {nums.Count} {nums(0)}") ' [1, 2, 3, 5] 4 1
        Console.WriteLine($"{nums.Contains(3)} {nums.IndexOf(5)}")              ' True 3

        Dim ages As New Dictionary(Of String, Integer) From {{"Ann", 20}, {"Bob", 30}}
        ages("Cid") = 40                      ' 追加・上書き
        ages.Remove("Bob")
        Dim age As Integer
        If Not ages.TryGetValue("Dan", age) Then
            Console.WriteLine("Dan は未登録")
        End If
        For Each pair In ages
            Console.WriteLine($"{pair.Key}: {pair.Value}") ' Ann: 20 / Cid: 40
        Next

        Dim tags As New HashSet(Of String) From {"vb", "dotnet", "vb"}
        Console.WriteLine(tags.Count)         ' 2
    End Sub
End Module
```

### クラスとプロパティ

`Class` でクラスを定義し、コンストラクターは `Sub New` で書きます。`Property` を 1 行で書くと自動実装プロパティになります。継承は `Inherits`、上書きを許すメソッドには `Overridable` を付けます。

```vb
Option Strict On

Public Class Account
    Public ReadOnly Property Owner As String     ' 読み取り専用プロパティ
    Public Property Balance As Decimal           ' 自動実装プロパティ
    Public Shared Property Count As Integer      ' Shared はクラス全体で共有（static）

    Public Sub New(owner As String)              ' コンストラクター
        Me.Owner = owner                         ' Me は自分自身
        Count += 1
    End Sub

    Public Overridable Sub Deposit(amount As Decimal)
        If amount <= 0 Then Throw New ArgumentException("金額は正の数")
        Balance += amount
    End Sub

    Public Overrides Function ToString() As String
        Return $"{Owner}: {Balance} 円"
    End Function
End Class

Public Class SavingsAccount
    Inherits Account                             ' 継承（基底クラスは 1 つだけ）

    Public Sub New(owner As String)
        MyBase.New(owner)                        ' 基底クラスのコンストラクター
    End Sub

    Public Overrides Sub Deposit(amount As Decimal)
        MyBase.Deposit(amount + 10D)             ' ボーナス付き
    End Sub
End Class

Module Program
    Sub Main()
        Dim acc As New Account("Ann")
        acc.Deposit(500D)
        Console.WriteLine(acc)                   ' Ann: 500 円

        Dim s As Account = New SavingsAccount("Bob")
        s.Deposit(100D)
        Console.WriteLine(s.Balance)             ' 110
        Console.WriteLine(Account.Count)         ' 2

        Dim p As New Account("Cid") With {.Balance = 1000D} ' オブジェクト初期化子
        Console.WriteLine(p)                     ' Cid: 1000 円
    End Sub
End Module
```

### インターフェースと構造体

インターフェースは `Interface` で定義し、実装するメンバーには `Implements インターフェース名.メンバー名` を書きます。値型は `Structure` で定義します。型の判定は `TypeOf ... Is` を使います。

```vb
Option Strict On

Public Interface IShape
    ReadOnly Property Name As String
    Function Area() As Double
End Interface

Public Class Circle
    Implements IShape

    Public Sub New(r As Double)
        Me.R = r
    End Sub

    Public ReadOnly Property R As Double
    Public ReadOnly Property Name As String Implements IShape.Name
        Get
            Return "円"
        End Get
    End Property

    Public Function Area() As Double Implements IShape.Area
        Return Math.PI * R * R
    End Function
End Class

Public Structure Rect                   ' 構造体は値型（代入でコピーされる）
    Implements IShape
    Public W As Double, H As Double

    Public ReadOnly Property Name As String Implements IShape.Name
        Get
            Return "長方形"
        End Get
    End Property

    Public Function Area() As Double Implements IShape.Area
        Return W * H
    End Function
End Structure

Module Program
    Sub Main()
        Dim shapes As New List(Of IShape) From {New Circle(1), New Rect With {.W = 3, .H = 4}}
        For Each s In shapes
            Console.WriteLine($"{s.Name}: {s.Area():F2}") ' 円: 3.14 / 長方形: 12.00
        Next

        Dim first As Object = shapes(0)
        If TypeOf first Is Circle Then
            Dim c = DirectCast(first, Circle)        ' 型を変換して取り出す
            Console.WriteLine($"半径 {c.R}")          ' 半径 1
        End If

        Dim r1 As New Rect With {.W = 1, .H = 1}
        Dim r2 = r1                                  ' 値のコピー
        r2.W = 99
        Console.WriteLine(r1.W)                      ' 1（r1 は変わらない）
    End Sub
End Module
```

### 例外処理

`Try ... Catch ... Finally ... End Try` で例外を受け止めます。`When` で条件を付けて捕まえることもできます。後片付けが必要なオブジェクトは `Using` ブロックで使うと、ブロックを抜けるときに自動で `Dispose` されます。

```vb
Option Strict On

Module Program
    Function ParsePort(text As String) As Integer
        Dim port = Integer.Parse(text)          ' 数値でなければ FormatException
        If port <= 0 OrElse port > 65535 Then
            Throw New ArgumentOutOfRangeException(NameOf(text), $"範囲外: {port}")
        End If
        Return port
    End Function

    Sub Main()
        For Each input As String In {"8080", "http", "70000"} ' As を付けて新しい変数として宣言
            Try
                Console.WriteLine($"ポート {ParsePort(input)}")
            Catch ex As FormatException
                Console.WriteLine($"数値ではありません: {input}")
            Catch ex As ArgumentOutOfRangeException When input.Length > 4 ' 例外フィルター
                Console.WriteLine("範囲外の値です")
            Finally
                Console.WriteLine($"-- {input} を処理")
            End Try
        Next
        ' ポート 8080 / 数値ではありません: http / 範囲外の値です（各行のあとに -- ... を処理）

        Using writer As New IO.StringWriter()  ' Using で後片付けを保証
            writer.Write("自動で Dispose される")
            Console.WriteLine(writer.ToString())
        End Using
    End Sub
End Module
```

### LINQ とラムダ式

`Function(x) x * 2` の形のラムダ式で処理を値として渡せます。LINQ はメソッドをつなげる書き方のほか、`From ... Where ... Select` のクエリ構文でも書けます。

```vb
Option Strict On

Module Program
    Class Tool
        Public Property Name As String
        Public Property Lang As String
        Public Property Stars As Integer
    End Class

    Sub Main()
        Dim nums = {1, 2, 3, 4, 5}
        Console.WriteLine(String.Join(",", nums.Select(Function(n) n * 2)))     ' 2,4,6,8,10
        Console.WriteLine(String.Join(",", nums.Where(Function(n) n Mod 2 = 0))) ' 2,4
        Console.WriteLine($"{nums.Sum()} {nums.Max()} {nums.Average()}")        ' 15 5 3

        Dim tools As New List(Of Tool) From {
            New Tool With {.Name = "nuget", .Lang = "csharp", .Stars = 1500},
            New Tool With {.Name = "roslyn", .Lang = "csharp", .Stars = 20000},
            New Tool With {.Name = "vblang", .Lang = "vb", .Stars = 1800}
        }

        Dim popular = From t In tools                ' クエリ構文
                      Where t.Lang = "csharp"
                      Order By t.Stars Descending
                      Select t.Name
        Console.WriteLine(String.Join(", ", popular)) ' roslyn, nuget

        Dim total = Aggregate t In tools Into Sum(t.Stars) ' VB 独自の集計構文
        Console.WriteLine(total)                     ' 23300

        For Each g In tools.GroupBy(Function(t) t.Lang)
            Console.WriteLine($"{g.Key}: {g.Count()}") ' csharp: 2 / vb: 1
        Next

        Dim twice As Func(Of Integer, Integer) = Function(x) x * 2
        Dim log As Action(Of String) = Sub(msg) Console.WriteLine($"[log] {msg}")
        log(twice(21).ToString())                    ' [log] 42
    End Sub
End Module
```

### Nothing と Null 許容型

参照型の「値がない」状態は `Nothing` で表します。値型に `?` を付けると `Nothing` を持てるようになります。`?.` は左側が `Nothing` ならメンバーを呼ばずに `Nothing` を返し、`If(a, b)` は `a` が `Nothing` のときに `b` を返します。

```vb
Option Strict On

Module Program
    Class Profile
        Public Property Email As String
    End Class

    Function FindProfile(user As String) As Profile
        If user = "ann" Then Return New Profile With {.Email = "ann@example.com"}
        Return Nothing
    End Function

    Sub Main()
        Dim p = FindProfile("bob")
        Console.WriteLine(p Is Nothing)                  ' True（Nothing との比較は Is）
        Console.WriteLine(If(p?.Email, "未登録"))        ' 未登録
        Console.WriteLine(FindProfile("ann")?.Email)     ' ann@example.com

        Dim maybe As Integer? = Nothing                  ' Null 許容の値型
        Console.WriteLine(maybe.HasValue)                ' False
        Console.WriteLine(maybe.GetValueOrDefault(-1))   ' -1

        Dim zero As Integer = Nothing                    ' 値型に Nothing を入れると既定値になる
        Console.WriteLine(zero)                          ' 0
    End Sub
End Module
```

### 非同期処理（Async / Await）

時間のかかる I/O は `Async Function` と `Await` で書くと、待っている間に画面が固まりません。`Sub Main` は `Async` にできないので、コンソールアプリでは非同期処理の完了を待つ形にします。

```vb
Option Strict On

Imports System.Threading.Tasks

Module Program
    Async Function FetchAsync(name As String, ms As Integer) As Task(Of String)
        Await Task.Delay(ms)                         ' I/O 待ちのつもり
        Return $"{name} 完了"
    End Function

    Async Function RunAsync() As Task
        Dim sw = Diagnostics.Stopwatch.StartNew()
        Dim results = Await Task.WhenAll(FetchAsync("A", 300), FetchAsync("B", 200))
        Console.WriteLine(String.Join(", ", results)) ' A 完了, B 完了
        Console.WriteLine(sw.ElapsedMilliseconds < 450) ' True（並行に待つので約 0.3 秒）
    End Function

    Sub Main()
        RunAsync().GetAwaiter().GetResult()          ' 完了まで待つ
    End Sub
End Module
```

Windows フォームのイベントハンドラーでは `Private Async Sub Button1_Click(...)` のように書いて、中で `Await` すれば画面を止めずに処理できます。

### 名前空間とプロジェクト

型は `Namespace` で整理し、ほかの名前空間は `Imports` で取り込みます。VB のプロジェクトは既定でプロジェクト名のルート名前空間を持ち、`Namespace` はその下に付け足されます。

```vb
Option Strict On

Imports System.Globalization          ' 名前空間を取り込む

Namespace Utils
    Public Module TextHelper           ' Module のメンバーは Shared と同じ扱い
        Public Function Capitalize(s As String) As String
            Return CultureInfo.InvariantCulture.TextInfo.ToTitleCase(s)
        End Function
    End Module
End Namespace

Module Program
    Sub Main()
        Console.WriteLine(Utils.Capitalize("visual basic")) ' Visual Basic
    End Sub
End Module
```

```sh
dotnet new classlib -lang VB -o MyLib      # VB のクラスライブラリ
dotnet add reference ../MyLib/MyLib.vbproj # プロジェクト参照（C# プロジェクトからも参照できる）
dotnet add package Newtonsoft.Json         # NuGet パッケージ
dotnet new winforms -lang VB -o MyForms    # Windows フォームアプリ（Windows 向け）
```

`Option Strict On` は、ファイルの先頭に書く代わりに `.vbproj` に `<OptionStrict>On</OptionStrict>` と書けばプロジェクト全体に効きます。

### よく使う標準ライブラリ

ファイルは `System.IO`、日時は `Date`（`DateTime`）や `DateOnly`、JSON は `System.Text.Json` を使います。`Strings.StrReverse` のような VB 独自の関数（`Microsoft.VisualBasic`）も呼べます。

```vb
Option Strict On

Imports System.IO
Imports System.Text.Json

Module Program
    Public Class User
        Public Property Name As String
        Public Property Age As Integer
    End Class

    Sub Main()
        Dim json = JsonSerializer.Serialize(New User With {.Name = "Ann", .Age = 20})
        Console.WriteLine(json)                                 ' {"Name":"Ann","Age":20}
        Dim u = JsonSerializer.Deserialize(Of User)("{""Name"":""Bob"",""Age"":30}")
        Console.WriteLine($"{u.Name} {u.Age}")                  ' Bob 30

        Dim d = New DateOnly(2026, 4, 1)
        Console.WriteLine($"{d.AddDays(7):yyyy-MM-dd} {d.DayOfWeek}") ' 2026-04-08 Wednesday
        Console.WriteLine(#4/1/2026#.ToString("yyyy/MM/dd"))    ' 2026/04/01（# で囲む日付リテラルは 月/日/年）

        Dim path = IO.Path.Combine(IO.Path.GetTempPath(), "note.txt")
        File.WriteAllLines(path, {"1 行目", "2 行目"})
        For Each line In File.ReadLines(path)
            Console.WriteLine(line)                             ' 1 行目 / 2 行目
        Next

        Console.WriteLine($"{Math.Max(3, 7)} {Math.Round(2.5)} {Math.Abs(-4)}") ' 7 2 4（Round は偶数丸め）
        Console.WriteLine(Strings.StrReverse("abc"))            ' cba（Microsoft.VisualBasic の関数）
    End Sub
End Module
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を表示する関数 `TopWords(text, n)` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```vb
Option Strict On

Imports System.Text.RegularExpressions

Module Program
    Function TopWords(text As String, n As Integer) As List(Of KeyValuePair(Of String, Integer))
        Return Regex.Matches(text.ToLowerInvariant(), "[a-z']+").
            Select(Function(m) m.Value).
            GroupBy(Function(w) w).
            Select(Function(g) New KeyValuePair(Of String, Integer)(g.Key, g.Count())).
            OrderByDescending(Function(p) p.Value).                ' 回数の多い順
            ThenBy(Function(p) p.Key, StringComparer.Ordinal).     ' 同数なら辞書順
            Take(n).
            ToList()
    End Function

    Sub Main()
        For Each p In TopWords("The cat and the hat. The END and the start", 3)
            Console.WriteLine($"{p.Key}: {p.Value}")
        Next
        ' the: 4
        ' and: 2
        ' cat: 1
    End Sub
End Module
```

</details>
