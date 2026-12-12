---
intro: Solidity の基本文法を、小さなコントラクトを書きながら上から順に読めるようにまとめています。コードはブラウザ上の Remix IDE に貼ればそのままコンパイル・デプロイ・実行できます。ブロックチェーン上のプログラムは公開後に修正しにくく、資金を扱うため、ここでは安全な書き方（カスタムエラー、Checks-Effects-Interactions）も合わせて紹介します。
requires: Solidity 0.8.28 以降（transient 変数と require のカスタムエラーを使うため。2026 年 12 月公開の 0.9.0 でも同じコードが動きます）
playground: https://remix.ethereum.org/
resources:
  - { label: Solidity ドキュメント（日本語訳）, url: https://docs.soliditylang.org/ja/latest/ }
  - { label: Solidity by Example, url: https://solidity-by-example.org/ }
  - { label: OpenZeppelin Contracts ドキュメント, url: https://docs.openzeppelin.com/contracts/ }
---

### はじめの一歩

Solidity は Ethereum などの EVM（Ethereum Virtual Machine）互換ブロックチェーンで動く「スマートコントラクト」を書く言語です。ファイルの拡張子は `.sol` で、先頭にライセンスとコンパイラのバージョン範囲を書きます。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity >=0.8.28 <0.10.0;

contract HelloWorld {
    string public greeting = "Hello, World!";

    function setGreeting(string calldata newGreeting) external {
        greeting = newGreeting;
    }
}
```

`contract` はクラスに近い単位で、デプロイ（ブロックチェーンへの配置）すると固有のアドレスを持ちます。`public` な状態変数には同名の読み取り関数（ゲッター）が自動で作られます。手元で開発するなら Foundry や Hardhat を使います。

```sh
forge init hello && cd hello   # Foundry のプロジェクトを作る
forge build                    # コンパイル
forge test                     # テストを実行
```

### 型と状態変数

コントラクトの中で宣言した変数（状態変数）はブロックチェーン上のストレージに永続化されます。浮動小数点数はなく、金額は最小単位（wei）の整数で扱います。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity >=0.8.28 <0.10.0;

contract Types {
    uint256 public count = 42;          // 符号なし 256 ビット整数（uint と同じ）
    int8 public small = -5;             // 符号付き 8 ビット
    bool public active = true;
    address public owner;               // 20 バイトのアドレス
    bytes32 public hash = keccak256("stacklas");
    string public name = "Solidity";

    uint256 public constant MAX_SUPPLY = 1_000_000;  // コンパイル時定数
    uint256 public immutable createdAt;              // デプロイ時に 1 度だけ代入できる

    constructor() {
        owner = msg.sender;             // デプロイした人のアドレス
        createdAt = block.timestamp;    // ブロックの時刻（秒）
    }

    function units() external pure returns (uint256, uint256) {
        return (1 ether, 1 gwei);       // 1e18 wei, 1e9 wei
    }
}
```

0.8 以降、整数のオーバーフローは自動で検出されて処理が取り消されます（`type(uint8).max + 1` はエラー）。わざと検査を省いてガスを節約したいときだけ `unchecked { ... }` で囲みます。

### 関数と可視性

関数には「誰から呼べるか」（可視性）と「状態を読む・書くか」（状態可変性）を指定します。

| キーワード | 意味 |
| --- | --- |
| `public` | 外部からも内部からも呼べる |
| `external` | 外部（トランザクションや他のコントラクト）からのみ |
| `internal` | このコントラクトと継承先から（関数の既定） |
| `private` | このコントラクトの中だけ |
| `view` | 状態を読むだけ（書き換えない） |
| `pure` | 状態を読みも書きもしない |

```solidity
// SPDX-License-Identifier: MIT
pragma solidity >=0.8.28 <0.10.0;

contract Calculator {
    uint256 public total;

    function add(uint256 x) external {          // 状態を書き換える（ガスがかかる）
        total += _double(x);
    }

    function divmod(uint256 a, uint256 b) external pure returns (uint256 q, uint256 r) {
        q = a / b;                              // 名前付きの戻り値に代入して返す
        r = a % b;
    }

    function _double(uint256 x) internal pure returns (uint256) {
        return x * 2;
    }
}
```

`view` / `pure` 関数を外部から読み取るだけならガス代はかかりません。状態を書き換える関数はトランザクションとして送信し、実行量に応じたガス代を払います。

### 条件分岐とループ

構文は C や JavaScript に近く、`if` / `else`、`for`、`while` が使えます。ループの回数がユーザー入力で増えると、ガス上限を超えて実行できなくなるので注意します。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity >=0.8.28 <0.10.0;

contract Loops {
    function grade(uint256 score) external pure returns (string memory) {
        if (score >= 80) {
            return "A";
        } else if (score >= 60) {
            return "B";
        }
        return "C";
    }

    function sumTo(uint256 n) external pure returns (uint256 s) {
        for (uint256 i = 1; i <= n; i++) {
            s += i;
        }
    }

    function parity(uint256 n) external pure returns (string memory) {
        return n % 2 == 0 ? "even" : "odd";   // 三項演算子
    }
}
```

### 配列・マッピング・構造体

`mapping(キー => 値)` はハッシュテーブルで、存在しないキーを読むと型の既定値（0、false、空）が返ります。キーの一覧は取り出せないので、必要なら配列を別に持ちます。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity >=0.8.28 <0.10.0;

contract TodoList {
    struct Todo {
        string text;
        bool done;
    }

    Todo[] public todos;                              // 動的配列
    mapping(address => uint256) public createdCount;  // アドレスごとの件数

    function create(string calldata text) external {
        todos.push(Todo({text: text, done: false}));
        createdCount[msg.sender] += 1;
    }

    function toggle(uint256 index) external {
        Todo storage todo = todos[index];   // storage 参照なので直接書き換わる
        todo.done = !todo.done;
    }

    function count() external view returns (uint256) {
        return todos.length;
    }
}
```

データの置き場所を表す `storage`（永続）、`memory`（関数の実行中だけ）、`calldata`（読み取り専用の引数）の違いが重要です。配列・構造体・文字列の引数や変数には、どれかを必ず指定します。

### イベント

`event` を定義して `emit` で発行すると、トランザクションのログとして記録されます。フロントエンドやインデクサーはイベントを購読して画面や DB を更新します。`indexed` を付けた引数（最大 3 つ）で絞り込み検索ができます。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity >=0.8.28 <0.10.0;

contract Registry {
    event Registered(address indexed account, string name);

    mapping(address => string) public names;

    function register(string calldata name) external {
        names[msg.sender] = name;
        emit Registered(msg.sender, name);
    }
}
```

ログはコントラクトからは読めませんが、ストレージより安く記録できます。

### エラー処理

条件を満たさないときは処理を取り消して（revert）、それまでの状態変更をすべて元に戻します。ガスの節約と分かりやすさのため、文字列ではなくカスタムエラーを使うのが現在の主流です。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity >=0.8.28 <0.10.0;

contract Vault {
    error NotOwner(address caller);
    error InsufficientBalance(uint256 requested, uint256 available);

    address public immutable owner = msg.sender;
    uint256 public balance = 100;

    function withdraw(uint256 amount) external {
        require(msg.sender == owner, NotOwner(msg.sender));   // 0.8.27 以降の書き方
        if (amount > balance) {
            revert InsufficientBalance(amount, balance);
        }
        balance -= amount;
    }
}
```

`assert(条件)` は「絶対に起きないはず」の内部エラーの検出用です。他のコントラクトの呼び出しが失敗したときに処理を続けたいときは `try other.f() returns (...) { ... } catch { ... }` を使います。

### 修飾子（modifier）

関数の前後に共通の処理（権限チェックなど）を差し込む仕組みです。`_;` の位置で本体が実行されます。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity >=0.8.28 <0.10.0;

contract Owned {
    error Unauthorized();

    address public owner;
    bool public paused;

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;                                   // ここで関数本体が実行される
    }

    function setPaused(bool value) external onlyOwner {
        paused = value;
    }

    function transferOwnership(address newOwner) external onlyOwner {
        owner = newOwner;
    }
}
```

実際のプロジェクトでは、監査済みの OpenZeppelin Contracts の `Ownable` や `AccessControl` を継承して使うのが一般的です。

### Ether の受け取りと送金

Ether を受け取る関数には `payable` を付け、送られた量は `msg.value`（wei）で読みます。送金は `call{value: 額}("")` を使い、戻り値の成否を必ず確認します（`send` と `transfer` は 0.8.31 で非推奨になり、使うと警告が出ます）。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity >=0.8.28 <0.10.0;

contract PiggyBank {
    error NothingToWithdraw();
    error TransferFailed();

    mapping(address => uint256) public balances;

    function deposit() external payable {
        balances[msg.sender] += msg.value;
    }

    function withdraw() external {
        uint256 amount = balances[msg.sender];
        if (amount == 0) revert NothingToWithdraw();   // 1. Checks（検査）
        balances[msg.sender] = 0;                      // 2. Effects（状態を先に更新）
        (bool ok, ) = msg.sender.call{value: amount}(""); // 3. Interactions（最後に外部呼び出し）
        if (!ok) revert TransferFailed();
    }

    receive() external payable {                       // データなしの送金を受け取る
        balances[msg.sender] += msg.value;
    }
}
```

外部呼び出しの前に残高を 0 にしておくのは、送金先のコントラクトから `withdraw` を再び呼ばれて二重に引き出される「リエントランシー攻撃」を防ぐためです。この順序を Checks-Effects-Interactions パターンと呼びます。

### 継承とインターフェース

`is` で継承し、上書きされる関数には `virtual`、上書きする関数には `override` を付けます。`interface` は関数の宣言だけを持ち、他のコントラクトを呼び出すときの型として使います。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity >=0.8.28 <0.10.0;

interface IGreeter {
    function greet() external view returns (string memory);
}

abstract contract Base is IGreeter {
    function greet() public view virtual returns (string memory) {
        return "Hello";
    }
}

contract JapaneseGreeter is Base {
    function greet() public pure override returns (string memory) {
        return unicode"こんにちは";      // 非 ASCII 文字は unicode"..." で書く
    }
}

contract Caller {
    function callGreet(address target) external view returns (string memory) {
        return IGreeter(target).greet();   // アドレスをインターフェース型に変換して呼ぶ
    }
}
```

### ライブラリと using for

`library` は状態を持たない関数の集まりです。`using ライブラリ for 型;` と書くと、その型の値にメソッドのように呼び出せます。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity >=0.8.28 <0.10.0;

library MathLib {
    function clamp(uint256 x, uint256 lo, uint256 hi) internal pure returns (uint256) {
        return x < lo ? lo : (x > hi ? hi : x);
    }
}

contract UsesLib {
    using MathLib for uint256;

    function safePercent(uint256 p) external pure returns (uint256) {
        return p.clamp(0, 100);   // MathLib.clamp(p, 0, 100) と同じ
    }
}
```

npm や Foundry で入れた外部ライブラリは `import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";` のように読み込みます。

### ガスを意識した書き方

ストレージの読み書きは最も高くつく操作です。同じ値を何度も使うならローカル変数に読み込み、変更しない値は `constant` / `immutable` にします。`transient` を付けた変数（0.8.28 以降、値型のみ）はトランザクションの終わりに自動で消える一時ストレージに置かれ、再入防止のロックなどに使われます。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity >=0.8.28 <0.10.0;

contract GasTips {
    uint256[] public values;
    bool transient locked;              // トランザクション内だけ有効

    modifier nonReentrant() {
        require(!locked, "reentrant call");
        locked = true;
        _;
        locked = false;
    }

    function addMany(uint256[] calldata xs) external nonReentrant {
        for (uint256 i = 0; i < xs.length; i++) {
            values.push(xs[i]);
        }
    }

    function sum() external view returns (uint256 total) {
        uint256[] memory vs = values;   // ストレージを 1 度だけ読み込む
        for (uint256 i = 0; i < vs.length; i++) {
            total += vs[i];
        }
    }
}
```

`forge test --gas-report` や Hardhat のガスレポーターで、関数ごとのガス消費を比べながら最適化します。

### 練習問題

アドレスごとの残高を持つ簡単なトークン `SimpleToken` を作ってみましょう。デプロイした人に初期発行量をすべて渡し、`transfer(to, amount)` で送れるようにします。残高が足りないときはカスタムエラー `InsufficientBalance` で取り消し、成功したら `Transfer` イベントを発行します。

<details>
<summary>解答例</summary>

```solidity
// SPDX-License-Identifier: MIT
pragma solidity >=0.8.28 <0.10.0;

contract SimpleToken {
    error InsufficientBalance(uint256 requested, uint256 available);

    event Transfer(address indexed from, address indexed to, uint256 amount);

    string public constant name = "Simple Token";
    uint256 public immutable totalSupply;
    mapping(address => uint256) public balanceOf;

    constructor(uint256 initialSupply) {
        totalSupply = initialSupply;
        balanceOf[msg.sender] = initialSupply;
        emit Transfer(address(0), msg.sender, initialSupply);
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        uint256 available = balanceOf[msg.sender];
        require(amount <= available, InsufficientBalance(amount, available));
        balanceOf[msg.sender] = available - amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }
}
```

</details>
