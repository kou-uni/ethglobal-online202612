const { chromium } = require("playwright-core");
const OUT=process.env.HOME+"/projects/sekisho/design/screenshots-hero";
const CSS=`
main{max-width:none;padding:0;margin:0}
h1,.lead,.ctrl,footer{display:none}
body{overflow:hidden;background:#000}
.stage{position:fixed;right:84px;top:22px;width:840px;height:680px;border:0;background:radial-gradient(ellipse at 50% 30%,#1c130a 0%,#000 72%)}
.stage svg{width:840px;height:680px;overflow:visible}
.brand{position:fixed;left:56px;top:60px;font-size:22px;display:flex;align-items:center;gap:14px;letter-spacing:.18em}
.brand img{width:60px;height:60px}
.cap{position:fixed;left:56px;top:200px;width:320px;display:block;margin:0}
.num{font-size:96px;line-height:1;margin-bottom:10px}
.en{font-size:38px;line-height:1.25}
#tag{position:fixed;left:56px;bottom:56px;width:310px;color:#a8997a;font-size:17px;line-height:1.5}
#tag b{color:#d8b25a;font-weight:600;display:block;margin-bottom:4px}
`;
async function open(b,s){const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:2});
 await p.goto(`http://127.0.0.1:8813/docs/?step=${s}`);await p.addStyleTag({content:CSS});
 await p.evaluate(()=>{const br=document.querySelector(".brand");br.innerHTML='<img src="/design/brand/logo-tight.jpg">Sekisho';
   const t=document.createElement("div");t.id="tag";t.innerHTML="<b>Get paid when AI agents read about you.</b>Agents pay per read on Hedera testnet. Your rule shares, asks you, or refuses.";document.body.appendChild(t)});
 return p}
const poll=(p,fn,ms=20000)=>p.waitForFunction(fn,null,{timeout:ms,polling:50});
(async()=>{const b=await chromium.launch({executablePath:process.env.CH});
 const only=process.env.ONLY;
 if(!only||only==="pay"){const p=await open(b,2);await p.waitForTimeout(4500);
  await p.evaluate(()=>{S.coin.setAttribute("opacity",1);const q=[868,540];S.coin.setAttribute("transform",`translate(${q[0]},${q[1]}) scale(1.7)`);S.earned.textContent="0.00 ℏ"});
  await p.waitForTimeout(300);await p.screenshot({path:`${OUT}/2-agent-pays-on-hedera.png`});await p.close()}
 if(!only||only==="share"){const p=await open(b,4);
  await poll(p,()=>S.pText.textContent.includes("Quiet")&&S.packet.getAttribute("opacity")==="1");await p.waitForTimeout(1150);
  await p.evaluate(()=>{S.checks.forEach(r=>r.setAttribute("opacity",0));S.checkTitle.setAttribute("opacity",0);at(S.packet,lerp(L.pGi,L.pA,.45))});
  await p.screenshot({path:`${OUT}/3-rule-share-one-drawer.png`});await p.close()}
 if(!only||only==="ask"){const p=await open(b,5);
  await poll(p,()=>S.prompt.getAttribute("opacity")==="1");await p.waitForTimeout(500);
  await p.screenshot({path:`${OUT}/4-rule-ask-me.png`});await p.close()}
 if(!only||only==="revoke"){const p=await open(b,6);
  await poll(p,()=>S.pText.textContent.includes("403")&&S.packet.getAttribute("opacity")==="1");await p.waitForTimeout(1150);
  await p.evaluate(()=>at(S.packet,lerp(L.pGi,L.pA,.45)));
  await p.screenshot({path:`${OUT}/5-revoked-no-charge.png`});await p.close()}
 await b.close()})();
