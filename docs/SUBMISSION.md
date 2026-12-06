# Submission — ETHGlobal Agentic Markets (paste-ready)

> Draft by the team, 2026-12-06. Every number and tx ID below comes from a run on Hedera testnet.
> Rule we follow: if it did not run, it is not written as done.
> Partner-prize fields: Hedera is assumed to be a partner of this event — **check the prize list before pasting.**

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
A toll gate for your AI self: agents pay per read on Hedera, you decide, you revoke.
```

## Category / Emoji / Links

| field | value |
|---|---|
| Category | Artificial Intelligence |
| Emoji | ⛩️ |
| Demo link | https://kou-uni.github.io/ethglobal-online202612/ |
| GitHub | https://github.com/kou-uni/ethglobal-online202612 |

## Description

```
Your AI companion learns who you are by talking with you — that you love quiet old towns,
hate crowds, what you can spend. That knowledge is the most valuable input any other agent
could have: a travel agent, a shop bot, a news agent. Today it either stays locked inside
one app or leaks silently. You never see who asked, you are never paid, and you cannot take
it back.

Sekisho puts a gate in front of it. A sekisho (関所) was an Edo-era checkpoint: every
traveler stopped, stated their business, paid, or was turned away. The agent economy needs
the same thing in front of a person.

1. An outside agent asks about one topic — "what kind of trip would this person like?"
2. The gate answers HTTP 402 Payment Required with a price, a payee account and a one-time
   memo.
3. The agent pays on Hedera and retries with the transaction ID.
4. The gate verifies the payment on the Mirror Node, then applies the owner's rule for that
   topic: share, ask me, or refuse.
5. The owner sees every request and receipt on one screen, and one tap revokes an agent.

Three choices make it the owner's gate rather than a paywall:

- Money never overrides the owner. Refused topics and revoked agents are stopped before a
  price is ever quoted, so no one can pay their way past a "no", and no one is charged for
  being turned away.
- Only what was allowed is opened. The profile is encrypted per topic (AES-256-GCM, the
  topic bound as associated data) with the owner's key. Sharing "travel" decrypts that one
  field and nothing else.
- "Ask me" is a real pause. A paid request on an ask-topic waits for the owner's Allow or
  Deny; the agent polls and gets the result.

What we did not build, stated so the rest can be trusted: agent identity is self-declared
(a name in the request), there is no refund when the owner denies an ask-topic after
payment, there is no ENS-based discovery, and the gate runs locally, not as a hosted
service.
```

## How it's made

```
Node 24, no framework — about 300 lines in total. src/server.js is a plain http server,
src/hedera.js talks to Hedera, src/vault.js seals the profile.

Payment is a Hedera testnet TransferTransaction sent with @hashgraph/sdk. The gate does not
trust the agent's word that it paid: it looks the transaction up on the Mirror Node REST API
and requires (1) result SUCCESS, (2) a credit to the owner's account of at least the quoted
price, (3) the memo "sekisho:<nonce>" that was issued with this quote, so a payment cannot
be reused for a different request, and (4) a transaction ID never accepted before. The
Mirror Node lags consensus by a few seconds, so verification retries for up to ~18 s.

Proof on Hedera testnet — owner (payee) 0.0.11760773, outside agent (payer) 0.0.11761183:
paid read, settled and verified:
https://hashscan.io/testnet/transaction/0.0.11761183%401796554825.495226588

The profile is sealed once with a key that lives only in the owner's .env. Each topic is a
separate AES-256-GCM ciphertext with the topic name as associated data, so a ciphertext
moved under another topic fails to open.

Rules live in policy.json (travel and food: share; budget: ask me; health: refuse) with a
price per topic in tinybar. The owner dashboard is a single HTML page polling /api/state,
with Allow / Deny for pending asks and Revoke per agent.

The animation on the demo page is hand-written SVG; its illustrations were generated with
Grok (prompts listed in design/README.md).

AI usage: built with Claude Code (Anthropic) as a pair programmer. The team chose the idea,
the scene and the rules; Claude Code drafted the README, the design memo, this text and the
first version of every source file, and the team reviewed and ran them on Hedera testnet.
Illustrations and the opening video were generated with Grok (xAI).
```

## Partner prize: Hedera — how we used it

```
Hedera is the settlement layer of the gate. Every read is a TransferTransaction from the
agent's account to the owner's, carrying a one-time memo issued in the 402 quote. The gate
verifies it against the Mirror Node REST API — result, payee, amount, memo and no reuse —
before decrypting anything. Fees of a fraction of a cent and finality in seconds are what
make "pay per read" for a single sentence of a profile possible at all.
```

## Partner prize: Hedera — feedback

```
- The Mirror Node transaction-ID format (0.0.x-seconds-nanos) differs from the SDK's
  (0.0.x@seconds.nanos); a converter in the SDK or a note in the REST docs would save time.
- The Mirror Node takes a few seconds to show a new transaction, so a verifier that queries
  right after the SDK receipt gets a 404. We retry; a documented typical lag would help.
- The portal shows the private key in DER and hex side by side; it was not obvious which
  form the SDK expects. We accept both.
```

---

## Not yet done (before 02:00 JST)

- [ ] Demo video: 2–4 min, real screens, our own voice (no TTS), show HashScan
- [ ] Confirm the partner prize list and paste the fields above
- [ ] minta: review and add your name/role
