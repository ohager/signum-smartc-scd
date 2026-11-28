---
title: Signum Sandbox
description: "在你自己的电脑上运行一条真正的 Signum 链：免费部署和调用合约，区块随需生成。"
---

## 适用场景 {#what-this-is-for}

[Signum Sandbox](https://github.com/signum-network/signum-sandbox) 是一个完整的 Signum 节点，运行在你自己的电脑上，使用它自己的私有链。链上的一切都没有价值，所以你可以随意部署、调用和搞坏合约，并由你决定何时生成下一个区块。

把它用在模拟器和 Testnet 之间：

| | 模拟器 | Sandbox | Testnet |
|---|---|---|---|
| 运行位置 | 在 Studio 中 | 在你的电脑上 | 在公共测试网络上 |
| 区块 | 点一下一个区块 | 点一下一个区块，或自动生成 | 大约每 4 分钟一个 |
| SIGNA | 在场景中虚构 | 由你锻造，要多少有多少 | 来自水龙头 |
| 是真实节点 | 否 | 是：真实的交易，真实的 API | 是 |

模拟器是单步调试代码的地方。Sandbox 则是用来检查合约在真实节点上的行为的地方，有真实的交易、真实的钱包和真实的部署流程，无需等待区块，也无需向水龙头讨要 SIGNA。

## 工作原理 {#how-it-works}

- **一个模拟网络**。Sandbox 的节点把它的网络称为 `Signum-LOCAL-MOCK`，不与任何其他节点通信。它的链只存在于你的电脑上。
- **区块由你锻造**。Sandbox 的控制台有一个 **Forge** 按钮，可以立即生成下一个区块，还有一个 **auto** 开关，按固定间隔持续锻造。每个区块会向它的锻造者支付 10,000 SIGNA，你的账户就是这样获得资金的。
- **Studio 把它视为 Testnet 节点**。它在 `http://localhost:6876` 响应，Studio 的检查器把这个地址称为**本地测试网**。你的钱包像连接其他节点一样连接它。

## 安装并启动 {#install-and-start-it}

在 macOS 和 Linux 上：

```bash
curl -fsSL https://github.com/signum-network/signum-sandbox/releases/latest/download/install.sh | sh
```

在 Windows 上，使用 PowerShell：

```powershell
irm https://github.com/signum-network/signum-sandbox/releases/latest/download/install.ps1 | iex
```

然后启动它：

```bash
signum-sandbox
```

它会回应 `Sandbox started successfully — open http://localhost:6876/`。打开该地址即可进入 Sandbox 自己的界面和控制台。它自带 Java，也不需要管理员权限。

| 命令 | 作用 |
|---|---|
| `signum-sandbox` | 在后台启动链 |
| `signum-sandbox stop` | 停止它 |
| `signum-sandbox status` | 显示版本以及节点的状态 |
| `signum-sandbox reset` | 删除链并从空链重新开始 |
| `signum-sandbox update` | 更新到最新版本 |

关闭终端后节点会继续运行，但注销或重启后不会；之后请再次运行 `signum-sandbox`。[Sandbox README](https://github.com/signum-network/signum-sandbox#readme) 有更多细节。

## 创建一个有资金的账户 {#make-an-account-with-funds}

1. 在 Sandbox 控制台中打开 **Accounts** 并点击 **Create account**。Sandbox 会显示新账户的助记词。
2. 把该账户选为锻造者并点击 **Forge**。区块奖励会让它变得富有。

:::caution
Sandbox 的助记词以明文保存在你的浏览器中，这是有意为之：它们不保护任何东西。切勿在其他任何地方使用 Sandbox 账户或它的助记词，也切勿把真实的助记词带进 Sandbox。
:::

## 把 XT Wallet 连接到 Sandbox {#connect-xt-wallet-to-the-sandbox}

Studio 通过 [XT Wallet](/zh-cn/guides/deploying/#connect-a-wallet) 部署，所以 XT 必须认识 Sandbox 的节点：

1. 在 XT Wallet 中，打开 **Settings** → **Networks**。
2. 在 **Add Network Node** 下，输入 **Name**（例如 `Sandbox`）、**Network Node URL** `http://localhost:6876`，并勾选 **It's a test network**。
3. 把新节点选为 XT 的网络。
4. 用 **Import Account** 和它的助记词，把 Sandbox 账户导入 XT。

由于该节点被标记为测试网络，Studio 会把它当作 Testnet：在 Studio 中点击**连接钱包** → **连接到 Testnet**，侧边栏就会显示 Sandbox 账户及其余额。

:::tip
你的浏览器第一次访问 `localhost` 时，可能会询问 Studio 是否可以访问你本地网络上的设备。请允许，否则 Studio 看不到 Sandbox。
:::

## 部署到 Sandbox {#deploy-to-the-sandbox}

完全按照[部署](/zh-cn/guides/deploying/#deploy)中的描述部署：部署页面使用你的钱包所连接的节点，现在就是 Sandbox。

**广播**之后，部署交易会等待一个区块。在 Sandbox 上，这个区块由你来生成：点击 Sandbox 控制台中的 **Forge**（或打开 **auto**）。合约随后会出现在控制台的 **Contracts** 标签页中，工作流栏的**部署**步骤也会统计这次部署。

## 观察合约 {#watch-the-contract}

有两个地方可以查看 Sandbox 上的合约：

- **Studio 的检查器**。点击部署成功消息上的**检查**，或者用网络**本地测试网**把合约添加到观察列表。你会得到 Label Map，因此数据栈会显示你的变量名。参见[检查已部署的合约](/zh-cn/guides/simulating/#inspect-a-deployed-contract)。
- **Sandbox 的 Contracts 标签页**。在那里打开合约，可以看到它的内存、映射和活动，每个区块都会刷新。

合约只有在至少携带它的激活金额的交易到达它，并且锻造了区块时才会运行。所以，向它发送某些东西之后，先锻造一个区块，再锻造一个，然后再看。

## 调用合约 {#call-the-contract}

Sandbox 的 **Send** 抽屉可以向合约发送它的激活金额加上参数，无需编写任何代码。参见[调用合约](/zh-cn/guides/calling-contracts/#from-the-sandbox)。

## 重新开始 {#start-over}

`signum-sandbox reset` 会删除链：账户的余额、合约和交易都会消失，下次启动时从一条空链开始。账户的助记词仍保留在你的浏览器和 XT 中，所以请锻造一个区块来再次为它们提供资金。
