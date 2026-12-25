---
can:
  - { text: 一覧、検索、保存のある Windows の業務画面を作れる, see: Windows フォームで検索できる一覧画面 }
  - { text: Excel が入っていないパソコンやサーバーで、集計済みの .xlsx を作れる, see: ClosedXML で Excel ファイルを作って読む }
  - { text: CSV を店舗ごとに集計して、そのまま配れる HTML の帳票にできる, see: 売上 CSV から HTML の帳票を作る }
  - { text: ローンの返済額や利息の内訳を、同梱の財務関数で計算できる, see: 住宅ローンの返済と繰上げを試算する }
checked: .NET SDK 11.0.101（Linux）で実行。ClosedXML 0.105.1。Windows フォームの節はビルドだけを確かめ、画面は動かしていない
note: コードは、dotnet new console -lang VB で作ったプロジェクトの Program.vb 全体です。dotnet run で実行します。
---

## この言語ならではの書き方

### コードの中に XML をそのまま書く

> 注文データや設定ファイルの XML を、タグのまま組み立てて、タグの名前で読み出す。

```vb
Option Strict On

Module Program
    Sub Main()
        Dim items = {
            (Name:="ノート", Qty:=2, Yen:=300),
            (Name:="ペン & 替芯", Qty:=5, Yen:=120)}

        Dim order = <order id=<%= 1042 %>>
                        <customer>山田商店</customer>
                        <%= From i In items Select
                            <item qty=<%= i.Qty %> yen=<%= i.Yen %>><%= i.Name %></item> %>
                    </order>
        Console.WriteLine(order)
        ' <order id="1042">
        '   <customer>山田商店</customer>
        '   <item qty="2" yen="300">ノート</item>
        '   <item qty="5" yen="120">ペン &amp; 替芯</item>
        ' </order>

        Console.WriteLine($"{order.@id} {order.<customer>.Value}")   ' 1042 山田商店
        Dim total = order.<item>.Sum(Function(x) CInt(x.@qty) * CInt(x.@yen))
        Console.WriteLine(total)                                     ' 1200
        Console.WriteLine(order.<memo>.Value Is Nothing)             ' True
    End Sub
End Module
```

`<` から始まる式は、文字列ではなく `XElement` というオブジェクトになります。`<%= 式 %>` には値もクエリの結果も書けて、`&` は `&amp;` に直されます。閉じタグを忘れると、実行する前にコンパイルエラーになります。

読むときは、`.@id` が属性、`.<item>` がすぐ下の要素、`...<item>` が深さを問わない検索です。名前を打ち間違えてもエラーにはならず、`<memo>` のようにない要素の `.Value` は `Nothing` です。

名前空間のある XML では、同じ名前を書いても見つかりません。`Imports` で接頭辞を決めて付けます。

```vb
Option Strict On
Imports <xmlns:r="http://purl.org/rss/1.0/">

Module Program
    Sub Main()
        Dim feed = <rss xmlns="http://purl.org/rss/1.0/"><item>2.0 を公開</item></rss>
        Console.WriteLine(feed...<item>.Count())       ' 0
        Console.WriteLine(feed...<r:item>.Value)       ' 2.0 を公開
    End Sub
End Module
```

### Handles で動くきっかけを宣言する

> 「どの部品で何が起きたら動くか」を、処理を宣言する行に書いておく。

```vb
Option Strict On

Class Stock
    Public Event Low(place As String, left As Integer)
    Private ReadOnly _place As String
    Private _left As Integer = 10

    Sub New(place As String)
        _place = place
    End Sub

    Sub Take(n As Integer)
        _left -= n
        If _left < 5 Then RaiseEvent Low(_place, _left)
    End Sub
End Class

Module Program
    Private WithEvents Shop As New Stock("店頭")
    Private WithEvents Depot As New Stock("倉庫")

    Private Sub Notify(place As String, left As Integer) Handles Shop.Low, Depot.Low
        Console.WriteLine($"{place}: 残り {left}")
    End Sub

    Sub Main()
        Shop.Take(6)                   ' 店頭: 残り 4
        Depot.Take(8)                  ' 倉庫: 残り 2

        Dim before = Shop
        Shop = New Stock("新店舗")     ' 変数の中身を入れ替えると…
        before.Take(1)                 ' （何も出ない）
        Shop.Take(9)                   ' 新店舗: 残り 1
    End Sub
End Module
```

`WithEvents` を付けた変数は、中のオブジェクトが起こすイベントを `Handles` で受けられます。イベントを起こす側は `RaiseEvent` と書き、受け手が 1 つもなくてもエラーになりません。

結び付く相手は、オブジェクトではなく変数です。`Shop` に別のものを入れると、前のオブジェクトからは外れ、新しいほうにつながります。登録と解除を書き忘れる心配はありませんが、`Handles` に書けるのは、宣言済みの変数と、自分自身を表す `Me` や `MyBase` だけです。数が決まっていない部品には `AddHandler part.Low, AddressOf Notify` を使い、要らなくなったら `RemoveHandler` で外します。

### Like 演算子で書式を見分ける

> 品番や郵便番号の形を、正規表現を使わずに確かめて振り分ける。

```vb
Option Strict On

Module Program
    Function Kind(code As String) As String
        Select Case True
            Case code Like "[A-Z][A-Z]-####" : Return "品番"
            Case code Like "###-####" : Return "郵便番号"
            Case code Like "*.[!.]*" : Return "ファイル名"
            Case Else : Return "不明"
        End Select
    End Function

    Sub Main()
        For Each code In {"AB-1024", "150-0001", "sales.csv", "ab-1024", "AB-10２4"}
            Console.WriteLine($"{code} → {Kind(code)}")
        Next
        ' AB-1024 → 品番
        ' 150-0001 → 郵便番号
        ' sales.csv → ファイル名
        ' ab-1024 → 不明
        ' AB-10２4 → 品番

        Console.WriteLine("見積[控].pdf" Like "見積[控].pdf")     ' False
        Console.WriteLine("見積[控].pdf" Like "見積[[]控].pdf")   ' True
    End Sub
End Module
```

`Like` の右側では、`#` が数字 1 文字、`?` が何か 1 文字、`*` が 0 文字以上、`[A-Z]` がその範囲の 1 文字、`[!.]` が「`.` 以外の 1 文字」を表します。文字列の全体と比べるので、前後が余っていれば `False` です。`Select Case True` は、`Case` に書いた条件を上から試し、最初に `True` になった枝へ進みます。

`#` は全角の数字にも一致します。半角だけを通すなら `[0-9]` と書きます。`[` そのものを探すときは `[[]` です。一致した部分を取り出したいときや、「3〜5 桁」のような繰り返しを調べるときは、`Regex` を使います。

ファイルの先頭に `Option Compare Text` と書くと、そのファイルの `Like`、`=`、`Select Case` が大文字と小文字を区別しなくなります。`Equals` や `Dictionary` のキーには効きません。

### Into に自作の集計を書くクエリ

> 店舗ごとの件数、合計、中央値を、SQL に近い 1 つの式で出す。

```vb
Option Strict On
Imports System.Runtime.CompilerServices

Module Stats
    <Extension>
    Function Median(Of T)(rows As IEnumerable(Of T), pick As Func(Of T, Integer)) As Double
        Dim v = rows.Select(pick).Order().ToArray()
        Return (v((v.Length - 1) \ 2) + v(v.Length \ 2)) / 2
    End Function
End Module

Module Program
    Sub Main()
        Dim sales = {
            New With {.Shop = "東京", .Item = "本", .Yen = 1200},
            New With {.Shop = "東京", .Item = "ペン", .Yen = 300},
            New With {.Shop = "大阪", .Item = "本", .Yen = 900},
            New With {.Shop = "東京", .Item = "本", .Yen = 1800}}

        Dim report = From s In sales
                     Group By s.Shop
                     Into Count(), Total = Sum(s.Yen), Middle = Median(s.Yen)
                     Order By Total Descending
        For Each r In report
            Console.WriteLine(r)
        Next
        ' { Shop = 東京, Count = 3, Total = 3300, Middle = 1200 }
        ' { Shop = 大阪, Count = 1, Total = 900, Middle = 900 }

        Dim loose = sales.GroupBy(Function(s) New With {s.Shop, s.Item})
        Dim keyed = sales.GroupBy(Function(s) New With {Key s.Shop, Key s.Item})
        Console.WriteLine($"{loose.Count()} {keyed.Count()}")   ' 4 3
    End Sub
End Module
```

`Group By … Into` には、集計を並べて書けます。`Into` で使える名前は `Sum` や `Count` に限らず、`IEnumerable(Of T)` に付けた拡張メソッドなら何でも使えます。`Median(s.Yen)` の `s.Yen` は計算済みの値ではなく、1 行ずつ値を取り出す関数として `pick` に渡されます。

`loose` と `keyed` は、同じ集計を `GroupBy` メソッドで書いたときの落とし穴です。`New With { … }` で作る匿名型は、`Key` を付けた項目だけを比べて等しいかどうかを決めます。`Key` が 1 つもないと同じ中身でも別物とみなされ、グループが 1 件ずつに分かれます。クエリの `Group By s.Shop, s.Item` なら、`Key` は要りません。

## 一歩進んだ記法

### Option Strict Off の遅延バインディング

> 型の分からない部品のメンバーを、名前だけで実行時に探して呼ぶ。

```vb
Option Strict Off

Class Invoice
    Public Property Total As Decimal = 1200D
    Public Function Print(copies As Integer) As String
        Return $"{copies} 部を印刷"
    End Function
End Class

Module Program
    Sub Main()
        Dim doc As Object = New Invoice            ' 型は Object としか分からない
        doc.Total = "1500"                         ' 文字列も Decimal に変換される
        Console.WriteLine(doc.Total + 1)           ' 1501
        Console.WriteLine(doc.print("2"))          ' 2 部を印刷

        Try
            Console.WriteLine(doc.Totl)
        Catch ex As MissingMemberException
            Console.WriteLine(ex.Message)
            ' Public member 'Totl' on type 'Invoice' not found.
        End Try

        Dim qty As Object = "10", more As Object = 5
        Console.WriteLine($"{qty + more} {qty & more}")   ' 15 105
    End Sub
End Module
```

`Option Strict Off` のファイルでは、`Object` の変数に `.` でどんな名前でも書けます。そのメンバーがあるかどうかは、その行を実行するときに調べます。Windows の Excel を `CreateObject("Excel.Application")` で動かす古くからのコードは、この仕組みで書かれています。

`Totl` のような打ち間違いは、実行するまで見つかりません。`Option Strict On` にすると、同じ行がコンパイルの時点で `error BC30574: Option Strict On disallows late binding.` になります。設定はファイルごとに選べるので、プロジェクト全体は `On` にして、COM を呼ぶ処理だけを `Off` の 1 ファイルに分けます。

### 3 通りの答えになる Nothing の比較

> 未入力の値が混ざった条件が、どちらの枝でも読み落とされる理由を知る。

```vb
Option Strict On

Module Program
    Sub Main()
        Dim limit As Integer? = Nothing                       ' 上限が未入力
        Dim over = 500 > limit                                ' Boolean? 型になる

        If over Then Console.WriteLine("超過")                ' （出ない）
        If Not over Then Console.WriteLine("範囲内")          ' （これも出ない）
        Console.WriteLine(over Is Nothing)                    ' True
        Console.WriteLine($"{over OrElse True} {over AndAlso False}")   ' True False

        Dim limits = New Integer?() {100, Nothing, 900}
        Console.WriteLine((From l In limits Where l < 500).Count())         ' 1
        Console.WriteLine((From l In limits Where Not (l < 500)).Count())   ' 1

        Console.WriteLine(If(limit = Nothing, "未入力", "入力あり"))    ' 入力あり
        Console.WriteLine(If(limit Is Nothing, "未入力", "入力あり"))   ' 未入力

        Dim name As String = Nothing, memo = ""
        Console.WriteLine($"{name = ""} {memo = Nothing} {memo Is Nothing}")
        ' True True False
    End Sub
End Module
```

`Integer?` を含む比較の結果は `True` / `False` / `Nothing` の 3 通りになり、`Nothing` は「分からない」を表します。`Not` を付けても分からないままなので、`If` はどちらも中へ進みません。SQL の `NULL` と同じ考え方で、C# の `!(500 > limit)` が `true` になるのとは違います。3 件の `limits` を 2 つの条件に分けても、合計は 2 件にしかなりません。

`limit = Nothing` は、値があってもなくても `Nothing` です。コンパイラも `warning BC42037` で `Is Nothing` を勧めます。計算に使う前に `If(limit, Integer.MaxValue)` のように既定値を決めておくと、分かれ目が 2 つに戻ります。

文字列の `=` は規則が別で、`Nothing` と `""` を等しいとみなします。

### Iterator ラムダと Try の中の Yield

> 大きな CSV を 1 行ずつ渡し、壊れた行だけを飛ばして先へ進む。

```vb
Option Strict On
Imports System.IO

Module Program
    Function ReadSales(path As String) As IEnumerable(Of (Item As String, Yen As Integer))
        If Not File.Exists(path) Then Throw New FileNotFoundException($"{path} がない")
        Dim body = Iterator Function() As IEnumerable(Of (Item As String, Yen As Integer))
                       For Each line In File.ReadLines(path)
                           Try
                               Dim c = line.Split(","c)
                               If c.Length < 2 Then Throw New FormatException("列が足りない")
                               Yield (c(0), Integer.Parse(c(1)))   ' 渡して止まる
                           Catch ex As FormatException
                               Console.WriteLine($"飛ばす行: {line}")
                           End Try
                       Next
                   End Function
        Return body()
    End Function

    Sub Main()
        File.WriteAllLines("sales.csv", {"本,1200", "ペン,三百", "紙,80", "糊,??"})
        For Each s In ReadSales("sales.csv").Take(2)
            Console.WriteLine($"{s.Item} {s.Yen}")
        Next
        ' 本 1200
        ' 飛ばす行: ペン,三百
        ' 紙 80
    End Sub
End Module
```

`Iterator` を付けた関数は、`Yield` のたびに値を 1 つ渡して止まり、次を求められると続きから動きます。2 件受け取った時点で終わるので、最後の `糊` の行は読まれません。C# では、`catch` の付いた `try` の中に `yield return` を書けず、ラムダ式をイテレーターにもできません。VB はどちらも書けます。

`Iterator` の関数は、最初の 1 件を求められるまで本体が動きません。引数の確認も中に書くと、呼んだ場所ではなく、あとで `For Each` した場所で例外が出ます。上のように普通の関数で確認してから、中のラムダを返すと、`ReadSales` を呼んだ行で分かります。

## 小さな実装例

### 売上 CSV から HTML の帳票を作る

> 引用符を含む CSV の読み込みから HTML の出力までを、標準の機能で済ませる。

売上の CSV を店舗ごとの表にまとめ、合計の多い順に並べた HTML を書き出すプログラムです。`Program.vb` に保存します。

```vb
Option Strict On
Imports System.IO
Imports Microsoft.VisualBasic.FileIO

Module Program
    Iterator Function ReadRows(path As String) As IEnumerable(Of String())
        Using csv As New TextFieldParser(path) With {.Delimiters = {","}}
            csv.ReadFields()                             ' 見出しの行を読み捨てる
            Do Until csv.EndOfData
                Yield csv.ReadFields()
            Loop
        End Using
    End Function

    Sub Main(args As String())
        Dim report = (From row In ReadRows(args(0))
                      Group By Shop = row(0) Into Rows = Group, Total = Sum(CInt(row(2)))
                      Order By Total Descending).ToList()

        Dim page = <html lang="ja">
                       <head><meta charset="utf-8"/><title>売上</title></head>
                       <body><%= From s In report Select
                           <table border="1">
                               <caption><%= $"{s.Shop}: {s.Total:N0} 円" %></caption>
                               <%= From r In s.Rows Select
                                   <tr>
                                       <td><%= r(1) %></td>
                                       <td><%= $"{CInt(r(2)):N0}" %></td>
                                   </tr> %>
                           </table> %>
                       </body>
                   </html>

        File.WriteAllText("report.html", "<!doctype html>" & vbLf & page.ToString())
        Console.WriteLine($"{report.Count} 店舗を report.html に書き出しました")
    End Sub
End Module
```

```text
店舗,品名,金額
東京,"ノート, A5",1200
大阪,ペン <黒>,900
東京,ペン <黒>,3000
```

```sh
dotnet run sales.csv    # 2 店舗を report.html に書き出しました
```

`report.html` の表の部分は、次のようになります。

```html
    <table border="1">
      <caption>東京: 4,200 円</caption>
      <tr>
        <td>ノート, A5</td>
        <td>1,200</td>
      </tr>
      <tr>
        <td>ペン &lt;黒&gt;</td>
        <td>3,000</td>
      </tr>
    </table>
```

`TextFieldParser` は、VB に付いてくる `Microsoft.VisualBasic` の読み取り部品です。`"ノート, A5"` のように引用符で囲んだカンマを区切りとみなさないので、`Split(","c)` で起きる列のずれがありません。HTML の側は XML リテラルなので、商品名の `<黒>` がタグとして混ざることもありません。

`ToList()` を外すと、`report` を使うたびに CSV を先頭から読み直します。

### 住宅ローンの返済と繰上げを試算する

> 毎月の返済額、元金と利息の内訳、完済までの回数を、Excel と同じ名前の関数で出す。

3,000 万円を年 1.5% で 35 年借りたときの返済を計算し、毎月多めに払うと何回早く終わるかを調べるプログラムです。`Program.vb` に保存します。

```vb
Option Strict On

Module Program
    Sub Main()
        Const Loan = 30_000_000.0, Months = 35 * 12
        Dim rate = 0.015 / 12                                     ' 年利を 1 か月分にする
        Dim monthly = -Pmt(rate, Months, Loan)
        Dim total = monthly * Months - Loan
        Console.WriteLine($"毎月 {monthly:N0} 円、利息の合計 {total:N0} 円")

        Dim first = #5/31/2026#
        For Each n In {1, 2, 120, Months}
            Dim due = DateAdd(DateInterval.Month, n - 1, first)
            Dim main = -PPmt(rate, n, Months, Loan)               ' n 回目の元金の分
            Dim interest = -IPmt(rate, n, Months, Loan)           ' n 回目の利息の分
            Console.WriteLine($"{n,3} 回目 {due:yyyy-MM-dd} 元金 {main:N0} 利息 {interest:N0}")
        Next

        For Each extra In {10_000, 30_000}
            Dim times = Math.Ceiling(NPer(rate, -(monthly + extra), Loan))
            Console.WriteLine($"毎月 {extra:N0} 円足すと、{Months - times} 回早く終わる")
        Next
    End Sub
End Module
```

```text
毎月 91,855 円、利息の合計 8,579,239 円
  1 回目 2026-05-31 元金 54,355 利息 37,500
  2 回目 2026-06-30 元金 54,423 利息 37,432
120 回目 2036-04-30 元金 63,067 利息 28,788
420 回目 2061-04-30 元金 91,741 利息 115
毎月 10,000 円足すと、52 回早く終わる
毎月 30,000 円足すと、125 回早く終わる
```

`Pmt`、`PPmt`、`IPmt`、`NPer` は VB に最初から入っている関数で、`Imports` も要りません。名前と引数の順番が Excel のワークシート関数と同じなので、`PMT(…)` のような式をそのまま移せます。ほかに `IRR` や `NPV`、減価償却の `SLN` もあります。

これらの関数は、受け取るお金を正、払うお金を負で表します。`Pmt` の結果に `-` を付けているのはそのためです。`DateAdd` は 5 月 31 日の 1 か月後を 6 月 30 日にします。計算は `Double` なので、実際の返済表では、契約の決まりに合わせて 1 円未満を切り捨てるなどの処理を加えます。

## ライブラリと組み合わせる

### ClosedXML で Excel ファイルを作って読む

> 合計行の付いた表を .xlsx に書き出し、必要な行だけを読み戻して集計する。

```sh
dotnet add package ClosedXML
```

```vb
Option Strict On
Imports ClosedXML.Excel

Module Program
    Sub Main()
        Dim sales = {
            New With {.店舗 = "東京", .品名 = "ノート", .金額 = 1200},
            New With {.店舗 = "大阪", .品名 = "ペン", .金額 = 900},
            New With {.店舗 = "東京", .品名 = "ペン", .金額 = 3000}}

        Using book As New XLWorkbook
            Dim sheet = book.Worksheets.Add("4月")
            With sheet.Cell("A1").InsertTable(sales, "売上")
                .ShowTotalsRow = True
                .Field("金額").TotalsRowFunction = XLTotalsRowFunction.Sum
                .Field("金額").Column.Style.NumberFormat.Format = "#,##0"
            End With
            sheet.Columns().AdjustToContents()
            book.SaveAs("sales.xlsx")
        End Using

        Using book As New XLWorkbook("sales.xlsx")
            Dim sheet = book.Worksheet("4月")
            Dim tokyo = From r In sheet.Table("売上").DataRange.Rows()
                        Where r.Field("店舗").GetString() = "東京"
                        Select r.Field("金額").GetValue(Of Integer)
            Console.WriteLine($"{tokyo.Count()} 件、{tokyo.Sum():N0} 円")   ' 2 件、4,200 円
            Console.WriteLine(sheet.Cell("C5").Value)                       ' 5100（合計行）

            sheet.Cell("E1").Value = "=SUM(C2:C4)"
            sheet.Cell("E2").FormulaA1 = "SUM(C2:C4)"
            Console.WriteLine($"{sheet.Cell("E1").Value} {sheet.Cell("E2").Value}")
            ' =SUM(C2:C4) 5100
        End Using
    End Sub
End Module
```

`CreateObject` で Excel を動かす素の書き方は、Excel の入った Windows でしか使えません。ClosedXML は .xlsx のファイルを直接読み書きするので、サーバーや Linux でも同じコードが動きます。匿名型の項目名がそのまま見出しになり、`With` を使うと、何度も `table.` と書かずに表の設定を並べられます。

ClosedXML は [C#](/entries/csharp/) で書かれたライブラリです。[NuGet](/entries/nuget/) のパッケージは、どの .NET 言語で書かれていても同じように使えます。説明書のコードは C# なので、`var x = new Y();` は `Dim x As New Y`、`rows[0]` は `rows(0)`、`x => x.Name` は `Function(x) x.Name` と読み替えます。

VBA の `Range("E1").Value = "=SUM(…)"` は数式になりますが、ClosedXML では上の `E1` のように、ただの文字になります。数式は `FormulaA1` に、`=` を付けずに入れます。

### Windows フォームで検索できる一覧画面

> 入力のたびに絞り込まれる表と保存ボタンを、画面の部品とその反応だけで書く。

Windows でだけ動きます。Windows 版の .NET SDK に同梱されています。

```sh
dotnet new winforms -lang VB -o Customers
```

ひな形の `Form1.vb` を、次の内容に置き換えます。

```vb
Option Strict On

Public Class Customer
    Public Property Name As String
    Public Property City As String
End Class

Public Class Form1
    Private ReadOnly _all As New List(Of Customer) From {
        New Customer With {.Name = "山田商店", .City = "東京"},
        New Customer With {.Name = "北川工業", .City = "大阪"}}

    Private WithEvents Query As New TextBox With {.Dock = DockStyle.Top}
    Private WithEvents Grid As New DataGridView With {.Dock = DockStyle.Fill}
    Private WithEvents Save As New Button With {.Dock = DockStyle.Bottom, .Text = "保存"}

    Private Sub Setup() Handles MyBase.Load
        Text = "得意先"
        Controls.AddRange({Grid, Query, Save})
    End Sub

    Private Sub Filter() Handles MyBase.Shown, Query.TextChanged
        Dim hits = _all.Where(Function(c) (c.Name & c.City).Contains(Query.Text))
        Grid.DataSource = hits.ToList()
    End Sub

    Private Async Sub SaveCsv() Handles Save.Click
        Save.Enabled = False                             ' 二度押しを防ぐ
        ' 値にカンマや改行がない前提の、簡単な CSV
        Dim lines = _all.Select(Function(c) $"{c.Name},{c.City}")
        Await IO.File.WriteAllLinesAsync("customers.csv", lines)
        Save.Enabled = True
    End Sub
End Class
```

コンソールのプログラムは `Main` を上から下へ進みますが、フォームは画面を出したあと、操作されるのを待ち続けます。書くのは部品と、`Handles` で結んだ反応だけです。`Filter` は「画面が出たとき」と「文字が変わったとき」の 2 つで動きます。イベントの引数を使わないなら、`Filter()` のように省けます。`Await` の続きは画面と同じスレッドに戻るので、そのまま `Save.Enabled` を変えられます。

`DataGridView` は、`DataSource` に渡したリストの項目から列を作ります。ただの `List(Of T)` は、あとから `Add` しても表に知らせません。編集しながら増減させる一覧には `BindingList(Of T)` を渡します。

[Visual Studio](/entries/visual-studio/) では、部品をマウスで並べられます。そのとき `Form1.Designer.vb` に書き足されるのも、上と同じ `WithEvents` の変数です。
