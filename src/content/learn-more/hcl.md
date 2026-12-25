---
can:
  - { text: YAML を 1 枚足すと設定ファイルが 1 つ増え、消すと消える仕組みを作れる, see: YAML の一覧から設定ファイルを作る }
  - { text: ネットワークの番号の割り当てを計算し、重なりがないことをテストで確かめられる, see: サブネットの割り当て表を計算する }
  - { text: 動いているサーバーを作り直さずに、設定の名前や構成を整理できる, see: 作り直さずに名前を変える moved }
  - { text: クラウドのアカウントも料金もなしに、クラウドの設定をテストできる, see: AWS の設定をアカウントなしで試す }
  - { text: 対応する版ごとのコンテナイメージを、1 つのファイルからまとめてビルドできる, see: Docker Bake で複数のイメージを作る }
note: 前半の例は、main.tf に保存し、terraform init のあとに plan か apply を実行すると手元で試せます。OpenTofu では terraform を tofu と読み替えます。
checked: Terraform 1.17.2 と OpenTofu 1.13.13 で実行（AWS の節は Terraform だけ）。プロバイダーは aws 6.75、local 2.9、random 3.9。AWS にはつながず、モックで確認。Docker Bake は buildx 0.39 の --print で展開結果だけを確かめ、イメージのビルドはしていません
---

## この言語ならではの書き方

### 計画の時点では分からない値

> まだ存在しないサーバーの ID を参照したまま、その先の設定まで書き進める。

```hcl
resource "terraform_data" "server" {
  input = "web"
}

resource "terraform_data" "alarm" {
  for_each = { cpu = 80, disk = 90 }
  input    = "${terraform_data.server.id}: ${each.key} > ${each.value}%"
}
```

```text
  # terraform_data.alarm["cpu"] will be created
  + resource "terraform_data" "alarm" {
      + id     = (known after apply)
      + input  = (known after apply)
```

`plan` は、実物を作る前に設定全体を計算します。ID のように作って初めて決まる値は「未知」という特別な値になり、それを使った文字列や計算の結果も未知になります。参照は順番も決めるので、`apply` では `server` が先に作られ、そのあと 2 つの `alarm` に本物の ID が入ります。

未知のままでは困る場所もあります。いくつ作るかは `plan` で決める必要があるので、`for_each` のキーと `count` には使えません。

```hcl
resource "terraform_data" "bad" {
  for_each = toset([terraform_data.server.id])
  input    = each.key
}
# Error: Invalid for_each argument
# terraform_data.server.id is a string, known only after apply
```

`{ web = terraform_data.server.id }` のように、キーを自分で決めた名前にし、未知の値はマップの値の側に置くと通ります。

### 作り直さずに名前を変える moved

> 動いているものを壊さずに、設定の中の名前を変えたり、管理から外したりする。

`count = 2` と `input = ["tokyo", "osaka"][count.index]` で作った 2 つの `terraform_data.web` があります。これを、番号ではなく地域名で区別する形に直します。

```hcl
resource "terraform_data" "web" {
  for_each = toset(["tokyo", "osaka"])
  input    = each.key
}

moved {
  from = terraform_data.web[0]
  to   = terraform_data.web["tokyo"]
}
moved {
  from = terraform_data.web[1]
  to   = terraform_data.web["osaka"]
}
```

```text
moved なし  Plan: 2 to add, 0 to change, 2 to destroy.
moved あり  # terraform_data.web[1] has moved to terraform_data.web["osaka"]
            # terraform_data.web[0] has moved to terraform_data.web["tokyo"]
            Plan: 0 to add, 0 to change, 0 to destroy.
```

設定と実物は、`terraform_data.web[0]` のような住所で結びついています。設定の住所を変えると、古い住所のものは不要、新しい住所のものは未作成とみなされ、サーバーなら消して作り直されます。`moved` は「これは引っ越しだ」と伝えるブロックで、リソースをモジュールの中へ移すときにも使えます。ほかの環境でも同じ引っ越しが済むまで、設定に残しておきます。

設定からブロックを消すと、実物も削除されます。実物は残して管理だけをやめるときは、代わりに `removed` を書きます。

```hcl
removed {
  from = terraform_data.web

  lifecycle {
    destroy = false
  }
}
# terraform_data.web["osaka"] will no longer be managed by Terraform,
# but will not be destroyed
```

### null は書かなかったのと同じ

> 「指定がなければ相手の既定値に任せる」を、`if` なしでそのまま渡す。

```hcl
variable "upper" {
  type    = bool
  default = null
}

resource "random_string" "id" {
  length = 12
  upper  = var.upper # null なら、この行がないのと同じ
}
# terraform plan                  → upper = true（プロバイダーの既定値）
# terraform plan -var upper=false → upper = false
```

リソースの属性に `null` を渡すと、その属性を書かなかったことになります。空文字や `0` のような「値のある指定」とは区別されるので、相手の既定値を調べて自分の変数に写す必要がありません。

モジュールの変数では、同じ `null` が既定値に戻りません。戻すには `nullable = false` を付けます。

```hcl
# modules/box/main.tf
variable "size" {
  type    = number
  default = 10
}
variable "keep_days" {
  type     = number
  default  = 7
  nullable = false
}
output "result" {
  value = { size = var.size, keep_days = var.keep_days }
}
```

```hcl
# main.tf
module "box" {
  source    = "./modules/box"
  size      = null
  keep_days = null
}
output "box" {
  value = module.box.result # size は null、keep_days は 7
}
```

`size` の `10` は、`size` の行がないときだけ使われます。`null` と書くと「`null` を渡した」ことになります。

### lifecycle で作り直し方を決める

> サーバーを入れ替える順番と、入れ替えのきっかけを、手順ではなく条件で書く。

```hcl
variable "image" {
  default = "app:1"
}
variable "config" {
  default = "log=info"
}

resource "terraform_data" "config" {
  input = var.config
}

resource "terraform_data" "server" {
  input = var.image

  lifecycle {
    create_before_destroy = true                    # 新しいものを作ってから古いものを消す
    replace_triggered_by  = [terraform_data.config] # これが変わったら作り直す
  }
}
```

一度 `apply` したあと、`-var config=log=debug` を付けて `apply` した結果です。

```text
  # terraform_data.server will be replaced due to changes in replace_triggered_by
+/- resource "terraform_data" "server" {

terraform_data.config: Modifications complete after 0s
terraform_data.server: Creating...
terraform_data.server: Creation complete after 0s
terraform_data.server (deposed object 8f2990cb): Destroying...
```

設定には「あるべき姿」しか書かないので、変更をその場の更新で済ませるか、作り直すかは、プロバイダーが属性ごとに決めています。`lifecycle` は、その決まりを上書きします。作り直しの既定の順番は「消してから作る」なので、止められないものには `create_before_destroy` を付けます。名前の重複が許されないサービスでは、新旧が同時に存在できずに失敗するため、名前に乱数などを足します。

`ignore_changes = [tags]` は、ほかの仕組みが書き換える属性を差分から外します。`prevent_destroy = true` は、消す計画をエラーにします。ただし、ブロックごと設定から消すと、この指定も一緒になくなります。

## 一歩進んだ記法

### 入れ子の一覧を 1 段のマップにする

> 「アプリごとの環境の一覧」から、`for_each` に渡せる組み合わせを作る。

```hcl
variable "apps" {
  default = {
    shop = { envs = ["dev", "prod"], port = 8080 }
    blog = { envs = ["prod"], port = 3000 }
  }
}

locals {
  deployments = merge([
    for app, conf in var.apps : {
      for env in conf.envs :
      "${app}-${env}" => { app = app, env = env, port = conf.port }
    }
  ]...)
}

resource "terraform_data" "deploy" {
  for_each = local.deployments
  input    = "${each.value.env}/${each.value.app}:${each.value.port}"
}

output "deployments" {
  value = { for key, r in terraform_data.deploy : key => r.input }
}
# "blog-prod" = "prod/blog:3000"
# "shop-dev"  = "dev/shop:8080"
# "shop-prod" = "prod/shop:8080"
```

リソースの中に二重のループは書けません。`for_each` が受け取るのは 1 段のマップだけなので、先にすべての組み合わせを並べたマップを作ります。内側の `for` がアプリごとのマップを作り、外側の `for` がそれを一覧にします。最後の `...` は、一覧の要素を 1 つずつ別の引数として `merge` に渡す記号です。付けないと `arguments must be maps or objects, got "tuple"` で止まります。

キーの `"shop-dev"` は state の中の住所になります。番号ではなく、あとから変わらない値を組み合わせて作ります。元の一覧に例外がなく、全部の環境に全部のアプリを置くだけなら `setproduct(["dev", "prod"], ["shop", "blog"])` で足ります。

### あるかないかを 0 個か 1 個で表す

> `if` 文のない言語で、環境によって作ったり作らなかったりする。

```hcl
variable "enable_cache" {
  type    = bool
  default = false
}

resource "terraform_data" "cache" {
  count = var.enable_cache ? 1 : 0
  input = "redis"
}

output "cache" {
  value = one(terraform_data.cache[*].input)
}
output "cache_urls" {
  value = [for name in terraform_data.cache[*].input : "${name}:6379"]
}
# enable_cache = false → cache は null、cache_urls は []
# enable_cache = true  → cache は "redis"、cache_urls は ["redis:6379"]
```

`count` を付けたリソースは、1 個でも一覧として扱われます。`terraform_data.cache[0].input` と書くと、作らなかった環境で `The given key does not identify an element in this collection value: the collection has no elements.` になります。`[*]` は 0 個なら空の一覧を返し、`one()` は空なら `null`、1 個ならその値を返すので、どちらの環境でも同じ式で済みます。

`[*]` は一覧でない値にも使え、`null` なら `[]`、値なら 1 個の一覧になります。入れ子のブロックを出すかどうかも、`dynamic` の `for_each = var.logging[*]` と書けば、変数が `null` のときだけ消えます。OpenTofu 1.11 以降には、一覧にせずに切り替える `lifecycle { enabled = var.enable_cache }` もあります。

### ephemeral で秘密を記録に残さない

> パスワードやトークンを、使うときだけ渡して、state のファイルに残さない。

Terraform 1.10 以降と OpenTofu 1.11 以降の機能です。

```hcl
variable "db_password" {
  type      = string
  sensitive = true # 画面では隠れるが、記録には残る
}
variable "api_token" {
  type      = string
  ephemeral = true # 記録に残らない
}

resource "terraform_data" "db" {
  input = var.db_password
}

resource "terraform_data" "notify" {
  provisioner "local-exec" {
    command     = "printf %s \"$TOKEN\" | sha256sum > token.sha256"
    environment = { TOKEN = var.api_token }
  }
}
```

```sh
export TF_VAR_db_password=hunter2 TF_VAR_api_token=tok_12345
terraform apply -auto-approve
grep hunter2 terraform.tfstate     # "value": "hunter2" が見つかる
grep tok_12345 terraform.tfstate   # 何も出ない
```

`apply` の結果は、次の差分を計算するために state（`terraform.tfstate`）へ保存されます。`sensitive` が隠すのは画面の表示だけで、state には平文で残ります。`ephemeral` の値は、保存される場所に置こうとした時点でエラーになります。

```hcl
resource "terraform_data" "bad" {
  input = var.api_token
}
# Error: Invalid use of ephemeral value
# Ephemeral values are not valid for "input", because it is not a write-only
# attribute and must be persisted to state.
```

渡せるのは、プロバイダーの設定、`provisioner`、書き込み専用の属性です。書き込み専用の属性は、Terraform では 1.11 以降です。AWS なら、`aws_db_instance` の `password` の代わりに `password_wo` を使います。値を覚えていないので、パスワードを変えても差分には出ません。変えたことは、`password_wo_version` の数字を増やして伝えます。

## 小さな実装例

### YAML の一覧から設定ファイルを作る

> サイトの追加や削除を、HCL に触らず YAML のファイルの増減だけで済ませる。

`services` フォルダーの YAML を読み、サイトごとに Nginx の設定ファイルを書き出します。まず、データとひな形を用意します。

```yaml
# services/shop.yaml
hosts: [10.0.1.10, 10.0.1.11]
port: 8080
max_body: 20m
```

```yaml
# services/blog.yaml
hosts: [10.0.2.10]
port: 3000
```

ひな形は `site.conf.tftpl` です。

```text
upstream ${name} {
%{ for host in hosts ~}
    server ${host}:${port};
%{ endfor ~}
}

server {
    server_name ${name}.example.com;
%{ if max_body != null ~}
    client_max_body_size ${max_body};
%{ endif ~}
    location / { proxy_pass http://${name}; }
}
```

`main.tf` です。

```hcl
terraform {
  required_providers {
    local = { source = "hashicorp/local", version = "~> 2.5" }
  }
}

locals {
  dir = "${path.module}/services"
  services = {
    for f in fileset(local.dir, "*.yaml") :
    trimsuffix(f, ".yaml") => yamldecode(file("${local.dir}/${f}"))
  }
}

resource "local_file" "site" {
  for_each        = local.services
  filename        = "${path.module}/out/${each.key}.conf"
  file_permission = "0644"

  content = templatefile("${path.module}/site.conf.tftpl", {
    name     = each.key
    hosts    = each.value.hosts
    port     = each.value.port
    max_body = try(each.value.max_body, null)
  })
}
```

```sh
terraform init
terraform apply -auto-approve
cat out/shop.conf
```

```text
upstream shop {
    server 10.0.1.10:8080;
    server 10.0.1.11:8080;
}

server {
    server_name shop.example.com;
    client_max_body_size 20m;
    location / { proxy_pass http://shop; }
}
```

`services/blog.yaml` を消して `plan` すると、`out/blog.conf` を消す計画になります。

```text
  # local_file.site["blog"] will be destroyed
  # (because key ["blog"] is not in for_each map)
Plan: 0 to add, 0 to change, 1 to destroy.
```

「消えたファイルを探して削除する」処理はどこにも書いていません。前回作ったものの記録と、今の YAML から計算した一覧を比べて、差だけが実行されます。`local_file` を DNS の記録や監視のルールに替えても、読み込みの部分は同じです。

ひな形の `~` は、その側にある改行と空白を消します。付けないと、`%{ for … }` の行が空行として残ります。YAML に `max_body` がないサイトでは、`try` が `null` を返し、`%{ if }` の中が出力されません。

### サブネットの割り当て表を計算する

> 用途と場所の一覧から、重ならないネットワークの範囲を自動で切り分ける。

1 つのアドレス範囲を、用途（tier）と場所（zone）の組み合わせに切り分ける表を作ります。プロバイダーは使いません。`main.tf` です。

```hcl
variable "cidr" {
  type    = string
  default = "10.0.0.0/16"

  validation {
    condition     = can(cidrsubnets(var.cidr, local.slots[*].bits...))
    error_message = "${var.cidr} には、この区画がすべて入りません。"
  }
}
variable "zones" {
  type    = list(string)
  default = ["a", "c", "d"]
}
variable "tiers" { # bits は、元の範囲から区画までに増やすビット数
  type = list(object({ name = string, bits = number }))
  default = [
    { name = "app", bits = 4 },
    { name = "public", bits = 8 },
    { name = "db", bits = 8 },
  ]
}

locals {
  slots = flatten([
    for tier in var.tiers : [
      for zone in var.zones : { key = "${tier.name}-${zone}", bits = tier.bits }
    ]
  ])
  cidrs = cidrsubnets(var.cidr, local.slots[*].bits...)
}

output "subnets" {
  value = zipmap(local.slots[*].key, local.cidrs)
}
```

`tests/subnets.tftest.hcl` で、割り当てと、入りきらない場合を確かめます。

```hcl
run "three_zones" {
  command = plan

  assert {
    condition     = output.subnets["db-d"] == "10.0.53.0/24"
    error_message = "db-d は ${output.subnets["db-d"]} でした。"
  }
  assert {
    condition     = length(distinct(values(output.subnets))) == 9
    error_message = "同じ範囲が 2 度割り当てられています。"
  }
}

run "too_narrow" {
  command = plan
  variables { cidr = "10.0.0.0/28" }
  expect_failures = [var.cidr]
}
```

```sh
terraform init
terraform test
terraform apply -auto-approve
```

```text
Success! 2 passed, 0 failed.

subnets = tomap({
  "app-a" = "10.0.0.0/20"
  "app-c" = "10.0.16.0/20"
  "app-d" = "10.0.32.0/20"
  "db-a" = "10.0.51.0/24"
  "db-c" = "10.0.52.0/24"
  "db-d" = "10.0.53.0/24"
  "public-a" = "10.0.48.0/24"
  "public-c" = "10.0.49.0/24"
  "public-d" = "10.0.50.0/24"
})
```

`cidrsubnets` は、先頭から詰めて範囲を切り出す組み込み関数です。IP アドレスの計算が言語の標準にあるので、表計算で番号を管理しなくて済みます。`local.slots[*].bits...` は、9 個の数を 1 つずつ引数として渡しています。

順番に詰めるので、途中に足すと後ろがずれます。`zones` に `"e"` を足すと、`db-a` は `10.0.51.0/24` から `10.0.68.0/24` に変わります。クラウドのサブネットは範囲を変えると作り直しになるので、新しい用途は `tiers` の最後に足し、増やす予定のある場所は初めから入れておきます。

## ライブラリと組み合わせる

### AWS の設定をアカウントなしで試す

> 料金も認証もなしで、環境ごとに違う設定が正しく組み立つかを確かめる。

[Terraform](/entries/terraform/) 1.7 以降で使えます。プロバイダーは `terraform init` がダウンロードします（展開すると 700 MB を超えます）。`main.tf` は、本番と開発で消し方を変えるログ置き場です。

```hcl
terraform {
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
}

variable "env" { type = string }

data "aws_caller_identity" "me" {}

resource "aws_s3_bucket" "logs" {
  bucket        = "logs-${var.env}-${data.aws_caller_identity.me.account_id}"
  force_destroy = var.env != "prod" # 本番以外は、中身ごと消してよい
}

resource "aws_s3_bucket_lifecycle_configuration" "logs" {
  bucket = aws_s3_bucket.logs.id

  rule {
    id     = "expire"
    status = "Enabled"
    filter {}
    expiration { days = var.env == "prod" ? 365 : 7 }
  }
}
```

`tests/logs.tftest.hcl` で、AWS を偽物に差し替えます。

```hcl
mock_provider "aws" {
  mock_data "aws_caller_identity" {
    defaults = { account_id = "123456789012" }
  }
}

run "prod" {
  variables { env = "prod" }

  assert {
    condition     = aws_s3_bucket.logs.bucket == "logs-prod-123456789012"
    error_message = "名前の形が違います: ${aws_s3_bucket.logs.bucket}"
  }
  assert {
    condition     = !aws_s3_bucket.logs.force_destroy
    error_message = "本番のログは、中身ごと消せないようにします。"
  }
}

run "dev" {
  variables { env = "dev" }

  assert {
    condition = (
      aws_s3_bucket_lifecycle_configuration.logs.rule[0].expiration[0].days == 7
    )
    error_message = "開発環境のログは 7 日で消します。"
  }
}
```

```sh
terraform init
terraform test    # Success! 2 passed, 0 failed.
```

`terraform_data` だけの設定と違い、[AWS](/entries/aws/) のリソースには実物を作る相手が要ります。`mock_provider` を書かずに `terraform test` を実行すると、本物の AWS にバケットを作り、終わってから消します。偽物に替えると、ID や ARN のように AWS が決める値には適当な文字列が入り、決まった値が必要なものだけ `mock_data` や `mock_resource` で指定します。

属性の名前や値の検査は、本物のプロバイダーのものが働きます。`status = "On"` と書くと `value must be one of: ["Disabled" "Enabled"]` で失敗します。確かめられないのは AWS の側の事情です。権限の不足や、ほかの人がすでに使っているバケット名は、実際に作るまで分かりません。

### Docker Bake で複数のイメージを作る

> 長い `docker build` コマンドの並びを、変数と組み合わせを使った 1 つのファイルにする。

[Docker](/entries/docker/) の Buildx に同梱されています。`docker-bake.hcl` に保存します。

```hcl
variable "TAG" { default = "dev" }
variable "REGISTRY" { default = "ghcr.io/example" }

function "image" {
  params = [name]
  result = "${REGISTRY}/${name}:${TAG}"
}

group "default" {
  targets = ["api", "worker"]
}

target "_common" {
  platforms = ["linux/amd64", "linux/arm64"]
  labels    = { "org.opencontainers.image.version" = TAG }
}

target "api" {
  inherits = ["_common"]
  context  = "./api"
  tags     = [image("api")]
}

target "worker" {
  name     = "worker-py${replace(py, ".", "")}"
  inherits = ["_common"]
  matrix   = { py = ["3.12", "3.13"] } # 版ごとに 1 つずつ target ができる
  context  = "./worker"
  args     = { PYTHON_VERSION = py }
  tags     = [image("worker-py${py}")]
}
```

```sh
TAG=1.4.0 docker buildx bake --print    # ビルドせずに、展開した結果を JSON で見る
TAG=1.4.0 docker buildx bake            # api と worker 2 種類を並べてビルドする
```

```text
api           ghcr.io/example/api:1.4.0
worker-py312  ghcr.io/example/worker-py3.12:1.4.0  PYTHON_VERSION=3.12
worker-py313  ghcr.io/example/worker-py3.13:1.4.0  PYTHON_VERSION=3.13
```

上は `--print` の結果から、名前、タグ、引数を抜き出したものです。2 つの `platforms` をまとめてビルドするには、containerd のイメージストアか `docker-container` ドライバーが要ります。ブロック、`${ }`、条件式、`replace` などの関数は Terraform の設定と同じですが、ブロックの種類と参照の仕方は Bake のものです。変数は `var.TAG` ではなく `TAG` と書き、同じ名前の環境変数がそのまま上書きします。Terraform では定義できない関数も、`function` ブロックで作れます。

コマンドで書くなら、`docker build --platform … --build-arg PYTHON_VERSION=3.12 -t … ./worker` を 3 回並べ、共通の部分を毎回写します。`matrix` を使うときは、`name` で target ごとの名前を付けます。使えるのは英数字と `_` と `-` だけなので、`"worker-py${py}"` のままだと `3.12` の `.` のために `Invalid name; only "[a-zA-Z0-9_-]+" are allowed` で止まります。
