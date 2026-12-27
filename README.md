<div align="center">

# dsh-openai-codex-auth

Sign in to **OpenAI Codex** with your ChatGPT account in [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) — no API key required.

[![npm](https://img.shields.io/npm/v/dsh-openai-codex-auth?style=flat-square&color=2563eb&label=npm)](https://www.npmjs.com/package/dsh-openai-codex-auth)
[![License](https://img.shields.io/badge/license-MIT-475569?style=flat-square)](./LICENSE)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-Community%20Plugin-0f172a?style=flat-square)](https://github.com/deepseek-ai/deepseek-harness)

[简体中文](./README.zh-CN.md) · **English** · [Advanced Guide](https://github.com/gooosie/dsh-openai-codex-auth/blob/main/docs/advanced.md)

</div>

<p align="center">
  <img src="./docs/assets/openai-codex-settings-en.png" alt="OpenAI Codex settings showing connection status, remaining quota, reset cards, and proxy mode" width="680">
</p>

## Features

| Capability | Description |
| --- | --- |
| **ChatGPT OAuth Sign-in** | Authenticate via OpenAI's device-code flow with no API key. Credentials are stored locally by DSH and refreshed automatically while it runs. |
| **Codex Models & Reasoning** | Pick available Codex models directly in the DSH model selector and tune model-specific reasoning levels. |
| **Quota & Credits Overview** | Check rolling usage windows, remaining quota percentages, next reset times, and Credits balance in Settings. |
| **Reset Cards** | View available reset cards sorted by local expiry and redeem a chosen card with explicit confirmation. |
| **Hot-Swappable Proxy** | Switch between DSH's network settings and the Windows manual system proxy without restarting DSH. |
| **Multilingual & Agent Tools** | Follows DSH's locale across 8 languages and exposes `codex_login`, `codex_status`, and `codex_logout` tools to agents. |

## Installation

Make sure your [ChatGPT account has Codex access](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan) and device-code sign-in is enabled.

> **Note:** If you already use DSH's built-in OpenAI Codex provider, disable it first to avoid a provider registration conflict.

### Windows Desktop

Open **Plugins → Add plugin**, paste the package name below, and install. Restart DSH if prompted. You can check for updates anytime from the plugin details page.

```text
dsh-openai-codex-auth
```

### Web / CLI

Run the following command on the host running DSH, then restart the Web service:

```sh
dsh plugin --profile web add dsh-openai-codex-auth
```

## Quick Start

1. Open **Settings → OpenAI Codex** and click **Sign in with ChatGPT**.
2. Click **Copy code**, open the verification page, paste the code, and authorize access.
3. Return to DSH. Once **Connected to ChatGPT** appears, choose a model under **OpenAI Codex** in the chat model selector.

After signing in, **Settings → OpenAI Codex** automatically displays your remaining quota, reset schedule, and available reset cards.

## Proxy & Reset Cards

### Network Proxy

The plugin follows DSH's network settings (**Follow DSH**) by default. If you route traffic through a manual Windows proxy and cannot connect during sign-in:

1. Go to **Settings → OpenAI Codex → Proxy**.
2. Select **Windows system proxy** — new requests switch immediately without restarting DSH.
3. Click the reload icon (**Reload system proxy**) whenever you update Windows proxy settings.

See the [Advanced Guide](https://github.com/gooosie/dsh-openai-codex-auth/blob/main/docs/advanced.md#network-proxy) for environment variables (`HTTPS_PROXY`, `NO_PROXY`) and proxy limitations (PAC / SOCKS).

### Reset Cards

Available cards are listed under **Reset credits** in order of earliest expiry:

- Check the card's expiry date, click **Use reset**, and confirm. Confirming may consume one card across your account and cannot be undone.
- If a redemption result is uncertain, check your remaining quota and card count first. To retry safely without consuming another card, stay in the same tab and click **Retry same reset**.

> Reset card redemption relies on a private ChatGPT endpoint and is best-effort.

## Uninstall

Sign out under **Settings → OpenAI Codex** first.

- **Windows Desktop:** Remove `dsh-openai-codex-auth` on the **Plugins** page and restart if prompted.
- **Web / CLI:** Run the command below and restart DSH:

```sh
dsh plugin --profile web remove dsh-openai-codex-auth
```

## Documentation & Links

- **[Advanced Guide](https://github.com/gooosie/dsh-openai-codex-auth/blob/main/docs/advanced.md)** — Compatibility troubleshooting, pinned versions, proxy internals, source installation, and legacy DSH releases.
- **[Security Policy](./SECURITY.md)** — How credentials are stored and how to report vulnerabilities privately.
- **[Contributing](./CONTRIBUTING.md)** — Local checks, test matrix, and PR guidelines.
- **[MIT License](./LICENSE)** — Community project, not affiliated with or endorsed by OpenAI or DeepSeek.
