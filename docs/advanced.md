# OpenAI Codex Sign-in — Advanced Guide

[Back to README](../README.md) · [简体中文](advanced.zh-CN.md)

## Compatibility & Troubleshooting

### DSH reports an incompatible plugin

- **Desktop:** Open **Plugins** and check for updates on the plugin details page, then restart if prompted. Desktop bundles its own Node.js runtime.
- **Web:** If the plugin was just published, pnpm's release cooldown may temporarily resolve an older version. [Wait one day](https://pnpm.io/settings/dependency-resolution#minimumreleaseage) and run the [standard install](../README.md#web--cli) again.

<details>
<summary>Check installed versions or pin a tested release on Web</summary>

Inspect your DSH and installed plugin versions:

```sh
dsh --version
dsh plugin --profile web list --depth 0
```

If you need the latest tested release immediately, install it explicitly (note that pinning may cause pnpm to bypass its minimum release age for this version—only do this if you trust the release):

```sh
dsh plugin --profile web add dsh-openai-codex-auth@0.7.5
```

Restart the Web service after installing.

</details>

See [package.json](../package.json) for declared peer ranges and [CONTRIBUTING.md](../CONTRIBUTING.md#compatibility-checks) for verified host combinations.

### Models are missing after sign-in

- Verify that your [ChatGPT account has Codex access](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan) and device-code sign-in is enabled.
- Available models depend on both your account entitlements and DSH's bundled `pi-ai` catalog.
- If DSH reports a provider conflict, disable the built-in OpenAI Codex provider (`llm-pi-ai.providers.openai-codex`) before enabling this plugin. DSH supplies `pi-ai` automatically.

### Usage is unavailable even though you are signed in

The server can expire a token before the date shown in Settings. If the usage or reset-card query returns `401 token_expired`, the plugin refreshes the token and retries each affected query once. Both queries share one refresh. The plugin never automatically retries a reset-card redemption.

## Network Proxy

Select a mode under **Settings → OpenAI Codex → Proxy**. The choice is stored in `proxyMode` and applies immediately to new requests while active requests finish on their original route.

| Mode | Value | Behavior |
| --- | --- | --- |
| **Follow DSH** *(default)* | `host` | Uses DSH's host proxy configuration (`HTTPS_PROXY`, `HTTP_PROXY`, `ALL_PROXY`, `NO_PROXY`) from the launch environment or `$DSH_HOME/.env`. |
| **Windows system proxy** | `system` | Reads the current Windows user's manual HTTP/HTTPS system proxy and bypass list for sign-in, token refresh, usage, and SSE model requests. OAuth runs in an isolated Worker without mutating host env vars or global dispatchers. |

**Limitations in `system` mode:**

- PAC scripts, WPAD auto-discovery, SOCKS-only proxies, and proxy URLs with embedded credentials are not supported.
- Missing or unsupported manual HTTPS settings fail closed rather than falling back to a direct connection.
- Explicit Windows bypass entries connect directly. External browser authorization pages are unaffected by this plugin setting.
- Click **Reload system proxy** after updating Windows proxy settings; a failed switch keeps the previous mode. Changing host environment variables still requires restarting DSH.

Example using **Follow DSH** in PowerShell (replace with your proxy address):

```powershell
$env:HTTPS_PROXY = "http://127.0.0.1:7897"
dsh web
```

## Reset Cards

Available reset cards appear below **Codex usage**, sorted by expiry in local time (missing expiry dates or failed detail reads are explicitly labeled rather than shown as zero).

- Click **Use reset** on a specific card and confirm its expiry date. Confirmation may consume that card across your entire account; the server decides which limits reset, and an invalid card will not automatically fall back to another.
- If the outcome is uncertain, stay in the same tab and account and click **Retry same reset** to reuse the same idempotency key. Starting another reset in a different window could consume an extra card.
- This capability relies on a private ChatGPT endpoint; redemption has only been verified with mock transports.

## Languages & Agent Tools

- **Settings UI:** Automatically follows DSH's interface language across English, Simplified Chinese, Japanese, Spanish, French, German, Russian, and Brazilian Portuguese.
- **Agent tools:** Registers `codex_login`, `codex_status`, and `codex_logout`. Tool responses follow DSH's saved language preference, falling back to the host system language and then English.

## Security & Privacy

- OAuth tokens are stored via DSH's credential service under `PI_OAUTH_OPENAI_CODEX` (default local file: `$DSH_HOME/.credentials.yaml`). The Settings UI receives only sanitized status snapshots.
- Usage snapshots retain aggregate percentages, reset times, Credits, and reset-card counts, expiry timestamps, and opaque card IDs for selection—no personal identity metadata.
- Never commit or share `.credentials.yaml`, `auth.json`, or `.env` files.

Report security issues privately via [SECURITY.md](../SECURITY.md).

## Install from Source

For CLI / Web, run from the repository root:

```sh
npm ci --ignore-scripts
dsh plugin --profile web add .
```

The Web profile links directly to this checkout—keep the directory in place while the plugin is installed. For Desktop, install dependencies first, then enter the repository's absolute path in **Add plugin**.

## Legacy versions

<details>
<summary>Installation and removal for early DSH releases</summary>

For DSH `0.1.7-rc.2`, install `dsh-openai-codex-auth@0.4.2`.

### Windows Desktop `0.2.0-rc.2`

This release can be managed with its bundled CLI. Launch Desktop once to initialize its profile. If uninstalling, sign out in Settings first, then **fully quit Desktop** (including the tray process).

Set the bundled CLI path in PowerShell (adjust if installed to a custom directory):

```powershell
$desktopDsh = "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd"
```

Install from npm (replace the package name with `.` from the repo root to install from source):

```powershell
& $desktopDsh plugin --profile desktop add dsh-openai-codex-auth
```

Uninstall:

```powershell
& $desktopDsh plugin --profile desktop remove dsh-openai-codex-auth
```

Reopen Desktop after either operation.

</details>

## Development

```sh
npm ci --ignore-scripts
npm run check
npm test
npm pack --dry-run
```

See [CONTRIBUTING.md](../CONTRIBUTING.md) before submitting changes.
