import assert from "node:assert/strict";
import test from "node:test";
import { setImmediate, setTimeout as delay } from "node:timers/promises";
import { Context } from "@deepseek-ai/cordis";
import { OpenAICodexAuthService } from "../lib/index.js";
import { CODEX_USAGE_URL } from "../lib/usage.js";
import { RESET_CREDITS_URL } from "../lib/reset-credits.js";

const original = {
	type: "oauth", access: "fake-old", refresh: "fake-refresh", accountId: "test-account",
	expires: Date.now() + 7 * 86400000
};
const claims = { "https://api.openai.com/auth": { chatgpt_account_id: original.accountId } };
const fresh = "fake." + Buffer.from(JSON.stringify(claims)).toString("base64") + ".test";
const renewed = () => Response.json({ access_token: fresh, refresh_token: "fake-next", expires_in: 3600 });
const expired = () => new Response(JSON.stringify({ error: { code: "token_expired", message: "private" } }),
	{ status: 401, headers: { "Content-Type": "text/plain" } });
const success = (url) => Response.json(url === CODEX_USAGE_URL
	? { rate_limit: { primary_window: { used_percent: 17, limit_window_seconds: 18000 } } }
	: { available_count: 0, credits: [] });

// Exercise the registered host, pi-ai refresh, and credential persistence entirely offline.
function harness(t, { read, refresh = renewed, initial = original }) {
	let saved = initial;
	const writes = [];
	const requests = [];
	const refreshes = [];
	const ctx = new Context();
	const services = {
		llm: { registerAdapter() {} },
		tools: { register() {} },
		credentials: {
			resolve: async () => saved && { value: JSON.stringify(saved) },
			set: async (_, value) => { saved = JSON.parse(value); writes.push(saved); },
			unset: async () => { saved = undefined; }
		}
	};
	for (const [key, service] of Object.entries(services)) {
		ctx.provide(key);
		ctx.set(key, service);
	}
	t.mock.method(globalThis, "fetch", async (url, init) => {
		if (url === "https://auth.openai.com/oauth/token") {
			refreshes.push(init.body.get("refresh_token"));
			return refresh();
		}
		assert.ok([CODEX_USAGE_URL, RESET_CREDITS_URL].includes(url));
		assert.equal(init.method, "GET");
		const bearer = init.headers.Authorization;
		requests.push([url, bearer]);
		return read(url, bearer);
	});
	const service = new OpenAICodexAuthService(ctx);
	async function result() {
		// pi-ai loads its OAuth module lazily, including on a cold CI runner.
		const deadline = Date.now() + 5000;
		while (Date.now() < deadline) {
			const snapshot = await service.snapshot();
			if (snapshot.usageStatus !== "loading") return snapshot;
			await delay(5);
		}
		assert.fail("usage request did not settle");
	}
	return { service, result, requests, refreshes, writes, replace(value) { saved = value; } };
}

test("both GETs reject an unexpired token, share one refresh and retry with the stored token", async (t) => {
	const h = harness(t, { read: (url, bearer) => bearer === "Bearer fake-old" ? expired() : success(url) });
	const [state] = await Promise.all([h.result(), h.result()]);
	assert.deepEqual(h.refreshes, ["fake-refresh"]);
	assert.equal(h.writes.length, 1);
	assert.equal(h.writes[0].refresh, "fake-next");
	assert.equal(h.writes[0].access, fresh);
	assert.equal(state.expiresAt, h.writes[0].expires);
	assert.equal(state.usageStatus, "ready");
	assert.equal(state.usageLimits[0].usedPercent, 17);
	assert.equal(state.resetCardsStatus, "ready");
	assert.doesNotMatch(JSON.stringify(state), /private|fake/);
	for (const url of [CODEX_USAGE_URL, RESET_CREDITS_URL]) {
		assert.deepEqual(h.requests.filter(([u]) => u === url), [[url, "Bearer fake-old"], [url, "Bearer " + fresh]]);
	}
});

test("only the expired GET retries, even if the retry returns another 401", async (t) => {
	const h = harness(t, { read: (url) => url === CODEX_USAGE_URL ? expired() : success(url) });
	const state = await h.result();
	assert.equal(state.usageStatus, "error");
	assert.equal(state.resetCardsStatus, "ready");
	assert.equal(state.loggedIn, true);
	assert.deepEqual(h.refreshes, ["fake-refresh"]);
	assert.deepEqual(h.requests.map(([url]) => url), [CODEX_USAGE_URL, RESET_CREDITS_URL, CODEX_USAGE_URL]);
});

test("a cards-only detail.code expiry preserves successful usage", async (t) => {
	const h = harness(t, { read: (url, bearer) => url === RESET_CREDITS_URL && bearer === "Bearer fake-old"
		? Response.json({ detail: { code: "token_expired" } }, { status: 401 }) : success(url) });
	const state = await h.result();
	assert.equal(state.usageStatus, "ready");
	assert.equal(state.resetCardsStatus, "ready");
	assert.deepEqual(h.requests.map(([url]) => url), [CODEX_USAGE_URL, RESET_CREDITS_URL, RESET_CREDITS_URL]);
});

test("different 401s, malformed responses, and other HTTP statuses do not refresh", async (t) => {
	for (const [status, body] of [[401, '{"error":{"code":"invalid_token","message":"token_expired"}}'],
		[401, "private token_expired"], [403, '{"code":"token_expired"}'], [401, null]]) {
		const h = harness(t, { read: () => new Response(body, { status }) });
		const state = await h.result();
		assert.equal(state.usageError, "usageFailed");
		assert.equal(h.requests.length, 2);
		assert.deepEqual(h.refreshes, []);
		assert.deepEqual(h.writes, []);
	}
});

test("a failed refresh is shared even when the second 401 arrives late", async (t) => {
	const late = Promise.withResolvers();
	const h = harness(t, {
		read: (url) => url === RESET_CREDITS_URL ? late.promise : expired(),
		refresh: () => {
			setImmediate().then(() => late.resolve(expired()));
			return new Response("private refresh failure", { status: 401 });
		}
	});
	const state = await h.result();
	assert.equal(state.usageStatus, "error");
	assert.equal(state.resetCardsStatus, "error");
	assert.doesNotMatch(JSON.stringify(state), /private|fake/);
	assert.deepEqual(h.refreshes, ["fake-refresh"]);
	assert.equal(h.requests.length, 2);
	assert.deepEqual(h.writes, []);
});

test("late 401 reuses a newer credential without rotating it again", async (t) => {
	const h = harness(t, { read: (url, bearer) => {
		if (bearer !== "Bearer fake-old") return success(url);
		h.replace({ ...original, access: "fake-new" });
		return expired();
	} });
	assert.equal((await h.result()).usageStatus, "ready");
	assert.deepEqual(h.refreshes, []);
	assert.equal(h.requests.length, 4);
	assert.ok(h.requests.slice(2).every(([, bearer]) => bearer === "Bearer fake-new"));
});

test("logout while refreshing prevents storage and retry", async (t) => {
	const started = Promise.withResolvers();
	const pending = Promise.withResolvers();
	const h = harness(t, { read: expired, refresh: () => { started.resolve(); return pending.promise; } });
	await h.service.snapshot();
	await started.promise;
	await h.service.logout();
	pending.resolve(renewed());
	await setImmediate();
	const state = await h.service.snapshot();
	assert.equal(state.loggedIn, false);
	assert.equal(state.usageStatus, "idle");
	assert.deepEqual(h.writes, []);
	assert.equal(h.requests.length, 2);
});

test("a different account written during refresh is never overwritten or used for retry", async (t) => {
	const h = harness(t, { read: expired, refresh: () => {
		h.replace({ ...original, accountId: "another-account", access: "fake-other" });
		return renewed();
	} });
	assert.equal((await h.result()).usageStatus, "error");
	assert.deepEqual(h.writes, []);
	assert.equal(h.requests.length, 2);
});

test("time-based refresh before the initial GETs still works", async (t) => {
	const h = harness(t, { read: success, initial: { ...original, expires: Date.now() } });
	assert.equal((await h.result()).usageStatus, "ready");
	assert.deepEqual(h.refreshes, ["fake-refresh"]);
	assert.equal(h.requests.length, 2);
	assert.ok(h.requests.every(([, bearer]) => bearer === "Bearer " + fresh));
});
