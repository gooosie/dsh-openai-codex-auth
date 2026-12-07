# Contributing

Bug reports and focused pull requests are welcome. Before submitting a change:

1. Do not use real OAuth credentials, device codes, account IDs, emails, or
   proxy credentials in code, tests, screenshots, or logs.
2. Run `npm ci --ignore-scripts`, `npm run check`, and `npm test`.
3. Run `npm pack --dry-run` and confirm that only intended runtime files are
   included.
4. Record the DSH, Node.js, and `@earendil-works/pi-ai` versions used for
   verification, and identify checks that used mocks or a live account.

For compatibility changes, test the affected host versions using their actual
DSH and pi-ai dependencies. Use a disposable `DSH_HOME` for plugin installation,
settings-page and status-read checks.

Changes to authentication, refresh/logout races, credential persistence,
installer paths, or the private usage-summary integration should include a
regression test. Keep the usage endpoint best-effort: its failure must not block
login or model requests.
