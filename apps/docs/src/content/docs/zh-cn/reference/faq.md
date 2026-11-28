---
title: 常见问题与故障排除
description: 常见问题和故障的解答。
---

## 项目和数据 {#projects-and-data}

### 我的项目存储在哪里？ {#where-are-my-projects-stored}

存储在这台电脑的这个浏览器里。除非你把项目关联到 GitHub 或部署合约，否则不会上传任何东西。换一个浏览器、换一台电脑或使用隐私窗口，都看不到你的项目。参见[项目与文件](/zh-cn/guides/projects-and-files/)。

### 如何备份项目？ {#how-do-i-back-up-a-project}

在项目文件夹上使用**下载（zip）**，或者通过 [GitHub](/zh-cn/guides/github-sync/) 保持项目同步。要恢复，请在主页上使用**导入**并选择该 ZIP。

### 我的项目不见了。 {#my-projects-are-gone}

清除浏览器的站点数据（cookie 和站点数据，或者清除全部时间范围的浏览数据）会删除它们，隐私窗口一旦关闭也会如此。如果你有 ZIP 或 GitHub 链接，请重新导入。请定期备份：Studio 还处于 alpha 阶段。

## 编写与编译 {#writing-and-compiling}

### 编译按钮是灰色的。 {#compile-is-greyed-out}

合约有编译错误。编辑器工具栏会显示错误信息，对应的行用红色标出。修复之后，按钮就会恢复。

### 编译器接受了我的代码，但有黄色警告。 {#the-compiler-accepts-my-code-but-there-are-yellow-warnings}

那些是代码检查警告：代码可以运行，但有已知的薄弱点。把鼠标悬停在标记上可以看到原因和建议的修复方法。参见[编写代码](/zh-cn/guides/writing-code/#fix-lint-warnings)。

### 激活金额应该设为多少？ {#what-should-the-activation-amount-be}

至少要等于最昂贵的单笔交易的成本。gas 分析会在金额过低时发出警告并给出建议值。参见[确定激活金额](/zh-cn/guides/writing-code/#size-the-activation-amount)。

## 测试与模拟 {#testing-and-simulating}

### 我的测试失败了，得到的值出乎意料。 {#my-test-fails-with-values-i-dont-expect}

运行之后，查看每行末尾显示的值，并点击它们进行检查。一个常见原因是：交易的金额不包含激活金额，所以合约根本不会为它运行。金额以 planck 为单位（`1_0000_0000n` = 1 SIGNA）。

### 模拟器说本轮已结束，但之后什么也没发生。 {#the-simulator-says-the-round-is-over-but-nothing-more-happens}

合约已经处理完当前区块。点击 **⛏ 下一个区块**锻造下一个区块，再点击 **▶ 开始**。交易只会随着它们被安排到的区块一起到达。

### 合约还没有发出它的付款。 {#the-contract-hasnt-sent-its-payment-yet}

合约发出的付款会随下一个区块到账，在模拟器和链上都是如此。

## 部署 {#deploying}

### 我应该部署到 Testnet 还是 Mainnet？ {#should-i-deploy-to-testnet-or-mainnet}

永远先部署到 Testnet。Testnet 的 SIGNA 是免费的，而已部署的合约无法更改。等合约在 Testnet 上经过测试和使用之后，再转到 Mainnet。

### Studio 提示它期望另一个网络。 {#the-studio-says-it-expected-another-network}

XT Wallet 连接的节点所属网络与你选择的网络不同。请在 XT Wallet 中切换节点，或者在 Studio 中改用另一个网络连接。

### 部署后立刻找不到我的合约。 {#my-contract-isnt-found-right-after-deploying}

交易被打包进区块后合约才存在，通常在几分钟之内。检查器也会这样提示，点击**重试**即可再次检查。

### 我的合约太大，无法部署。 {#my-contract-is-too-large-to-deploy}

超过 10 KiB 的合约无法部署；请把它变小。介于 8 到 10 KiB 之间时，XT Wallet 无法对其签名，Studio 需要改用你的助记词。参见[大型合约](/zh-cn/guides/deploying/#large-contracts)。

## AI 助手 {#ai-assistant}

### 助手连接不上。 {#the-assistant-wont-connect}

检查你的代理是否在运行，连接对话框中的端口是否与中继的端口一致，以及是否只有一个 Studio 标签页处于连接状态。助手指南的[故障排除一节](/zh-cn/guides/ai-assistant/#troubleshooting)涵盖了各种错误信息。

## 还是没解决？ {#still-stuck}

请在 [GitHub](https://github.com/ohager/signum-smartc-scd/issues) 上报告问题或提问。
