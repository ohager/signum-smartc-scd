---
title: 调用合约
description: "向已部署的合约发起方法调用：从 Signum Sandbox 的控制台，或者用 signumjs 从 JavaScript 发起。"
---

## 适用场景 {#what-this-is-for}

合约部署之后，人和程序通过向它发送交易来使用它。本指南展示如何调用合约的方法：用 [Signum Sandbox](/zh-cn/guides/sandbox/) 手动调用，以及从你自己的 JavaScript 或 TypeScript 中用 [signumjs](https://github.com/signum-network/signumjs) 调用。示例使用[快速入门](/zh-cn/quick-start/)中的 Tip Jar。

## 工作原理 {#how-it-works}

合约没有可以直接调用的函数。所谓“方法调用”，就是一笔发往合约账户的普通交易：

- **金额**必须至少等于合约的**激活金额**，否则合约会扣留这些 SIGNA 而不运行。高于激活金额的部分，就是合约通过 `getAmount()` 看到的金额。
- **消息**携带方法及其参数，以 8 字节为一块。按惯例，第一块是**方法码**（合约把它读作 `message[0]` 并据此分派），后面的块是参数（`message[1]`、`message[2]` …）。每一块都是一个数字，按小端序书写：金额、账户 ID、标志，或最多 8 字节的文本。
- **没有任何返回值**。合约在交易到达之后锻造区块时运行。你之后要查看的是它的效果（改变的内存、映射条目、它发出的付款），可在[检查器](/zh-cn/guides/simulating/#inspect-a-deployed-contract)中查看。

Tip Jar 有一个方法 `WITHDRAW`（代码 `1`），没有参数：

```c
#define WITHDRAW 1
// …
if (currentTx.message[0] == WITHDRAW) {
    withdraw();
}
```

所以取款请求就是 0.25 SIGNA（它的激活金额）加上消息 `0100000000000000`：即数字 1 的 8 字节小端序表示。打赏就是单纯的 SIGNA，不带消息。

:::tip
在某个网络上调用合约之前，先在[模拟器场景](/zh-cn/guides/simulating/#write-a-scenario)或[测试](/zh-cn/guides/testing/)中试一下同样的调用。它们接受的消息形式相同。
:::

## 从 Sandbox 调用 {#from-the-sandbox}

Sandbox 的控制台无需任何代码就能发送合约调用：

1. 打开 **Send** 抽屉并选择 **Payment**。
2. 在 **From** 中选择账户，在 **To** 中输入合约的地址。Sandbox 能识别合约：它会显示合约的名称和“runs at … SIGNA or more”，并自动填入该激活金额。
3. 打开 **Attach a message**，保持选中 **Arguments**，并为每个 8 字节块点击 **Add argument**，顺序与合约读取它们的顺序一致。每个参数可以是 **Integer**、**Address**、**Boolean** 或 **Short text (≤ 8 bytes)**。第一个是方法码。
4. 检查 Sandbox 在参数下方显示的十六进制，然后点击 **Send**。
5. 点击 **Forge**，再点击一次 **Forge**：第一个区块确认交易，下一个区块让合约运行。

对于 Tip Jar 的取款：一个值为 `1` 的 **Integer** 参数，从部署它的账户发送。十六进制为 `0100000000000000`。

然后在 Sandbox 的 **Contracts** 标签页或 Studio 的检查器（网络**本地测试网**）中查看结果：`unpaidTips` 回到 0，创建者的余额增加了。

## 用 signumjs 从 JavaScript 调用 {#from-javascript-with-signumjs}

`ledger.contract.callContractMethod` 会为你构建交易：`methodId` 是第一个 8 字节块，`methodArgs` 是它后面的各块。

```bash
npm install @signumjs/core @signumjs/util @signumjs/wallets @signumjs/crypto
```

### 由 XT Wallet 签名（任意网络） {#signed-by-xt-wallet-any-network}

在 Web 应用中，让用户的钱包来签名。只传入公钥，signumjs 会返回未签名的交易，交给 XT Wallet 确认。私钥永远不会接触到你的代码。

```ts
import { LedgerClientFactory, type UnsignedTransaction } from "@signumjs/core";
import { Amount } from "@signumjs/util";
import { ExtensionWallet } from "@signumjs/wallets";

const TIP_JAR = "1234567890123456789"; // the contract's id
const WITHDRAW = "1"; // the method code from the contract

const wallet = new ExtensionWallet();
const connection = await wallet.connect({
  appName: "Tip Jar",
  networkName: "Signum-TESTNET", // "Signum" for Mainnet
});

// Talk to the node the wallet uses.
const ledger = LedgerClientFactory.createClient({ nodeHost: connection.currentNodeHost });
const fees = await ledger.network.getSuggestedFees();

const { unsignedTransactionBytes } = (await ledger.contract.callContractMethod({
  contractId: TIP_JAR,
  methodId: WITHDRAW,
  amountPlanck: Amount.fromSigna(0.25).getPlanck(), // the activation amount
  feePlanck: String(fees.standard),
  senderPublicKey: connection.publicKey,
})) as UnsignedTransaction;

const { transactionId } = await wallet.confirm(unsignedTransactionBytes);
console.log("Sent:", transactionId);
```

参数放在 `methodArgs` 中，每个 8 字节块一个，可以是数字或十进制字符串：例如 `methodArgs: ["500000000", recipientAccountId]`，适用于接受一个金额和一个账户的方法。

### 由脚本签名（仅限 Sandbox） {#signed-by-a-script-sandbox-only}

对于针对 Sandbox 的脚本和自动化检查，用 Sandbox 账户的助记词签名。用 Node、Bun 或 Deno 运行它。

```ts
import { LedgerClientFactory } from "@signumjs/core";
import { Crypto, generateSignKeys } from "@signumjs/crypto";
import { NodeJSCryptoAdapter } from "@signumjs/crypto/adapters";
import { Amount } from "@signumjs/util";

Crypto.init(new NodeJSCryptoAdapter());

const ledger = LedgerClientFactory.createClient({ nodeHost: "http://localhost:6876" });

// A Sandbox account's passphrase, from the Sandbox's Accounts tab.
const keys = generateSignKeys(process.env.SANDBOX_PASSPHRASE!);

const result = await ledger.contract.callContractMethod({
  contractId: "1234567890123456789",
  methodId: "1",
  amountPlanck: Amount.fromSigna(0.25).getPlanck(),
  feePlanck: Amount.fromSigna(0.01).getPlanck(),
  senderPublicKey: keys.publicKey,
  senderPrivateKey: keys.signPrivateKey,
});
console.log("Sent:", result);
```

:::danger
只能对 Sandbox 账户使用这种方式。持有真实账户助记词或私钥的脚本可以花光该账户中的一切；对于真实网络，请像上文所示那样让钱包来签名。
:::

## 检查结果 {#check-the-result}

调用只有在合约运行之后才会生效，也就是交易确认后的一个区块。然后：

- 在 Studio 的[检查器](/zh-cn/guides/simulating/#inspect-a-deployed-contract)中打开合约：数据栈显示变量，**映射**标签页显示映射条目；
- 或者用 signumjs 读取：`ledger.contract.getContract(id)` 返回合约的状态，`ledger.contract.getSingleContractMapValue(…)` 返回一个映射条目。

如果什么都没变，请检查那些常见的原因：金额低于激活金额、方法码与合约的 `#define` 不匹配、参数顺序错误，或者之后还没有锻造过区块。
