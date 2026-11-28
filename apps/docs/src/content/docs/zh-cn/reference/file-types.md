---
title: 文件类型
description: Studio 项目可以包含的所有文件类型。
---

| 文件                | 扩展名           | 说明                                                                                           | 打开方式                     |
| ------------------- | ---------------- | ---------------------------------------------------------------------------------------------- | ---------------------------- |
| SmartC 合约         | `.smart.c`       | 合约的源代码。每个项目一个。                                                                   | SmartC 编辑器                |
| 汇编                | `.asm`           | 编译后的合约，由**编译**写出。显示页、内存、标签、机器码；可从这里部署。                       | 汇编编辑器                   |
| 测试                | `.test.ts`       | 合约的单元测试。                                                                               | 测试编辑器（[测试](/zh-cn/guides/testing/)） |
| 测试辅助文件        | `.ts`            | 供测试共用的 TypeScript，例如账户 ID 或场景构建器，由 `.test.ts` 文件导入。                    | 测试编辑器                   |
| 场景                | `.scenario.json` | 供模拟器使用的交易。                                                                           | 场景编辑器（[模拟](/zh-cn/guides/simulating/#write-a-scenario)） |
| Label Map           | `.labels.json`   | 合约内存槽位和映射键的名称与格式；标记部署参数。                                               | Label Map 编辑器             |
| 检查观察列表        | `.inspect.json`  | 要在检查器中查看的已部署合约。                                                                 | 检查器                       |
| Markdown            | `.md`            | 笔记、README、说明。                                                                           | Markdown 编辑器              |

这些都是纯文本，[GitHub 同步](/zh-cn/guides/github-sync/#what-is-tracked)会同步所有这些文件。Studio 会忽略其他文件。
