<div align="center">

# dsh-openai-codex-auth

使用 ChatGPT 账号在 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 中登录并使用 **OpenAI Codex**，无需 API Key。

[![npm](https://img.shields.io/npm/v/dsh-openai-codex-auth?style=flat-square&color=2563eb&label=npm)](https://www.npmjs.com/package/dsh-openai-codex-auth)
[![License](https://img.shields.io/badge/license-MIT-475569?style=flat-square)](./LICENSE)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-Community%20Plugin-0f172a?style=flat-square)](https://github.com/deepseek-ai/deepseek-harness)

**简体中文** · [English](./README.md) · [进阶指南](https://github.com/gooosie/dsh-openai-codex-auth/blob/main/docs/advanced.zh-CN.md)

</div>

<p align="center">
  <img src="./docs/assets/openai-codex-settings-zh.png" alt="OpenAI Codex 设置页，展示已连接 ChatGPT、剩余额度、重置卡与网络代理设置" width="680">
</p>

## 核心特性

| 功能 | 说明 |
| --- | --- |
| **ChatGPT 设备码登录** | 通过 OpenAI OAuth 设备码流程直接授权，无需配置 API Key；凭据由 DSH 本地安全保存并在运行期间自动续期。 |
| **Codex 模型与推理等级** | 在 DSH 对话的模型选择器中直接切换可用 Codex 模型，并按模型调整推理等级。 |
| **额度与 Credits** | 在设置页查看滚动用量周期、剩余百分比、下次重置时间与 Credits 余额。 |
| **重置卡管理** | 按到期时间列出可用重置卡，支持选卡并在二次确认后兑换。 |
| **网络代理热切换** | 支持跟随 DSH 宿主或读取 Windows 手动系统代理，切换后对新请求立即生效，无需重启。 |
| **多语言与 Agent 工具** | 设置页跟随 DSH 界面语言（支持 8 种语言），并向 Agent 提供 `codex_login`、`codex_status`、`codex_logout` 工具。 |

## 安装

安装前请确认你的 [ChatGPT 账号具备 Codex 使用资格](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)，并已开启设备码登录。

> **提示：** 如果你已启用 DSH 内置的 OpenAI Codex 提供方，请先将其停用，避免注册冲突。

### Windows 桌面版

打开 **插件 → 添加插件**，粘贴下方包名并安装，按提示重启 DSH 即可。后续可在插件详情页检查更新。

```text
dsh-openai-codex-auth
```

### Web / CLI 版

在运行 DSH 的主机上执行以下命令，完成后重启 Web 服务：

```sh
dsh plugin --profile web add dsh-openai-codex-auth
```

## 快速上手

1. 打开 **设置 → OpenAI Codex**，点击 **使用 ChatGPT 登录**。
2. 点击 **复制设备码**，打开验证页面粘贴设备码并完成授权。
3. 返回 DSH，看到 **已连接 ChatGPT** 后，即可在对话的模型选择器中选择 **OpenAI Codex** 下的模型。

登录成功后，**设置 → OpenAI Codex** 会自动展示当前账号的剩余额度、重置时间与可用重置卡。

## 网络代理与重置卡

### 网络代理

插件默认 **跟随 DSH 宿主** 的网络配置。如果在 Windows 中配置了手动系统代理且登录时无法连接：

1. 前往 **设置 → OpenAI Codex → 网络代理**。
2. 切换为 **Windows 系统代理**，新请求会立即生效，无需重启 DSH。
3. 修改过 Windows 系统代理后，点击右侧刷新按钮（**重新读取系统代理**）即可同步。

环境变量（`HTTPS_PROXY`、`NO_PROXY`）配置及 PAC / SOCKS 限制说明见 [进阶指南](https://github.com/gooosie/dsh-openai-codex-auth/blob/main/docs/advanced.zh-CN.md#网络代理)。

### 重置卡

**重置卡** 区域按本地到期时间由近到远展示可用卡片：

- 核对卡片到期时间后点击 **使用重置额度** 并确认。确认后可能消耗账号下的一张重置卡，操作不可撤销。
- 若结果尚不确定，请先核对剩余额度与可用卡数；如需重试，请留在原标签页点击 **重试同一次重置**，避免在其他窗口重复扣卡。

> 重置卡兑换依赖 ChatGPT 非公开接口，属于尽力而为（best-effort）能力。

## 卸载

卸载前请先在 **设置 → OpenAI Codex** 中点击 **退出登录**。

- **Windows 桌面版：** 在 **插件** 页面移除 `dsh-openai-codex-auth`，按提示重启。
- **Web / CLI 版：** 执行以下命令并重启 DSH：

```sh
dsh plugin --profile web remove dsh-openai-codex-auth
```

## 更多文档

- **[进阶指南](https://github.com/gooosie/dsh-openai-codex-auth/blob/main/docs/advanced.zh-CN.md)** — 兼容性排查、指定版本安装、代理机制、源码安装与旧版 DSH 说明。
- **[安全政策](./SECURITY.md)** — 凭据存储说明与漏洞私下反馈方式。
- **[参与贡献](./CONTRIBUTING.md)** — 本地校验、兼容性测试记录与提交流程。
- **[MIT 许可证](./LICENSE)** — 社区项目，与 OpenAI 及 DeepSeek 无官方关联。
