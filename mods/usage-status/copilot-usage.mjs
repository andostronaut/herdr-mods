#!/usr/bin/env node
// Print GitHub Copilot's live premium-request quota as JSON for the
// usage-status mod. Uses the CLI's own SDK, so no AI request is made.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, realpathSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

// Local: the signed-in GitHub account, for the panel to show beside "GitHub Copilot": the CLI's
// last login in its config.json (`last_logged_in_user`: host and login), plus the host when it
// isn't github.com. Read on each run, never cached; null when there's none.
function account() {
  const homes = [process.env.COPILOT_HOME, process.env.XDG_CONFIG_HOME && join(process.env.XDG_CONFIG_HOME, "copilot"), join(homedir(), ".copilot")];
  for (const home of homes.filter(Boolean)) {
    try {
      const user = JSON.parse(readFileSync(join(home, "config.json"), "utf8"))?.last_logged_in_user;
      if (!user?.login) continue;
      const host = String(user.host || "").replace(/^https?:\/\//, "").replace(/\/+$/, "");
      return host && host !== "github.com" ? `${user.login} · ${host}` : user.login;
    } catch {
      continue;
    }
  }
  return null;
}

/** Local: print a result with the account in it, when there is one. */
function emit(result) {
  const who = account();
  console.log(JSON.stringify(who ? { ...result, account: who } : result));
}

/** Locate the SDK next to the installed `copilot` binary. */
function sdkEntry() {
  const cli = execFileSync("which", ["copilot"], { encoding: "utf8" }).trim();
  const root = dirname(realpathSync(cli));
  const packages = join(root, "node_modules", "@github");
  for (const name of readdirSync(packages)) {
    if (!name.startsWith("copilot-")) continue;
    const entry = join(packages, name, "copilot-sdk", "index.js");
    if (existsSync(entry)) return entry;
  }
  throw new Error("Copilot SDK not found");
}

/** Pick the quota the user actually spends: premium requests, then chat. */
function premiumQuota(snapshots) {
  const quota = snapshots.premium_interactions ?? snapshots.premium_requests ?? snapshots.chat;
  if (!quota) throw new Error("no Copilot quota snapshot");
  return {
    unlimited: Boolean(quota.isUnlimitedEntitlement),
    entitlement: quota.entitlementRequests ?? 0,
    used: quota.usedRequests ?? 0,
    remaining: quota.remainingPercentage ?? 100,
  };
}

/**
 * Arm a watchdog timer that forces a clean timeout exit if the SDK hangs.
 * @param {number} [ms=20000] - Milliseconds before timing out.
 * @returns {NodeJS.Timeout} The active watchdog timer.
 */
function armWatchdog(ms = 20_000) {
  const timer = setTimeout(() => {
    emit({ ok: false, error: "Copilot quota timed out" });
    process.exit(0);
  }, ms);
  timer.unref();
  return timer;
}

async function main() {
  const watchdog = armWatchdog(20_000);
  let client;
  try {
    const sdk = await import(pathToFileURL(sdkEntry()).href);
    client = new sdk.CopilotClient();
    await client.start();
    const result = await client.rpc.account.getQuota({});
    emit({ ok: true, premium: premiumQuota(result?.quotaSnapshots ?? {}) });
  } catch (error) {
    emit({ ok: false, error: String(error?.message ?? error).slice(0, 200) });
  } finally {
    clearTimeout(watchdog);
    try { await client?.stop(); } catch {}
  }
}

main();
