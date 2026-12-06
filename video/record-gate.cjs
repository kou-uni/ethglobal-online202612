// Records the three real-screen takes on Hedera testnet -> video/clips/gate-{1,2,3}.webm (1920x1080)
// Needs: the gate running on :8811 with real OWNER_ID / AGENT_ID / AGENT_KEY, and
//        video/stage/stage-server.mjs running on :8830.
// usage: NODE_PATH=<dir with playwright> [CHROME_PATH=...] node video/record-gate.cjs [1|2|3]
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");
const OUT = path.join(__dirname, "clips");
const size = { width: 1920, height: 1080 };
const GATE = "http://127.0.0.1:8811";

async function take(n, fn) {
  const exe = process.env.CHROME_PATH;
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const ctx = await b.newContext({ viewport: size, recordVideo: { dir: OUT, size } });
  const p = await ctx.newPage();
  await p.goto("http://127.0.0.1:8830/");
  await p.waitForTimeout(2500);
  const dash = p.frameLocator("#dash");
  await fn(p, dash);
  const v = p.video();
  await ctx.close();
  fs.renameSync(await v.path(), path.join(OUT, `gate-${n}.webm`));
  await b.close();
  console.log("wrote gate-" + n);
}
const run = (p, agent, topic) => p.evaluate(([a, t]) => window.run(a, t), [agent, topic]);

const only = process.argv[2];
(async () => {
  if (!only || only === "1") {
    await fetch(GATE + "/api/reset", { method: "POST" });
    await take(1, async (p, dash) => {
      await p.waitForTimeout(1500);
      await run(p, "Trip Planner", "travel");      // 402 -> pays on Hedera -> verified -> shared
      await p.waitForTimeout(3000);                  // hold on the answer
      const rc = dash.locator("#events a").first();  // then point at the HashScan receipt
      await rc.hover().catch(() => {});
      await p.waitForTimeout(4000);
    });
  }
  if (!only || only === "2")
    await take(2, async (p, dash) => {
      await p.waitForTimeout(1500);
      const r = run(p, "Shop Bot", "budget");       // pays 0.05, rule "ask me" -> waits for the owner
      const deny = dash.locator("#lvResult button.no");
      await deny.waitFor({ timeout: 90000 });
      await p.waitForTimeout(3000);                  // let the viewer read "Asking you…"
      await deny.hover(); await p.waitForTimeout(700);
      await deny.click();
      await r;
      await p.waitForTimeout(4000);
    });
  if (!only || only === "3")
    await take(3, async (p, dash) => {
      await p.waitForTimeout(1500);
      const btn = dash.locator("#agents .agent", { hasText: "Trip Planner" }).locator("button");
      await btn.scrollIntoViewIfNeeded();
      await btn.hover(); await p.waitForTimeout(900);
      await btn.click();                             // Revoke
      await p.waitForTimeout(2000);
      await run(p, "Trip Planner", "travel");        // asks again -> 403 before any price
      await p.waitForTimeout(5000);
    });
})();
