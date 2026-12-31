# Contributing

Bug reports and focused pull requests are welcome.

## Before submitting

1. Do not use real OAuth credentials, device codes, account IDs, emails, or
   proxy credentials in code, tests, screenshots, or logs.
2. Run `npm ci --ignore-scripts`, `npm run check`, and `npm test`.
3. Run `npm pack --dry-run` and check the runtime files, translations,
   documentation and assets in the archive.
4. Record the DSH, Node.js, and `@earendil-works/pi-ai` versions used for
   verification, and identify checks that used mocks or a live account.

## Compatibility checks

Use a Node.js release supported by both DSH and the [plugin](./package.json).
Test each host with its own DSH and pi-ai dependencies. Set `DSH_HOME` to a
disposable directory, install the packed archive and check **Settings →
OpenAI Codex** and the signed-out status. Record standalone Web, bundled
Web and native Desktop results separately. Keep version ranges in
`package.json` and record tested releases below.

<details>
<summary>Test results for plugin 0.7.5</summary>

The patched runtime was verified with a live account in Windows Desktop
`0.4.0-rc.2` (Node.js `24.22.3`, pi-ai `1.11.0`) using the Windows system
proxy. The settings page recovered usage and reset-card counts after
`401 token_expired`. The next poll succeeded without a second refresh.
No reset card was redeemed.

Offline tests used DSH `0.4.0-rc.1`, pi-ai `1.12.0` and Node.js `24.22.3`
and `26.15.1`. Mock responses covered concurrent expiry, failed refresh,
the one-retry limit, account changes and sign-out during refresh.

</details>

<details>
<summary>Test results for plugin 0.7.4</summary>

| Environment | DSH releases checked |
| --- | --- |
| Standalone Web | `0.2.2-rc.5`, `0.3.0-rc.5`, `0.4.0-alpha.1` through `0.4.0-alpha.3`, `0.4.0-rc.1` |
| Web runtime bundled with Windows Desktop | `0.3.0-rc.5`, `0.4.0-rc.1` |

DSH `0.3.0-rc.5` and `0.4.0-rc.1` require Node.js `^24.22.3 || >=26.13.1`.
Checks covered installation, the settings page and signed-out status.
On DSH `0.4.0-rc.1`, standalone Web used pi-ai `1.12.0` and Desktop bundled
`1.11.0`. Sign-in, usage and reset-card interactions used mocks.
The native Desktop window was not tested.

</details>

Changes to authentication, refresh/logout races, credential persistence,
installer paths, or the private usage-summary integration should include a
regression test. A usage endpoint failure must leave sign-in and model
requests available. Use mock transports for the
[reset-credit contract](https://github.com/gooosie/dsh-openai-codex-auth/blob/main/docs/reset-credits-contract.md).
