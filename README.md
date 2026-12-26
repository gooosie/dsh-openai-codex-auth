# dsh-openai-codex-auth

[简体中文](./README.zh-CN.md) | **English**

Unofficial plugin that adds an `openai-codex` model provider to
[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness). Sign in
with a ChatGPT account that has Codex access.

If your profile configures the built-in `llm-pi-ai.providers.openai-codex` route,
disable it before enabling this plugin to avoid a provider registration conflict.

<p align="center">
  <img src="./docs/assets/openai-codex-settings-en.png" alt="OpenAI Codex settings in English" width="760">
</p>

## Features

- ChatGPT sign-in through the OpenAI Codex OAuth device-code flow.
- Codex models in the DSH model selector, with model-specific reasoning levels.
- Local credential storage and automatic token refresh.
- Login status, rolling usage windows, reset times, and Credits in Settings.
- Reset-card counts, expiry dates, and per-card redemption with confirmation.
- Switch between DSH transport and Windows manual system proxy without restarting.

## Requirements

- DSH **0.4.x** from `0.4.0-alpha.1` onward (`~0.4.0-alpha.1`), including `0.4.0-rc.1`,
  or **0.3.x** from `0.3.0-rc.2` onward (`~0.3.0-rc.2`).
  Older hosts can use `0.2.0-rc.2`, `0.2.1-rc.2`, `0.2.1-rc.5`,
  `>=0.2.2-rc.1 <0.2.3-0`, or `~0.2.3-alpha.4`.
  DSH supplies the plugin's peer dependencies, including pi-ai. The plugin
  supports pi-ai 1.8.x through 1.12.x and selected older versions listed in
  [package.json](./package.json).
- CLI installations require Node.js `>=22.19.0` and must meet the host's own
  requirements. DSH `0.4.0-rc.1`, `0.3.0-rc.2` and `0.2.3-alpha.4` require
  `^24.22.3 || >=26.13.1`. Desktop includes its own runtime.
- A ChatGPT account with Codex access and device-code sign-in enabled.
  See [OpenAI's plan availability](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan).

Available models depend on the host's pi-ai catalog and your account. Web
settings and logged-out status reads were verified on DSH `0.2.2-rc.5`,
`0.3.0-rc.5`, `0.4.0-alpha.1` through `0.4.0-alpha.3`, and `0.4.0-rc.1`, and on the Web host bundled with Windows
Desktop `0.3.0-rc.5`. Sign-in, usage and reset-card tests use mock data.

## Install or update

### CLI / Web

```sh
dsh plugin --profile web add dsh-openai-codex-auth
```

Restart DSH after installing or updating.

### Windows Desktop

Use Desktop's plugin manager to install or update `dsh-openai-codex-auth` in
the active Desktop profile. Restart Desktop when prompted.

### From source

For CLI / Web, run the following from the repository root.

```sh
npm install
dsh plugin --profile web add .
```

For Desktop, enter the absolute path to this repository in the plugin manager's
**Add plugin** dialog.

## Usage

1. Open **Settings → OpenAI Codex** and select **Sign in with ChatGPT**.
2. Open the verification page, enter the displayed device code, and authorize.
3. Select a model under **OpenAI Codex** in the model selector.

The settings page follows DSH's interface language. Translations are available
in English, Simplified Chinese, Japanese, Spanish, French, German, Russian, and
Brazilian Portuguese.

DSH agents can call `codex_login`, `codex_status`, and `codex_logout`. The tools
use DSH's saved language preference, or the host system language when no
preference is saved. English is the fallback for unsupported languages.

### Reset cards

Below usage, the card shows the available reset count and each available Codex
card's expiry in your local time, earliest first. Each row has its own **Use reset**
button targeting that specific card; confirmation shows its expiry.
Missing expiry or failed detail reads are
shown explicitly, not as zero cards. **Use reset** opens a confirmation dialog;
only confirming sends a request that may consume one account-wide card.
The server determines which eligible limits reset. Uncertain results
must be retried with the same request; do not start another reset in another window.
This uses a private ChatGPT backend contract and is best-effort. Redemption has
only been tested with mocks, never with real cards.

### Network proxy

Choose **Settings → OpenAI Codex → Proxy**; new requests switch immediately
(stored as this plugin's `proxyMode` configuration):

- `host` (default): follow DSH. Configure `HTTPS_PROXY` / `HTTP_PROXY` / `ALL_PROXY`
  and `NO_PROXY` before launch, or in `$DSH_HOME/.env`.
- `system`: use the current Windows user's manual HTTP/HTTPS system proxy and
  bypass list for sign-in, token refresh, usage and model requests. Model requests
  use SSE, not WebSocket. OAuth runs in an isolated Worker; host environment
  variables and the global dispatcher are not modified.

PAC, auto-discovery, SOCKS-only and proxy URLs containing credentials are not
supported. Missing/unsupported manual HTTPS proxy settings fail closed rather
than falling back to direct connections. Explicit system bypass entries connect
directly. External browser authorization pages are outside this setting's scope.
Active requests finish using their original route. Click **Reload system proxy**
after changing Windows proxy settings. A failed change preserves the active mode.
Changing the host's environment variables still requires restarting DSH itself.

For example, in PowerShell (replace the address with your proxy):

```powershell
$env:HTTPS_PROXY = "http://127.0.0.1:7897"
dsh web
```

## Uninstall

Sign out under **Settings → OpenAI Codex** in the profile you are removing.

On Windows Desktop, remove `dsh-openai-codex-auth` in Desktop's plugin manager
and restart if prompted.

For CLI / Web, run the following and restart DSH.

```sh
dsh plugin --profile web remove dsh-openai-codex-auth
```

## Legacy versions

For DSH `0.1.7-rc.2`, install `dsh-openai-codex-auth@0.4.2`.

### Windows Desktop `0.2.0-rc.2`

This version can also use its bundled CLI. Open Desktop once to initialize its
profile. If you are uninstalling, sign out in Settings first. Then **fully quit
Desktop**, including the tray process. Set the path to the bundled CLI in
PowerShell, adjusting it for a custom installation.

```powershell
$desktopDsh = "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd"
```

To install, run the following.

```powershell
& $desktopDsh plugin --profile desktop add dsh-openai-codex-auth
```

To install from source on this version, run the same command from the
repository root with `.` as the package specifier.

To uninstall, run the following with the same bundled CLI.

```powershell
& $desktopDsh plugin --profile desktop remove dsh-openai-codex-auth
```

Reopen Desktop after either operation.

## Security

- DSH's credential service stores OAuth tokens under `PI_OAUTH_OPENAI_CODEX`.
  Its default local store is `$DSH_HOME/.credentials.yaml`. The settings page
  receives sanitized login and usage state.
- Usage data retains aggregate percentages, reset times, Credits, and reset-card counts, expiry timestamps and opaque card IDs for selection.
- Never commit or share `.credentials.yaml`, `auth.json`, or environment files.

Report security issues privately according to [SECURITY.md](./SECURITY.md).

## Development

```sh
npm run check
npm test
npm pack --dry-run
```

See [CONTRIBUTING.md](./CONTRIBUTING.md) before submitting changes.

## License

[MIT](./LICENSE)
