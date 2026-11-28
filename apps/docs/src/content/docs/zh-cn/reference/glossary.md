---
title: 术语表
description: SmartC Studio 和本文档中使用的术语。
---

**账户（Account）**——区块链上的一个身份，有 ID（`S-…`，Testnet 上为 `TS-…`）和余额。由助记词控制，合约则由它的代码控制。

**激活金额（Activation amount）**——交易为让合约运行而必须携带的最低金额。它用来支付运行代码的费用。通过 `#program activationAmount` 设置。

**AT（Automated Transaction，自动化交易）**——Signum 对智能合约的称呼，也指运行它的虚拟机（CIYAM AT）。

**汇编（Assembly）**——合约编译后的形式，由 AT 指令组成。即 `.asm` 文件。

**区块（Block）**——添加到链上的一批交易，在 Signum 上大约每四分钟一个。在模拟器中，区块只有在你锻造时才存在。

**断点（Breakpoint）**——模拟器停下来的某一行，方便你查看合约的状态。

**代码哈希（Code hash）**——合约编译后代码的指纹。代码相同的合约，代码哈希也相同。

**编译（Compile）**——把 SmartC 源代码转换为汇编。

**合约（Contract）**——见*智能合约*。

**创建者（Creator）**——部署合约的账户。

**数据栈（Data stack）**——合约的内存：它的变量，逐槽位排列。

**部署（Deploy）**——把合约发布到区块链上。

**部署参数（Deploy parameter）**——合约部署时写入其内存的值，例如所有者。在 Label Map 中标记。

**手续费（Fee）**——交易让发送者付出的代价，支付给网络。

**锻造（Forge）**——生成一个区块。在模拟器中：**⛏ 下一个区块**。

**Gas**——运行合约的成本的非正式叫法，以步数计。

**检查器（Inspector）**——Studio 中显示已部署合约实时状态的部分。

**Label Map**——一个 `.labels.json` 文件，为合约的内存槽位和映射键命名并指定格式。

**账本（Ledger）**——账户、余额和交易的记录；在模拟器中指模拟出来的那份。

**代码检查（Lint）**——对能够编译的代码中已知薄弱点的自动检查。

**Mainnet**——SIGNA 具有真实价值的 Signum 网络。

**映射（Map）**——合约的键/键/值存储，可以从外部读取。

**消息（Message）**——附在交易上的数据。对合约而言，通常是一个方法码和若干参数。

**方法码（Method code）**——消息开头的数字，告诉合约该做什么。

**助记词（Passphrase）**——控制账户的秘密单词。

**Planck**——SIGNA 的最小单位：1 SIGNA = 100 000 000 planck。

**轮（Round）**——合约的一次运行，从被唤醒到结束或停止。也指：AI 助手的一批工作。

**场景（Scenario）**——供模拟器使用的交易列表（`.scenario.json`）。

**SIGNA**——Signum 的货币。

**Signum**——SmartC 合约所运行的区块链。

**模拟器（Simulator）**——Studio 中在假想链上运行合约的部分。

**智能合约（Smart contract）**——存在于区块链上、拥有自己账户的程序，交易到达时运行。

**SmartC**——编写 Signum 合约所用的类 C 语言。

**步（Step）**——执行成本的单位：每条指令 1 步，每次 API 调用 10 步。

**测试台（Testbed）**——测试用来在模拟链上运行合约的库（`signum-smartc-testbed`）。

**Testnet**——用来试验的 Signum 网络；它的 SIGNA 是免费的，也一文不值。

**交易（Transaction）**——把 SIGNA、代币或消息从一个账户转移到另一个账户。

**钱包（Wallet）**——保管你的助记词并对交易签名的软件。Studio 配合 XT Wallet 使用。

**观察列表（Watchlist）**——一个 `.inspect.json` 文件，列出供检查器查看的已部署合约。
