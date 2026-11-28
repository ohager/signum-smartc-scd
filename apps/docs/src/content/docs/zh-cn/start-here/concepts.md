---
title: 面向开发者的 Signum 与 AT 概念
description: "面向开发者的 Signum AT 模型：激活、手续费、消息、映射和限制。"
---

Signum 智能合约是**自动化交易（AT，Automated Transactions）**，即运行在 CIYAM AT 虚拟机上的程序。如果你了解以太坊，会觉得很多地方似曾相识，也有少数地方截然不同。本页涵盖编写可用且不浪费 SIGNA 的合约所需的知识。关于 SmartC 语言本身，请参阅 [SmartC 仓库](https://github.com/deleterium/SmartC)。

## 合约就是一个账户 {#a-contract-is-an-account}

已部署的合约有自己的账户 ID 和余额。它可以接收和发送 SIGNA 与代币，也可以保存状态。没有人持有它的助记词：只有它的代码能动用它的资金。一旦部署，代码就无法更改。新版本意味着一个新合约。

## 合约由交易触发，逐区块运行 {#contracts-run-on-transactions-block-by-block}

合约自己什么也不会做。只有当有交易到达时，它才会在随后的区块中运行（Signum 大约每四分钟出一个区块）。到那时可能已有好几笔交易在等待，所以合约要用循环来处理它们：

```c
while ((currentTx.txId = getNextTx()) != 0) {
    // read sender, amount and message of this transaction, then act on it
}
```

务必**清空整个队列**。你跳过的交易下次运行时仍然在那里，而且往往面对的是已经改变的状态。

在 Studio 中：[模拟器](/zh-cn/guides/simulating/)让区块变得显式；你用 **⛏ 下一个区块**逐个锻造它们。

## 激活金额与手续费 {#activation-amount-and-fees}

运行合约需要花费 SIGNA，按**步**计费：

- 普通的 AT 指令花费 1 步，调用内置 API 函数（`getNextTx`、`getSender`、`sendAmount`、映射访问等）花费 10 步；
- 一步花费 0.001 SIGNA；
- 一次运行最多可执行 100 000 步。

谁来付费？发给合约的每笔交易都必须至少带上它的**激活金额**（`#program activationAmount`）。它用来支付这次运行；其余金额才是发送者真正要发送的部分。`getAmount(txId)` 返回高于激活金额的部分。

如果一次运行所需的费用超过合约能支付的数额，它会在中途停止，待更多 SIGNA 到账后继续（合约被**冻结**）。因此，要按单笔交易的**最坏情况**来确定激活金额。Studio 的 [gas 分析](/zh-cn/guides/writing-code/#size-the-activation-amount)会替你完成这件事，而 API 调用是降低合约成本的最大杠杆。

## 消息与方法码 {#messages-and-method-codes}

从外部无法直接调用函数。交易携带一条**消息**，由合约决定它的含义。一页消息为 32 字节，读作四个 64 位数字：

```c
readMessage(currentTx.txId, 0, currentTx.message);   // page 0 → message[0..3]
switch (currentTx.message[0]) {                       // the method code
    case METHOD_DEPOSIT:  deposit(currentTx.message[1]); break;
    case METHOD_WITHDRAW: withdraw(); break;
    default:              /* refund or ignore unknown methods */ break;
}
```

按惯例，第一个数字是**方法码**，其余是参数。更长的消息会跨越多页（`readMessage(txId, 1, buffer)` 等等）。

在 Studio 中：测试用 `asHexMessage([method, arg])` 发送消息，场景用 `messageHex`；参见[测试](/zh-cn/guides/testing/)和[模拟](/zh-cn/guides/simulating/#write-a-scenario)。

## 状态：变量与映射 {#state-variables-and-maps}

合约有两种状态：

- **变量**：固定的内存槽位（数据栈），声明为 `long`（64 位整数）或 `fixed`（带 8 位小数的 64 位定点数，适合表示 SIGNA 金额）。
- **映射**：键/键/值存储。`setMapValue(key1, key2, value)` 和 `getMapValue(key1, key2)` 用于存取 64 位的值；任何人都可以从外部读取合约的映射，其他合约也可以。映射适合按账户存放的数据，例如余额：`key1` 表示条目的种类，`key2` 是账户 ID。

在 Studio 中：模拟器显示变量，检查器显示已部署合约的变量和映射。

## 谁发的？权限由你负责 {#who-sent-it-permissions-are-your-job}

每笔交易都会告诉你它的发送者（`getSender`）。没有内置的访问控制：如果只有所有者可以取款，就要自己把发送者与所有者进行比较。Studio 的代码检查器会对修改状态或发送资金却没有检查发送者的处理程序发出警告。

## 错误：记录，而不是抛出 {#errors-record-dont-throw}

合约无法回滚一笔交易。如果请求无效，就忽略它、退款，或者记录一个错误码（例如以交易 ID 为键存入映射），供发送者读取。代码没有处理的故障，例如除以零，会让合约永久死亡，其中的余额也随之丢失。这时会改为运行 `void catch()` 函数，它可以让合约安全地收尾。

## 生命周期 {#lifecycle}

| 状态         | 含义                                                                          |
| ------------ | ----------------------------------------------------------------------------- |
| **已完成**   | `main()` 已返回或 `exit` 已执行；下一笔交易会再次启动 `main()`                |
| **已停止**   | `sleep` 或 `halt` 已执行；下一次运行从它之后继续（`sleep N` 等待 N 个区块）   |
| **已冻结**   | 余额不足以继续；资金到位后恢复                                                |
| **已失效**   | 出现未处理的故障；合约再也不会运行                                            |

## 限制 {#limits}

- **大小**：编译后的代码最多 10240 字节（10 KiB）。超过 8 KiB 时，XT Wallet 无法对部署签名；参见[大型合约](/zh-cn/guides/deploying/#large-contracts)。
- **类型**：只有 `long` 和 `fixed`。没有浮点数，没有堆，除了把最多 8 个字符打包进一个数字之外也没有字符串。
- **没有外部世界**：合约只能看到区块链：交易、区块、账户和其他合约。来自别处的数据必须通过交易传入。
- **没有真正的随机性**：随机函数对有决心的攻击者来说是可预测的；不要把有价值的结果建立在它之上。
- **一次运行是有界的**，受限于它的资金和步数上限，所以要避免循环次数随用户数量增长。

## 从 Solidity 转来 {#coming-from-solidity}

| 以太坊 / Solidity               | Signum / SmartC                                                    |
| ------------------------------- | ------------------------------------------------------------------ |
| 带参数调用函数                  | 发送带消息的交易：方法码 + 每页最多 3 个数字                       |
| 由调用者按次支付 gas            | 由每笔交易携带激活金额                                             |
| 在同一区块中运行                | 在下一个区块中运行，一并处理所有等待中的交易                       |
| `require` / `revert`            | 没有回滚：忽略、退款或记录错误                                     |
| `mapping(address => uint)`      | `setMapValue(KEY, sender, value)`                                  |
| `msg.sender`、`msg.value`       | `getSender(txId)`、`getAmount(txId)`                               |
| 可升级的代理                    | 不能升级：部署一个新合约                                           |

## 下一步 {#next}

- [15 分钟写出你的第一个合约](/zh-cn/quick-start/)
- [编写代码](/zh-cn/guides/writing-code/)和[测试](/zh-cn/guides/testing/)
- [Signum 文档](https://docs.signum.network/signum)，了解网络本身
