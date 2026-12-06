# Submission — ETHGlobal Agentic Markets (paste-ready)

> Draft by the team, 2026-12-06. Every number and tx ID below comes from a run on Hedera testnet.
> Rule we follow: if it did not run, it is not written as done.
> Partner prize: **Hedera** (confirmed as a sponsor of this event, 2026-12-06).

---

## Project name

```
Sekisho
```

## Tagline

```
Get paid when AI agents read about you — only what you allow, revocable anytime.
```

## Short description (≤100 chars)

```
Agents pay per read on Hedera to learn about you. Your rules decide; one tap revokes.
```

## Category / Emoji / Links

| field | value |
|---|---|
| Category | Artificial Intelligence |
| Emoji | ⛩️ |
| Demo link | https://sekisho-614q.onrender.com (live, real testnet payments; first load up to 1 min) |
| Animation | https://kou-uni.github.io/ethglobal-online202612/ |
| GitHub | https://github.com/kou-uni/ethglobal-online202612 |

## Description

```
Sekisho is an HTTP 402 payment gate, settled on Hedera, that sits in front of what your AI
companion knows about you. An outside agent that wants one fact about you pays for that one
read in HBAR, without a human in the loop, and only gets what your rule for that topic
allows.

Why it matters: your companion learns your tastes by talking with you — quiet old towns, no
crowds, a monthly budget. That is exactly what a travel agent or a shop bot wants. Today it
either stays locked in one app or leaks silently: you never see who asked, you are never
paid, and you cannot take it back. A sekisho was an Edo-era checkpoint where every traveler
stopped, paid, or was turned away. Agents need the same in front of a person.

The flow, all of it running on Hedera testnet:
1. An agent asks about one topic. The gate answers 402 with a price in tinybar, the owner's
   account and a one-time memo "sekisho:<nonce>".
2. The agent sends a TransferTransaction with that memo and retries with the transaction ID.
3. The gate reads the transaction from the Mirror Node and checks result, payee, amount, memo
   and that the ID was never used before. Only then does it look at the owner's rule.
4. share → the gate decrypts that one field and answers. ask me → the owner taps Allow or
   Deny. refuse → no.
5. The owner's screen lists every request with its HashScan receipt; one tap revokes an agent.

A real paid read, agent to owner, settled and verified by the gate:
https://hashscan.io/testnet/transaction/0.0.11761183%401796554825.495226588
(0.01 HBAR to the owner, network fee 0.002 HBAR, memo bound to the quote.)

Design choices:
- Money never overrides the owner. Refused topics and revoked agents are stopped before any
  price is quoted — no one can pay past a "no", and no one is charged for being turned away.
- A payment buys exactly one answer. The memo ties it to one quote and a used transaction ID
  is rejected, so a receipt cannot be replayed for another topic or another read.
- Only what was allowed is opened. Each topic is a separate AES-256-GCM ciphertext under the
  owner's key; sharing "travel" decrypts nothing else.

Not built, said plainly: agent identity is self-declared, there is no refund when the owner
denies an ask-topic after payment, and discovery (e.g. ENS) is not done.

Try it live: https://sekisho-614q.onrender.com — press a "Try it" button and a demo agent
pays the gate in real testnet HBAR. Free hosting: the first load can take up to a minute.
```

## How it's made

```
Node 24, no framework, about 300 lines. @hashgraph/sdk 2.81 for payments, the Hedera Mirror
Node REST API for verification, Node's built-in crypto for encryption.

Hedera, concretely:
- Payer side (scripts/agent.js): on a 402, the agent builds a TransferTransaction from its
  own account to the quoted payTo, sets the quoted memo, executes, waits for the receipt and
  retries the request with the transaction ID. No human approves it.
- Gate side (src/hedera.js): converts the SDK transaction ID (0.0.x@s.n) to the Mirror Node
  form (0.0.x-s-n), fetches /api/v1/transactions/{id}, and accepts only if result is SUCCESS,
  the transfers credit the owner with at least the quoted tinybar, and the base64 memo equals
  the quote's memo. Used IDs are stored and refused. Because the Mirror Node lags consensus
  by a few seconds, it retries up to 12 times at 1.5 s.
- Accounts: owner 0.0.11760773 (payee), agent 0.0.11761183 (payer), created and funded with
  scripts/create-agent.js, which accepts both DER and 0x-hex ECDSA keys.

Prices are per topic in tinybar (0.01 HBAR for travel and food, 0.05 HBAR for budget). Fees
of a fraction of a cent and settlement in seconds are what make paying for one sentence of a
profile reasonable at all.

The slightly hacky part: the 402 nonce goes into the Hedera transaction memo. The transfer
itself proves which quote it paid for, so the gate needs no payment-intent database — the
ledger is the record, and the gate only remembers used transaction IDs.

Profile: sealed once with a key that lives only in the owner's .env; each topic is its own
AES-256-GCM ciphertext with the topic as associated data. Owner dashboard: one HTML page
polling /api/state, with Allow / Deny and Revoke. Run: npm run setup, npm run create-agent,
npm run gate, then ./scripts/demo.sh.

AI usage: built with Claude Code (Anthropic) as a pair programmer. The team chose the idea,
the scene and the rules; Claude Code drafted the README, the design memo, this text and the
first version of every source file, and the team reviewed and ran them on Hedera testnet.
Illustrations and the opening video were generated with Grok (xAI); prompts are in
design/README.md.
```

## Tech stack

| field | value |
|---|---|
| Ethereum developer tools | none |
| Blockchain networks | Hedera (testnet) |
| Programming languages | JavaScript, HTML, CSS |
| Web frameworks | none (Node built-in http) |
| Databases | none (one JSON file) |
| Design tools | Grok |
| Other technologies | @hashgraph/sdk, Hedera Mirror Node REST API, HashScan, Node.js 24, Node crypto (AES-256-GCM), HTTP 402, Playwright |

How AI tools were used:

```
Claude Code (Anthropic) was our pair programmer. It drafted the first version of the gate
server (402 quote, Hedera payment verification via the Mirror Node, share / ask / refuse
rules, revoke), the paying agent script, the owner dashboard, the landing-page animation,
the README and the submission text. We chose the idea, the rules and the demo scene,
reviewed every file, and ran it end to end on Hedera testnet. Grok (xAI) generated the
illustrations, the logo, the cover image and the opening video clip; prompts are summarized
in design/README.md.
```

## Track & Prize form — Hedera ($15,000)

| field | value |
|---|---|
| Link to code | https://github.com/kou-uni/ethglobal-online202612/blob/10c27cd2d077df2f2d637f861055009ec65108fb/src/hedera.js#L16-L32 |
| Ease of use | 8 / 10 |

Why applicable:
```
Hedera is the payment rail of Sekisho: every time an AI agent reads one fact about a person, it pays that person in HBAR with a TransferTransaction, and the gate verifies the payment on the Mirror Node before opening anything.
```

More details:
```
On a 402, the agent sends a TransferTransaction (@hashgraph/sdk) to the owner with the memo "sekisho:<nonce>" from the quote, then retries with the transaction ID. The gate fetches /api/v1/transactions/{id} from the Mirror Node and accepts only if the result is SUCCESS, the owner is credited at least the quoted tinybar, the memo matches the quote, and the ID was never used before. Only then does it apply the owner's rule (share / ask / refuse). The memo binds a payment to one quote, so no payment-intent database is needed. Low fees and seconds-level finality are what make paying 0.01 HBAR for one sentence of a profile workable. Real testnet run: https://hashscan.io/testnet/transaction/0.0.11761183%401796554825.495226588 . The agent side is scripts/agent.js (TransferTransaction at line 17).
```

Feedback for the sponsor:
```
1) The SDK prints transaction IDs as 0.0.x@seconds.nanos while the Mirror Node REST API expects 0.0.x-seconds-nanos; a converter in the SDK or one line in the REST docs would save time. 2) Right after the SDK receipt, the Mirror Node returns 404 for a few seconds; a documented typical lag or a "wait for mirror" helper would help anyone verifying payments. 3) The portal shows the ECDSA key in DER and hex side by side, and it was not obvious which one PrivateKey.fromString* expects; we ended up accepting both. 4) "Pay, then retry with the transaction ID" (HTTP 402) fits Hedera very well thanks to the memo field and the free Mirror Node; an official example would make it a standard pattern for agent payments.
```

## Partner prize: Hedera — how we used it

```
Hedera is the payment rail of the gate: every read an agent makes is an HBAR
TransferTransaction from the agent to the person, with a memo that binds it to one quote.
The gate never trusts the agent's claim — it verifies each payment on the Mirror Node
(result, payee, amount, memo, no reuse) before decrypting a single field. The agent pays
without human approval; the person keeps control through rules and revoke. Proof:
https://hashscan.io/testnet/transaction/0.0.11761183%401796554825.495226588
```

## Partner prize: Hedera — feedback

```
- The SDK prints transaction IDs as 0.0.x@seconds.nanos and the Mirror Node expects
  0.0.x-seconds-nanos. A helper in the SDK, or one line in the REST docs, would save time.
- Querying the Mirror Node right after the SDK receipt returns 404 for a few seconds. We
  retry; a documented typical lag (or a "wait for mirror" helper) would help verifiers.
- The portal shows the key in DER and hex side by side; it was not obvious which one the SDK
  wants for an ECDSA account. We ended up accepting both.
- A 402-style "pay, then retry with the tx ID" pattern is natural on Hedera because of the
  memo field and the free Mirror Node; an official example would make it a standard.
```

---

## Not yet done (before 02:00 JST)

- [ ] Demo video: 2–4 min, real screens, our own voice (no TTS), show HashScan
- [x] Hedera confirmed as sponsor — target Hedera
- [ ] Paste the fields above into the form
- [ ] minta: review and add your name/role
