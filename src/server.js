// Sekisho gate: outside agents ask for one topic of the owner's profile,
// pay per read on Hedera testnet, and get an answer decided by the owner's own rule.
import http from "node:http";
import fs from "node:fs";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import { loadSealed, openTopic, sealProfile } from "./vault.js";
import { verifyPayment, balanceTinybar, hashscan } from "./hedera.js";

const PORT = Number(process.env.PORT || 8811);
const HOST = process.env.HOST || "127.0.0.1"; // hosted: HOST=0.0.0.0
// Hosted demo: visitors can send the demo agent from the page. It pays real testnet HBAR
// from AGENT_ID, so it runs one at a time and at most DEMO_PER_HOUR times an hour.
const DEMO = Boolean(process.env.AGENT_ID && process.env.AGENT_KEY && process.env.DEMO_BUTTONS === "1");
const DEMO_PER_HOUR = Number(process.env.DEMO_PER_HOUR || 60);
const OWNER_ID = process.env.OWNER_ID;
// Hosted demo (PROFILE_KEY_EPHEMERAL=1): a fresh key per boot; the example profile is re-sealed with it.
const PROFILE_KEY = process.env.PROFILE_KEY || (process.env.PROFILE_KEY_EPHEMERAL === "1" ? crypto.randomBytes(32).toString("hex") : undefined);
const MOCK = process.env.MOCK_PAY === "1"; // local UI work only: accepts fake "mock-" payments
const ROOT = new URL("..", import.meta.url).pathname;
const STATE_PATH = `${ROOT}data/state.json`;

if (!PROFILE_KEY) throw new Error("PROFILE_KEY missing. Run: npm run setup");
if (!OWNER_ID && !MOCK) throw new Error("OWNER_ID missing. Put your Hedera testnet account in .env (or MOCK_PAY=1)");

const policy = JSON.parse(fs.readFileSync(`${ROOT}policy.json`, "utf8"));
fs.mkdirSync(`${ROOT}data`, { recursive: true });
if (!fs.existsSync(`${ROOT}data/profile.sealed.json`) || process.env.PROFILE_KEY_EPHEMERAL === "1") // fresh host: seal the example profile
  fs.writeFileSync(`${ROOT}data/profile.sealed.json`, JSON.stringify(sealProfile(JSON.parse(fs.readFileSync(`${ROOT}profile.example.json`, "utf8")), PROFILE_KEY)));
const sealed = loadSealed(`${ROOT}data/profile.sealed.json`);
const state = fs.existsSync(STATE_PATH)
  ? JSON.parse(fs.readFileSync(STATE_PATH, "utf8"))
  : { events: [], revoked: [], usedTx: [] };
const quotes = new Map(); // nonce -> { agent, topic, price, expires }
// What the owner's screen animates: the request that is going through the gate right now.
let live = null, seq = 0;
const DEMO_AGENTS = [
  { agent: "Trip Planner", topic: "travel" },
  { agent: "Shop Bot", topic: "budget" },
  { agent: "Health Ads", topic: "health" },
];
let demoBusy = false; const demoRuns = [];
const setLive = (o) => { live = { ...live, ...o, at: Date.now() }; };
const save = () => fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2));

const log = (e) => {
  const ev = { id: crypto.randomUUID().slice(0, 8), at: new Date().toISOString(), ...e };
  state.events.unshift(ev);
  save();
  return ev;
};

const send = (res, code, body) => {
  res.writeHead(code, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
};

const readBody = (req) =>
  new Promise((resolve) => {
    let s = "";
    req.on("data", (c) => (s += c));
    req.on("end", () => {
      try { resolve(s ? JSON.parse(s) : {}); } catch { resolve({}); }
    });
  });

async function ask(body, res) {
  const { agent, topic, txId, nonce } = body;
  if (!agent || !topic) return send(res, 400, { error: "agent and topic are required" });
  const p = policy[topic];
  if (!p) return send(res, 404, { status: "unknown_topic" });
  if (!txId || live?.nonce !== nonce)
    live = { seq: ++seq, agent, topic, label: p.label, rule: p.rule, price: p.priceTinybar, stage: "asking", at: Date.now() };

  if (state.revoked.includes(agent)) {
    log({ agent, topic, rule: p.rule, status: "revoked" });
    setLive({ stage: "revoked" });
    return send(res, 403, { status: "revoked", message: "The owner has revoked this agent." });
  }
  if (p.rule === "refuse") {
    log({ agent, topic, rule: p.rule, status: "refused" });
    setLive({ stage: "refused" });
    return send(res, 403, { status: "refused", message: "The owner does not share this topic." });
  }

  // Step 1: no payment yet -> quote a price (HTTP 402 Payment Required)
  if (!txId) {
    const n = crypto.randomBytes(8).toString("hex");
    quotes.set(n, { agent, topic, price: p.priceTinybar, expires: Date.now() + 5 * 60_000 });
    setLive({ stage: "quoted", nonce: n });
    return send(res, 402, { status: "payment_required", priceTinybar: p.priceTinybar, payTo: OWNER_ID || "0.0.mock", memo: `sekisho:${n}`, nonce: n });
  }

  // Step 2: paid -> verify on Hedera, then apply the owner's rule
  const q = quotes.get(nonce);
  if (!q || q.agent !== agent || q.topic !== topic || q.expires < Date.now())
    return send(res, 400, { status: "bad_quote", message: "Ask again to get a fresh price." });
  if (state.usedTx.includes(txId)) return send(res, 400, { status: "payment_reused" });
  setLive({ stage: "verifying", txId, receipt: txId.startsWith("mock-") ? null : hashscan(txId) });

  const v = MOCK && txId.startsWith("mock-")
    ? { ok: true, amount: q.price }
    : await verifyPayment({ txId, payTo: OWNER_ID, minTinybar: q.price, memo: `sekisho:${nonce}` });
  if (!v.ok) {
    log({ agent, topic, rule: p.rule, status: "payment_rejected", txId, reason: v.reason });
    setLive({ stage: "rejected", reason: v.reason });
    return send(res, 402, { status: "payment_rejected", reason: v.reason });
  }
  quotes.delete(nonce);
  state.usedTx.push(txId);
  const paid = { agent, topic, rule: p.rule, txId, amount: v.amount, mock: txId.startsWith("mock-") };

  if (p.rule === "share") {
    log({ ...paid, status: "answered" });
    const answer = openTopic(sealed, topic, PROFILE_KEY);
    setLive({ stage: "answered", answer });
    return send(res, 200, { status: "answered", answer, receipt: hashscan(txId) });
  }
  const ev = log({ ...paid, status: "pending" });
  setLive({ stage: "pending", eventId: ev.id });
  return send(res, 202, { status: "pending", id: ev.id, message: "The owner will decide." });
}

function pendingResult(id, res) {
  const ev = state.events.find((e) => e.id === id);
  if (!ev) return send(res, 404, { status: "not_found" });
  if (ev.status === "approved") return send(res, 200, { status: "answered", answer: openTopic(sealed, ev.topic, PROFILE_KEY) });
  return send(res, 200, { status: ev.status });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  try {
    if (req.method === "GET" && url.pathname === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(fs.readFileSync(`${ROOT}web/index.html`));
    }
    const asset = url.pathname.match(/^\/assets\/([a-z-]+\.jpg)$/);
    if (req.method === "GET" && asset && fs.existsSync(`${ROOT}docs/assets/${asset[1]}`)) {
      res.writeHead(200, { "content-type": "image/jpeg", "cache-control": "max-age=3600" });
      return res.end(fs.readFileSync(`${ROOT}docs/assets/${asset[1]}`));
    }
    if (req.method === "POST" && url.pathname === "/ask") return ask(await readBody(req), res);
    if (req.method === "GET" && url.pathname.startsWith("/ask/")) return pendingResult(url.pathname.slice(5), res);
    if (req.method === "GET" && url.pathname === "/api/state") {
      const balance = OWNER_ID ? await balanceTinybar(OWNER_ID).catch(() => null) : null;
      return send(res, 200, {
        owner: OWNER_ID || null, mock: MOCK, balance, demo: DEMO ? DEMO_AGENTS : null, demoBusy,
        policy: Object.fromEntries(Object.entries(policy).map(([k, v]) => [k, { ...v }])),
        revoked: state.revoked, live,
        events: state.events.slice(0, 50).map((e) => ({ ...e, receipt: e.txId && !e.mock ? hashscan(e.txId) : null })),
      });
    }
    if (req.method === "POST" && url.pathname === "/api/decide") {
      const { id, approve } = await readBody(req);
      const ev = state.events.find((e) => e.id === id && e.status === "pending");
      if (!ev) return send(res, 404, { error: "no pending request" });
      ev.status = approve ? "approved" : "declined";
      save();
      if (live?.eventId === id) setLive({ stage: ev.status, answer: approve ? openTopic(sealed, ev.topic, PROFILE_KEY) : null });
      return send(res, 200, { ok: true });
    }
    if (req.method === "POST" && url.pathname === "/api/revoke") {
      const { agent, restore } = await readBody(req);
      state.revoked = state.revoked.filter((a) => a !== agent);
      if (!restore) state.revoked.push(agent);
      save();
      return send(res, 200, { ok: true, revoked: state.revoked });
    }
    if (req.method === "POST" && url.pathname === "/api/demo") {
      if (!DEMO) return send(res, 404, { error: "demo buttons are off" });
      const { agent, topic } = await readBody(req);
      if (!DEMO_AGENTS.some((d) => d.agent === agent && d.topic === topic)) return send(res, 400, { error: "unknown demo" });
      const now = Date.now();
      while (demoRuns.length && now - demoRuns[0] > 3600e3) demoRuns.shift();
      if (demoBusy) return send(res, 409, { error: "an agent is already at the gate" });
      if (demoRuns.length >= DEMO_PER_HOUR) return send(res, 429, { error: "demo limit for this hour reached" });
      demoBusy = true; demoRuns.push(now);
      const child = spawn(process.execPath, [`${ROOT}scripts/agent.js`, agent, topic], {
        env: { ...process.env, GATE_URL: `http://127.0.0.1:${PORT}` }, stdio: ["ignore", "inherit", "inherit"],
      });
      const kill = setTimeout(() => child.kill(), 150e3); // ask-me waits up to 2 min for the owner
      child.on("exit", () => { demoBusy = false; clearTimeout(kill); });
      return send(res, 202, { ok: true });
    }
    if (req.method === "POST" && url.pathname === "/api/reset") {
      Object.assign(state, { events: [], revoked: [], usedTx: [] });
      live = null;
      save();
      return send(res, 200, { ok: true });
    }
    send(res, 404, { error: "not found" });
  } catch (e) {
    send(res, 500, { error: String(e.message || e) });
  }
});

server.listen(PORT, HOST, () =>
  console.log(`Sekisho gate on http://${HOST}:${PORT}  owner=${OWNER_ID || "-"}${MOCK ? "  [MOCK PAYMENTS]" : ""}`)
);
