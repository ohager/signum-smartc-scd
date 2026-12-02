---
title: 测试
description: 在 Studio 中为你的合约编写并运行单元测试。
---

## 适用场景 {#what-this-is-for}

在合约持有任何人的 SIGNA 之前，证明它做了它该做的事。测试只需零点几秒，在浏览器内运行，不需要区块链，而且每次修改之后你都可以再次运行。

## 工作原理 {#how-it-works}

测试文件（`.test.ts`）放在合约旁边。每个测试：

1. 设置一个**场景**：一个交易列表，每笔交易都有区块高度、发送者和金额（还可以选择性地带上消息）；
2. 把合约**加载**到一条模拟链中并**运行**场景；
3. **检查**结果：合约变量、映射条目、合约发出的交易。

测试用 TypeScript 编写，采用 [Vitest](https://vitest.dev) 那种大家熟悉的 `describe` / `it` / `expect` 风格，并使用 [`signum-smartc-testbed`](https://github.com/ohager/signum-smartc-testbed) 包来驱动合约。Studio 自己负责运行它们；不需要安装任何东西。

## 编写测试 {#write-a-test}

**添加文件 → 测试（.test.ts）** 会创建一个起始文件。如果文件夹中有合约，起始文件已经导入了它：

```ts
import { describe, it, expect, beforeEach } from "vitest";
import { SimulatorTestbed, type TransactionObj } from "signum-smartc-testbed";
import ContractCode from "./my-contract.smart.c?raw";

// Transactions sent to the contract. Block 1 activates it.
const Scenario: TransactionObj[] = [
  { blockheight: 1, amount: 2_0000_0000n, sender: 10n, recipient: 1n },
];

describe("my-contract", () => {
  let testbed: SimulatorTestbed;

  beforeEach(() => {
    testbed = new SimulatorTestbed(Scenario).loadContract(ContractCode).runScenario();
  });

  it("activates", () => {
    expect(testbed.getTransactions().length).toBeGreaterThan(0);
  });
});
```

需要了解的事项：

- **以文本形式导入合约**，使用 `?raw` 后缀：`./tip-jar.smart.c?raw`。你也可以从同一项目中导入你自己的 `.ts` 辅助文件。
- **金额以 planck 为单位**，并写成 `bigint`：`1_0000_0000n` 是 1 SIGNA。交易必须至少带上合约的激活金额，否则合约不会运行。
- **谁是谁**：你加载的第一个合约获得账户 ID `1n`，它的创建者是 `555n`，除非你传入另一个：`loadContract(code, { creator: 777n })`。
- **消息**：用 `messageHex: asHexMessage([1n, 100n])` 传入方法码及其参数（从 `signum-smartc-testbed` 导入 `asHexMessage`），或者用 `messageText` 传入文本。

### 检查结果 {#checking-the-result}

| 调用                                         | 返回                                               |
| -------------------------------------------- | -------------------------------------------------- |
| `getContractMemoryValue("totalTips")`        | 一个合约变量（结构体字段形如 `currentTx_amount`）  |
| `getContractMapValue(key1, key2)`            | 一个映射条目，未设置时为 `0n`                      |
| `getContractMapValues(key1)`                 | `key1` 下的所有条目                                |
| `getTransactions()`                          | 模拟链上的每一笔交易                               |
| `getTransactionsSentByContract(blockheight)` | 合约在某个区块中发出的交易                         |
| `getAccount(id)`                             | 一个账户及其余额                                   |
| `sendTransactionAndGetResponse([tx])`        | 发送更多交易，返回合约的响应                       |

可用的断言有 `toBe`、`toEqual`、`toStrictEqual`、`toBeDefined`、`toBeUndefined`、`toBeNull`、`toBeTruthy`、`toBeFalsy`、`toBeGreaterThan`、`toBeLessThan`、`toContain`、`toHaveLength`、`toMatchObject` 和 `toThrow`，每个都可以加 `.not`。除了 `describe` 和 `it`（或 `test`）之外，还有 `.skip`、`.only`、`it.todo`，以及 `beforeAll` / `afterAll` / `beforeEach` / `afterEach` 钩子。

### 测什么 {#what-to-test}

对合约的每个方法，至少要做到：

1. **正常路径**：正确的输入得到预期的状态；
2. **权限检查**：无权调用的人不会改变任何东西；
3. **无效输入**：零、负数或超出范围的值；
4. **边界情况**：上下限、差一错误、空余额。

[Tip Jar](/zh-cn/quick-start/#test) 的测试就是第 1 点和第 2 点的小示例。

### 使用场景文件 {#use-a-scenario-file}

测试可以直接运行模拟器场景：导入 `.scenario.json` 文件，并把它的交易交给 testbed。请参阅[在测试中使用同一个文件](/zh-cn/guides/simulating/#use-the-same-file-in-a-test)。

```ts
import scenario from "./tip-jar.scenario.json";

const testbed = new SimulatorTestbed()
  .loadContract(ContractCode)
  .runScenario(scenario.transactions);
```

## 运行测试 {#run-tests}

- 工具栏中的**运行**会运行整个文件。
- 边栏中的运行图标可以运行单个测试，或某个 `describe` 下的所有测试。
- **结果**面板把每个测试列为通过、失败、跳过或超时。失败的断言会显示预期值和实际收到的值；点击它即可跳到对应的行。
- 工作流栏显示项目的结果：**✓ 3 个通过**、**1 个失败**或**无测试**。

### 运行全部测试 {#run-all-tests}

点击工作流栏中的**测试**，即可打开项目的**测试**页面。它会一次性运行项目中的所有测试文件，并列出每个文件通过和失败的测试；失败的测试会显示其消息。点击某个失败的测试，就会在该测试处打开它的文件，编辑器中已经带有结果。**全部运行**会再次运行整套测试，**停止**可以提前结束一次运行。之后，工作流栏的**测试**单元格会显示整个项目的汇总。

### 查看数值 {#see-the-values}

运行之后，Studio 会在测试代码各行的末尾显示数值：某个变量持有的值、某次调用返回的值。点击某个值，即可在**数值**面板中检查它。当某一行运行了多次（在循环或共用的辅助函数中）时，面板显示最后一次运行。

### 单步查看测试做了什么 {#step-through-what-a-test-did}

选择一个测试并点击**模拟**：模拟器会重放这个测试所发送的交易，让你可以逐行单步执行合约。单步执行时不会重新求值断言。参见[模拟与调试](/zh-cn/guides/simulating/)。

### 调试测试代码本身 {#debug-the-test-code-itself}

要用浏览器的 DevTools 在**测试**代码中设置断点，请勾选**调试运行（DevTools）** 并按**运行**。请先打开 DevTools；它无法附加到已经开始的运行上。你的测试文件会出现在“来源”面板中，位于它的项目路径之下。在此模式下，测试在页面本身中运行，所以无限循环的合约会让标签页卡死。
