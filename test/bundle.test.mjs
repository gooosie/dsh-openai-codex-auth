import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import semver from "semver";

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const packageJson = JSON.parse(readFileSync(join(projectRoot, "package.json"), "utf8"));

test("package installs as a DSH bundle without a second installer step", () => {
	assert.equal(packageJson.dsh?.bundle?.patch, "./cordis.patch.yml");
	assert.equal(packageJson.exports?.["./cordis.patch.yml"], "./cordis.patch.yml");
	assert.equal(packageJson.exports?.["./typert"], "./lib/remote.js");
	assert.equal(packageJson.files.includes("cordis.patch.yml"), true);
	assert.equal(packageJson.files.includes("install.mjs"), false);
	assert.equal(existsSync(join(projectRoot, "install.mjs")), false);

	const patch = readFileSync(join(projectRoot, "cordis.patch.yml"), "utf8");
	assert.match(patch, /id: openai-codex-auth/);
	assert.match(patch, /name: dsh-openai-codex-auth/);
});

test("plugin metadata is exported for all DSH languages and links the Chinese detail document", () => {
	assert.equal(packageJson.exports["./locale/*.json"], "./locale/*.json");
	assert.ok(packageJson.files.includes("locale/*.json"));
	for (const language of ["en", "zh", "ja", "es", "fr", "de", "ru", "pt"]) {
		const { meta } = JSON.parse(readFileSync(join(projectRoot, "locale", `${language}.json`), "utf8"));
		assert.ok(meta.title.trim());
		assert.ok(meta.description.trim());
		if (language === "zh") {
			assert.equal(meta.detail, "README.zh-CN.md");
			assert.ok(packageJson.files.includes(meta.detail));
			assert.ok(existsSync(join(projectRoot, meta.detail)));
		}
	}
});

test("web client uses the Typed Remote gateway instead of settings allowlists", () => {
	assert.ok(packageJson.dsh.client.inject.includes("@deepseek-ai/dsh-api-gateway"));
	assert.equal(packageJson.dsh.client.inject.includes("@deepseek-ai/dsh-api-remotes"), false);

	const host = readFileSync(join(projectRoot, "lib", "index.js"), "utf8");
	const client = readFileSync(join(projectRoot, "lib", "client.js"), "utf8");
	assert.doesNotMatch(host, /installSettingsSection|settingsNamespace|ctx\.settings/);
	assert.doesNotMatch(client, /api\.settings|api\.credentials|\.setAction\(/);
	assert.match(client, /ctx\.remote\.\$mount\(REMOTE_CONTRIBUTION\)/);
});

test("DSH peers retain older lines and accept 0.4 from alpha.1 in npm and DSH", () => {
	const dshPeers = Object.entries(packageJson.peerDependencies)
		.filter(([name]) => name.startsWith("@deepseek-ai/dsh-"));
	assert.equal(dshPeers.length, 6);
	assert.equal(new Set(dshPeers.map(([, range]) => range)).size, 1);
	for (const [name, range] of dshPeers) {
		const supported = ["0.2.0-rc.2", "0.2.1-rc.2", "0.2.1-rc.5", "0.2.2-rc.1", "0.2.2-rc.5", "0.2.3-alpha.4", "0.3.0-rc.2", "0.3.0-rc.5", "0.3.0", "0.3.99",
			"0.4.0-alpha.1", "0.4.0-alpha.2", "0.4.0-alpha.3", "0.4.0-rc.1", "0.4.0", "0.4.1"];
		for (const version of supported) {
			assert.ok(semver.satisfies(version, range), `${name} must accept ${version} in npm`);
		}
		// DSH app-boot includes prereleases even when the patch number changes.
		const accepts = (version) => semver.satisfies(version, range, { includePrerelease: true });
		for (const version of [...supported, "0.2.3-alpha.5", "0.2.4-rc.1", "0.3.0-rc.3", "0.3.1-rc.1", "0.4.1-rc.1"]) {
			assert.ok(accepts(version), `${name} must accept ${version} in DSH`);
		}
		for (const version of ["0.1.9", "0.2.2-alpha.1", "0.2.3-alpha.3", "0.3.0-alpha.1", "0.3.0-rc.1", "0.4.0-alpha.0", "0.5.0-alpha.1", "0.5.0", "1.0.0"]) {
			assert.ok(!accepts(version), `${name} must reject ${version} in DSH`);
		}
	}
});

test("framework peers cover development versions and supported patch updates", () => {
	for (const [name, range] of Object.entries(packageJson.peerDependencies)) {
		// DSH resolves these from the host. The plugin profile must not install a second copy.
		assert.equal(packageJson.peerDependenciesMeta[name]?.optional, true, name);
		assert.ok(semver.satisfies(packageJson.devDependencies[name], range), name);
	}
	for (const [name, supported, unsupported] of [
		["@deepseek-ai/cordis", ["4.0.4", "4.1.0", "4.2.0-alpha.3", "4.2.2-alpha.3", "4.2.2-alpha.4", "4.2.9", "4.3.0", "4.3.1"], ["4.4.0"]],
		["@deepseek-ai/schemastery", ["3.18.4", "3.19.0", "3.20.0-alpha.3", "3.20.0", "3.20.2-alpha.3", "3.20.2-alpha.4", "3.21.0"], ["4.0.0"]],
		["@earendil-works/pi-ai", ["0.87.1", "1.1.0", "1.3.0", "1.4.0", "1.5.2", "1.8.0", "1.9.0", "1.10.9", "1.11.0", "1.11.9", "1.12.0", "1.12.9"],
			["1.6.0", "1.7.0", "1.12.0-alpha.1", "1.13.0-alpha.1", "1.13.0", "2.0.0"]]
	]) {
		const range = packageJson.peerDependencies[name];
		for (const version of supported) assert.ok(semver.satisfies(version, range), `${name}@${version}`);
		for (const version of unsupported) assert.ok(!semver.satisfies(version, range), `${name}@${version}`);
	}
});

test("web client uses the host store without legacy runtime dependencies", () => {
	assert.equal(packageJson.dsh.client.inject.includes("@deepseek-ai/dsh-client-runtime"), false);
	assert.equal("@deepseek-ai/dsh-client-web-react" in packageJson.peerDependencies, false);

	const client = readFileSync(join(projectRoot, "lib", "client.js"), "utf8");
	assert.match(client, /require\("@deepseek-ai\/dsh-client-store"\)/);
	assert.doesNotMatch(client, /dsh-client-runtime/);
	assert.doesNotMatch(client, /dsh-client-web-react/);
	assert.match(client, /react\.useSyncExternalStore/);
});

test("Quick starts use unversioned installs and link to guides with compatibility and legacy details", () => {
	const repo = packageJson.homepage.split("#")[0];
	const guides = [
		["README.md", "docs/advanced.md", "Legacy versions"],
		["README.zh-CN.md", "docs/advanced.zh-CN.md", "旧版说明"]
	];
	for (const [readme, filename, legacyHeading] of guides) {
		const quickStart = readFileSync(join(projectRoot, readme), "utf8");
		assert.ok(quickStart.includes(`](${repo}/blob/main/${filename})`), `${readme} links to ${filename}`);
		assert.match(quickStart, /^dsh plugin --profile web add dsh-openai-codex-auth$/m);
		assert.doesNotMatch(quickStart, /\b\d+\.\d+\.(?:\d+|x)\b/, readme);
		assert.doesNotMatch(quickStart, /(?:dsh\.cmd|plugin --profile desktop)/, readme);

		const guide = readFileSync(join(projectRoot, filename), "utf8").replaceAll("\r\n", "\n");
		assert.ok(guide.includes("](../package.json)"), `${filename} links to the declared peer ranges`);
		assert.ok(guide.includes("](../CONTRIBUTING.md#compatibility-checks)"), `${filename} links to test results`);
		const pinned = `dsh plugin --profile web add ${packageJson.name}@${packageJson.version}`;
		const details = guide.match(/<details>[\s\S]*?<\/details>/g) ?? [];
		assert.ok(details.some((block) => block.includes(pinned)), `${filename} folds the pinned install`);

		const sections = guide.split("\n## ");
		const legacy = sections.find((section) => section.startsWith(`${legacyHeading}\n`));
		assert.ok(legacy, `${filename} has a legacy section`);
		assert.match(legacy, /plugin --profile desktop add dsh-openai-codex-auth/);
		assert.match(legacy, /plugin --profile desktop remove dsh-openai-codex-auth/);
		const currentSections = sections.filter((section) => section !== legacy).join("\n");
		assert.doesNotMatch(currentSections, /(?:dsh\.cmd|plugin --profile desktop)/, filename);
	}
});

test("Typed Remote failures expose only allowlisted error codes", () => {
	const host = readFileSync(join(projectRoot, "lib", "index.js"), "utf8");
	const client = readFileSync(join(projectRoot, "lib", "client.js"), "utf8");
	assert.match(host, /safeErrorCode\(error,/);
	assert.doesNotMatch(host, /error:\s*messageOf\(error\)|usageError:\s*messageOf\(error\)/);
	assert.doesNotMatch(client, /result\.error\.message/);
});
