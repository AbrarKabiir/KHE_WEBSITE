import { spawnSync } from "node:child_process";
import { cp, mkdir, mkdtemp, rm, symlink, unlink, writeFile } from "node:fs/promises";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const frontend = fileURLToPath(new URL("../", import.meta.url));
const target = path.resolve(frontend, "../backend/target");
const modules = path.join(frontend, "node_modules");
await mkdir(target, { recursive: true });
const site = await mkdtemp(path.join(target, "live-portal-"));
const dependencies = path.join(site, "node_modules");
async function freePort() {
  const probe = net.createServer();
  await new Promise(resolve => probe.listen(0, "127.0.0.1", resolve));
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  return port;
}
const port = await freePort();
const baseURL = "http://127.0.0.1:" + port;
let linked = false;
let passed = false;
try {
  const builtPort = process.env.KHE_TEST_BUILT_SITE === "true" ? await freePort() : 0;
  const nextOrigin = builtPort ? "http://127.0.0.1:" + builtPort : process.env.KHE_TEST_NEXT_ORIGIN;
  const files = nextOrigin ? ["scripts", "tests", "package.json"] :
    ["app", "components", "lib", "public", "tests", "package.json", "package-lock.json", "next.config.mjs", "postcss.config.mjs", "tsconfig.json"];
  for (const name of files) {
    await cp(path.join(frontend, name), path.join(site, name), { recursive: true });
  }
  await symlink(modules, dependencies, process.platform === "win32" ? "junction" : "dir");
  linked = true;
  const config = {
    testDir: "./tests",
    timeout: 150_000,
    expect: { timeout: 15_000 },
    use: { baseURL, trace: "off", screenshot: "off", video: "off" },
    webServer: {
      command: nextOrigin ? "node scripts/live-proxy.mjs" :
        "node node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1 --port " + port,
      url: baseURL,
      reuseExistingServer: false,
      timeout: 120_000,
    },
  };
  if (builtPort) {
    config.webServer = [{
      cwd: frontend,
      command: "node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port " + builtPort,
      url: nextOrigin,
      reuseExistingServer: false,
      timeout: 60_000,
    }, config.webServer];
  }
  await writeFile(path.join(site, "playwright.config.mjs"), "export default " + JSON.stringify(config));
  const cli = path.join(modules, "@playwright", "test", "cli.js");
  const result = spawnSync(process.execPath, [cli, "test", "live-portal.spec.ts", "--workers=1", "--reporter=line"], {
    cwd: site,
    stdio: "inherit",
    env: { ...process.env, KHE_WEB_URL: baseURL, KHE_TEST_WEB_PORT: String(port),
      KHE_TEST_NEXT_ORIGIN: nextOrigin ?? "", NEXT_TELEMETRY_DISABLED: "1" },
  });
  if (result.error) throw result.error;
  passed = result.status === 0;
  process.exitCode = result.status ?? 1;
} finally {
  if (linked) await unlink(dependencies);
  if (passed && path.dirname(site) === target && path.basename(site).startsWith("live-portal-")) {
    await rm(site, { recursive: true, force: true });
  } else if (!passed) {
    console.error("Disposable browser diagnostics in " + site);
  }
}
