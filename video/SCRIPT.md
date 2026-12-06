# Sekisho — demo video narration (English, ~3:00)

Read in your own voice (no TTS). About 130 words per minute, so there is room to breathe.
Each block below = one audio file. Record them one by one (`01.m4a` … `07.m4a`), it is easier
than one long take. `video/build.sh` lines them up with the picture.

Words in **bold**: say a little slower and clearer.
`/` = short pause.

---

## 0 · 0:00–0:06 · Opening clip (Grok) — no voice

---

## 1 · 0:06–0:30 · Slides 1 → 2 (problem) · ~50 words

> Your AI companion **knows you**. /
> Every day you talk with it, and it learns your tastes — where you like to travel, / how much you can spend. /
> For any other agent, that is the most valuable data there is. /
> But today, you can't see **who reads it**. / You don't get paid. / And you **can't take it back**.

（訳）あなたのAIの相棒は、あなたを知っている。毎日話すうちに、旅の好みや予算を覚える。よそのエージェントにとって一番欲しい情報。でも今は、誰が読んだか見えず、お金にならず、取り消せない。

---

## 2 · 0:30–0:50 · Slide 3 → animation page · ~45 words

> So we built **Sekisho**. /
> A sekisho was a checkpoint in old Japan: every traveler stopped, / paid, / or was turned away. /
> Sekisho is that checkpoint, for AI agents. /
> They **pay per read** on Hedera. / **Your rule** decides. / And you can **revoke** them anytime.

（訳）だから関所を作った。江戸の関所では旅人は止まり、払い、または追い返された。Sekisho はエージェントのための関所。読むたびに Hedera で払い、あなたのルールが決め、いつでも取り消せる。

---

## 3 · 0:50–1:35 · Real screen: terminal (left) + dashboard (right), demo.sh step 1 · ~95 words

> This is a live run on **Hedera testnet**. / On the left, an outside agent. On the right, my gate.
> A Trip Planner asks about my travel taste. /
> The gate answers **402 — Payment Required** — with a price, **0.01 HBAR**, and a one-time memo. /
> The agent pays on Hedera **by itself** — no human in the loop — and asks again with the transaction ID. /
> Now the gate checks the payment on the Mirror Node: / **payee, amount, memo**, / and that it was never used before. /
> My rule for travel is **share**. / So the gate opens just that one field: / "loves quiet old towns … avoids crowds." / Nothing else.

（訳）Hedera testnet での実演。左が外のエージェント、右が関所。旅行プランナーが旅の好みを聞く。関所は 402 と値段 0.01 HBAR、一回限りのメモを返す。エージェントは人を介さず自分で払い、取引IDを付けて聞き直す。関所は Mirror Node で宛先・金額・メモ・使い回しでないかを確かめる。旅行のルールは share なので、その1項目だけを開ける。それ以外は開けない。

---

## 4 · 1:35–1:55 · HashScan · ~35 words

> And here is that payment on **HashScan**. /
> 0.01 HBAR, from the agent to me. /
> The memo ties it to that **one quote**, / so this receipt can't be reused for another read.

（訳）HashScan 上の実際の支払い。エージェントから私へ 0.01 HBAR。メモがこの見積もりに結びついているので、別の読み取りに使い回せない。

---

## 5 · 1:55–2:25 · demo.sh step 2 + dashboard (Deny) · ~55 words

> Now a shop bot asks about my **budget**. /
> Budget costs more — 0.05 HBAR — and my rule here is **"ask me."** /
> The bot pays, / but money doesn't decide. **I do.** /
> The gate holds the answer and asks me, right here on my screen. /
> I don't want shop bots to know my budget. / **Deny.** / The bot gets nothing.

（訳）次は買い物ボットが予算を聞く。予算は 0.05 HBAR で、ルールは「本人に聞く」。ボットは払うが、決めるのはお金ではなく私。関所は答えを止めて画面で私に聞く。予算は教えたくない。Deny。ボットは何も得られない。

---

## 6 · 2:25–2:45 · demo.sh step 3 + dashboard (Revoke) · ~40 words

> Last, I change my mind about the Trip Planner. / One tap: **revoke**. /
> It asks again, ready to pay. /
> But the gate stops it with **403** — before any price is quoted. /
> No one can pay past a **"no."**

（訳）最後に、旅行プランナーへの許可を取り消す。ワンタップで revoke。もう一度聞いてきて払う気でいるが、関所は値段を出す前に 403 で止める。「いいえ」はお金で覆せない。

---

## 7 · 2:45–3:00 · Slide 4 (closing) · ~35 words

> **Sekisho.** / Agents pay every time they read about you, / and you can revoke them anytime. /
> Try it yourself at sekisho-614q.onrender.com — every payment there is real HBAR on testnet. /
> Thank you.

（訳）Sekisho。エージェントは読むたびに払い、あなたはいつでも取り消せる。sekisho-614q.onrender.com で実際に試せます。支払いはすべて testnet の本物のHBAR。ありがとう。

---

## Recording tips

- Quiet room, phone or laptop mic 20–30 cm from your mouth. Voice Memos / QuickTime is fine.
- Leave ~1 second of silence at the start and end of each file. The script trims it.
- If a block runs long, that is OK: `build.sh` stretches the picture to the voice, not the other way.
- Pronunciation: **Sekisho** = "SEH-kee-show", **HBAR** = "H-bar", **HashScan** = "hash-scan".
