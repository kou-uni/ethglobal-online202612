// Recording stage: left = the outside agent's terminal (real `scripts/agent.js` runs, output streamed
// live), right = the owner dashboard of a running gate. Nothing is simulated: every line on the left
// is printed by the agent process paying on Hedera testnet.
// usage: node video/stage/stage-server.mjs <sekisho checkout with .env>   -> http://127.0.0.1:8830
import http from "node:http";
import fs from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const APP = path.resolve(process.argv[2] || ".");
const HERE = path.dirname(fileURLToPath(import.meta.url));

http.createServer((req, res) => {
  const u = new URL(req.url, "http://x");
  if (u.pathname === "/") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    return res.end(fs.readFileSync(path.join(HERE, "stage.html")));
  }
  if (u.pathname === "/run") { // server-sent events: one line of agent output per event
    const agent = u.searchParams.get("agent"), topic = u.searchParams.get("topic");
    res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
    const p = spawn(process.execPath, ["--env-file=.env", "scripts/agent.js", agent, topic], { cwd: APP });
    const send = (ev, d) => res.write(`event: ${ev}\ndata: ${JSON.stringify(d)}\n\n`);
    let buf = "";
    const out = (c) => { buf += c; let i; while ((i = buf.indexOf("\n")) >= 0) { send("line", buf.slice(0, i)); buf = buf.slice(i + 1); } };
    p.stdout.on("data", out); p.stderr.on("data", out);
    p.on("close", (code) => { if (buf) send("line", buf); send("done", code); res.end(); });
    return;
  }
  res.writeHead(404); res.end();
}).listen(8830, "127.0.0.1", () => console.log("stage on http://127.0.0.1:8830  app=" + APP));
