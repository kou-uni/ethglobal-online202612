const { chromium } = require("playwright-core");
(async()=>{const b=await chromium.launch({executablePath:process.env.CH});
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:2});
 await p.goto("http://127.0.0.1:8813/design/screenshots-hero/src/hero.html");await p.waitForTimeout(1500);
 await p.screenshot({path:process.env.HOME+"/projects/sekisho/design/screenshots-hero/1-sekisho-cover.png"});await b.close()})();
