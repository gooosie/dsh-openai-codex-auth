# OpenAI Codex 登录 — 进阶指南

[返回使用说明](../README.zh-CN.md) · [English](advanced.md)

## 兼容性与排查

### 安装时提示插件不兼容

- **桌面版：** 打开 **插件**，在插件详情页检查更新并按提示重启。桌面版内置运行环境，无需额外安装 Node.js。
- **Web 版：** 若插件刚发布新版本，pnpm 的新版本冷却期可能会暂时选中旧版。可[等待一天](https://pnpm.io/settings/dependency-resolution#minimumreleaseage)后按[安装说明](../README.zh-CN.md#web--cli-版)重试。

<details>
<summary>在 Web 版检查已安装版本或指定版本安装</summary>

查看当前 DSH 与已安装插件的版本：

```sh
dsh --version
dsh plugin --profile web list --depth 0
```

如需立即安装经验证的最新版本，可显式指定版本号（指定版本可能使 pnpm 绕过该版本的冷却期，请先确认你信任该发布）：

```sh
dsh plugin --profile web add dsh-openai-codex-auth@0.7.5
```

安装后重启 Web 服务即可生效。

</details>

完整兼容范围见 [package.json](../package.json)，各宿主环境的测试记录见 [CONTRIBUTING.md](../CONTRIBUTING.md#compatibility-checks)。

### 登录后看不到模型

- 确认你的 [ChatGPT 账号具备 Codex 使用资格](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan) 并已开启设备码登录。
- 可用模型同时取决于账号权限与 DSH 内置的 `pi-ai` 模型目录。
- 若提示提供方冲突，请先停用 DSH 内置的 OpenAI Codex（`llm-pi-ai.providers.openai-codex`），再启用本插件。DSH 已自带 `pi-ai`，无需单独安装。

### 已登录却无法读取用量

服务端可能在设置页显示的到期时间之前判定令牌过期。用量或重置卡查询返回 `401 token_expired` 时，插件会自动续期，并将受影响的查询各重试一次。两项查询共用一次续期。插件不会自动重试重置卡兑换操作。

## 网络代理

在 **设置 → OpenAI Codex → 网络代理** 中切换模式。选项保存在 `proxyMode` 中，新请求立即生效，进行中的请求保留原连接直至结束。

| 模式 | 配置值 | 说明 |
| --- | --- | --- |
| **跟随 DSH 宿主**（默认） | `host` | 沿用 DSH 宿主的环境变量（`HTTPS_PROXY` / `HTTP_PROXY` / `ALL_PROXY` / `NO_PROXY`）或 `$DSH_HOME/.env`。 |
| **Windows 系统代理** | `system` | 读取当前 Windows 用户的手动 HTTP/HTTPS 系统代理及绕过列表，覆盖登录、令牌刷新、用量查询及 SSE 模型请求。OAuth 流程在独立 Worker 中运行，不改动宿主环境变量或全局调度器。 |

**`system` 模式限制说明：**

- 不支持 PAC、自动发现（WPAD）、纯 SOCKS 代理或含账号密码的代理地址。
- 缺少可用的手动 HTTPS 代理时会直接报错，不会静默回退直连。
- 命中系统绕过列表的地址按策略直连；外部浏览器中的授权页面不受本插件代理设置控制。
- 修改 Windows 代理后点击 **重新读取系统代理** 即可刷新；切换失败将保持原模式。修改宿主环境变量仍需重启 DSH。

选择 **跟随 DSH 宿主** 时，可在 PowerShell 中按如下方式启动（请替换为你的代理地址）：

```powershell
$env:HTTPS_PROXY = "http://127.0.0.1:7897"
dsh web
```

## 重置卡

可用重置卡显示在 **Codex 用量** 下方，按本地到期时间由近到远排序；若缺少到期信息或详情读取失败，页面会明确标注而不会误显示为零张。

- 点击目标卡片的 **使用重置额度**，核对到期时间后确认。确认后可能消耗整个账号下的一张重置卡；具体重置哪些额度由服务端决定，所选卡失效时不会自动改用其他卡片。
- 若请求结果不确定，请留在当前标签页与同一账号下，点击 **重试同一次重置** 复用同一幂等请求标识；在其他窗口另行发起可能额外扣卡。
- 该功能依赖 ChatGPT 非公开接口，兑换流程目前仅通过模拟数据测试。

## 界面语言与 Agent 工具

- **设置页语言：** 自动跟随 DSH 界面语言，内置英语、简体中文、日语、西班牙语、法语、德语、俄语和巴西葡萄牙语。
- **Agent 工具：** 注册 `codex_login`、`codex_status` 与 `codex_logout`。工具返回文本优先采用 DSH 已保存的语言偏好，其次回退到宿主系统语言，未支持的语言回退至英语。

## 安全与隐私

- OAuth 令牌交由 DSH 凭据服务以 `PI_OAUTH_OPENAI_CODEX` 保存（默认本地文件为 `$DSH_HOME/.credentials.yaml`）；设置页仅接收脱敏后的状态快照。
- 用量数据仅保留聚合百分比、重置时间、Credits，以及重置卡数量、到期时间和选卡所需的卡片标识，不包含用户身份信息。
- 切勿提交或分享 `.credentials.yaml`、`auth.json` 或环境变量文件。

安全漏洞请按 [SECURITY.md](../SECURITY.md) 流程私下报告。

## 从源码安装

CLI / Web 用户在仓库根目录运行：

```sh
npm ci --ignore-scripts
dsh plugin --profile web add .
```

Web profile 会直接链接至当前仓库，使用期间请保留该目录。桌面版用户请先安装依赖，再在 **添加插件** 中填入本仓库的绝对路径。

## 旧版说明

<details>
<summary>早期 DSH 版本的安装与卸载方式</summary>

DSH `0.1.7-rc.2` 用户请安装 `dsh-openai-codex-auth@0.4.2`。

### Windows 桌面版 `0.2.0-rc.2`

该版本可通过桌面版自带 CLI 管理插件。先启动一次桌面版以初始化配置；卸载前请先在设置中退出登录，然后**完全退出桌面版**（包括系统托盘进程）。

在 PowerShell 中指向自带 CLI（自定义安装路径请相应调整）：

```powershell
$desktopDsh = "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd"
```

安装（在仓库根目录将包名替换为 `.` 即可从源码安装）：

```powershell
& $desktopDsh plugin --profile desktop add dsh-openai-codex-auth
```

卸载：

```powershell
& $desktopDsh plugin --profile desktop remove dsh-openai-codex-auth
```

操作完成后重新打开桌面版即可。

</details>

## 开发与校验

```sh
npm ci --ignore-scripts
npm run check
npm test
npm pack --dry-run
```

提交改动前请先阅读 [CONTRIBUTING.md](../CONTRIBUTING.md)。
