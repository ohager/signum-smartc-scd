---
title: 编写代码
description: "SmartC 编辑器：编译、代码检查、gas 分析和悬停文档。"
---

## 适用场景 {#what-this-is-for}

编写并检查你的合约：SmartC 编辑器在你输入时提供帮助，把合约编译成在链上运行的代码，并在你部署之前就提醒你常见的错误，以及 gas 耗尽的风险。

## 工作原理 {#how-it-works}

你用 **SmartC** 编写合约，这是一种用于 Signum 智能合约的 C 方言。区块链本身并不运行 SmartC，它运行的是 **AT 汇编**（CIYAM AT 虚拟机）。**编译**会把你的 `.smart.c` 文件转换为紧挨着它的汇编文件 `.asm`。

在你输入时，Studio 会从两个方面检查合约：

- **编译器错误**——代码无法编译。以红色标记显示，也显示在编辑器工具栏中。
- **代码检查（Lint）**——代码可以编译，但有已知的薄弱点，例如在不检查余额的情况下发送 SIGNA。以警告显示，每条都附有修复提示。

**Gas 分析**在你点击**编译**或**检查 gas** 时运行，而不是在输入时：对于包含长循环的合约，它需要几秒钟。请参阅[确定激活金额](#size-the-activation-amount)。

顶部的工作流栏会把结果显示为**编写 ✓ 可编译**，或者显示错误数量。

关于语言本身——语法、类型、内置函数——请参阅 [SmartC 仓库](https://github.com/deleterium/SmartC)。在编辑器中，把鼠标悬停在内置函数上即可看到它的文档。

## 编写 {#write}

- **自动补全**会在你输入时建议关键字、内置函数、你自己的函数和变量，以及结构体字段。
- 把鼠标**悬停**在某个名称上，可以看到它是什么：SmartC 关键字、内置函数（如果需要，还会显示它所需的 `#include`），或者你的变量或函数是在哪里声明的。
- **格式化文档**（<kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>，Mac 上为 <kbd>⇧</kbd><kbd>⌥</kbd><kbd>F</kbd>）会整理缩进。

新合约（**添加文件 → SmartC 合约**）从一个模板开始，其结构是大多数 Signum 合约所采用的：用 `#define` 定义的方法码、用 `getNextTx()` 遍历传入交易的循环，以及根据消息的第一个数字分派的 `switch`。

## 编译 {#compile}

点击编辑器工具栏中的**编译**，或按 <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd>（Mac 上按 <kbd>⇧</kbd><kbd>⌘</kbd><kbd>C</kbd>）。合约存在编译错误时，该按钮不可用。

第一次编译会创建 `.asm` 文件。之后的编译会覆盖它，因此 Studio 在替换之前会先询问。打开 `.asm` 文件即可查看编译后的合约：它的代码页和数据页、内存布局、标签、机器码和代码哈希，以及最低手续费和激活金额。

:::note
除非你有意为之，否则不要手动编辑 `.asm` 文件：手动修改会在下次编译时被覆盖。
:::

## 修复代码检查警告 {#fix-lint-warnings}

代码检查器了解那些会造成损失或让合约锁死的错误。它标出的问题包括：

- 修改状态或付款，却没有检查交易的**发送者**；
- 在没有先做**余额检查**的情况下使用 `sendAmount` 或 `sendBalance`；
- **没有边界的循环**；
- 没有 `default:` 的 `switch`，它会悄悄接受未知的方法；
- 缺少或不一致的 `#pragma version`，以及缺少 `#pragma optimizationLevel`；
- 缺少 **`catch` 处理程序**：发生致命故障后合约将一直处于失效状态，其中的余额被锁死；
- 在 `main` 运行之前被顶层代码覆盖的部署参数。

每条警告都附有提示，常常还给出需要添加的确切代码。把鼠标悬停在标记上即可阅读。

## 确定激活金额 {#size-the-activation-amount}

发给合约的每笔交易都必须至少带上它的 `#program activationAmount`；这笔钱用来支付代码的运行费用。如果最坏情况的花费更高，运行会在中途停止。Gas 分析会算出每个处理程序中最昂贵的路径，并在激活金额无法覆盖它时发出警告：

> The worst case costs 0.32 SIGNA (handler `withdraw`), but activationAmount is 0.25 SIGNA.

提示会给出一个建议值（把最坏情况向上取整到 0.01 SIGNA）。分析假定循环按固定次数运行；运行次数更多的循环花费更高。关于其背后的成本模型，请参阅 [Signum 与 AT 概念](/zh-cn/start-here/concepts/)。

在编辑器工具栏中点击**检查 gas** 或**编译**即可运行。结果显示在工具栏中；如果金额过低，还会在 `#program activationAmount` 这一行显示警告。编辑合约会清除结果；完成后请再次检查。

## Markdown 笔记 {#notes-in-markdown}

添加一个 Markdown 文件（**添加文件 → Markdown (.md)**），用来写笔记、README 或给他人的说明。Markdown 编辑器会高亮语法；没有预览。
