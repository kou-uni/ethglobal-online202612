// Renders video/slides/slides.html -> video/slides/s1..s4.png and placeholders p3, p5, p6 (1920x1080).
// usage: NODE_PATH=<dir with playwright> node video/render-slides.cjs
const path = require("path");
const { chromium } = require("playwright");
(async () => {
  const exe = process.env.CHROME_PATH; // optional: a Chromium already on this machine
  const b = await chromium.launch(exe ? { executablePath: exe } : {});
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto("file://" + path.join(__dirname, "slides/slides.html"));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(800);
  for (const id of ["s1", "s2", "s3", "s4", "p3", "p5", "p6"]) {
    await p.locator("#" + id).screenshot({ path: path.join(__dirname, `slides/${id}.png`) });
    console.log("wrote", id);
  }
  await b.close();
})();
