---
intro: HCL（HashiCorp Configuration Language）の基本を、Terraform / OpenTofu の設定ファイルを書きながら上から順に読めるようにまとめています。前半は構文・型・式・関数といった言語そのもの、後半は変数・リソース・モジュール・テストなど Terraform での使い方を扱います。terraform_data を使う例はクラウドのアカウントなしで、手元で plan・apply して結果を確かめられます。
requires: Terraform 1.10 以降または OpenTofu 1.9 以降（AWS の例は AWS プロバイダー 6 系と AWS のアカウントが必要）
resources:
  - { label: Terraform 言語のドキュメント, url: https://developer.hashicorp.com/terraform/language }
  - { label: Terraform の組み込み関数一覧, url: https://developer.hashicorp.com/terraform/language/functions }
  - { label: OpenTofu 言語のドキュメント, url: https://opentofu.org/docs/language/ }
  - { label: HCL ネイティブ構文の仕様, url: https://github.com/hashicorp/hcl/blob/main/hclsyntax/spec.md }
---

### はじめの一歩

HCL は HashiCorp が作った設定言語で、人が読み書きしやすい「ブロックと属性」の構文に、変数参照や関数呼び出しなどの式を組み合わせて書けます。Terraform と OpenTofu の `.tf` ファイルのほか、Packer（`.pkr.hcl`）、Nomad のジョブ定義、Vault のポリシーなどで使われています。

空のディレクトリに `main.tf` を作り、値を組み立てて出力してみます。

```hcl
# main.tf
locals {
  name    = "Stacklas"
  message = "Hello, ${local.name}!" # ${ } で式を埋め込む
}

output "message" {
  value = local.message
}
```

```sh
terraform init                  # 作業ディレクトリを初期化（プロバイダーがあればダウンロード）
terraform apply -auto-approve   # 実行して出力を表示
# Outputs:
# message = "Hello, Stacklas!"

terraform console               # 式を 1 行ずつ試せる対話環境（exit で終了）
# > upper(local.name)
# "STACKLAS"
```

OpenTofu では `terraform` を `tofu` に置き換えれば同じように動きます。同じディレクトリの `.tf` ファイルはすべてまとめて 1 つの設定として読み込まれるので、ファイルの分け方（`main.tf`・`variables.tf`・`outputs.tf` など）は自由です。

### ブロックと属性

HCL の構文は「属性（`名前 = 式`）」と「ブロック（`種類 "ラベル" { ... }`）」の 2 つだけです。ブロックの中には属性と入れ子のブロックを書けます。

```hcl
# blocks.tf
terraform {                    # ラベルのないブロック
  required_version = ">= 1.10" # 属性
}

resource "terraform_data" "web" { # ブロックの種類 "ラベル1" "ラベル2"
  input = {                       # 属性の値としてのオブジェクト（= が付く）
    name = "web-1"
    port = 8080
  }

  lifecycle { # 入れ子のブロック（= が付かない）
    create_before_destroy = true
  }
}

/* 複数行の
   コメント */
output "web_name" {
  value = terraform_data.web.output.name // 別のブロックの値を参照する
}
```

```sh
terraform init && terraform apply -auto-approve
# web_name = "web-1"
```

コメントは `#`・`//`・`/* */` の 3 種類で、`#` が推奨です。名前には英数字のほか `-` と `_` が使えます。`terraform fmt` を実行すると、インデント（スペース 2 つ）や `=` の位置が公式の書式にそろいます。同じ内容を JSON で書く構文もあり、`.tf.json` ファイルにするとプログラムから生成した設定を読み込ませられます。

### 値と型

基本の型は `string`・`number`・`bool` の 3 つで、値がないことは `null` で表します。複数の値をまとめる型には、同じ型を並べる `list`・`set`・`map` と、要素ごとに型が違ってよい `tuple`・`object` があります。`terraform console` に式を入力して確かめてみます（`#` の後ろが結果です）。

```hcl
42                                    # 42
1.5 * 2                               # 3（整数と小数の区別はない）
"5" + 1                               # 6（必要に応じて自動で型変換される）
["a", "b"][1]                         # "b"
{ name = "web", port = 80 }.port      # 80
type(["a", 1])                        # tuple([string, number])
tolist(["a", "b"])                    # tolist(["a", "b"])
toset(["b", "a", "b"])                # toset(["a", "b"])（重複を除いて並べ替える）
tonumber("42")                        # 42
length({ a = 1, b = 2 })              # 2
null == null                          # true
```

`[ ]` で書いた値は `tuple`、`{ }` で書いた値は `object` になり、`list(string)` や `map(number)` のような型の変数に渡すと自動で変換されます。変換できないときはエラーになります。

### 文字列とテンプレート

文字列の中の `${ }` で式を埋め込み（補間）、`%{ }` で `if` や `for` を書けます（ディレクティブ）。複数行の文字列はヒアドキュメントで書きます。

```hcl
# strings.tf
locals {
  env   = "prod"
  ports = [80, 443]
}

output "greeting" {
  value = "Hello, ${upper(local.env)}!" # 補間
}

output "directives" {
  value = "ports:%{for p in local.ports} ${p}%{endfor} / %{if local.env == "prod"}本番%{else}開発%{endif}"
}

output "escaped" {
  value = "$${not_interpolated} %%{literal}" # $${ と %%{ でそのまま出力
}

output "script" {
  value = <<-EOT
    #!/bin/sh
    echo "env=${local.env}"
  EOT
  # <<- は各行の共通のインデントを取り除く
}

output "formatted" {
  value = format("%-6s|%03d|%.2f", "web", 7, 3.14159)
}
```

```sh
terraform apply -auto-approve
# directives = "ports: 80 443 / 本番"
# escaped = "${not_interpolated} %{literal}"
# formatted = "web   |007|3.14"
# greeting = "Hello, PROD!"
# script = <<EOT
# #!/bin/sh
# echo "env=prod"
#
# EOT
```

出力はアルファベット順に並びます。長いテンプレートは別ファイルに書き、`templatefile("init.sh.tftpl", { env = local.env })` で変数を渡して展開するのが一般的です。

### 演算子と条件式

算術・比較・論理の演算子と、`条件 ? 真のときの値 : 偽のときの値` の条件式が使えます。`if` 文はなく、値の切り替えはすべて条件式で書きます。

```hcl
7 / 2                                 # 3.5
7 % 3                                 # 1
floor(7 / 2)                          # 3
2 + 3 * 4                             # 14
"a" == "a" && 1 < 2                   # true
!true || false                        # false
5 > 3 ? "big" : "small"               # "big"
max(3, 9, 4)                          # 9
```

Terraform では、環境ごとに台数やサイズを変える `var.env == "prod" ? 3 : 1` のような書き方をよく使います。条件式の 2 つの値は同じ型（または変換できる型）にそろえる必要があります。

### for 式とスプラット

`for` 式でリストやマップを変換・絞り込みします。`[ ]` で囲むとリスト（タプル）、`{ }` で囲むとオブジェクトができます。

```hcl
[for s in ["a", "b"] : upper(s)]                       # ["A", "B"]
[for i, v in ["x", "y"] : "${i}:${v}"]                 # ["0:x", "1:y"]
[for n in [1, 2, 3, 4] : n * n if n % 2 == 0]          # [4, 16]（if で絞り込む）
{for s in ["a", "bb"] : s => length(s)}                # { a = 1, bb = 2 }
{for k, v in { a = 1, b = 2 } : v => k}                # { "1" = "a", "2" = "b" }
{for p in ["web:a", "db:b", "web:c"] : split(":", p)[0] => split(":", p)[1]...}
                                                       # { db = ["b"], web = ["a", "c"] }（... で同じキーをまとめる）
[{ name = "a" }, { name = "b" }][*].name               # ["a", "b"]（スプラット式）
```

`[*]` はスプラット式と呼ばれ、`[for x in list : x.name]` の省略形です。複数作ったリソースの ID を一度に取り出すときによく使います。

### 変数・ローカル値・出力

外から値を受け取るのが `variable`、設定の中で使い回す値が `locals`、結果を外に出すのが `output` です。変数には型・既定値・説明・検証ルールを付けられます。

```hcl
# variables.tf
variable "env" {
  type        = string
  description = "環境名"
  default     = "dev"

  validation {
    condition     = contains(["dev", "stg", "prod"], var.env)
    error_message = "env は dev / stg / prod のどれかにしてください。"
  }
}

variable "server" {
  type = object({
    name = string
    port = optional(number, 80) # 省略したときの既定値
    tags = optional(map(string), {})
  })
}

variable "db_password" {
  type      = string
  sensitive = true # plan や apply の表示で値を隠す
  default   = "change-me"
}

locals {
  prefix = "${var.env}-${var.server.name}"
}

output "summary" {
  value = "${local.prefix}:${var.server.port}"
}

output "db_password" {
  value     = var.db_password
  sensitive = true # 機密の値を出力するときは明示が必要
}
```

```hcl
# terraform.tfvars（自動で読み込まれる変数の値）
env    = "prod"
server = { name = "web" }
```

```sh
terraform apply -auto-approve
# db_password = <sensitive>
# summary = "prod-web:80"

terraform apply -auto-approve -var='env=qa'   # コマンドラインで上書き
# Error: Invalid value for variable
# env は dev / stg / prod のどれかにしてください。
```

値は `-var`、`*.tfvars` ファイル、環境変数 `TF_VAR_env` などで渡せます。参照するときは `var.名前`・`local.名前` と書きます（`locals` ブロックで定義し、`local.` で参照する点に注意します）。

### 組み込み関数

HCL 自体には関数を定義する構文がなく、Terraform / OpenTofu が用意した組み込み関数を使います。よく使うものを `terraform console` で試します。

```hcl
merge({ a = 1 }, { b = 2 }, { a = 9 })                  # { a = 9, b = 2 }（後のものが優先）
lookup({ dev = "t3.micro" }, "prod", "t3.small")        # "t3.small"（キーがなければ既定値）
concat(["a"], ["b", "c"])                               # ["a", "b", "c"]
flatten([["a"], ["b", ["c"]]])                          # ["a", "b", "c"]
distinct(["a", "b", "a"])                               # ["a", "b"]
zipmap(["web", "db"], [80, 5432])                       # { db = 5432, web = 80 }
keys({ b = 2, a = 1 })                                  # ["a", "b"]
join(",", ["x", "y"])                                   # "x,y"
split(",", "x,y")                                       # ["x", "y"]
replace("hello-world", "-", "_")                        # "hello_world"
coalesce("", "fallback")                                # "fallback"（最初の空でない値）
try(tonumber("abc"), 0)                                 # 0（エラーになったら次の値）
can(regex("^v[0-9]+$", "v12"))                          # true
cidrsubnet("10.0.0.0/16", 8, 1)                         # "10.0.1.0/24"
jsonencode({ name = "web", ports = [80] })              # "{\"name\":\"web\",\"ports\":[80]}"
yamldecode("a: 1\nb: [web, db]").b                      # ["web", "db"]
```

ファイルを読む `file()`・`templatefile()`、日時の `timestamp()`、ハッシュの `sha256()` などもあります。Terraform 1.8 以降と OpenTofu 1.7 以降では、プロバイダーが独自の関数を提供することもできます（`provider::aws::arn_parse(...)` のように呼びます）。

### リソースとデータソース

Terraform の中心は、作りたいものを宣言する `resource` ブロックと、既存の情報を読み取る `data` ブロックです。参照（`aws_vpc.main.id`）を書くとそれが依存関係になり、Terraform が作成の順番を決めます。次の例は AWS プロバイダーが必要です。

```hcl
# network.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0" # 6.x の範囲で最新を使う
    }
  }
}

provider "aws" {
  region = "ap-northeast-1"
}

data "aws_availability_zones" "available" { # 既存の情報を読み取る
  state = "available"
}

resource "aws_vpc" "main" {
  cidr_block = "10.0.0.0/16"
  tags       = { Name = "main" }
}

resource "aws_subnet" "public" {
  vpc_id            = aws_vpc.main.id # 参照 = 暗黙の依存関係
  cidr_block        = cidrsubnet(aws_vpc.main.cidr_block, 8, 1)
  availability_zone = data.aws_availability_zones.available.names[0]
}

output "subnet_id" {
  value = aws_subnet.public.id # apply するまで値は決まらない（known after apply）
}
```

```sh
terraform init        # AWS プロバイダーをダウンロード
terraform plan        # 何が作られるかを確認
terraform apply
```

参照では表せない依存関係は `depends_on = [aws_vpc.main]` で明示します。作った結果は state（`terraform.tfstate`）に記録され、次の `plan` では設定と state と実際のクラウドの差分が表示されます。

### count と for_each

1 つのブロックから複数のリソースを作るには `count`（個数）か `for_each`（マップ・セットの要素ごと）を使います。途中の要素を消したときに番号がずれないので、多くの場合は `for_each` が向いています。

```hcl
# multi.tf
variable "names" {
  type    = list(string)
  default = ["web", "api"]
}

resource "terraform_data" "by_count" {
  count = length(var.names)
  input = "${var.names[count.index]}-${count.index}" # count.index は 0 から
}

resource "terraform_data" "by_key" {
  for_each = { web = 80, api = 8080 }
  input    = "${each.key}:${each.value}" # each.key と each.value
}

output "by_count" {
  value = terraform_data.by_count[*].output
}

output "by_key" {
  value = { for k, r in terraform_data.by_key : k => r.output }
}
```

```sh
terraform apply -auto-approve
# by_count = ["web-0", "api-1"]
# by_key = { api = "api:8080", web = "web:80" }
```

作られたリソースは `terraform_data.by_count[0]`、`terraform_data.by_key["web"]` のように番号やキーで参照します。リストを `for_each` に渡すときは `toset(var.names)` でセットに変換します。

### dynamic ブロック

入れ子のブロックを繰り返したいときは `dynamic` ブロックを使います。セキュリティグループのルールをリストから作る例です（AWS プロバイダーが必要）。

```hcl
# sg.tf
variable "ingress_ports" {
  type    = list(number)
  default = [80, 443]
}

resource "aws_security_group" "web" {
  name   = "web"
  vpc_id = aws_vpc.main.id

  dynamic "ingress" { # ingress ブロックを要素の数だけ作る
    for_each = var.ingress_ports
    content {
      from_port   = ingress.value # ブロック名.value で要素を参照
      to_port     = ingress.value
      protocol    = "tcp"
      cidr_blocks = ["0.0.0.0/0"]
    }
  }
}
```

`dynamic` を多用すると読みにくくなるので、繰り返しが本当に必要なところだけに使います。

### モジュール

ディレクトリ 1 つ分の `.tf` ファイルが 1 つのモジュールです。別のモジュールを `module` ブロックで呼び出し、変数を渡して出力を受け取ります。

```hcl
# modules/greeter/main.tf
variable "name" {
  type = string
}

variable "lang" {
  type    = string
  default = "en"
}

locals {
  words = { en = "Hello", ja = "こんにちは" }
}

output "text" {
  value = "${local.words[var.lang]}, ${var.name}!"
}
```

```hcl
# main.tf
module "en" {
  source = "./modules/greeter" # ローカルのパス
  name   = "HCL"
}

module "ja" {
  source = "./modules/greeter"
  name   = "Terraform"
  lang   = "ja"
}

output "greetings" {
  value = [module.en.text, module.ja.text]
}
```

```sh
terraform init      # モジュールを読み込む（source を変えたら再実行）
terraform apply -auto-approve
# greetings = ["Hello, HCL!", "こんにちは, Terraform!"]
```

Terraform Registry の公開モジュールは `source = "terraform-aws-modules/vpc/aws"` と `version = "~> 6.0"` のように指定して使えます。モジュールにも `count` と `for_each` を付けられます。

### 検証とテスト

変数の `validation` のほか、リソースの前提条件（`precondition`）、作成後の確認（`postcondition`）、全体の継続的な確認（`check`）を書けます。`terraform test` を使うと、`.tftest.hcl` ファイルに書いたテストを実行できます。

```hcl
# main.tf
variable "replicas" {
  type    = number
  default = 2
}

resource "terraform_data" "app" {
  input = { replicas = var.replicas }

  lifecycle {
    precondition {
      condition     = var.replicas >= 1 && var.replicas <= 10
      error_message = "replicas は 1〜10 にしてください。"
    }
  }
}

output "replicas" {
  value = terraform_data.app.input.replicas
}
```

```hcl
# tests/app.tftest.hcl
run "default_value" {
  command = plan # plan だけで確かめる（apply も指定できる）

  assert {
    condition     = output.replicas == 2
    error_message = "既定値は 2 のはず"
  }
}

run "too_many" {
  command = plan
  variables {
    replicas = 50
  }
  expect_failures = [terraform_data.app] # 失敗することを確かめる
}
```

```sh
terraform test
# tests/app.tftest.hcl... in progress
#   run "default_value"... pass
#   run "too_many"... pass
# tests/app.tftest.hcl... tearing down
# tests/app.tftest.hcl... pass
#
# Success! 2 passed, 0 failed.
```

`terraform validate` は構文と型だけを、`terraform test` は実際に plan・apply して値を確かめます。テストではプロバイダーをモックに差し替える `mock_provider` も使えます。

### ほかのツールの HCL

HCL は Terraform 以外の HashiCorp 製品でも使われ、ブロックの種類（スキーマ）はツールごとに違います。Packer でコンテナイメージを作る設定の例です。

```hcl
# docker.pkr.hcl
packer {
  required_plugins {
    docker = {
      source  = "github.com/hashicorp/docker"
      version = "~> 1.1"
    }
  }
}

source "docker" "ubuntu" {
  image  = "ubuntu:24.04"
  commit = true
}

build {
  sources = ["source.docker.ubuntu"]

  provisioner "shell" {
    inline = ["apt-get update", "apt-get install -y curl"]
  }
}
```

```sh
packer init docker.pkr.hcl
packer build docker.pkr.hcl
```

Vault のポリシー（`path "secret/data/app/*" { capabilities = ["read"] }`）や Nomad のジョブ定義も同じ HCL の構文で書きます。OpenTofu は Terraform と同じ HCL を読みますが、`.tofu` という拡張子のファイルや、モジュールの `source` やバックエンドの設定で変数を使える機能など、独自の拡張もあります。

### 練習問題

次のユーザー一覧を `locals` に書き、(1) 役割が `admin` のユーザー名のリスト、(2) ユーザー名からメールアドレス（`名前@example.com`）へのマップ、(3) 役割ごとのユーザー名のマップ を `output` で出力しましょう。

```hcl
users = [
  { name = "alice", role = "admin" },
  { name = "bob", role = "dev" },
  { name = "carol", role = "admin" },
  { name = "dave", role = "dev" },
]
```

<details>
<summary>解答例</summary>

```hcl
# main.tf
locals {
  users = [
    { name = "alice", role = "admin" },
    { name = "bob", role = "dev" },
    { name = "carol", role = "admin" },
    { name = "dave", role = "dev" },
  ]
}

output "admins" {
  value = [for u in local.users : u.name if u.role == "admin"]
}

output "emails" {
  value = { for u in local.users : u.name => "${u.name}@example.com" }
}

output "by_role" {
  value = { for u in local.users : u.role => u.name... }
}

# terraform apply -auto-approve の結果
# admins = ["alice", "carol"]
# by_role = { admin = ["alice", "carol"], dev = ["bob", "dave"] }
# emails = { alice = "alice@example.com", bob = "bob@example.com", ... }
```

</details>
