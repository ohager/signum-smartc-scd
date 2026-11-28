---
title: 隐私
description: "SmartC Studio 和本文档不收集任何关于你的信息：没有账户、没有分析、没有 cookie、没有跟踪。"
---

**简而言之：我们什么都不收集**。SmartC Studio 和本文档没有用户账户，没有分析，没有跟踪，没有广告，也没有 cookie。你的项目留在你的浏览器里。本页详细说明你的数据会发生什么，方便你自行核实。

_最后更新：2026 年 11 月 28 日。_

## 留在你浏览器中的内容 {#what-stays-in-your-browser}

Studio 完全在你的浏览器中运行。你创建或设置的一切都保存在浏览器自己的存储中，不会存放在其他任何地方：

- 你的项目和文件（内容存放在 IndexedDB，文件列表存放在 localStorage）；
- 你的设置：配色主题、语言、布局、检查器网络（localStorage）；
- 你的 GitHub 令牌，如果你使用 [GitHub 同步](/zh-cn/guides/github-sync/)（localStorage）。

这些都不会发送给我们，因为根本没有“我们”可以接收：Studio 没有自己的服务器。清除浏览器中 Studio 的站点数据会删除所有这些内容，所以请导出或同步你想保留的项目。

## 你的浏览器会与谁通信，为什么 {#what-your-browser-talks-to-and-why}

Studio 和本文档都是静态网站。与任何网站一样，它们由一个主机提供，而且有些功能会与你选择的服务通信。以下就是全部：

| 对象 | 何时 | 对方会收到什么 |
|---|---|---|
| **Vercel**（托管 Studio 和文档） | 当你加载页面时 | 你的 IP 地址和常规的请求数据（浏览器、页面），和所有 Web 服务器一样。我们不使用 Vercel 的分析功能，也不查看或保留这些日志。 |
| **Signum 节点** | 当你连接钱包、部署、检查合约或查看部署情况时 | 相应的请求：你的账户 ID、合约 ID、交易。使用哪个节点由你决定：你的钱包所用的节点、默认的公共节点（`europe.signum.network`、`europe3.testnet.signum.network`）、你自己的节点，或你电脑上的 [Sandbox](/zh-cn/guides/sandbox/)。 |
| **GitHub**（`api.github.com`） | 仅当你使用 GitHub 同步时 | 你的令牌，以及你推送或拉取的仓库内容。 |
| **AI 助手中继** | 仅当你连接 [AI 助手](/zh-cn/guides/ai-assistant/)时 | 它运行在你自己的电脑上（`127.0.0.1`）；它再往外发送什么，取决于你连接的 AI 工具。 |

字体随 Studio 和文档一起打包，因此没有字体服务能看到你的访问。指向其他网站的链接（区块浏览器、GitHub、Signum 的文档）只有在你点击时才会带你过去。

## 你的钱包和助记词 {#your-wallet-and-passphrases}

你的钱包（XT Wallet）保管你的密钥；Studio 从不接触它们。Studio 负责准备交易，由钱包请你确认。

唯一的例外是部署大型合约（8 到 10 KiB），XT Wallet 无法对其签名。此时，Studio 会把你输入的助记词从你的浏览器直接发送给你的钱包所连接的 Signum 节点，由该节点对交易签名。它**绝不会**到达 Studio 的主机，不会被存储，也不会被 Studio 记录。参见[你的助记词去了哪里](/zh-cn/guides/deploying/#where-your-passphrase-goes)。

## 你部署的智能合约 {#the-smart-contracts-you-deploy}

区块链在设计上就是公开的。你部署到 Signum 的任何内容，以及你发送的每笔交易，对所有人可见，永久保留，无法删除。这是网络的本质，Studio 无法改变。

## 提问 {#questions}

请到项目的 [GitHub issues](https://github.com/ohager/signum-smartc-scd/issues) 中提问。如果本政策有变更，变更会体现在项目的公开历史记录中，上面的日期也会随之更新。
