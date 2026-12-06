# Demo video kit

Everything to finish the ~3:00 demo video (#2, #8). Story and timing follow `docs/VIDEO.md`.

| file | what |
|---|---|
| `SCRIPT.md` | English narration, 7 blocks, with Japanese gloss and timing |
| `slides/slides.html` → `slides/*.png` | slides 1–4 (+ placeholder cards for the real-screen takes) |
| `clips/lp.webm` | explainer animation, one loop (recorded from `docs/index.html`) |
| `clips/hashscan.webm` | the real paid read on HashScan |
| `clips/gate-{1,2,3}.mov` | **still needed** — real-screen takes on kou's Mac (see below) |
| `voice/0{1..7}.m4a` | **still needed** — minta's voice, one file per block of `SCRIPT.md` |
| `build.sh` | puts it all together → `build/sekisho-demo.mp4` |

## Finish it

1. kou records the three real-screen takes → `video/clips/gate-1.mov`, `gate-2.mov`, `gate-3.mov`
2. minta records the seven voice blocks → `video/voice/01.m4a` … `07.m4a`
3. `./video/build.sh` (needs ffmpeg). Missing takes show a placeholder card; missing voice is silent.
   Each block stretches to fit its voice, so the total moves a little — keep it under 4:00.

Re-render slides or web clips (needs Playwright):

```sh
NODE_PATH=<dir with playwright> node video/render-slides.cjs
NODE_PATH=<dir with playwright> node video/record-web.cjs        # lp + hashscan
```

## Request for kou: three real-screen takes

Screen recording (QuickTime / ⌘⇧5), 1920×1080 or larger, terminal font ~20 pt.
Terminal on the left, dashboard `http://127.0.0.1:8811` on the right. **No voice needed** — minta narrates over it.
Before each session: `curl -XPOST localhost:8811/api/reset`, and check the agent has HBAR.
Real Hedera testnet (not `MOCK_PAY`). Trim dead time at the start and end.

| file | target | what to show |
|---|---|---|
| `gate-1.mov` | ~45 s | `./scripts/demo.sh` step 1: Trip Planner asks travel → 402 → pays → "At the gate now" walks ASK → 402 QUOTE → PAY ON HEDERA → VERIFY → RULE → shared answer. Hold 2–3 s on the answer and the receipt row |
| `gate-2.mov` | ~30 s | step 2: Shop Bot asks budget → pays 0.05 → "ask me" → tap **Deny** on the dashboard → terminal shows declined |
| `gate-3.mov` | ~20 s | tap **Revoke** on Trip Planner → step 3: it asks again → 403 revoked, no payment |

If a take is longer than the voice, the voice ends early and the picture keeps playing; if shorter, its last frame holds.
