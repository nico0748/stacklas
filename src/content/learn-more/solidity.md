---
can:
  - { text: 預かったお金を、作った人でも約束の条件どおりにしか動かせない仕組みにできる, see: 目標に届かなければ返金する募金 }
  - { text: 決めた人数の承認がそろうまで、誰にも動かせない金庫を作れる, see: 3 人のうち 2 人の承認で動く金庫 }
  - { text: すべてが公開される場所で、入札額だけを締め切りまで隠せる, see: 締め切りまで金額を隠す入札 }
  - { text: ウォレットや取引所がそのまま扱える、標準の規格のトークンを発行できる, see: OpenZeppelin 5 でトークンを作る }
  - { text: 手数料を持たない利用者の操作を、署名だけ受け取って代わりに実行できる, see: 署名だけを集めて代わりに送る }
note: 短くするため、先頭の SPDX と pragma の 2 行を省いています（なくても警告が出るだけです）。関数の中のコメントの値は、その関数を呼んだ結果です。
checked: Solidity 0.9.0 と Foundry 1.7.1 で実行。OpenZeppelin Contracts 5.6.1、Hardhat 3.25、viem 2.58 の例は Solidity 0.8.39。どれも手元のメモリの中のチェーンで動かし、公開のネットワークには送っていません
---

## この言語ならではの書き方

### 分数のまま計算されるリテラル

> 小数の型がない言語で、利率や手数料の計算を狂わせずに書く。

```solidity
contract Rates {
    function literals() external pure returns (uint256, uint256, uint256) {
        return (1 / 2 * 10, 0.3 ether, 1.5 hours);  // 5, 300000000000000000, 5400
    }

    function variables() external pure returns (uint256, uint256) {
        uint256 one = 1;
        uint256 two = 2;
        return (one / two * 10, one * 10 / two);    // 0, 5
    }

    function fee(uint256 amount, uint256 bps) external pure returns (uint256) {
        return amount * bps / 10_000;               // 率は 1 万分の 1 単位の整数で持つ
        // fee(1 ether, 30) は 3000000000000000、fee(333, 30) は 0
    }
}
```

リテラルだけの式は、コンパイラが分数のまま計算し、最後の値が整数なら型に収めます。`1 / 2 * 10` が 5 になり、`0.3 ether` と書けるのはこのためです。最後まで分数のままだと、`uint256 x = 1 / 2;` は `Type rational_const 1 / 2 is not implicitly convertible to expected type uint256` で止まります。

変数が 1 つでも入ると実行時の整数の割り算になり、端数はその場で切り捨てられます。掛け算を先に、割り算を最後に書きます。`fee(333, 30)` が 0 になるように、端数はいつも手数料を受け取る側の損になります。切り上げるには、OpenZeppelin の `Math.mulDiv(amount, bps, 10_000, Math.Rounding.Ceil)` を使います。

### 呼び出すたびに替わる msg.sender

> ログインの仕組みを作らずに、誰が呼んだかを確かめて権限を決める。

```solidity
contract Inbox {
    function sender() public view returns (address) {
        return msg.sender;
    }

    function direct() external view returns (address) {
        return sender();                     // 呼んだ人のアドレス
    }

    function viaThis() external view returns (address) {
        return this.sender();                // Inbox 自身のアドレス
    }
}

contract Relay {
    function ask(Inbox inbox) external view returns (address, address) {
        return (inbox.sender(), tx.origin);  // Relay のアドレス、最初に署名した人
    }
}
```

`msg.sender` は、今の呼び出しを直接行った相手のアドレスです。取引は署名で確かめられるので、別人を名乗れません（署名の要らない読み取りだけの呼び出しでは、誰にでもなれます）。`sender()` は同じ呼び出しの続きなので値が変わらず、`this.sender()` と `inbox.sender()` は新しい外部呼び出しなので、呼んだコントラクトに替わります。コントラクトも人と同じ形のアドレスと残高を持つので、トークンの持ち主や、別のコントラクトの管理者になれます。

`tx.origin` は、途中に何を挟んでも最初に署名した人のままです。これで権限を調べると、管理者をだまして別のコントラクトを呼ばせるだけで、そこから管理者のふりをした呼び出しが通ります。権限には `msg.sender` を使います。

### 4 バイトで決まる呼び出し先

> 用意していない関数の呼び出しや、ただの送金も、自分の処理で受け取る。

```solidity
contract Counter {
    uint256 public total;
    event Unknown(bytes4 selector, uint256 size);

    function add(uint256 n) external { total += n; }

    receive() external payable {}      // データが空の送金はここに来る
    fallback() external payable {      // どの関数にも当てはまらなければここに来る
        emit Unknown(msg.sig, msg.data.length);
    }
}

contract Caller {
    function selectors() external pure returns (bytes4, bytes4) {
        return (Counter.add.selector, bytes4(keccak256("add(uint256)")));
        // どちらも 0x1003e2d2
    }

    function addRaw(address counter, string calldata name) external returns (bool ok) {
        (ok, ) = counter.call(abi.encodeWithSignature(name, 5));
        // addRaw(c, "add(uint256)") は true で、total が 5 増える
        // addRaw(c, "add(uint)")    も true だが、total は増えず Unknown が出る
    }
}
```

外から届くのは関数名ではなくバイト列で、先頭の 4 バイト（セレクター）が呼び先を表します。値は「関数名と引数の型」のハッシュの先頭 4 バイトです。コンパイラは、これを見て各関数へ振り分けるコードを自動で作り、当てはまらないものを `fallback` に渡します。

型の別名 `uint` は、セレクターを計算する前に `uint256` と書く決まりです。文字列で書くとコンパイラは間違いに気づけず、相手に `fallback` があると呼び出しも成功します。相手の型が分かっているなら、引数を `Counter counter` で受けて `counter.add(5)` と書きます。バイト列が必要なときは、引数の型まで調べる `abi.encodeCall(Counter.add, (5))` を使います。

`addRaw` のように呼び先と中身を外から指定できる関数を、資産や権限を持つコントラクトに置いてはいけません。誰でもその立場を借りて呼び出せます。また、この `Counter` には ether を送り出す関数がないので、送金した分は二度と取り出せません。

### 変数の並び順で変わる手数料

> 宣言の順番を入れ替えるだけで、書き込みにかかるガスを減らす。

```solidity
contract Loose {
    uint64 start;        // スロット 0
    uint256 amount;      // スロット 1
    uint64 end;          // スロット 2
    function set() external { (start, amount, end) = (1, 2, 3); }  // 87,659 ガス
}

contract Tight {
    uint64 start;        // スロット 0
    uint64 end;          // スロット 0（start の隣に詰まる）
    uint256 amount;      // スロット 1
    bytes32 private pin = "1234";                                  // スロット 2
    function set() external { (start, amount, end) = (1, 2, 3); }  // 65,809 ガス
}
```

状態変数は、32 バイトの区画（スロット）に宣言した順で置かれます。隣り合った小さい型は、収まる限り同じスロットに入ります。0 だったスロットに初めて書くには 1 つにつき約 2 万ガスかかるので、一緒に書き換える小さい変数を並べると、その分だけ減ります（コードの中の値は、最適化なしの Hardhat で測ったもので、取引の基本料 21,000 を含みます）。構造体の中の並びも同じです。Foundry では `forge inspect Tight storageLayout` で配置を表にできます。

配置が決まっているので、`private` の値も外から読めます。

```ts
// Hardhat 3 と viem で、デプロイした Tight のスロット 2 を読む
const client = await viem.getPublicClient();
console.log(await client.getStorageAt({ address: tight.address, slot: "0x2" }));
// 0x3132333400000000000000000000000000000000000000000000000000000000（"1234"）
```

`private` が止めるのは、ほかのコントラクトのコードからの参照だけです。パスワードや抽選の当たり番号は、変数に入れた時点で公開したのと同じです。

### 時計は呼ばれたときにだけ進む

> 時間とともに増える引き出し可能な額を、定期実行なしで正しく出す。

```solidity
contract Vesting {
    address public immutable to;
    uint256 public immutable total = msg.value;
    uint256 public immutable start = block.timestamp;
    uint256 public immutable duration;
    uint256 public claimed;

    constructor(address to_, uint256 duration_) payable {
        (to, duration) = (to_, duration_);
    }

    function vested() public view returns (uint256) {
        uint256 passed = block.timestamp - start;
        return passed >= duration ? total : total * passed / duration;
    }

    function claim() external {
        uint256 amount = vested() - claimed;    // 前回からの差額だけを渡す
        claimed += amount;
        (bool ok, ) = to.call{value: amount}("");
        require(ok, "transfer failed");
    }
}
// 4 ether を 100 days かけて渡す設定で、25 日後の vested() は 1 ether、50 日後は 2 ether
```

コントラクトは、誰かに呼ばれている間しか動きません。タイマーも定期実行もないので、「毎日少しずつ増やす」処理は書けません。代わりに、最後に確定した値と時刻だけを保存し、呼ばれたときに経過時間から今の値を計算します。利息や、期限切れの判定も同じ形です。

`block.timestamp` は、その呼び出しが入ったブロックの時刻です。1 つのブロックの中では何度読んでも同じで、値も前もって予想できるので、くじの乱数の材料にはできません。

### 失敗した呼び出しだけを巻き戻す

> まとめて処理する途中で 1 件が失敗しても、その分だけ取り消して続ける。

```solidity
contract Batch {
    error Odd(uint256 value);
    event Failed(uint256 value, bytes4 reason);
    uint256[] public done;

    function step(uint256 value) external {
        require(msg.sender == address(this), "self only");
        done.push(value);
        if (value % 2 == 1) revert Odd(value);     // 直前の push も取り消される
    }

    function run(uint256[] calldata values) external {
        for (uint256 i = 0; i < values.length; i++) {
            try this.step(values[i]) {
            } catch (bytes memory reason) {
                emit Failed(values[i], bytes4(reason));
            }
        }
    }

    function all() external view returns (uint256[] memory) {
        return done;    // run([2, 3, 4, 5]) のあとは [2, 4]
    }
}
```

`revert` が取り消すのは、その外部呼び出しの中で起きた変更すべてです。配列への追加も、送金も、発行したイベントも残りません。`this.step()` は自分への外部呼び出しなので、1 件ごとに取り消しの範囲を区切れます。ただの `step()` を `try` に書くと、`Try can only be used with external function calls and contract creation calls` でコンパイルが止まります。

`reason` の先頭 4 バイトはエラーの種類を表し、`Odd.selector` と比べられます。`catch` が受けるのは、呼んだ先で起きた失敗だけです。コードのないアドレスを `try` で呼ぶと、呼ぶ前の確認で自分の側が失敗し、`catch` に入らず全体が取り消されます。

## 一歩進んだ記法

### 自作の型に演算子を付ける

> 小数を専用の型にして、ただの整数と混ぜたらコンパイルで止める。

```solidity
type Wad is uint256;                         // 1.0 を 1e18 で表す小数
using {add as +, mul as *, lt as <, toWei} for Wad global;

function add(Wad a, Wad b) pure returns (Wad) {
    return Wad.wrap(Wad.unwrap(a) + Wad.unwrap(b));
}
function mul(Wad a, Wad b) pure returns (Wad) {
    return Wad.wrap(Wad.unwrap(a) * Wad.unwrap(b) / 1e18);
}
function lt(Wad a, Wad b) pure returns (bool) {
    return Wad.unwrap(a) < Wad.unwrap(b);
}
function toWei(Wad a) pure returns (uint256) {
    return Wad.unwrap(a);
}

contract Interest {
    Wad constant RATE = Wad.wrap(1.05e18);   // 1.05 倍

    function afterYears(uint256 principal, uint256 n) external pure returns (uint256) {
        Wad sum = Wad.wrap(principal);
        for (uint256 i = 0; i < n; i++) sum = sum * RATE;
        return sum.toWei();                  // afterYears(100 ether, 2) は 110.25 ether
    }
}
```

`type Wad is uint256` は、中身が `uint256` のまま、型だけを別にします。`wrap` と `unwrap` を通さないと行き来できず、演算子も最初は 1 つもありません。`using {…} for Wad global` で、コントラクトの外に書いた関数を演算子やメソッドとして付けます。`global` を付けると、この型を `import` した先でも使えます。

`a + 1` と書くと `The type of the second operand of this user-defined binary operator + does not match the type of the first operand, which is Wad.` で止まり、桁のそろっていない足し算に気づけます。演算子を付けられるのは `type … is …` で作った型だけで、構造体には付けられません。

### abi.encode と encodePacked

> 値をバイト列に変えて、ハッシュの材料や、ほかのコントラクトの呼び出しに使う。

```solidity
interface IToken {
    function transfer(address to, uint256 amount) external returns (bool);
}

contract Encoding {
    address private immutable owner = msg.sender;

    function collide() external pure returns (bool packed, bool padded) {
        packed = keccak256(abi.encodePacked("ab", "c"))
            == keccak256(abi.encodePacked("a", "bc"));
        padded = keccak256(abi.encode("ab", "c")) == keccak256(abi.encode("a", "bc"));
        // true, false
    }

    function pay(address token, address to, uint256 amount) external returns (bool) {
        require(msg.sender == owner, "owner only");    // ないと誰でも持ち出せる
        bytes memory data = abi.encodeCall(IToken.transfer, (to, amount));
        (bool ok, bytes memory result) = token.call(data);
        require(ok, "call failed");
        return abi.decode(result, (bool));   // 戻り値のバイト列を型に戻す
    }
}
```

`mapping` のキーや署名の対象には、複数の値を 1 つのハッシュにまとめて使います。`abi.encode` は値を 32 バイト単位にそろえ、文字列には長さも付けます。`abi.encodePacked` は詰めてつなぐだけなので、`"ab", "c"` と `"a", "bc"` が同じバイト列になります。可変長の値を 2 つ以上並べてハッシュを取ると、別の内容で同じハッシュを作られるので、`abi.encode` を使います。

`abi.encodeCall` は、関数の宣言と引数を照らし合わせます。`(amount, to)` と順番を間違えると `Cannot implicitly convert component at position 0 …` で止まります。型を文字列で書く `encodeWithSignature` では、同じ間違いがそのまま送られます。`pay` はこのコントラクトが持つトークンを動かすので、呼べる人を限っています。実際の送金には、`bool` を返さないトークンにも対応する OpenZeppelin の `SafeERC20` を使います。

### delegatecall で処理を入れ替える

> アドレスと保存した値を残したまま、公開したあとのコントラクトの処理を直す。

```solidity
contract CounterV1 {
    uint256 public count;
    function increment() external virtual { count += 1; }
}
contract CounterV2 is CounterV1 {
    function increment() external override { count += 10; }
}

contract Proxy layout at
    0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc
{
    address private implementation;
    address private immutable admin = msg.sender;

    constructor(address first) { implementation = first; }

    function upgradeTo(address next) external {
        require(msg.sender == admin, "admin only");
        implementation = next;
    }

    fallback(bytes calldata data) external payable returns (bytes memory) {
        (bool ok, bytes memory result) = implementation.delegatecall(data);
        if (!ok) assembly { revert(add(result, 32), mload(result)) }
        return result;
    }
}
// CounterV1(address(proxy)).increment() のあと count() は 1
// upgradeTo(V2 のアドレス) をして increment() すると、count() は 11
```

デプロイしたコードは書き換えられません。そこで利用者には `Proxy` のアドレスを教え、届いた呼び出しをそのまま別のコントラクトへ回します。`delegatecall` は相手のコードだけを借りる呼び出しで、読み書きするのは `Proxy` 自身のストレージです。だから V2 に替えても `count` の値が残ります。

`layout at`（0.8.29 以降）は、状態変数を置き始めるスロットを指定します。付けないと `implementation` も `count` もスロット 0 になり、`increment()` が転送先のアドレスを 1 ずらして、以後の呼び出しは何もない所へ飛びます。長い 16 進数は、転送先を置く場所として ERC-1967 という規格が決めた値です。実際のサービスでは、初期化や権限の確認まで含む OpenZeppelin の `ERC1967Proxy` と `UUPSUpgradeable` を使います。

### 多重継承で super が進む順番

> 手数料や上限の機能を別々に書き、重ねる順番を `is` の並びで決める。

```solidity
contract Token {
    function move() public virtual returns (string memory) { return "Token"; }
}
contract Fee is Token {
    function move() public virtual override returns (string memory) {
        return string.concat("Fee > ", super.move());
    }
}
contract Limit is Token {
    function move() public virtual override returns (string memory) {
        return string.concat("Limit > ", super.move());
    }
}

contract ShopA is Fee, Limit {
    function move() public override(Fee, Limit) returns (string memory) {
        return super.move();       // "Limit > Fee > Token"
    }
}
contract ShopB is Limit, Fee {
    function move() public override(Fee, Limit) returns (string memory) {
        return super.move();       // "Fee > Limit > Token"
    }
}
```

継承元は 1 列に並べ直され、`is` の右に書いたものから先に動きます。`super` は「親」ではなく「この列の次」を指します。`Limit` の親は `Token` だけなのに、`ShopA` の中では `Limit` の `super.move()` が `Fee` を呼びます。2 つの機能が互いを知らなくても、どちらも 1 回ずつ通ります。

`super.move()` の代わりに `Token.move()` と名指しすると、間の `Fee` が飛ばされます。`is` には土台になるものから順に書きます。`is Fee, Token` のように逆にすると、`Linearization of inheritance graph impossible` でコンパイルが止まります。

### 作る前にアドレスが決まる new

> まだ存在しないコントラクトの宛先を先に知らせ、必要になってから作る。

```solidity
contract Pocket {
    address public immutable owner;
    constructor(address owner_) { owner = owner_; }
    receive() external payable {}

    function sweep() external {
        (bool ok, ) = owner.call{value: address(this).balance}("");
        require(ok, "transfer failed");
    }
}

contract PocketFactory {
    function addressOf(address owner, bytes32 salt) public view returns (address) {
        bytes32 codeHash =
            keccak256(abi.encodePacked(type(Pocket).creationCode, abi.encode(owner)));
        bytes32 hash =
            keccak256(abi.encodePacked(bytes1(0xff), address(this), salt, codeHash));
        return address(uint160(uint256(hash)));
    }

    function create(address owner, bytes32 salt) external returns (Pocket) {
        return new Pocket{salt: salt}(owner);    // addressOf(owner, salt) の場所にできる
    }
}
```

コントラクトは、実行中に別のコントラクトを `new` で作れます。`{salt: …}` を付けると、アドレスは「作る側のアドレス、`salt`、作るコードと引数」だけから決まります（CREATE2）。注文ごとに `salt` を変えて入金先を案内し、入金があったものだけ `create` して `sweep` すれば、使われない注文のデプロイ代がかかりません。デプロイ前のアドレスにも送金でき、残高はそのまま残ります。

同じ `salt` と引数で 2 度作ると失敗します。引数を変えると、`salt` が同じでも別のアドレスになります。毎回違う場所でよいなら、`salt` を付けないただの `new Pocket(owner)` で足ります。

## 小さな実装例

### 目標に届かなければ返金する募金

> 集めたお金の行き先を、期限と目標額だけで決まるようにする。

期限までに目標額が集まれば作った人が受け取り、集まらなければ出した人が取り戻せる募金です。`forge init` で作ったプロジェクトの `src/Crowdfund.sol` に保存します。

```solidity
contract Crowdfund {
    address public immutable creator = msg.sender;
    uint256 public immutable goal;
    uint256 public immutable deadline;
    uint256 public raised;
    mapping(address backer => uint256) public pledged;

    error NotAllowedNow();

    constructor(uint256 goal_, uint256 period) {
        goal = goal_;
        deadline = block.timestamp + period;
    }

    function pledge() external payable {              // 期間中：誰でも出せる
        require(block.timestamp < deadline, NotAllowedNow());
        pledged[msg.sender] += msg.value;
        raised += msg.value;
    }

    function collect() external {                     // 目標達成：作った人へ送る
        require(block.timestamp >= deadline && raised >= goal, NotAllowedNow());
        _send(creator, address(this).balance);
    }

    function refund() external {                      // 未達：出した人が自分の分を取り戻す
        require(block.timestamp >= deadline && raised < goal, NotAllowedNow());
        uint256 amount = pledged[msg.sender];
        pledged[msg.sender] = 0;
        _send(msg.sender, amount);
    }

    function _send(address to, uint256 amount) private {
        (bool ok, ) = to.call{value: amount}("");
        require(ok, "transfer failed");
    }
}
```

30 日の期限を待たずに確かめるテストです。`test/Crowdfund.t.sol` に保存します。

```solidity
import {Test, console} from "forge-std/Test.sol";
import {Crowdfund} from "../src/Crowdfund.sol";

contract CrowdfundTest is Test {
    Crowdfund fund = new Crowdfund(10 ether, 30 days);
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");

    function pledge(address who, uint256 amount) internal {
        hoax(who, amount);                            // amount を持たせ、who として呼ぶ
        fund.pledge{value: amount}();
    }

    function test_refund() public {
        pledge(alice, 3 ether);
        pledge(bob, 2 ether);
        vm.prank(alice);                              // 次の呼び出しだけ alice になる
        vm.expectRevert(Crowdfund.NotAllowedNow.selector);
        fund.refund();                                // 期間中は取り戻せない

        skip(30 days);                                // 時計を 30 日進める
        vm.expectRevert(Crowdfund.NotAllowedNow.selector);
        fund.collect();                               // 目標未達なので引き出せない
        vm.prank(alice);
        fund.refund();
        console.log("alice %e / fund %e", alice.balance, address(fund).balance);
    }
}
```

```sh
forge test -vv --match-path test/Crowdfund.t.sol
```

```text
[PASS] test_refund() (gas: 119021)
Logs:
  alice 3e18 / fund 2e18
```

お金は `Crowdfund` 自身の残高に入り、外へ出る道は `collect` と `refund` の 2 つだけです。作った人が途中で持ち出す関数は、書いていないので存在しません。公開後に条件を変えることもできず、出す人は送る前にコードを読んで確かめられます。

返金を `for` で全員に配らず、1 人ずつ取りに来る形にしています。まとめて配ると、受け取りを拒否するアドレスが 1 つあるだけで全員の返金が止まり、人数が増えると 1 回の取引に収まりません。

### 締め切りまで金額を隠す入札

> 送った内容がすべて公開されるチェーンの上で、入札額を伏せたまま競う。

先に金額のハッシュだけを出し、締め切り後に中身を見せ合って、いちばん高い人を決める入札です。`src/SealedAuction.sol` に保存します。

```solidity
contract SealedAuction {
    struct Bid { bytes32 seal; uint256 deposit; }
    address public immutable seller = msg.sender;
    uint256 public immutable bidEnd = block.timestamp + 3 days;
    uint256 public immutable revealEnd = block.timestamp + 5 days;
    mapping(address bidder => Bid) public bids;
    mapping(address account => uint256) public refunds;
    address public winner;
    uint256 public highest;
    bool public closed;

    function bid(bytes32 seal) external payable {     // 1. 封をした値だけを出す
        require(block.timestamp < bidEnd, "bidding closed");
        require(seal != 0 && bids[msg.sender].seal == 0, "cannot bid");
        bids[msg.sender] = Bid(seal, msg.value);
    }
    function reveal(uint256 amount, bytes32 salt) external {      // 2. 中身を見せる
        require(block.timestamp >= bidEnd && block.timestamp < revealEnd, "not now");
        Bid memory b = bids[msg.sender];
        require(b.seal == keccak256(abi.encode(msg.sender, amount, salt)), "wrong seal");
        delete bids[msg.sender];
        refunds[msg.sender] += b.deposit;
        if (amount > highest && amount <= b.deposit) {
            refunds[winner] += highest;               // 前の 1 位に返す
            refunds[msg.sender] -= amount;
            (winner, highest) = (msg.sender, amount);
        }
    }
    function close() external {                       // 3. 落札額を出品者の取り分にする
        require(block.timestamp >= revealEnd && !closed, "not now");
        closed = true;
        refunds[seller] += highest;
    }
    function withdraw() external {                    // 4. 自分の分を引き出す
        uint256 amount = refunds[msg.sender];
        refunds[msg.sender] = 0;
        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok, "transfer failed");
    }
}
```

`test/SealedAuction.t.sol` です。alice は 5 ether を預けて、2 ether で入札します。

```solidity
import {Test, console} from "forge-std/Test.sol";
import {SealedAuction} from "../src/SealedAuction.sol";

contract SealedAuctionTest is Test {
    SealedAuction auction = new SealedAuction();
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");

    function bid(address who, uint256 amount, bytes32 salt, uint256 deposit) internal {
        bytes32 seal = keccak256(abi.encode(who, amount, salt));
        hoax(who, deposit);
        auction.bid{value: deposit}(seal);
    }

    function test_auction() public {
        bid(alice, 2 ether, "apple", 5 ether);
        bid(bob, 3 ether, "banana", 3 ether);
        skip(3 days);

        vm.prank(alice);
        auction.reveal(2 ether, "apple");
        vm.prank(bob);
        auction.reveal(3 ether, "banana");
        vm.prank(alice);
        auction.withdraw();
        console.log(unicode"落札: %s %e", vm.getLabel(auction.winner()), auction.highest());
        console.log(unicode"alice の残高: %e", alice.balance);
    }
}
```

```sh
forge test -vv --match-path test/SealedAuction.t.sol
```

```text
[PASS] test_auction() (gas: 207430)
Logs:
  落札: bob 3e18
  alice の残高: 5e18
```

ハッシュを先に出しているので、ほかの人の額を見てから自分の額を変えられません。`salt` がないと、ありそうな金額を片端からハッシュにして照らし合わせれば、中身が分かってしまいます。`msg.sender` も混ぜるのは、他人の封をそのまま写して出すのを防ぐためです。

テストの `"apple"` は読みやすくするための値です。実際の `salt` には、推測できない乱数の 32 バイトを使います。

預けた額は公開されるので、alice のように多めに預けて、入札額を推測されにくくします。中身を見せなかった人の預け金は、このコントラクトに残って誰も取り出せません。黙っていることへの罰ですが、`salt` をなくしたり期限を過ぎたりしても同じです。

### 3 人のうち 2 人の承認で動く金庫

> 送金でも設定の変更でも、2 人が賛成した時点で自動的に実行する。

決めた人数が承認すると、登録された操作を実行する金庫です。`src/Multisig.sol` に保存します。

```solidity
contract Multisig {
    struct Proposal { address to; uint256 value; bytes data; uint256 approvals; }
    uint256 public immutable required;
    mapping(address => bool) public isOwner;
    mapping(uint256 id => mapping(address owner => bool)) public approved;
    Proposal[] public proposals;

    modifier onlyOwner() { require(isOwner[msg.sender], "not an owner"); _; }

    constructor(address[] memory owners, uint256 required_) {
        for (uint256 i = 0; i < owners.length; i++) isOwner[owners[i]] = true;
        required = required_;
    }
    receive() external payable {}

    function propose(address to, uint256 value, bytes calldata data)
        external onlyOwner returns (uint256 id)
    {
        proposals.push(Proposal(to, value, data, 0));
        return proposals.length - 1;
    }

    function approve(uint256 id) external onlyOwner {
        require(!approved[id][msg.sender], "already approved");
        approved[id][msg.sender] = true;
        Proposal storage p = proposals[id];
        if (++p.approvals == required) {
            (bool ok, ) = p.to.call{value: p.value}(p.data);
            require(ok, "call failed");               // 失敗したら、この承認ごと取り消す
        }
    }

    function setOwner(address account, bool enabled) external {
        require(msg.sender == address(this), "only by proposal");
        isOwner[account] = enabled;
    }
}
```

`test/Multisig.t.sol` で、送金と、所有者の追加を試します。

```solidity
import {Test, console} from "forge-std/Test.sol";
import {Multisig} from "../src/Multisig.sol";

contract MultisigTest is Test {
    address[] owners = [makeAddr("a"), makeAddr("b"), makeAddr("c")];
    Multisig safe = new Multisig(owners, 2);          // 3 人のうち 2 人

    function test_flow() public {
        deal(address(safe), 5 ether);
        address shop = makeAddr("shop");
        vm.prank(owners[0]);
        uint256 id = safe.propose(shop, 2 ether, "");
        vm.prank(owners[0]);
        safe.approve(id);
        console.log(unicode"1 人目: %e", shop.balance);
        vm.prank(owners[2]);
        safe.approve(id);
        console.log(unicode"2 人目: %e", shop.balance);

        address dave = makeAddr("dave");              // 所有者の追加も提案で行う
        vm.startPrank(owners[1]);
        id = safe.propose(address(safe), 0, abi.encodeCall(safe.setOwner, (dave, true)));
        safe.approve(id);
        vm.stopPrank();
        vm.prank(owners[2]);
        safe.approve(id);
        console.log(unicode"dave は所有者:", safe.isOwner(dave));
    }
}
```

```sh
forge test -vv --match-path test/Multisig.t.sol
```

```text
[PASS] test_flow() (gas: 428020)
Logs:
  1 人目: 0e0
  2 人目: 2e18
  dave は所有者: true
```

提案が持つのは「宛先、金額、呼び出しのバイト列」だけです。関数の呼び出しもバイト列なので、送金、トークンの操作、別のコントラクトの設定変更を、同じ仕組みで承認できます。`setOwner` は `msg.sender == address(this)` のときだけ通ります。金庫が自分を呼ぶには 2 人の承認が要るので、所有者を 1 人で書き換える方法はありません。

この例は仕組みを短く見せるもので、所有者を外しても過去の承認が数に残ります。所有者を `required` より少なくすると、資金を二度と動かせません。実際の資産には、監査を受けて広く使われている Safe を選びます。

## ライブラリと組み合わせる

### OpenZeppelin 5 でトークンを作る

> 標準の規格に沿ったトークンを継承で組み立て、送金のたびに自分の規則を挟む。

```sh
npm install @openzeppelin/contracts
```

[Node.js](/entries/nodejs/) で動く Hardhat のプロジェクトで、`contracts/Point.sol` に保存します。OpenZeppelin Contracts 5.6 は `pragma solidity ^0.8.20` などを指定していて、0.9.0 では `Source file requires different compiler version` になります。設定のコンパイラの版は、`npx hardhat --init` が書く 0.8.39 のままにします。

```solidity
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Capped} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Capped.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract Point is ERC20Capped, Ownable {
    error Frozen(address account);
    mapping(address => bool) public frozen;

    constructor()
        ERC20("Stacklas Point", "SP")
        ERC20Capped(1_000_000e18)              // 発行の上限
        Ownable(msg.sender)
    {}

    function mint(address to, uint256 amount) external onlyOwner { _mint(to, amount); }
    function freeze(address account) external onlyOwner { frozen[account] = true; }

    function _update(address from, address to, uint256 value) internal override {
        require(!frozen[from], Frozen(from));  // 発行、送金、焼却のすべてがここを通る
        super._update(from, to, value);
    }
}
// 上限を超える mint は ERC20ExceededCap、所有者以外の mint は OwnableUnauthorizedAccount、
// 凍結した人からの transfer と transferFrom は Frozen で取り消される
```

自分で書くと、残高の `mapping` と `transfer` に加えて、代理の引き出しを許す `approve` と `transferFrom`、イベント、桁数まで、ERC-20 の規格どおりにそろえる必要があります。関数の形が違えば、ウォレットや取引所のコントラクトから呼べません。動きが違えば、残高の表示や計算が狂います。継承すれば、書くのは独自の規則だけです。残高の変わる処理は 5 系ではすべて `_update` に集まっているので、差し込む場所も 1 か所で済みます。4 系の記事に出てくる `_beforeTokenTransfer` は、5 系にはありません。

`mint(to, 100)` で発行されるのは 100 SP ではなく、0.0000000000000001 SP です。残高は小数点以下 18 桁の最小単位で数えるので、`100e18` と書きます。

### Foundry で壊れる入力を探させる

> テストの引数を自動で何百通りも変えて、思いつかなかった失敗例を見つける。

Foundry の `forge test` に入っている機能です。`forge init` がテスト用の forge-std も入れます。

```solidity
// src/Split.sol
contract Split {
    function shares(uint256 amount) public pure returns (uint256 shop, uint256 fee) {
        shop = amount * 97 / 100;
        fee = amount * 3 / 100;
    }
}
```

```solidity
// test/Split.t.sol
import {Test} from "forge-std/Test.sol";
import {Split} from "../src/Split.sol";

contract SplitTest is Test {
    Split split = new Split();

    function test_100() public view {
        (uint256 shop, uint256 fee) = split.shares(100);
        assertEq(shop + fee, 100);
    }

    function testFuzz_nothingLost(uint256 amount) public view {
        amount = bound(amount, 0, 1_000_000 ether);     // 現実にありうる範囲へ収める
        (uint256 shop, uint256 fee) = split.shares(amount);
        assertEq(shop + fee, amount);
    }
}
```

```sh
forge test
```

```text
[FAIL: assertion failed: 4852 != 4853; counterexample: … args=[4853]]
    testFuzz_nothingLost(uint256) (runs: 1, …)
[PASS] test_100() (gas: 7629)
```

テスト関数に引数を付けると、Foundry が値を変えながら既定で 256 回呼び、失敗した値を `args` に出します（見つかる値は実行のたびに変わります）。100 では割り切れて気づけませんが、4853 では両方の端数が切り捨てられ、1 wei が誰のものでもなくなります。`fee = amount - shop;` に直すと 256 回とも通ります。

素の書き方では、[TypeScript](/entries/typescript/) などから取引を送り、返ってきた値を変換して比べます。Foundry のテストは Solidity のコントラクトなので、同じ整数の型のまま比べられます。時刻や呼び出し元は、`vm.warp` や `vm.prank` で変えます。`bound` を外すと、直したあとでも `amount * 97` が `uint256` に収まらない値が選ばれ、`panic: arithmetic underflow or overflow` で失敗します。来るはずのない値は `bound` で除きます。

### Hardhat 3 と viem で呼び出す

> 画面やサーバーで使う TypeScript のコードと同じ書き方で、コントラクトを試す。

```sh
npx hardhat --init    # 「Node Test Runner と viem」のひな形を選ぶ
```

`contracts/TipJar.sol` と `test/TipJar.ts` を作ります。

```solidity
contract TipJar {
    address public immutable owner = msg.sender;
    event Tipped(address indexed from, uint256 amount, string message);
    error TooSmall(uint256 sent, uint256 minimum);

    function tip(string calldata message) external payable {
        require(msg.value >= 0.01 ether, TooSmall(msg.value, 0.01 ether));
        emit Tipped(msg.sender, msg.value, message);
    }

    function withdraw() external {          // これがないと、受け取ったチップは出せない
        require(msg.sender == owner, "owner only");
        (bool ok, ) = owner.call{value: address(this).balance}("");
        require(ok, "transfer failed");
    }
}
```

```ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { network } from "hardhat";
import { formatEther, parseEther } from "viem";

test("チップとメッセージがイベントに残る", async () => {
  const { viem } = await network.create();          // メモリの中だけのチェーン
  const [, alice] = await viem.getWalletClients();
  const jar = await viem.deployContract("TipJar");

  await jar.write.tip(["ありがとう"], { value: parseEther("0.5"), account: alice.account });
  const [log] = await jar.getEvents.Tipped();
  assert.equal(log.args.message, "ありがとう");
  assert.equal(formatEther(log.args.amount!), "0.5");

  await viem.assertions.revertWithCustomErrorWithArgs(
    jar.write.tip(["少額"], { value: 1n }),
    jar, "TooSmall", [1n, parseEther("0.01")],
  );
});
```

```sh
npx hardhat test
```

```text
  ✔ チップとメッセージがイベントに残る (2673ms)
```

コンパイルすると、関数、イベント、エラーの一覧（ABI）ができます。viem はそこから TypeScript の型を作るので、`jar.write.tip([100n])` は `Type 'bigint' is not assignable to type 'string'` と、送る前に型検査で分かります。ABI がなければ、4 バイトのセレクターと引数のバイト列を自分で組み立てて送ることになります。

`uint256` は JavaScript の `number` に収まらないので、`1n` のような `bigint` で届きます。取引を送る `write` は Solidity の戻り値を返さず、取引のハッシュを返します。結果はイベントか `read` で受け取ります。少し前の Hardhat 3 の記事にある `network.connect()` は、今は `network.create()` に置き換わっています。

### 署名だけを集めて代わりに送る

> 手数料を持たない利用者に署名だけしてもらい、送信は運営側が引き受ける。

Hardhat 3 と viem のプロジェクト（`npx hardhat --init`）に、OpenZeppelin を足します。コンパイラの版は、ひな形の 0.8.39 のままにします。

```sh
npm install @openzeppelin/contracts
```

`contracts/Ballot.sol` に保存します。

```solidity
import {ECDSA} from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import {EIP712} from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";

contract Ballot is EIP712("Ballot", "1") {
    bytes32 constant VOTE = keccak256("Vote(uint256 option,uint256 deadline)");
    mapping(address => bool) public canVote;
    mapping(uint256 option => uint256) public votes;

    constructor(address[] memory members) {
        for (uint256 i = 0; i < members.length; i++) canVote[members[i]] = true;
    }

    function voteBySig(uint256 option, uint256 deadline, bytes calldata sig) external {
        require(block.timestamp <= deadline, "expired");
        bytes32 hash = _hashTypedDataV4(keccak256(abi.encode(VOTE, option, deadline)));
        address voter = ECDSA.recover(hash, sig);   // msg.sender ではなく、署名した人
        require(canVote[voter], "not a member");
        canVote[voter] = false;                     // 同じ署名は 2 度使えない
        votes[option]++;
    }
}
```

`scripts/vote.ts` では、`member` が署名し、`relayer` が送ります。

```ts
import { network } from "hardhat";

const { viem } = await network.create();
const [relayer, member] = await viem.getWalletClients();
const ballot = await viem.deployContract("Ballot", [[member.account.address]]);

const deadline = BigInt(Math.floor(Date.now() / 1000) + 3600);
const sig = await member.signTypedData({              // 署名だけ。取引は送らない
  domain: {
    name: "Ballot", version: "1",
    chainId: relayer.chain.id, verifyingContract: ballot.address,
  },
  types: { Vote: [
    { name: "option", type: "uint256" }, { name: "deadline", type: "uint256" },
  ] },
  primaryType: "Vote",
  message: { option: 2n, deadline },
});

const send = (option: bigint) =>
  ballot.write.voteBySig([option, deadline, sig], { account: relayer.account });
await send(1n).catch((e) => console.log(e.shortMessage));   // 選択肢を書き換えて送る
await send(2n);
console.log(await ballot.read.votes([2n]));
```

```sh
npx hardhat run scripts/vote.ts
```

```text
The contract function "voteBySig" reverted with the following reason:
not a member
1n
```

`ECDSA.recover` は、署名と内容から「署名した人のアドレス」を計算し直します。送った人が誰でも、誰の意思かが分かるので、手数料は運営が払えます。EIP-712 は、署名の対象に項目名と型を付ける規格です。対応するウォレットは、署名の前に `option` と `2` のような項目を読める形で見せます。コントラクトのアドレスとチェーンの番号も署名に混ざるので、別の場所では使えません。

内容を書き換えても、`recover` は「署名が違う」とは言わず、無関係なアドレスを返します。出てきたアドレスに権限があるかを必ず調べます。組み込みの `ecrecover` は、壊れた署名に対して失敗せず `address(0)` を返すので、その確認まで含む OpenZeppelin の `ECDSA` を使います。
