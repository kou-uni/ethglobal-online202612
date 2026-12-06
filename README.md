# Sekisho ⛩️ — a toll gate for your AI self

**Your AI companion knows you. Other AI agents want that. Sekisho makes them pay you on Hedera every time they read one fact about you — your rule decides what they get, and you can revoke them anytime.**

[![Watch Sekisho: the title, then a Trip Planner agent pays 0.01 HBAR on Hedera testnet and gets one fact (share); the payment on HashScan; a Shop Bot pays 0.05 HBAR for the budget and the owner taps Deny (ask me); the Trip Planner is revoked and stopped with 403 before any price.](assets/walkthrough.gif)](https://kou-uni.github.io/ethglobal-online202612/sekisho-demo.mp4)

**[▶ Watch the demo · 3 min 49 s](https://kou-uni.github.io/ethglobal-online202612/sekisho-demo.mp4)**
 · **[Try it live](https://sekisho-614q.onrender.com)**
 · **[How it works (animation)](https://kou-uni.github.io/ethglobal-online202612/)**
 · **[Design notes](docs/design.md)**

<sub>The demo is the real app on Hedera testnet: an outside agent pays real HBAR by itself, the gate checks the payment on the Mirror Node, and every receipt opens on HashScan.
The live demo runs on free hosting, so the first load can take up to a minute.</sub>

<p align="center">
  <img src="design/screenshots-hero/4-live-shared.png" width="32%" alt="Share: the Trip Planner paid 0.01 HBAR, the gate verified it on the Mirror Node, and shared one fact: loves quiet old towns and long walks, avoids crowds." />
  <img src="design/screenshots-hero/5-live-ask-me.png" width="32%" alt="Ask me: the Shop Bot paid 0.05 HBAR for the monthly budget; the gate holds the answer and asks the owner, Allow or Deny." />
  <img src="design/screenshots-hero/6-live-revoked.png" width="32%" alt="Revoke: the revoked Trip Planner is stopped before any price is quoted, so it is never charged." />
</p>

<sub>Left to right. **Share** — the Trip Planner pays 0.01 HBAR and gets exactly one fact, nothing else.
**Ask me** — the Shop Bot pays 0.05 HBAR for the budget, but paying doesn't decide: the gate asks the owner, who taps Deny.
**Revoke** — one tap, and the agent is stopped with 403 before any price is quoted.</sub>

## In 30 seconds

| | |
|---|---|
| **Who it is for** | Anyone whose AI companion has learned their tastes by talking with them every day: where they like to travel, how much they can spend. |
| **The problem** | Other AI agents want exactly that. Today you can't see who reads it, you don't get paid for it, and once it's out you can't take it back. |
| **What Sekisho does** | It stands in front of your profile like an Edo-era checkpoint. An agent asks for one topic, gets `402 Payment Required`, pays in HBAR on Hedera by itself, and asks again. Your rule for that topic decides: **share**, **ask me**, or **refuse**. One tap revokes an agent. |
| **What is real** | Real HBAR transfers on Hedera testnet, verified on the Mirror Node (payee, amount, memo, never used before). The memo ties each payment to one quote, so a receipt can't be reused. Each topic is encrypted on its own (AES-256-GCM). |
| **Team** | **yohaku** — nana ([mintannn](https://github.com/mintannn)) and kou ([kou-uni](https://github.com/kou-uni)) · ETHGlobal Agentic Markets (online, Dec 2026) · Start from Scratch |

## The problem

Personal AI companions — the voice friend in your AirPods, your study buddy, your shopping assistant — learn your tastes by talking with you.
That knowledge is the most valuable input any *other* agent could have: a travel agent, a shop bot, a news agent.
Today it either stays locked in one app or leaks silently. You never see who asked, you never get paid, and you cannot take it back.

## What Sekisho does

A *sekisho* (関所) was an Edo-era checkpoint: every traveler stopped, showed their reason, paid, or was turned away.

1. **An outside agent asks** — e.g. a travel bot: "What kind of trip would this person like?"
2. **The gate answers `402 Payment Required`** with a price and a payee account.
3. **The agent pays on Hedera testnet** (a few tinybars of HBAR) and retries with the transaction ID.
4. **Your gate decides by your own rule for that topic**: `share` / `ask me` / `refuse`.
   On `share`, it decrypts only that one field with *your* key and returns it.
5. **You see every request and receipt** on one screen, and one tap **revokes** that agent.

Your profile is encrypted at rest. The key is yours, not the companion app's.

## Demo scene (3 minutes)

> A user who walks every day with a voice companion has taught it that they love quiet old towns and hate crowds.
> A travel agent wants to plan a weekend for them.
> It asks the gate → pays 0.01 HBAR → receives "quiet old towns, no crowds" → suggests a trip.
> A shop bot then asks about their budget → the rule says **ask me** → the user taps *No*.
> The user revokes the travel agent. Its next request is refused, though it offers to pay.

## Architecture (minimal)

```
 outside agent (script)          Sekisho gate (Node)               Hedera testnet
 ─────────────────────          ───────────────────               ──────────────
 POST /ask {topic} ───────────▶  402 {price, payTo} 
 TransferTransaction ─────────────────────────────────────────▶  HBAR transfer
 POST /ask {topic, txId} ─────▶  verify tx via Mirror Node ─────▶  REST lookup
                                 rule: share / ask / refuse
                                 decrypt one field (AES-GCM, your key)
                        ◀─────   answer / pending / refused
                                 │
                                 ▼
                         owner dashboard (web page)
                         requests · receipts (HashScan links) · revoke
```

Details and open questions: [docs/design.md](docs/design.md)

## Run it

```sh
npm install
npm run setup                      # creates your profile key in .env and seals profile.example.json
# add OWNER_ID / OWNER_KEY (Hedera testnet, from portal.hedera.com) to the environment, then:
npm run create-agent               # makes a funded testnet account for the outside agent
npm run gate                       # http://127.0.0.1:8811  (owner dashboard)
npm run agent -- "Trip Planner" travel
./scripts/demo.sh                  # the 3-step demo scene
```

`MOCK_PAY=1` runs everything without Hedera (marked MOCK on the dashboard).

## Proof on Hedera testnet

- Owner (payee): `0.0.11760773` · outside agent (payer): `0.0.11761183`
- Paid read, settled and verified: [`0.0.11761183@1796554825.495226588`](https://hashscan.io/testnet/transaction/0.0.11761183%401796554825.495226588)

## AI tool usage

Built with Claude Code (Anthropic) as a pair programmer.
- The team chose the idea, the scene and the rules (share / ask / refuse, revoke).
- Claude Code drafted `README.md`, `docs/design.md`, and the first version of every file in `src/`, `scripts/` and `web/`. The team reviewed and ran them on Hedera testnet.
- Planning artifacts are in `docs/design.md`.
- Illustrations and the opening video were generated with Grok (xAI); prompts are in [`design/README.md`](design/README.md).

## Status

Works end to end on Hedera testnet: 402 quote → HBAR transfer → Mirror Node verification (payee, amount, memo bound to the quote, no reuse) → share / ask / refuse → revoke.
Built from scratch during the event (2026-12-06). Hosted demo on Render (free tier; state resets when it sleeps). Not done: ENS discovery, natural-language questions.
