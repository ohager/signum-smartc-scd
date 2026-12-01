---
title: 15 分钟写出你的第一个合约
description: 用 SmartC Studio 在 Testnet 上编写、测试、模拟并部署一个合约。
---

在本快速入门中，你会带着一个小而完整的合约 **Tip Jar**（打赏罐），走完 SmartC Studio 中每个合约都要经历的四个步骤：**编写**、**测试**、**模拟**和**部署**。你不需要自己写任何代码，目标是看清各个部分如何配合。

## 你将构建什么 {#what-youll-build}

Tip Jar 是一个任何人都可以向它发送 SIGNA 作为打赏的合约。它会记住每个发送者打赏了多少，以及总共收到了多少。部署它的账户，即**创建者**，可以通过向它发送一条消息来取出打赏。

## 你需要什么 {#what-you-need}

- 一个桌面浏览器。SmartC Studio 完全在浏览器中运行，无需安装任何东西，你的项目就存储在这个浏览器里。
- **仅最后一步（部署）需要**：XT Wallet 浏览器扩展，以及一个 **Testnet** 账户和少量测试用 SIGNA。Testnet 的 SIGNA 是免费的，也一文不值，所以你在那里不会损失真钱。[Signum 文档](https://docs.signum.network/signum)介绍了如何设置钱包和账户。

前三个步骤完全不需要钱包。

## 编写 {#write}

1. 打开 [SmartC Studio](https://smartc-studio.signum-network.dev)。
2. 点击**新建项目**。在**项目类型**中选择**从示例开始（Tip Jar）**，为项目取一个至少 4 个字符的名称，然后点击**创建**。

   Studio 会创建四个文件，并打开合约 `tip-jar.smart.c`：

   | 文件                    | 说明                     |
   | ----------------------- | ------------------------ |
   | `tip-jar.smart.c`       | 用 SmartC 编写的合约     |
   | `tip-jar.test.ts`       | 合约的单元测试           |
   | `tip-jar.scenario.json` | 供模拟器使用的交易列表   |
   | `README.md`             | 项目的简短说明           |

3. 通读合约。注释解释了每个部分。有三个要点最重要。

   **每笔交易都会运行合约**。合约要求 0.25 SIGNA 的激活金额。发给它的每笔交易至少要带上这么多，用来支付代码的运行费用。超出的部分就是打赏：

   ```c
   #program activationAmount 0_2500_0000
   ```

   **合约逐笔处理它的交易**。`main()` 会循环，直到没有交易剩下。带金额的交易会被记为一笔打赏；消息以 `1`（`WITHDRAW`）开头的交易则是一个付款请求：

   ```c
   while ((currentTx.txId = getNextTx()) != 0) {
       currentTx.sender = getSender(currentTx.txId);
       currentTx.amount = getAmount(currentTx.txId);
       readMessage(currentTx.txId, 0, currentTx.message);

       if (currentTx.amount > 0) {
           recordTip();
       }
       if (currentTx.message[0] == WITHDRAW) {
           withdraw();
       }
   }
   ```

   **只有创建者能拿到款项**。`withdraw()` 会忽略其他任何人。合约不会抛出错误，它只是什么也不做：

   ```c
   if (currentTx.sender != creator) {
       return;
   }
   ```

4. 把鼠标悬停在 `getNextTx` 这样的内置函数上，即可阅读它的文档。你输入时，错误和警告会在编辑器中标出；Tip Jar 没有任何错误或警告。
5. 点击**编译**（或按 <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd>，Mac 上按 <kbd>⇧</kbd><kbd>⌘</kbd><kbd>C</kbd>）。Studio 会提示“智能合约编译成功——已创建汇编文件！”，并在合约旁边写入 `tip-jar.asm`。这就是将在区块链上运行的代码。

在右上角你会看到工作流栏：**编写 ✓ 可编译**，接着是**测试**、**模拟**和**部署**。它显示你的项目进展到了哪里，你也可以点击每个步骤跳转过去。

## 测试 {#test}

测试用来检查合约是否做了它该做的事，只需零点几秒，也不需要区块链。

1. 点击工作流栏中的**测试**。**测试**页面会打开并运行项目的测试。三个测试全部通过：
   - _records each tip per sender and in total_
   - _pays the unpaid tips to the creator on withdraw_
   - _ignores a withdraw from anyone but the creator_

   工作流栏现在显示**测试 ✓ 3 个通过**。

2. 点击 `tip-jar.test.ts` 打开它。

3. 看看第一个测试。它向一个全新部署的合约发送交易，然后检查结果：

   ```ts
   it("records each tip per sender and in total", () => {
     const testbed = run([tip(1, ALICE, 2n), tip(2, BOB, 1n), tip(3, ALICE, 5n)]);

     expect(testbed.getContractMapValue(TIPS_BY_SENDER, ALICE)).toBe(7n * SIGNA);
     expect(testbed.getContractMapValue(TIPS_BY_SENDER, BOB)).toBe(1n * SIGNA);
     expect(testbed.getContractMemoryValue("totalTips")).toBe(8n * SIGNA);
   });
   ```

   Alice 先打赏 2 SIGNA，再打赏 5 SIGNA，Bob 打赏 1 SIGNA：Alice 的总额是 7，打赏罐里共有 8。

4. **试着把它弄坏**。把 `7n * SIGNA` 改成 `6n * SIGNA`，再次点击**运行**。测试会失败，并显示合约实际持有的值。然后改回来。

:::tip
运行之后，Studio 会在测试代码旁边显示合约的值（“显示以下来源的数值：…”）。这往往是查明哪里出错的最快办法。
:::

## 模拟 {#simulate}

模拟器在一条假想的区块链上逐个区块地运行合约，让你可以看着它工作。

1. 点击工作流栏中的**模拟**。场景 `tip-jar.scenario.json` 已被选中。它包含四笔交易：区块 1 中 Alice（账户 1001）打赏 2 SIGNA，区块 2 中 Bob（1002）打赏 1 SIGNA，区块 3 中 Alice 打赏 5 SIGNA，区块 4 中创建者（555）发送取款消息。
2. 点击 **▶ 开始**。合约会处理区块 1 的交易，直到本轮结束；状态显示为**已结束**。
3. 打开右侧的**合约状态 → 变量**。`totalTips` 和 `unpaidTips` 现在显示 Alice 的第一笔打赏：`200000000`，也就是以 planck（最小单位）计的 2 SIGNA（1 SIGNA = 1_0000_0000）。
4. 点击 **⛏ 下一个区块**锻造区块 2，再点击 **▶ 开始**运行它。对区块 3 和 4 做同样的操作，并在每个区块之后观察变量。
5. 检查结果：`totalTips` 是 `800000000`（8 SIGNA），`unpaidTips` 是 `0`，因为创建者在区块 4 中取走了打赏。**映射**标签页显示 `TIPS_BY_SENDER` 映射（`key1 1`）：Alice（1001）累计打赏 `700000000`，Bob（1002）累计打赏 `100000000`。
6. 再点击一次 **⛏ 下一个区块**，然后打开**账本状态**：合约发出的付款随这个区块到账。创建者的账户（555）起初有 100 SIGNA，为取款请求支付了 0.25 SIGNA，并收到 8 SIGNA 的打赏，所以现在持有 107.75 SIGNA（`10775000000` planck）。

要在某一行暂停，点击它的行号设置断点，并使用**单步**一次执行一条语句。**⟳ 重置**会从头开始。

## 部署 {#deploy}

部署会把合约发布到 Signum 区块链上。**已部署的合约无法更改**，所以务必先部署到 Testnet。

1. 点击左下角的**连接钱包**，选择**连接到 Testnet**。在 XT Wallet 中确认连接，钱包必须设置为 Testnet 节点。
2. 点击工作流栏中的**部署**。部署页面会显示**合约概要**：代码大小和部署所需的最低手续费。
3. 在**部署设置**下保持各项数值不变：激活金额来自合约（0.25 SIGNA），交易手续费是所需的最低值。
4. 点击**部署合约**，并在 XT Wallet 中确认交易。
5. Studio 会报告**部署成功**！并给出交易 ID。旁边的箭头会在 Testnet 浏览器中打开该交易；**检查**会在 Studio 的检查器中打开该合约。交易被打包进区块后合约即上线，通常在几分钟之内。

想试用的话，从 XT Wallet 给你的合约发一笔打赏：任何高于 0.25 SIGNA 的金额都行。

:::caution
Mainnet 使用的是真正的 SIGNA。只有在彻底测试过合约之后，包括在 Testnet 上测试之后，才可以部署到那里。
:::

## 结果 {#result}

你带着一个合约走完了全部四个步骤：阅读并编译它，用测试证明它的行为，在模拟器中看着它逐个区块地运行，并把它部署到了 Testnet。

## 下一步 {#next}

- [面向开发者的 Signum 与 AT 概念](/zh-cn/start-here/concepts/)：激活、手续费、消息和映射究竟是什么。
- [编写代码](/zh-cn/guides/writing-code/)：编辑器、编译、代码检查和 gas 分析。
- [测试](/zh-cn/guides/testing/)：编写你自己的测试。
- [模拟与调试](/zh-cn/guides/simulating/)：场景、断点和检查器。
- [部署](/zh-cn/guides/deploying/)：参数、按引用部署和大型合约。
