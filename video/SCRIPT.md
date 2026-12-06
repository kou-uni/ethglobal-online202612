# Sekisho — demo video narration (English, ~3:00)

Read in your own voice (no TTS). About 130 words per minute, so there is room to breathe.
Each block below = one audio file. Record them one by one (`01.m4a` … `07.m4a`), it is easier
than one long take. `video/build.sh` lines them up with the picture.

Words in **bold**: say a little slower and clearer.
`/` = short pause.

---

## 0 · 0:00–0:06 · Opening clip (Grok) — no voice

---

## 1 · 0:06–0:30 · Slides 1 → 2 (problem) · ~71 words

> Your AI companion knows you. /
> Every day you talk with it, and it learns about you: where you like to travel, how much you can spend. /
> To other AI agents, like shopping bots and travel planners, that is the most valuable data there is. /
> But today, three things are missing. /
> You can't see who reads it. /
> You don't get paid for it. /
> And once it's out, you can't take it back.

（訳）あなたのAIの相棒は、あなたを知っています。毎日話すうちに、旅の好みや使えるお金を覚えていきます。買い物ボットや旅行プランナーのような、よそのAIエージェントにとって、これ以上ほしい情報はありません。でも今は、3つが足りません。誰が読んだのか見えない。お金にならない。一度出たら、取り消せない。

---

## 2 · 0:30–0:50 · Slide 3 → animation page · ~70 words

> So we built Sekisho. /
> In old Japan, a sekisho was a checkpoint on the road. /
> Every traveler had to stop, pay, or be turned away. /
> Sekisho is that checkpoint, for AI agents. /
> An agent pays you on Hedera every time it reads one fact about you. /
> Your rules decide what it gets. /
> And you can shut it out anytime. /
> Let me show you three cases: share, ask me, and revoke.

（訳）だから、Sekishoを作りました。江戸時代の関所は、街道の検問所です。旅人はみな止まり、払い、あるいは追い返されました。Sekishoは、AIエージェントのための関所です。エージェントは、あなたについての情報を1つ読むたびに、Hederaであなたに払います。何を渡すかは、あなたのルールが決めます。そして、いつでも締め出せます。これから3つの場面を見せます。共有、本人に聞く、取り消し。

---

## 3 · 0:50–1:35 · Real screen: terminal (left) + dashboard (right), demo.sh step 1 · ~96 words

> Case one: share. /
> This is a real run on Hedera testnet. On the left, an outside agent. On the right, my gate. /
> A Trip Planner asks for my travel taste. /
> The gate answers: 402, payment required. 0.01 HBAR. /
> The agent pays on Hedera by itself, with no human involved, and asks again. /
> The gate checks Hedera's public record: the money came to me, the amount is right, and this payment was never used before. /
> My rule for travel is share. So the gate gives just that one fact: "loves quiet old towns, avoids crowds." Nothing else.

（訳）1つ目、共有。Hedera testnetでの本物の実行です。左が外のエージェント、右が私の関所。旅行プランナーが、私の旅の好みを聞いてきます。関所の答えは「402、支払いが必要です。0.01 HBAR」。エージェントは人の手を借りずに自分でHederaで払い、もう一度聞きます。関所はHederaの公開記録で、お金が私に届いたか、金額が合っているか、同じ支払いの使い回しでないかを確かめます。旅行のルールは「共有」。だから、その1つだけを渡します。「静かな古い町が好き、人混みは苦手」。それ以外は渡しません。

---

## 4 · 1:35–1:55 · HashScan · ~34 words

> Here is that payment on HashScan, Hedera's public explorer. /
> 0.01 HBAR, from the agent to me. /
> The memo on it matches that one request, so the same payment can't be used to read again.

（訳）これが、Hederaの公開エクスプローラーHashScanで見た、その支払いです。エージェントから私へ、0.01 HBAR。付いているメモがあの1回の依頼と一致するので、同じ支払いでもう一度読むことはできません。

---

## 5 · 1:55–2:25 · demo.sh step 2 + dashboard (Deny) · ~58 words

> Case two: ask me. /
> A shop bot asks for my budget. /
> Budget costs more, 0.05 HBAR, and my rule here is "ask me." /
> The bot pays. But paying doesn't decide. I do. /
> The gate holds the answer and asks me, right on my screen. /
> I don't want shop bots to know my budget. Deny. The bot gets nothing.

（訳）2つ目、本人に聞く。買い物ボットが、私の予算を聞いてきます。予算は高めの0.05 HBARで、ルールは「本人に聞く」。ボットは払います。でも、払ったかどうかでは決まりません。決めるのは私です。関所は答えを止めて、画面で私に聞いてきます。予算は買い物ボットに知られたくない。Deny。ボットは何も受け取れません。

---

## 6 · 2:25–2:45 · demo.sh step 3 + dashboard (Revoke) · ~43 words

> Case three: revoke. /
> I change my mind about the Trip Planner. One tap: revoke. /
> It asks again, ready to pay. /
> But the gate stops it right away with 403, before it even shows a price. /
> No amount of money gets past my "no."

（訳）3つ目、取り消し。旅行プランナーへの気が変わりました。ワンタップでrevoke。プランナーは払うつもりで、もう一度聞いてきます。でも関所は、値段を出す前に、403ですぐ止めます。いくら払っても、私の「いいえ」は覆りません。

---

## 7 · 2:45–3:00 · Slide 4 (closing) · ~28 words

> Sekisho. Agents pay every time they read about you, and you can revoke them anytime. /
> You can try it yourself. The link is on the screen. /
> Thank you.

（訳）Sekisho。エージェントはあなたについて読むたびに払い、あなたはいつでも取り消せます。画面のリンクから、実際に試せます。ありがとうございました。

---

## Recording tips

- Quiet room, phone or laptop mic 20–30 cm from your mouth. Voice Memos / QuickTime is fine.
- Leave ~1 second of silence at the start and end of each file. The script trims it.
- If a block runs long, that is OK: `build.sh` stretches the picture to the voice, not the other way.
- Pronunciation: **Sekisho** = "SEH-kee-show", **HBAR** = "H-bar", **HashScan** = "hash-scan".
