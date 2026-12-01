---
title: AI 助手
description: 让 Claude Code 这样的编码代理处理你的项目，同时你全程观看并保持掌控。
---

## 适用场景 {#what-this-is-for}

让 Claude Code 或 Codex 这样的编码代理在 SmartC Studio 中为你编写、测试和修复合约，你可以看到每一处更改，并且随时可以停止或撤销它。

## 工作原理 {#how-it-works}

代理通过 MCP 与一个小型本地中继 `@smartc-studio/mcp` 通信，中继再把每一次工具调用转发给你连接的那个 Studio 标签页。你可以看到它在做什么，随时接管，并且可以一键撤销它任何一轮的工作。

本指南的其余部分围绕三个理念展开：

- **轮次**。助手以轮次的方式工作。一轮运行期间，项目会对你锁定；一轮结束后，项目回到你手中。
- **你始终掌控**。连接要由你允许，你可以随时接管，还可以把项目恢复到任何一轮之前的状态。
- **绝不碰钱**。助手没有任何用于钱包、助记词、账户或部署的工具。这些始终归你。

## 助手能做什么，不能做什么 {#what-the-assistant-can-and-cannot-do}

助手可以读取和编辑项目文件、编译、做代码检查、分析 gas 并运行测试。它只会写入项目的文件类型（`.smart.c`、`.test.ts`、`.ts`、`.scenario.json`、`.labels.json`、`.inspect.json`、`.md`），并且只在你的 Studio 工作区内写入。

它还可以：

- **在一个项目内创建、删除、移动和重命名文件夹和文件**。它不能创建、删除或重命名整个项目（但可以新建一个），也不能在项目之间移动任何内容。一个项目只保留一个合约：会新增第二个 `.smart.c` 的重命名会被拒绝。
- **编写并运行场景**。模拟器无法读取的场景文件，在助手写入时就会被拒绝。`run_scenario` 会在后台针对项目的合约运行场景，使用与调试器相同的模拟器，并按区块报告合约状态、余额和发出的交易，以及最终的变量和账本。它绝不会触及你的调试会话。
- **与 GitHub 同步**你已关联的项目：查看状态、拉取和推送。只有在没有冲突时拉取才会通过；冲突要由你用项目菜单中的 **Pull** 来解决。每次推送都会打开一个确认对话框，显示更改的文件和提交信息，你可以编辑提交信息；点击**拒绝**或关闭对话框都会停止推送。GitHub 令牌保留在你的浏览器中，助手永远看不到它。参见 [GitHub 同步](/zh-cn/guides/github-sync/)。

这一切都属于助手的那一轮：恢复也会撤销文件夹的更改和拉取，包括 GitHub 关联，所以下一次推送不会回退 GitHub 上的内容。推送无法通过恢复撤销；它已经在 GitHub 上了。

它永远无法触及钱包、助记词、账户或网络，也无法部署。这些工具并不存在，所以无论怎样给代理下提示词，都无法调用它们。恢复某一轮属于你，而不属于代理。

中继只监听 `127.0.0.1`。只有 Studio 自己的来源可以连接它；只有当中继以 `--dev` 运行时，才允许 localhost 来源。

## 设置 {#setup}

最快的方式：打开 Studio 中的连接对话框（右上角的助手图标）。它会针对 Claude Code、Codex 和其他代理显示这些步骤，命令已按你的端口填好，可以直接复制。

**Claude Code**：一条命令即可把 [signum-smartc 技能](https://github.com/ohager/signum-smartc-skill)连同中继一起作为插件安装：

```sh
claude plugin install signum-smartc --marketplace ohager/signum-smartc-skill
```

重启 Claude Code。`/plugin` 会让技能和中继保持最新。在低于 2.1.275 的 Claude Code 上，请先运行 `claude plugin marketplace add ohager/signum-smartc-skill`，再运行 `claude plugin install signum-smartc@signum`。你用默认命令（`claude mcp add --scope user smartc-studio -- npx -y @smartc-studio/mcp`）手动注册的中继仍然可用；Claude Code 会跳过插件中完全相同的那份。用其他参数手动注册的中继则与之不同：请先用 `claude mcp remove smartc-studio --scope user` 移除它，否则代理会看到两个中继。插件的中继使用默认端口和托管的 Studio；其他情况请使用下面的手动步骤（连接对话框会自动切换到这些步骤）。

**Codex、其他代理，或自定义端口或来源：**

1. 向你的代理注册中继。

   Claude Code：

   ```sh
   claude mcp add --scope user smartc-studio -- npx -y @smartc-studio/mcp
   ```

   Codex：

   ```sh
   codex mcp add smartc-studio -- npx -y @smartc-studio/mcp
   ```

   其他 MCP 客户端：

   ```json
   { "mcpServers": { "smartc-studio": { "command": "npx", "args": ["-y", "@smartc-studio/mcp"] } } }
   ```

2. 安装 signum-smartc 技能。它会教代理学会 SmartC 语言和测试流程，因此效果会好得多。一条命令即可把它安装到 Claude Code、Codex 以及它找到的其他代理中：

   ```sh
   npx skills add ohager/signum-smartc-skill -g
   ```

3. 重启你的代理，让它加载这两者。

**Windows**：在原生 Windows（不是 WSL）上，代理无法直接把 `npx` 作为 MCP 服务器启动。请用 `cmd /c` 包装它，例如 `claude mcp add --scope user smartc-studio -- cmd /c npx -y @smartc-studio/mcp` 或 `codex mcp add smartc-studio -- cmd /c npx -y @smartc-studio/mcp`，在 JSON 配置中则写成 `"command": "cmd", "args": ["/c", "npx", "-y", "@smartc-studio/mcp"]`。如果插件的中继在 Windows 上无法启动，请在 `/mcp` 中禁用它，并按这种方式注册中继。

需要 Node 20 或更高版本。用 `npx @smartc-studio/mcp@latest` 更新中继。

## 连接并允许 {#connect-and-allow}

1. 启动你的代理。它会自行启动中继。
2. 在 Studio 中，点击右上角的助手图标并选择**连接助手**。默认端口是 `6890`。图标上的圆点显示连接状态：已连接时为绿色，连接中会闪动，需要你注意时为红色。
3. Studio 会显示想要访问的代理的名称。点击**允许**。

之后 Studio 和中继会一直保持连接，直到你点击**断开连接**或关闭标签页。

### 端口和来源 {#port-and-origins}

用 `--port <n>` 或 `SMARTC_STUDIO_PORT` 使用另一个端口，并在连接对话框中输入同一个端口。端口 6876 和 6877 是保留的。如果你自己托管 Studio，请用 `--allow-origin <origin>`（可重复）允许它的来源：

```toml
[mcp_servers.smartc-studio]
command = "npx"
args = ["-y", "@smartc-studio/mcp", "--allow-origin", "https://studio.example.com"]
```

## 与助手协作 {#working-with-the-assistant}

### 轮次与锁定 {#rounds-and-the-lock}

**一轮**从助手在某个项目中的第一次写入调用开始，在针对该项目的调用中断 60 秒后结束。一轮开始时，Studio 会保存你打开的文件并创建一个检查点。

一轮运行期间，项目是锁定的：横幅显示“AI 助手正在处理此项目”，编辑器为只读。两个项目会运行两个相互独立的轮次，所有其他项目仍可自由编辑。

### 接管 {#take-over}

横幅中的**接管**会立即结束这一轮并释放编辑器。助手的下一次写入会被拒绝，并提示它在再次写入之前重新读取文件。

### 跟随模式 {#follow-mode}

横幅中的**跟随**开关（默认开启）会在你正在查看的项目中打开助手修改过的文件，滚动到第一处更改并高亮显示。如果你在另一个项目中，Studio 不会把你拉走；侧边栏中会用一个圆点标出被修改的文件。

### 边栏标记 {#gutter-markers}

一轮结束后，编辑器会对照该轮开始时创建的检查点标记各行：新增的行为绿色，修改的行为蓝色，删除的行为红色。点击标记可查看之前的文本。这些标记会一直保留到该项目的下一轮结束。

### 活动、恢复与撤销恢复 {#activity-restore-and-undo-restore}

在连接状态中打开**活动**，可以查看助手做了什么，按轮次分组，并附有每次调用的结果（编译、测试、代码检查、gas）。**查看更改**会显示被写入文件的差异。

**恢复到本轮之前**会让项目回到那一轮开始时的状态。之后创建的文件会被移除，被删除的文件会恢复。恢复较早的一轮也会丢弃该项目之后的助手轮次，Studio 会提示这一点；确认之前会列出自那一轮以来更改过的文件。恢复会先创建一个检查点，因此提示消息会提供**撤销恢复**，并且这一轮会一直保留一个**撤销恢复**按钮，直到你再次恢复该项目。撤销会创建它自己的检查点，所以可以重做。恢复或撤销之后，助手的下一次写入会失败并返回 `user_took_over`，所以它会先重新读取文件。

活动记录只存在于会话期间的内存中；只有检查点会持久保存。

## 无需代理的编辑器诊断 {#editor-diagnostics-without-an-agent}

即使没有连接助手，Studio 也会在编辑器中检查你的 `.smart.c` 文件：

- **代码检查（Lint）** 会标出缺少发送者检查、没有余额检查就发送、没有边界的循环、没有 `default:` 的 `switch`、缺少或不一致的 `#pragma version`、缺少 `#pragma optimizationLevel`、缺少 `catch` 处理程序、通过 `catch` 反复出现的故障，以及在 `main` 之前被覆盖的部署参数。
- **Gas** 分析会把最坏情况的成本与 `activationAmount` 比较，并建议一个足以覆盖它的值。它在你点击**编译**或**检查 gas** 时运行。

助手通过它的 `lint` 和 `analyze_gas` 工具使用同样的检查。

## 故障排除 {#troubleshooting}

**端口被占用 / `another_session_connected`**。另一个中继（例如来自第二个代理会话）已经占用了端口，所以你的代理的调用会以 `another_session_connected` 失败。请关闭另一个会话，或者用 `--port` 给这个会话换一个端口，并在连接对话框中输入它。被占用的中继每 3 秒重试一次，另一个会话结束后会自动占用该端口。

**中继或 Studio 过时 / `protocol_mismatch`**。中继和 Studio 使用的协议版本不同。如果 Studio 提示中继已过时，请运行 `npx @smartc-studio/mcp@latest` 并重启你的代理。如果它请你重新加载，请重新加载 Studio 标签页。

**浏览器的本地网络权限提示（待确认）**。`https://` 页面连接 `ws://127.0.0.1` 时，某些浏览器可能会询问是否允许访问你本地网络上的设备。请允许。Chrome、Firefox、Safari 和 Brave 中的行为仍在核实。

**Studio 无法连接到中继**。请检查你的代理是否在运行、端口是否一致，以及 Studio 的来源是否被允许（自托管的 Studio 需要 `--allow-origin`）。

**另一个标签页接管了**。同一时间只有一个 Studio 标签页处于连接状态。请在你想用的标签页中打开助手菜单（右上角），选择**连接助手**并确认**接管**。
