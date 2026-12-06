# Builds video/canva/sekisho-slides.pptx for import into Canva.
# Layout follows the team's earlier ETHGlobal decks (Yohaku, tomoshibi): one solid colour,
# big bold rounded type, key words on a colour pill, a speech bubble, a kanji slide, a team slide.
# Colours are Sekisho's own (black lacquer, gold, vermilion) so the Grok art sits on its black.
# usage: python3 video/canva/make_pptx.py <path to design/brand/cover.jpg>
import sys
from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "docs/assets"
CLEAN = Path(__file__).with_name("art")  # copies with their near-black backgrounds set to pure black
ART = CLEAN
LOGO = CLEAN / "logo-tight.png"
COVER = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "design/brand/cover.jpg"
OUT = Path(__file__).with_name("sekisho-slides.pptx")

FONT = "M PLUS Rounded 1c"
BG, INK, MUTED = "000000", "EFE6D2", "A8997A"
GOLD, GOLD2, SHU, DARK = "D8B25A", "F1D48A", "D2492F", "2A1D10"
rgb = RGBColor.from_string

from PIL import Image

def clean(src, dst):
    """Crush near-black to pure black so the image edge disappears on a black slide."""
    lut = [0 if v < 22 else round((v - 22) * 255 / 233) for v in range(256)]
    Image.open(src).convert("RGB").point(lut * 3).save(dst)

CLEAN.mkdir(exist_ok=True)
for f in SRC.glob("*.jpg"):
    clean(f, CLEAN / f.name)
clean(ROOT / "design/brand/logo-tight.jpg", LOGO)

prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
BLANK = prs.slide_layouts[6]


def slide(bg=BG):
    s = prs.slides.add_slide(BLANK)
    f = s.background.fill
    f.solid()
    f.fore_color.rgb = rgb(bg)
    return s


def text(s, x, y, w, h, runs, size=40, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, bold=True):
    """runs: list of lines; each line is a list of (text, colour) or a plain string."""
    tb = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    for m in ("margin_left", "margin_right", "margin_top", "margin_bottom"):
        setattr(tf, m, 0)
    for i, line in enumerate(runs):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        for t, c in ([(line, INK)] if isinstance(line, str) else line):
            r = p.add_run()
            r.text = t
            r.font.name, r.font.size, r.font.bold = FONT, Pt(size), bold
            r.font.color.rgb = rgb(c)
    return tb


def pill(s, x, y, label, size, fill=GOLD2, color="000000", pad=0.28, shape=MSO_SHAPE.ROUNDED_RECTANGLE):
    """A rounded colour block with text, sized from the label (about 0.6 em per character)."""
    w = max(len(label) * size * 0.56 / 72 + pad * 2, size * 4.6 / 72)
    h = size * 1.55 / 72
    sh = s.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    sh.fill.solid()
    sh.fill.fore_color.rgb = rgb(fill)
    sh.line.fill.background()
    sh.shadow.inherit = False
    tf = sh.text_frame
    tf.margin_left = tf.margin_right = Inches(pad)
    tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = label
    r.font.name, r.font.size, r.font.bold = FONT, Pt(size), True
    r.font.color.rgb = rgb(color)
    return sh


def bubble(s, x, y, label, size=20, fill=SHU, color=INK):
    b = pill(s, x, y, label, size, fill, color, pad=0.22, shape=MSO_SHAPE.ROUNDED_RECTANGULAR_CALLOUT)
    b.adjustments[0], b.adjustments[1] = -0.3, 0.85  # tail down-left
    return b


def img(s, path, x, y, w):
    return s.shapes.add_picture(str(path), Inches(x), Inches(y), width=Inches(w))


def mark(s, x=11.35, y=0.35):
    """Small logo + wordmark, top right, as in the earlier decks."""
    img(s, LOGO, x, y, 0.5)
    text(s, x + 0.55, y + 0.07, 1.6, 0.4, [[("sekisho", GOLD2)]], size=18)


def notes(s, en, ja):
    """Speaker notes = what to read on this page. Canva shows them as the page's notes (メモ)."""
    s.notes_slide.notes_text_frame.text = en.strip() + "\n\n――\n" + ja.strip()


def video_page(s, label):
    """Black page where a screen recording goes; in Canva the clip is dropped in to fill it."""
    text(s, 0, 3.3, 13.333, 0.9, [[("▶  " + label, "333333")]], size=28, align=PP_ALIGN.CENTER, bold=False)


# 1 · opening clip (Grok)
s = slide()
video_page(s, "VIDEO · 01-opening.mp4")
notes(s, "(No voice. Opening clip, about 6 seconds.)", "（話さない。冒頭の動画・約6秒）")

# 2 · title — cover art full bleed, like the photo on the tomoshibi title
s = slide()
img(s, COVER, 0, 0, 13.333)
img(s, LOGO, 0.6, 0.45, 0.6)
text(s, 1.28, 0.56, 3, 0.5, [[("sekisho", GOLD2)]], size=22)
text(s, 0.6, 1.35, 8, 1.6, [[("Sekisho ⛩️", GOLD2)]], size=96)
text(s, 0.62, 2.95, 9, 0.7, [[("a toll gate ", GOLD), ("for your AI self", INK)]], size=32)
text(s, 0.62, 6.55, 9, 0.6, [[("nana & kou", INK), ("   / ETHGlobal Agentic Markets 2026", MUTED)]], size=24)
notes(s, "Hi, we're nana and kou. This is Sekisho — a toll gate for your AI self.",
      "こんにちは、nanaとkouです。Sekisho、あなたのAIの分身のための関所です。")

# 3 · the question
s = slide()
mark(s)
text(s, 0.8, 1.7, 7, 1.3, ["Your AI"], size=84)
pill(s, 0.8, 3.05, "knows you.", 84)
text(s, 0.85, 5.0, 7, 0.8, [[("Who else gets to read it?", MUTED)]], size=34)
img(s, ART / "you-misu.jpg", 8.2, 1.3, 4.7)
notes(s, """Your AI companion knows you.
Every day you talk with it, and it learns your tastes — where you like to travel, how much you can spend.
For any other agent, that is the most valuable data there is.""",
      """あなたのAIの相棒は、あなたを知っている。
毎日話すうちに、旅の好みや使えるお金を覚えていく。
よそのエージェントにとって、これ以上ほしい情報はない。""")

# 4 · today
s = slide()
mark(s)
text(s, 0.8, 0.9, 8, 1, [[("Other agents ", INK), ("want it.", GOLD2)]], size=54)
for i, (a, k, b) in enumerate([("You can't ", "see", " who read it"),
                               ("You don't get ", "paid", ""),
                               ("You can't ", "take it back", "")]):
    text(s, 0.8, 2.5 + i * 1.05, 8.2, 0.9, [[("✕  ", SHU), (a, INK), (k, GOLD2), (b, INK)]], size=40)
img(s, ART / "agent-courier.jpg", 9.15, 2.55, 2.1)
img(s, ART / "agent-merchant.jpg", 11.0, 2.55, 2.1)
bubble(s, 9.75, 1.75, "What's their budget?")
text(s, 0.85, 6.1, 9, 0.6, [[("Today it leaks silently — no receipt, no undo.", MUTED)]], size=24)
notes(s, """But today, you can't see who reads it.
You don't get paid.
And you can't take it back.""",
      """でも今は、誰が読んだのか見えない。
お金にもならない。
そして、取り消せない。""")

# 5 · the word, on vermilion (as 余白 / 灯火 had their own colour)
s = slide(SHU)
text(s, 0, 1.15, 13.333, 2.6, [[("関所", "FFF6E6")]], size=170, align=PP_ALIGN.CENTER)
text(s, 0, 3.95, 13.333, 0.9, [[("sekisho", "000000")]], size=48, align=PP_ALIGN.CENTER)
text(s, 0, 4.95, 13.333, 0.6, [[("an Edo-era checkpoint on the road", "FFF6E6")]], size=26, align=PP_ALIGN.CENTER)
bubble(s, 8.0, 3.55, "stop · pay · or turn back", 22, fill="000000", color=GOLD2)
notes(s, """So we built Sekisho.
A sekisho was a checkpoint in old Japan: every traveler stopped, paid, or was turned away.""",
      """だから、関所を作った。
江戸時代の関所では、旅人はみな止まり、払い、あるいは追い返された。""")

# 6 · what Sekisho does
s = slide()
mark(s)
text(s, 0.8, 0.95, 8.4, 1, ["Get paid when AI agents"], size=50)
pill(s, 0.8, 1.9, "read about you.", 50)
cols = [("Pay per read", "0.01 HBAR on Hedera,\nverified every time"),
        ("Your rule", "share · ask me · refuse,\nper topic"),
        ("Revoke", "one tap,\nanytime")]
for i, (h, b) in enumerate(cols):
    x = 0.8 + i * 2.75
    pill(s, x, 3.75, h, 22, fill=DARK, color=GOLD2, pad=0.18)
    text(s, x + 0.05, 4.55, 2.5, 1.2, [[(line, MUTED)] for line in b.split("\n")], size=20, bold=False)
img(s, ART / "gate.jpg", 9.3, 1.5, 3.8)
notes(s, """Sekisho is that checkpoint, for AI agents.
They pay per read on Hedera. Your rule decides. And you can revoke them anytime.""",
      """Sekishoは、AIエージェントのための関所。
読むたびにHederaで払い、渡すかどうかはあなたのルールが決め、いつでも取り消せる。""")

# 7 · real screen 1: share
s = slide()
video_page(s, "VIDEO · gate-1 (share)")
notes(s, """This is a live run on Hedera testnet. On the left, an outside agent. On the right, my gate.
A Trip Planner asks about my travel taste.
The gate answers 402 — Payment Required — with a price, 0.01 HBAR, and a one-time memo.
The agent pays on Hedera by itself — no human in the loop — and asks again with the transaction ID.
Now the gate checks the payment on the Mirror Node: payee, amount, memo, and that it was never used before.
My rule for travel is share. So the gate opens just that one field: "loves quiet old towns … avoids crowds." Nothing else.""",
      """Hedera testnetでの実演です。左が外のエージェント、右が私の関所。
旅行プランナーが、私の旅の好みを聞いてくる。
関所は「402 支払いが必要」と返し、値段0.01 HBARと一回限りのメモを伝える。
エージェントは人の手を借りずにHederaで払い、取引IDを付けてもう一度聞く。
関所はMirror Nodeで、宛先・金額・メモ・使い回しでないかを確かめる。
旅行のルールはshareなので、その1項目だけを開ける。「静かな古い町が好き、人混みは苦手」。それ以外は開けない。""")

# 8 · HashScan
s = slide()
video_page(s, "VIDEO · hashscan")
notes(s, """And here is that payment on HashScan.
0.01 HBAR, from the agent to me.
The memo ties it to that one quote, so this receipt can't be reused for another read.""",
      """これがHashScan上の、その支払い。
エージェントから私へ0.01 HBAR。
メモがあの見積もりに結び付いているので、この受領書を別の読み取りに使い回すことはできない。""")

# 9 · real screen 2: ask me -> Deny
s = slide()
video_page(s, "VIDEO · gate-2 (ask me → Deny)")
notes(s, """Now a shop bot asks about my budget.
Budget costs more — 0.05 HBAR — and my rule here is "ask me."
The bot pays, but money doesn't decide. I do.
The gate holds the answer and asks me, right here on my screen.
I don't want shop bots to know my budget. Deny. The bot gets nothing.""",
      """次は、買い物ボットが私の予算を聞いてくる。
予算は0.05 HBARと高めで、ルールは「本人に聞く」。
ボットは払う。でも決めるのはお金ではなく、私。
関所は答えを止めて、画面で私に聞いてくる。
予算は買い物ボットに知られたくない。Deny。ボットは何も得られない。""")

# 10 · real screen 3: revoke -> 403
s = slide()
video_page(s, "VIDEO · gate-3 (revoke → 403)")
notes(s, """Last, I change my mind about the Trip Planner. One tap: revoke.
It asks again, ready to pay.
But the gate stops it with 403 — before any price is quoted.
No one can pay past a 'no.'""",
      """最後に、旅行プランナーへの気が変わった。ワンタップでrevoke。
もう一度、払うつもりで聞いてくる。
でも関所は、値段を出す前に403で止める。
「いいえ」は、お金では覆せない。""")

# 11 · team (photos: drop your own into the frames in Canva)
s = slide()
mark(s)
text(s, 0.8, 0.6, 4, 1, ["Team"], size=54)
text(s, 0, 1.55, 13.333, 0.8, [[("we are ", INK), ("uni**", GOLD2), ("(ウニ)", INK)]], size=40, align=PP_ALIGN.CENTER)
for x, name in ((3.75, "nana"), (6.85, "kou")):
    ph = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(2.65), Inches(2.75), Inches(2.75))
    ph.fill.solid()
    ph.fill.fore_color.rgb = rgb(DARK)
    ph.line.fill.background()
    ph.shadow.inherit = False
    text(s, x, 3.75, 2.75, 0.5, [[("photo", MUTED)]], size=20, align=PP_ALIGN.CENTER, bold=False)
    text(s, x, 5.6, 2.75, 0.9, [[(name, INK)]], size=48, align=PP_ALIGN.CENTER)
notes(s, "We're team uni — nana and kou. We built Sekisho from scratch at this event.",
      "私たちはチームuni、nanaとkouです。Sekishoはこのイベント中にゼロから作りました。")

# 12 · closing, like "AI works. You breathe."
s = slide()
img(s, LOGO, 5.47, 0.75, 2.4)
text(s, 0, 3.35, 13.333, 1.9, [[("Pay per read.", GOLD2)], [("Revoke anytime.", INK)]], size=60, align=PP_ALIGN.CENTER)
text(s, 0, 5.45, 13.333, 0.5,
     [[("Not yet: ", INK), ("agent identity is self-declared.   ", MUTED), ("Next: ", INK), ("find the gate through ENS.", MUTED)]],
     size=20, align=PP_ALIGN.CENTER, bold=False)
text(s, 0, 6.3, 13.333, 0.8,
     [[("github.com/kou-uni/ethglobal-online202612", GOLD)], [("kou-uni.github.io/ethglobal-online202612", GOLD)]],
     size=16, align=PP_ALIGN.CENTER, bold=False)
notes(s, """Sekisho. Agents pay every time they read about you, and you can revoke them anytime.
Not built yet: agent identity is still self-declared. Next: finding the gate through ENS.
Thank you.""",
      """Sekisho。エージェントはあなたについて読むたびに払い、あなたはいつでも取り消せる。
まだできていないこと：エージェントの身元はまだ自己申告。次は、ENSで関所を見つけられるようにする。
ありがとうございました。""")

prs.save(OUT)
print("wrote", OUT, len(prs.slides), "pages")
