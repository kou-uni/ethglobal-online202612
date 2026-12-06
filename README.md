# Sekisho — a toll gate for your AI self

> ETHGlobal Agentic Markets (online, Dec 2026) · Start from Scratch · team: kou-uni, mintannn

**▶ Try it live (real Hedera testnet payments): https://sekisho-614q.onrender.com** — free hosting, the first load can take up to a minute.

**▶ How it works (animation): https://kou-uni.github.io/ethglobal-online202612/**

**Your AI companion learns who you are. Sekisho decides which other agents may read it, makes them pay per read, and lets you revoke them at any time.**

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
