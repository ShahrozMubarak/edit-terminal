from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
from functools import lru_cache
import numpy as np, math, subprocess, wave, sys

P = Path(__file__).parent
W, H, FPS = 1280, 720, 24
B = (10, 10, 12)
C = (241, 239, 231)
I = (22, 22, 24)
G = (208, 166, 99)
M = (158, 156, 151)


def typeface(weight, size):
    # Prefer the original Inter Display installation, then the portable Inter kit.
    original = Path("/usr/share/fonts/opentype/inter") / f"InterDisplay-{weight}.otf"
    if original.is_file():
        return ImageFont.truetype(str(original), int(size))
    fallback = Path(__file__).resolve().parents[2] / "public" / "inter"
    number = {"Medium": 500, "SemiBold": 600, "Bold": 700}[weight]
    return ImageFont.truetype(str(fallback / f"Inter_{number}{weight}.ttf"), int(size))


@lru_cache(None)
def f(s, w="SemiBold"):
    return typeface(w, s)


def text(d, x, y, s, z, c=C, w="SemiBold", a=None):
    d.text((x, y), s, font=f(z, w), fill=c, anchor=a)


def track(d, x, y, s, z, c, sp=2):
    for ch in s:
        text(d, x, y, ch, z, c, "Medium")
        x += d.textlength(ch, font=f(z, "Medium")) + sp


def box(d, x, y, w, h, c, r=14, o=None, ow=1):
    d.rounded_rectangle((x, y, x + w, y + h), r, fill=c, outline=o, width=ow)


def e(t):
    return 1 - (1 - max(0, min(1, t))) ** 3


def reveal(d, x, y, s, z, t, delay=0, c=C, w="SemiBold", a=None):
    q = e((t - delay) / 0.65)
    if q > 0:
        text(d, x, y + int(25 * (1 - q)), s, z, c, w, a)


raw = Image.open(P / "logo.jpg").convert("RGB").crop((402, 474, 1149, 994))
ar = np.asarray(raw).astype(float)
al = np.clip((ar.max(2) - 8) / 235, 0, 1)
logo = Image.fromarray(
    np.dstack(
        (
            np.clip(ar / np.maximum(al[..., None], 0.01), 0, 255).astype("uint8"),
            (al * 255).astype("uint8"),
        )
    ),
    "RGBA",
)


def typeface(weight, size):
    # Prefer the original Inter Display installation, then the portable Inter kit.
    original = Path("/usr/share/fonts/opentype/inter") / f"InterDisplay-{weight}.otf"
    if original.is_file():
        return ImageFont.truetype(str(original), int(size))
    fallback = Path(__file__).resolve().parents[2] / "public" / "inter"
    number = {"Medium": 500, "SemiBold": 600, "Bold": 700}[weight]
    return ImageFont.truetype(str(fallback / f"Inter_{number}{weight}.ttf"), int(size))


@lru_cache(None)
def ls(w):
    return logo.resize(
        (w, round(w * logo.height / logo.width)), Image.Resampling.LANCZOS
    )


def mark(im, x, y, w):
    l = ls(w)
    im.paste(l, (int(x), int(y)), l)


def chrome(im, d, n, light):
    c = I if light else C
    if light:
        track(d, 56, 42, "HASH DECODE", 15, c, 2)
    else:
        mark(im, 56, 40, 34)
        track(d, 104, 43, "HASH DECODE", 15, c, 2)
    track(d, 1090, 43, f"0{n} / 08", 13, (120, 118, 110) if light else M, 1)
    d.line(
        (56, 660, 1224, 660), fill=(197, 194, 183) if light else (46, 46, 48), width=1
    )
    track(
        d,
        56,
        675,
        "DESIGN / ENGINEERING / DIGITAL",
        11,
        (115, 112, 104) if light else M,
        1,
    )
    text(
        d,
        1224,
        675,
        "HASHDECODE.COM",
        12,
        (115, 112, 104) if light else M,
        "Medium",
        "ra",
    )


def browser(d, x, y, t):
    w, h = 632, 345
    box(d, x + 10, y + 12, w, h, (4, 4, 5), 23)
    box(d, x, y, w, h, (244, 242, 234), 22)
    box(d, x, y, w, 39, (218, 216, 207), 18)
    d.rectangle((x, y + 20, x + w, y + 39), fill=(218, 216, 207))
    for j in range(3):
        d.ellipse(
            (x + 18 + j * 14, y + 15, x + 25 + j * 14, y + 22), fill=(137, 134, 124)
        )
    text(d, x + w / 2, y + 20, "studio / home", 11, (92, 91, 85), "Medium", "mm")
    text(d, x + 25, y + 58, "NORTH.", 18, I, "Bold")
    text(
        d, x + w - 22, y + 62, "COLLECTION     ABOUT     BAG (0)", 10, I, "Medium", "ra"
    )
    text(d, x + 25, y + 106, "Made to", 43, I)
    text(d, x + 25, y + 153, "move.", 58, I)
    text(d, x + 27, y + 224, "Everyday essentials.", 13, (85, 83, 76), "Medium")
    box(d, x + 25, y + 254, 137, 34, I, 17)
    text(d, x + 94, y + 271, "Explore collection", 10, C, "Medium", "mm")
    ax = x + 325
    ay = y + 85
    aw = 280
    ah = 239
    box(d, ax, ay, aw, ah, (186, 184, 164), 15)
    cx = ax + aw * 0.53
    cy = ay + ah * 0.53 + math.sin(t * 0.7) * 6
    for j in range(23):
        q = j / 22
        rw = aw * (0.79 - 0.44 * q)
        rh = ah * (0.7 - 0.39 * q)
        yy = cy - 33 * q
        col = tuple(int(a + (b - a) * q) for a, b in zip((54, 59, 44), (218, 213, 184)))
        d.ellipse((cx - rw / 2, yy - rh / 2, cx + rw / 2, yy + rh / 2), fill=col)
    text(d, ax + 13, ay + ah - 22, "01 / FORM IN MOTION", 10, I, "Medium")


def dash(d, x, y, t):
    w, h = 650, 363
    box(d, x, y, w, h, (246, 245, 239), 22)
    box(d, x, y, 140, h, (225, 222, 212), 20)
    d.rectangle((x + 110, y, x + 140, y + h), fill=(225, 222, 212))
    text(d, x + 20, y + 24, "GYM / OS", 15, I, "Bold")
    for j, s in enumerate(
        ["Overview", "Members", "Payments", "Attendance", "Settings"]
    ):
        yy = y + 79 + j * 42
        if j == 0:
            box(d, x + 10, yy - 8, 120, 32, (205, 201, 188), 8)
        text(d, x + 20, yy, s, 13, I, "Medium")
    xx = x + 160
    text(d, xx, y + 23, "Business overview", 25, I)
    text(d, xx, y + 55, "Your operations, in one place.", 12, (93, 91, 85), "Medium")
    for j, (s, v) in enumerate(
        [("Members", "248"), ("Active plans", "186"), ("Collections", "84%")]
    ):
        bx = xx + j * 156
        box(d, bx, y + 90, 148, 76, (255, 255, 251), 10)
        text(d, bx + 12, y + 100, s, 12, (95, 93, 85), "Medium")
        text(d, bx + 12, y + 123, v, 26, I)
    by = y + 180
    box(d, xx, by, 460, 162, (255, 255, 251), 11)
    text(d, xx + 14, by + 12, "Membership activity", 14, I)
    for j in range(4):
        d.line(
            (xx + 20, by + 44 + j * 23, xx + 439, by + 44 + j * 23),
            fill=(232, 230, 224),
        )
    for j, v in enumerate(
        [0.22, 0.38, 0.29, 0.53, 0.48, 0.66, 0.61, 0.82, 0.75, 0.94, 0.88, 0.98]
    ):
        ht = max(2, 100 * v * e(t / 1.4))
        box(d, xx + 25 + j * 34, by + 147 - ht, 23, ht, (71, 80, 64), 3)


def phone(d, x, y):
    w, h = 222, 475
    box(d, x, y, w, h, (34, 34, 35), 32, (98, 96, 90), 2)
    box(d, x + 7, y + 7, w - 14, h - 14, (245, 243, 235), 26)
    box(d, x + w / 2 - 25, y + 13, 50, 8, I, 4)
    xx = x + 20
    yy = y + 48
    text(d, xx, yy, "MONDAY / 09", 10, (92, 90, 84), "Medium")
    text(d, xx, yy + 22, "Your day.", 27, I)
    box(d, xx, yy + 69, w - 40, 90, (44, 51, 41), 14)
    text(d, xx + 12, yy + 82, "MEMBERSHIP", 10, (211, 213, 196), "Medium")
    text(d, xx + 12, yy + 107, "Active", 26, C)
    text(d, xx, yy + 181, "Quick actions", 14, I)
    for j, s in enumerate(["Check in", "View plan", "Payments"]):
        yy2 = yy + 207 + j * 40
        box(d, xx, yy2, w - 40, 34, (225, 223, 214), 8)
        text(d, xx + 10, yy2 + 9, s, 12, I, "Medium")
        text(d, x + w - 30, yy2 + 8, ">", 13, I, "Medium", "ra")
    box(d, x + 65, y + h - 30, 92, 4, I, 2)


S = [0, 6, 13, 21, 29, 37, 45, 52, 60]


def frame(T):
    n = min(7, int(np.searchsorted(S, T, side="right") - 1))
    t = T - S[n]
    dur = S[n + 1] - S[n]
    light = n in (1, 4, 6)
    im = Image.new("RGB", (W, H), C if light else B)
    d = ImageDraw.Draw(im)
    if n < 7:
        chrome(im, d, n + 1, light)
    if n == 0:
        if t < 3.1:
            reveal(d, 64, 157, "Your business", 110, t)
            reveal(d, 64, 276, "deserves better.", 110, t, 0.18)
            box(d, 68, 442, 335 * e(t / 0.9), 5, G, 2)
        else:
            reveal(d, 64, 153, "Built for", 117, t, 3.1)
            reveal(d, 64, 273, "what's next.", 117, t, 3.24, G)
            track(d, 70, 476, "A DIGITAL STUDIO FOR AMBITIOUS BUSINESSES", 16, M, 2)
        x = 1090 - 35 * math.sin(t * 0.7)
        d.polygon([(x, 455), (x + 78, 455), (x + 23, 515), (x - 55, 515)], fill=G)
    elif n == 1:
        reveal(d, 64, 157, "Not just", 100, t, 0, I)
        reveal(d, 64, 263, "a website.", 100, t, 0.15, I)
        reveal(d, 67, 430, "A better way to do business.", 30, t, 0.45, I, "Medium")
        for j in range(3):
            sz = 235 - j * 30
            x = 910 - sz / 2 + j * 24 * e(t)
            y = 320 - sz / 2 - j * 24 * e(t)
            box(
                d, x, y, sz, sz, None, 23, (102, 98, 86) if j < 2 else (178, 133, 63), 3
            )
    elif n == 2:
        for j, s in enumerate(["Websites", "that make", "an impact."]):
            reveal(d, 64, 160 + j * 77, s, 72, t, j * 0.13, G if j == 2 else C)
        reveal(d, 67, 426, "Designed to be remembered.", 22, t, 0.5, M, "Medium")
        x = 570 + int(80 * (1 - e(t / 1.1)))
        browser(d, x, 166, t)
        track(d, x, 540, "01 / WEB EXPERIENCE", 12, M, 2)
    elif n == 3:
        for j, s in enumerate(["Software", "that works", "for you."]):
            reveal(d, 64, 160 + j * 77, s, 72, t, j * 0.13, G if j == 2 else C)
        reveal(d, 67, 426, "Less admin. More control.", 22, t, 0.5, M, "Medium")
        x = 560 + int(80 * (1 - e(t / 1.1)))
        dash(d, x, 153, t)
        track(d, x, 542, "02 / BUSINESS SYSTEMS", 12, M, 2)
    elif n == 4:
        for j, s in enumerate(["Experiences", "that go", "everywhere."]):
            reveal(d, 64, 155 + j * 88, s, 81, t, j * 0.13, I)
        reveal(d, 68, 463, "Mobile-first. Naturally.", 22, t, 0.5, I, "Medium")
        x = 820 + int(40 * (1 - e(t / 1.1)))
        phone(d, x, 115 + int(5 * math.sin(t * 0.8)))
        box(d, 1058, 247, 150, 178, (222, 219, 208), 18)
        text(d, 1073, 266, "CHECK-IN", 12, I)
        d.ellipse((1108, 296, 1161, 349), fill=(51, 65, 48))
        d.line((1120, 323, 1131, 334, 1149, 310), fill=C, width=4)
        text(d, 1134, 369, "Ready.", 20, I, "SemiBold", "ma")
        track(d, 820, 610, "03 / MOBILE EXPERIENCES", 11, (104, 101, 94), 1)
    elif n == 5:
        for j, s in enumerate(["Make the", "complex", "simple."]):
            reveal(d, 64, 145 + j * 83, s, 78, t, j * 0.13, G if j == 2 else C)
        reveal(
            d, 68, 429, "Connected systems. Less manual work.", 21, t, 0.5, M, "Medium"
        )
        for j, s in enumerate(["New request", "Smart workflow", "Action complete"]):
            q = e((t - j * 0.3) / 0.75)
            x = 690 + int(50 * (1 - q))
            y = 175 + j * 116
            if j:
                d.line((922, y - 30, 922, y - 7), fill=G, width=2)
            box(d, x, y, 464, 86, (22, 22, 24), 15, (65, 64, 61))
            text(d, x + 22, y + 17, f"0{j+1}", 14, G, "Medium")
            text(d, x + 60, y + 30, s, 24, C)
            d.ellipse(
                (x + 418, y + 29, x + 433, y + 44),
                fill=G if t > j * 0.3 + 0.6 else (65, 64, 61),
            )
        track(d, 690, 542, "04 / AUTOMATION", 12, M, 2)
    elif n == 6:
        reveal(d, 64, 139, "From idea", 90, t, 0, I)
        reveal(d, 64, 236, "to execution.", 90, t, 0.15, I)
        for j, s in enumerate(["Discover", "Design", "Develop", "Deliver"]):
            x = 64 + j * 296
            q = e((t - 0.25 - j * 0.18) / 0.65)
            d.line((x, 443, x + 270 * q, 443), fill=(172, 132, 72), width=3)
            reveal(
                d, x, 463, f"0{j+1}", 15, t, 0.35 + j * 0.18, (105, 102, 94), "Medium"
            )
            reveal(d, x, 495, s, 32, t, 0.4 + j * 0.18, I)
    else:
        mark(im, 551, 130 + 15 * (1 - e(t / 0.8)), 178)
        reveal(d, 640, 285, "HASH DECODE", 74, t, 0.15, C, "SemiBold", "ma")
        reveal(d, 640, 387, "Let's build what's next.", 40, t, 0.35, G, "Medium", "ma")
        if t > 0.65:
            box(d, 493, 477, 294, 58, C, 29)
            text(d, 640, 506, "hashdecode.com", 23, I, "SemiBold", "mm")
        track(d, 474, 625, "DESIGN / ENGINEERING / DIGITAL", 12, M, 2)
    fade = min(1, t / 0.19 if n else 1, (dur - t) / 0.19 if n < 7 else 1)
    return (
        Image.blend(Image.new("RGB", (W, H), B), im, max(0, fade)) if fade < 1 else im
    )


def score(path):
    sr = 44100
    N = 60 * sr
    out = np.zeros(N)
    chords = [
        (55, 82.41, 110, 130.81),
        (48.99, 73.42, 98, 123.47),
        (41.20, 61.74, 82.41, 103.83),
        (48.99, 73.42, 98, 116.54),
    ]
    for j in range(8):
        i = int(j * 7.5 * sr)
        k = min(N, i + 9 * sr)
        z = np.arange(k - i) / sr
        env = np.minimum(1, z / 1.7) * np.minimum(1, np.maximum(0, (9 - z) / 1.8))
        out[i:k] += env * sum(
            0.028 * np.sin(2 * np.pi * p * z + 0.17 * np.sin(2 * np.pi * 0.13 * z + j))
            + 0.008 * np.sin(4 * np.pi * p * z)
            for p in chords[j % 4]
        )
    for st in np.arange(0.5, 60, 0.75):
        i = int(st * sr)
        k = min(N, i + int(0.35 * sr))
        z = np.arange(k - i) / sr
        out[i:k] += (
            0.13
            * np.sin(2 * np.pi * (52 * z + 9 * (1 - np.exp(-z * 13)) / 13))
            * np.exp(-z * 12)
            * (1 - np.exp(-z * 110))
        )
    for st in [0, 3.1, 6, 13, 21, 29, 37, 45, 52]:
        i = int(st * sr)
        k = min(N, i + int(1.4 * sr))
        z = np.arange(k - i) / sr
        out[i:k] += (
            (
                0.17 * np.sin(2 * np.pi * (44 * z + 20 * (1 - np.exp(-z * 9)) / 9))
                + 0.025 * np.sin(2 * np.pi * 440 * z)
            )
            * np.exp(-z * 5)
            * (1 - np.exp(-z * 80))
        )
    t = np.arange(N) / sr
    out *= np.minimum(1, t / 0.4) * np.minimum(1, (60 - t) / 2.2)
    right = 0.88 * out + 0.12 * np.concatenate((np.zeros(640), out[:-640]))
    pcm = (np.clip(np.stack((out, right), 1), -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def main():
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else P / "hashdecode_ad.mp4"
    wav = P / "score.wav"
    score(wav)
    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{W}x{H}",
        "-r",
        str(FPS),
        "-i",
        "-",
        "-i",
        str(wav),
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "18",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-movflags",
        "+faststart",
        "-t",
        "60",
        str(out),
    ]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for j in range(60 * FPS):
        p.stdin.write(frame(j / FPS).tobytes())
    p.stdin.close()
    assert p.wait() == 0
    wav.unlink()
    frame(56).save(out.with_suffix(".png"))


if __name__ == "__main__":
    main()
