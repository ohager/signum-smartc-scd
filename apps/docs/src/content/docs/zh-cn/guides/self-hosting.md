---
title: 自行托管
description: "用 npx 或 Docker 在你自己的电脑或服务器上运行 SmartC Studio。"
---

## 用途 {#what-this-is-for}

SmartC Studio 通常运行在 [smartc-studio.signum-network.dev](https://smartc-studio.signum-network.dev)。你也可以自己运行同一个 Studio：在你自己的电脑上运行，不必依赖托管站点；或者在服务器上运行，供你的团队使用。

## 工作原理 {#how-it-works}

- **只提供文件。** Studio 是一个完全在浏览器中运行的网页。提供它的一方，无论是托管站点还是你自己的电脑，都只是分发它的文件，永远看不到你的项目。
- **项目保存在浏览器中，按地址区分。** 浏览器为每个地址分别保存项目和设置。你在 `http://localhost:6880` 创建的项目不会出现在托管的 Studio 中，也不会出现在其他端口上，反之亦然。要迁移项目，请使用 ZIP 导出和导入，或 GitHub 同步；参见[备份和迁移项目](/zh-cn/guides/projects-and-files/#back-up-and-move-projects)。
- **始终使用同一个端口。** 下面两种方式都使用 6880 端口，所以无论用哪一种，你看到的都是同样的项目。
- **节点和钱包照常使用。** 自行托管的 Studio 与托管版一样，连接相同的 Signum 节点和你的钱包。

## 用 npx 运行 {#run-it-with-npx}

你需要 Node.js 20 或更高版本。

```bash
npx @smartc-studio/studio
```

Studio 会在浏览器中打开 `http://localhost:6880`。按 Ctrl+C 停止。

| 选项 | 作用 |
|---|---|
| `--port <n>` | 使用其他端口（或 `PORT`） |
| `--host <addr>` | 监听其他地址（或 `HOST`） |
| `--no-open` | 不打开浏览器 |

## 用 Docker 运行 {#run-it-with-docker}

```bash
docker run -d --name smartc-studio -p 127.0.0.1:6880:8080 --restart unless-stopped ghcr.io/ohager/smartc-studio
```

然后打开 `http://localhost:6880`。容器只提供 Studio 的文件，因此不需要数据卷：你的项目留在浏览器中。

要自己构建镜像，请在[代码仓库](https://github.com/ohager/signum-smartc-scd)的检出目录中运行：

```bash
docker compose -f apps/studio/docker/compose.yml up -d --build
```

## 让其他机器访问 {#reach-it-from-other-machines}

默认情况下，两种方式都只在你自己的电脑上监听。要向你的网络开放 Studio，请用 `--host 0.0.0.0` 启动 npx，或者在发布容器端口时去掉 `127.0.0.1:`。然后在前面加上 HTTPS，例如使用反向代理：浏览器只向安全页面提供 Studio 需要的某些功能，例如剪贴板和加密，而普通 HTTP 只有在 `localhost` 上才被视为安全。

## 配合 AI 助手 {#with-the-ai-assistant}

除非另行指定，中继只接受托管的 Studio。连接对话框会发现 Studio 运行在其他地址上，并在它显示的命令中加上 `--allow-origin`。参见[端口和来源](/zh-cn/guides/ai-assistant/#port-and-origins)。

## 更新 {#update}

- **npx：** 用 `npx @smartc-studio/studio@latest` 启动一次。
- **Docker：** 运行 `docker pull ghcr.io/ohager/smartc-studio`，用 `docker rm -f smartc-studio` 删除容器，再用上面的 `docker run` 命令重新启动。

你的项目不受影响：它们保存在浏览器中。
