#!/usr/bin/env python3
"""Karaoke subtitles, ALWAYS UPPERCASE, smooth + friendly look, burned into the frames.

  python3 tools/subs.py <frames_in> <words.json> <frames_out> [--fps 30] [--hl "#FFD400"] [--y 0.74]

words.json = [{"w": "word", "s": start_sec, "e": end_sec}, ...]  (from timing.py; the VO is the timing authority).
Layout: chunks of <= 5 words / 2 lines (breaks at punctuation), centred at y = 74% of the height (9:16 safe zone).
Karaoke: each word fades smoothly white -> highlight while it is spoken, with a tiny bounce; same layout so nothing reflows.
Smooth look: 3x supersampled text, rounded outline in soft plum (not black), soft blurred shadow, pop-in / fade-out per chunk.
Optional: --pill  adds a soft translucent rounded plate behind the text.
CTA "LIKE DAN FOLLOW NALURAS" is highlighted as a whole. Font: tools/fonts/Poppins-Bold.ttf (OFL).
"""
import sys, os, json, re, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter

a = sys.argv[1:]; pos = [x for x in a if not x.startswith("--")]
opt = lambda k, d: a[a.index(k) + 1] if k in a else d
src, wjson, dst = pos[0], pos[1], pos[2]
FPS = float(opt("--fps", 30)); HL = opt("--hl", "#FFD400"); YF = float(opt("--y", 0.74))
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts", "Poppins-Bold.ttf")
if not os.path.exists(FONT): FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
os.makedirs(dst, exist_ok=True)

words = [dict(w=x["w"].upper().strip(), s=x["s"], e=x["e"]) for x in json.load(open(wjson)) if x["w"].strip()]  # UPPERCASE is mandatory
MAXW, MAXCH = 5, 26
chunks, cur = [], []
def flush():
    global cur
    if cur: chunks.append(cur); cur = []
for w in words:
    cur.append(w)
    if len(cur) >= MAXW or len(" ".join(x["w"] for x in cur)) >= MAXCH or re.search(r"[.!?,;:]$", w["w"]): flush()
flush()
for i, c in enumerate(chunks):  # display window: from first word to just past the last word (or next chunk start)
    c_start = c[0]["s"] - 0.05; nxt = chunks[i + 1][0]["s"] - 0.05 if i + 1 < len(chunks) else 1e9
    c_end = min(c[-1]["e"] + 0.30, nxt); chunks[i] = dict(words=c, a=c_start, b=c_end,
        cta="LIKE DAN FOLLOW NALURAS" in " ".join(x["w"] for x in c).replace("  ", " ") or any(x["w"].startswith("NALURAS") for x in c))

def lines_of(ws):  # split into <= 2 balanced lines
    txt = " ".join(x["w"] for x in ws)
    if len(txt) <= 16 or len(ws) < 3: return [ws]
    best = min(range(1, len(ws)), key=lambda k: abs(len(" ".join(x["w"] for x in ws[:k])) - len(" ".join(x["w"] for x in ws[k:]))))
    return [ws[:best], ws[best:]]

SS = 3                                   # supersampling for smooth edges
OUTL = (58, 28, 66, 255)                 # soft plum outline instead of harsh black
PILL = "--pill" in a
clamp = lambda x, lo=0.0, hi=1.0: max(lo, min(hi, x))
ease_out_back = lambda x: 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2
mix = lambda c1, c2, k: tuple(int(c1[i] + (c2[i] - c1[i]) * k) for i in range(3))
hexrgb = lambda h: tuple(int(h.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))
HLC, WHC = hexrgb(HL), (255, 255, 255)

def caption_layer(ch, t, W, H):
    """RGBA layer (W x H, transparent) with the caption for time t, already animated."""
    size = int(W * 0.082); f = ImageFont.truetype(FONT, size * SS)
    meas = ImageDraw.Draw(Image.new("L", (4, 4)))
    ls = lines_of(ch["words"])
    while max(meas.textlength(" ".join(x["w"] for x in l), font=f) for l in ls) > W * SS * 0.86 and size > 30:
        size -= 4; f = ImageFont.truetype(FONT, size * SS)
    sw = max(3, int(size * SS * 0.075)); lh = int(size * SS * 1.28); sp = meas.textlength(" ", font=f) * 1.35
    bw, bh = W * SS, lh * len(ls) + int(size * SS * 0.9)
    lay = Image.new("RGBA", (bw, bh), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    widths = [sum(meas.textlength(x["w"], font=f) for x in l) + sp * (len(l) - 1) for l in ls]
    if PILL:
        pw = max(widths) + size * SS * 0.9; px0 = (bw - pw) / 2
        d.rounded_rectangle((px0, size * SS * 0.1, px0 + pw, bh - size * SS * 0.1), radius=int(size * SS * 0.55), fill=(40, 20, 52, 120))
    y0 = int(size * SS * 0.45)
    for li, l in enumerate(ls):
        x = (bw - widths[li]) / 2; y = y0 + li * lh
        for wd in l:
            ww = meas.textlength(wd["w"], font=f)
            dur = max(wd["e"] - wd["s"], 0.14); pr = clamp((t - wd["s"] + 0.03) / dur)      # progress through this word
            k = 1.0 if ch["cta"] else pr * pr * (3 - 2 * pr)                              # smoothstep white -> highlight
            bounce = 0.0 if ch["cta"] else 0.045 * (1 - abs(2 * pr - 1)) if 0 < pr < 1 else 0.0
            col = mix(WHC, HLC, k) + (255,)
            wl = Image.new("RGBA", (int(ww + sw * 4), int(lh + sw * 4)), (0, 0, 0, 0)); wd_ = ImageDraw.Draw(wl)
            wd_.text((sw * 2, sw), wd["w"], font=f, fill=col, stroke_width=sw, stroke_fill=OUTL)
            if bounce > 0:
                nw = (int(wl.width * (1 + bounce)), int(wl.height * (1 + bounce))); wl = wl.resize(nw, Image.LANCZOS)
            cx, cy = x + ww / 2, y + lh * 0.45 - bounce * size * SS * 1.6   # small hop up while spoken
            lay.alpha_composite(wl, (int(cx - wl.width / 2), int(cy - wl.height / 2)))
            x += ww + sp
    sh = Image.new("RGBA", lay.size, (0, 0, 0, 0)); sh.putalpha(lay.getchannel("A").point(lambda v: int(v * 0.55)))
    sh = sh.filter(ImageFilter.GaussianBlur(size * SS * 0.07)); sh2 = Image.new("RGBA", lay.size, (30, 12, 40, 0)); sh2.putalpha(sh.getchannel("A"))
    full = Image.new("RGBA", lay.size, (0, 0, 0, 0)); full.alpha_composite(sh2, (0, int(size * SS * 0.07))); full.alpha_composite(lay)
    # chunk animation: pop-in (scale + fade) and fade-out
    ti, to = clamp((t - ch["a"]) / 0.18), clamp((ch["b"] - t) / 0.14)
    sc = 0.88 + 0.12 * ease_out_back(ti); al = ti * to
    out = full.resize((int(bw / SS * sc), int(bh / SS * sc)), Image.LANCZOS)
    out.putalpha(out.getchannel("A").point(lambda v: int(v * al)))
    return out

frames = sorted(glob.glob(os.path.join(src, "f*.jpg")))
for fp in frames:
    n = int(re.search(r"f(\d+)", os.path.basename(fp)).group(1)); t = n / FPS
    im = Image.open(fp).convert("RGBA"); ch = next((c for c in chunks if c["a"] <= t < c["b"]), None)
    if ch:
        W, H = im.size; lay = caption_layer(ch, t, W, H)
        im.alpha_composite(lay, (int((W - lay.width) / 2), int(H * YF - lay.height / 2)))
    im.convert("RGB").save(os.path.join(dst, os.path.basename(fp)), quality=95)
print(f"{len(frames)} frames, {len(chunks)} subtitle chunks -> {dst}")
