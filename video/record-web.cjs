// Records the two web clips the video needs as webm (build.sh scales to 1080p) -> video/clips/
//   lp.webm       the explainer animation (docs/index.html), one full loop
//   hashscan.webm the real paid read on HashScan (testnet)
// usage: NODE_PATH=<dir with playwright> [CHROME_PATH=...] node video/record-web.cjs [lp|hashscan]
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");
const OUT = path.join(__dirname, "clips");
// the paid read from take 1 (override with TX=<sdk tx id>)
const TX = "https://hashscan.io/testnet/transaction/" + encodeURIComponent(process.env.TX || "0.0.11761183@1796564564.056714590");
const size = { width: 1920, height: 1080 };

async function rec(name, fn, viewport = size) {
  const exe = process.env.CHROME_PATH;
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const ctx = await b.newContext({ viewport, colorScheme: "dark", recordVideo: { dir: OUT, size: viewport } });
  const p = await ctx.newPage();
  await fn(p);
  const v = p.video();
  await ctx.close();
  fs.renameSync(await v.path(), path.join(OUT, `${name}.webm`));
  await b.close();
  console.log("wrote", name);
}

const only = process.argv[2];
(async () => {
  if (!only || only === "lp")
    await rec("lp", async (p) => {
      await p.goto("file://" + path.join(__dirname, "../docs/index.html"));
      await p.evaluate(() => document.fonts.ready);
      await p.evaluate(() => window.scrollTo(0, 230)); // step caption + stage fill the frame
      await p.waitForTimeout(48000); // ~one loop of the 8 steps
    });
  if (!only || only === "hashscan")
    await rec("hashscan", async (p) => {
      await p.goto(TX, { waitUntil: "networkidle", timeout: 60000 });
      // decline non-essential cookies so the banner leaves the frame
      await p.getByRole("button", { name: /reject/i }).click({ timeout: 10000 }).catch(() => {});
      await p.waitForTimeout(3000);
      // point at what the narration names: status, memo, then the transfer to the owner
      const glide = async (text) => {
        const el = p.getByText(text, { exact: false }).first();
        await el.scrollIntoViewIfNeeded().catch(() => {});
        await p.waitForTimeout(600);
        const b = await el.boundingBox().catch(() => null);
        if (b) await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 40 });
        await p.waitForTimeout(3500);
      };
      await glide("SUCCESS");
      await glide("CRYPTO TRANSFER");
      await glide("sekisho:");
      await glide("Transfers");
      await glide("0.0.11760773");
      await p.waitForTimeout(3000);
    }, { width: 1280, height: 720 });
})();
