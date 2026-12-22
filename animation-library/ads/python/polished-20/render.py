import os, math, subprocess, wave, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import cv2
from scipy.io import wavfile
from scipy.signal import resample_poly
from pathlib import Path

BASE = Path(__file__).resolve().parent
OUT = BASE.parent
W, H, FPS = 960, 540, 24
INK = (18, 20, 23)
PAPER = (244, 242, 236)
GOLD = (203, 164, 98)
WHITE = (251, 250, 246)
DIM = (117, 119, 124)


def typeface(weight, size):
    # Prefer the original Inter Display installation, then the portable Inter kit.
    original = Path("/usr/share/fonts/opentype/inter") / f"InterDisplay-{weight}.otf"
    if original.is_file():
        return ImageFont.truetype(str(original), int(size))
    fallback = Path(__file__).resolve().parents[2] / "public" / "inter"
    number = {"Medium": 500, "SemiBold": 600, "Bold": 700}[weight]
    return ImageFont.truetype(str(fallback / f"Inter_{number}{weight}.ttf"), int(size))


fonts = {}


def font(n, w="SemiBold"):
    k = (int(n), w)
    if k not in fonts:
        fonts[k] = typeface(w, n)
    return fonts[k]


def ease(x):
    x = max(0, min(1, x))
    return 1 - (1 - x) ** 3


def smooth(x):
    x = max(0, min(1, x))
    return x * x * (3 - 2 * x)


def txt(d, xy, s, n=44, c=INK, w="SemiBold", anchor="la"):
    d.text(xy, s, font=font(n, w), fill=c, anchor=anchor)


def rr(d, box, r, fill, outline=None, width=1):
    d.rounded_rectangle(
        tuple(map(int, box)), r, fill=fill, outline=outline, width=width
    )


def line(d, points, fill, width=1):
    d.line([(int(x), int(y)) for x, y in points], fill=fill, width=width, joint="curve")


def arr(d, x, y, c):
    line(d, [(x, y), (x + 15, y - 15)], c, 2)
    line(d, [(x + 5, y - 15), (x + 15, y - 15), (x + 15, y - 5)], c, 2)


logo0 = Image.open(BASE / "logo.jpg").convert("RGB")
a = np.asarray(logo0)
mask = np.max(a, axis=2) > 90
ys, xs = np.where(mask)
crop = logo0.crop((xs.min() - 5, ys.min() - 5, xs.max() + 6, ys.max() + 6))
ar = np.asarray(crop).astype(float)
alpha = np.clip((np.max(ar, axis=2) - 10) / 100, 0, 1)
logo = Image.fromarray(
    np.dstack((ar.astype("uint8"), (alpha * 255).astype("uint8"))), "RGBA"
)


def putlogo(im, x, y, w):
    h = round(w * logo.height / logo.width)
    z = logo.resize((int(w), h), Image.Resampling.LANCZOS)
    im.paste(z, (int(x - w / 2), int(y - h / 2)), z)


def bg(dark):
    return Image.new("RGB", (W, H), (15, 17, 20) if dark else PAPER)


def meta(d, tag, n, dark=False):
    c = (182, 181, 174) if dark else (100, 101, 102)
    txt(d, (34, 29), "HASH DECODE", 13, c, "Bold")
    txt(d, (W - 34, 29), f"{tag}  /  {n:02d}", 12, c, "Medium", "ra")


def headline(im, words, p, dark=False, sub=None, small=False):
    d = ImageDraw.Draw(im)
    col = WHITE if dark else INK
    for i, s in enumerate(words):
        a = ease((p - i * 0.13) / 0.32)
        y = H / 2 - (len(words) - 1) * 49 + i * 98 + 38 * (1 - a)
        color = tuple(
            int(v + (q - v) * (1 - a))
            for v, q in zip(col, (15, 17, 20) if dark else PAPER)
        )
        txt(d, (W / 2, y), s, 78 if not small else 60, color, "Bold", "mm")
    if sub:
        txt(d, (W / 2, H - 68), sub, 18, GOLD if dark else (92, 86, 74), "Medium", "mm")


def proj(points, rx, ry, rz, scale, center):
    x, y, z = np.array(points).T
    co, si = np.cos, np.sin
    y, z = y * co(rx) - z * si(rx), y * si(rx) + z * co(rx)
    x, z = x * co(ry) + z * si(ry), -x * si(ry) + z * co(ry)
    x, y = x * co(rz) - y * si(rz), x * si(rz) + y * co(rz)
    fac = scale / (1 + z / 850)
    return np.c_[x * fac + center[0], y * fac + center[1]], z


def warp(im, tex, cx, cy, sc, rx, ry, rz=0):
    tw, th = tex.size
    coords = [
        [-tw / 2, -th / 2, 0],
        [tw / 2, -th / 2, 0],
        [tw / 2, th / 2, 0],
        [-tw / 2, th / 2, 0],
    ]
    p, _ = proj(coords, rx, ry, rz, sc, (cx, cy))
    src = np.float32([[0, 0], [tw - 1, 0], [tw - 1, th - 1], [0, th - 1]])
    M = cv2.getPerspectiveTransform(src, p.astype("float32"))
    a = np.array(tex.convert("RGBA"))
    w = cv2.warpPerspective(a, M, (W, H), flags=cv2.INTER_LINEAR)
    im.paste(Image.fromarray(w[:, :, :3]), (0, 0), Image.fromarray(w[:, :, 3]))


def browser():
    im = Image.new("RGBA", (680, 400))
    d = ImageDraw.Draw(im)
    rr(d, (0, 0, 679, 399), 18, (255, 255, 252), (181, 178, 166), 2)
    rr(d, (10, 10, 670, 39), 8, (236, 235, 229))
    for i in range(3):
        d.ellipse((23 + i * 13, 21, 30 + i * 13, 28), fill=(150, 148, 140))
    txt(d, (340, 24), "studio / preview", 11, (104, 104, 99), "Medium", "mm")
    txt(d, (32, 60), "forma.", 23, INK, "Bold")
    txt(d, (648, 64), "Explore     About     Contact", 12, INK, "Medium", "ra")
    rr(d, (27, 100, 653, 358), 15, (221, 222, 212))
    txt(d, (48, 127), "Objects for", 49, INK, "Bold")
    txt(d, (48, 178), "everyday life.", 49, INK, "Bold")
    txt(d, (48, 252), "A more considered way to live.", 14, INK, "Medium")
    rr(d, (48, 285, 159, 321), 18, INK)
    txt(d, (103, 303), "Explore  ↗", 12, WHITE, "Medium", "mm")
    # stylized sculptural chair with depth layers
    for i in range(13):
        x = 395 + i * 5
        y = 140 - i * 2
        rr(d, (x, y, x + 128, y + 142), 28, (110 + i * 5, 94 + i * 4, 70 + i * 3))
    rr(d, (459, 120, 587, 265), 27, (183, 155, 108))
    rr(d, (399, 239, 585, 291), 16, (151, 125, 87))
    line(d, [(426, 284), (414, 330)], (92, 73, 48), 8)
    line(d, [(560, 282), (575, 328)], (92, 73, 48), 8)
    txt(
        d,
        (27, 380),
        "01   /   A considered digital experience",
        11,
        (90, 90, 86),
        "Medium",
    )
    return im


def phone():
    im = Image.new("RGBA", (230, 408))
    d = ImageDraw.Draw(im)
    rr(d, (0, 0, 229, 407), 32, (25, 26, 29), (104, 105, 108), 2)
    rr(d, (8, 8, 221, 399), 26, (242, 243, 238))
    rr(d, (83, 15, 147, 28), 7, (25, 26, 29))
    txt(d, (23, 46), "9:41", 11, INK, "Bold")
    txt(d, (23, 76), "Overview", 25, INK, "Bold")
    rr(d, (21, 112, 209, 208), 17, (36, 69, 56))
    txt(d, (36, 127), "This month", 13, (222, 236, 224), "Medium")
    txt(d, (36, 151), "$12,480", 30, WHITE, "Bold")
    txt(d, (36, 183), "+ 18.4%  ↗", 11, (202, 225, 173), "Medium")
    txt(d, (22, 224), "Activity", 19, INK, "Bold")
    for i, (name, amt) in enumerate(
        [("Membership", "+ $84"), ("Online store", "+ $120"), ("Subscription", "+ $49")]
    ):
        y = 257 + i * 37
        rr(d, (22, y, 48, y + 26), 7, (220, 225, 213))
        txt(d, (57, y + 4), name, 12, INK, "Medium")
        txt(d, (207, y + 4), amt, 11, INK, "Medium", "ra")
    rr(d, (83, 385, 147, 389), 2, (90, 90, 86))
    return im


def dash():
    im = Image.new("RGBA", (700, 400))
    d = ImageDraw.Draw(im)
    rr(d, (0, 0, 699, 399), 17, (246, 247, 244), (173, 178, 168), 2)
    rr(d, (12, 12, 144, 388), 12, (26, 42, 36))
    txt(d, (27, 31), "NEXUS", 18, WHITE, "Bold")
    for i, s in enumerate(
        ["Overview", "Customers", "Payments", "Analytics", "Settings"]
    ):
        y = 85 + i * 42
        if i == 0:
            rr(d, (22, y - 6, 134, y + 24), 6, (57, 83, 70))
        txt(d, (34, y), s, 12, WHITE if i == 0 else (169, 192, 176), "Medium")
    txt(d, (168, 24), "Business overview", 26, INK, "Bold")
    txt(d, (675, 31), "Live  ●", 12, (45, 101, 71), "Medium", "ra")
    for i, (a, b) in enumerate(
        [("Revenue", "$48,920"), ("Customers", "1,284"), ("Growth", "+24.8%")]
    ):
        x = 168 + i * 168
        rr(d, (x, 75, x + 156, 153), 10, (255, 255, 252), (223, 227, 218))
        txt(d, (x + 13, 88), a, 12, (86, 93, 86), "Medium")
        txt(d, (x + 13, 111), b, 25, INK, "Bold")
    rr(d, (168, 167, 675, 375), 12, (255, 255, 252), (223, 227, 218))
    txt(d, (184, 182), "Revenue over time", 16, INK, "SemiBold")
    for i in range(4):
        line(d, [(189, 232 + i * 34), (653, 232 + i * 34)], (230, 233, 226))
    vals = [324, 314, 320, 293, 301, 269, 275, 249, 261, 231, 238, 211]
    pts = [(190 + i * 41, v) for i, v in enumerate(vals)]
    d.polygon(pts + [(641, 350), (190, 350)], fill=(218, 234, 219))
    line(d, pts, (52, 117, 75), 4)
    return im


def site_variant(mode):
    im = Image.new("RGBA", (680, 400))
    d = ImageDraw.Draw(im)
    base = (234, 230, 217) if mode == 0 else (25, 31, 34)
    ink = (27, 32, 26) if mode == 0 else WHITE
    rr(d, (0, 0, 679, 399), 18, base, (150, 149, 138), 2)
    rr(d, (9, 9, 671, 38), 7, (211, 209, 197) if mode == 0 else (44, 49, 51))
    for i in range(3):
        d.ellipse((22 + i * 13, 20, 29 + i * 13, 27), fill=(130, 133, 126))
    txt(
        d,
        (340, 24),
        "DESIGN CONCEPT / WEB",
        10,
        (88, 91, 82) if mode == 0 else (177, 183, 177),
        "Medium",
        "mm",
    )
    if mode == 0:
        txt(d, (31, 66), "ZAYTOUN.", 23, ink, "Bold")
        txt(d, (650, 69), "Collection     Our story     Shop", 11, ink, "Medium", "ra")
        rr(d, (26, 103, 654, 352), 11, (188, 185, 163))
        d.rectangle((365, 104, 653, 350), fill=(132, 139, 115))
        for j in range(70):
            y = 105 + j * 3
            d.line(
                (365, y, 653, y),
                fill=(132 + j // 8, 139 + j // 10, 115 + j // 9),
                width=3,
            )
        d.ellipse((393, 133, 624, 342), fill=(124, 130, 106))
        d.polygon(
            [
                (462, 125),
                (480, 118),
                (500, 129),
                (521, 118),
                (542, 126),
                (584, 159),
                (565, 210),
                (548, 197),
                (551, 321),
                (451, 321),
                (454, 197),
                (437, 210),
                (418, 159),
            ],
            fill=(212, 190, 151),
        )
        line(
            d,
            [(480, 118), (485, 146), (500, 153), (515, 146), (521, 118)],
            (177, 154, 113),
            3,
        )
        for x in [462, 476, 524, 538]:
            line(d, [(x, 177), (x - 3, 235), (x + 4, 309)], (196, 173, 136), 2)
        txt(d, (46, 130), "Quiet", 56, ink, "Bold")
        txt(d, (46, 184), "essentials.", 51, ink, "Bold")
        txt(d, (48, 255), "Made for the everyday.", 15, ink, "Medium")
        rr(d, (48, 286, 165, 321), 17, ink)
        txt(d, (106, 303), "Discover", 12, WHITE, "Medium", "mm")
        txt(d, (28, 378), "01 / FASHION & COMMERCE", 10, ink, "Medium")
    else:
        txt(d, (31, 64), "ATELIER / 01", 21, ink, "Bold")
        txt(d, (650, 69), "Work     Studio     Contact", 11, ink, "Medium", "ra")
        rr(d, (26, 100, 654, 352), 11, (50, 59, 61))
        for j in range(80):
            y = 101 + j * 3
            d.line(
                (27, y, 652, y), fill=(51 + j // 3, 61 + j // 4, 63 + j // 5), width=3
            )
        d.polygon(
            [(343, 305), (488, 113), (641, 153), (641, 333)], fill=(198, 193, 174)
        )
        d.polygon([(488, 113), (488, 328), (343, 305)], fill=(153, 148, 132))
        d.polygon([(490, 144), (623, 177), (623, 304), (490, 278)], fill=(49, 58, 60))
        for k in range(5):
            x = 492 + k * 26
            line(d, [(x, 145 + k * 6), (x, 279 + k * 5)], (185, 179, 161), 3)
        txt(d, (43, 126), "Spaces", 49, WHITE, "Bold")
        txt(d, (43, 177), "with intent.", 49, WHITE, "Bold")
        txt(d, (44, 252), "Architecture for modern living.", 12, WHITE, "Medium")
        rr(d, (44, 284, 160, 317), 16, WHITE)
        txt(d, (102, 300), "View work", 12, INK, "Medium", "mm")
        txt(d, (28, 378), "02 / ARCHITECTURE & SERVICES", 10, WHITE, "Medium")
    return im


B, P, D = browser(), phone(), dash()
E, A = site_variant(0), site_variant(1)


def mock(im, kind, p, variant=0):
    if kind == "web":
        q = smooth(p)
        tex = B
        rx = 0.13 - 0.17 * q
        ry = -0.25 + 0.35 * q
        sc = 0.68 + 0.12 * q
        cx = 480
        cy = 260
        warp(im, E, 235 - 42 * q, 267, 0.47 + 0.04 * q, 0.06, -0.38, -0.09)
        warp(im, A, 735 + 42 * q, 265, 0.47 + 0.04 * q, 0.06, 0.38, 0.09)
    elif kind == "app":
        tex = P
        rx = 0.09
        ry = 0.45 - 0.62 * p
        sc = 1.03 + 0.16 * p
        cx = 530
        cy = 275
    else:
        tex = D
        rx = 0.25 - 0.12 * p
        ry = 0.42 - 0.56 * p
        sc = 0.92 + 0.15 * p
        cx = 490
        cy = 280
    if variant:
        cx += 90
        sc *= 1.16
    warp(im, tex, cx, cy, sc, rx, ry, -0.04 * (1 - p))
    d = ImageDraw.Draw(im)
    label = {"web": "Websites", "app": "Mobile apps", "dash": "Business systems"}[kind]
    txt(d, (36, H - 48), label, 31, WHITE if kind == "app" else INK, "Bold")


def sculpture(im, p, mode):
    d = ImageDraw.Draw(im)
    cx = 650
    cy = 270
    dark = mode != 1
    # Real 3D projection, each layer is a lit mesh face.
    if mode == 0:
        for k in range(8):
            ang = 2 * math.pi * k / 8 + p * 1.8
            x = 110 * math.cos(ang)
            y = 78 * math.sin(ang)
            z = 50 * math.sin(ang)
            verts = np.array(
                [
                    [x + u, y + v, z + w]
                    for u, v, w in [
                        (-37, -37, -17),
                        (37, -37, -17),
                        (37, 37, -17),
                        (-37, 37, -17),
                        (-37, -37, 17),
                        (37, -37, 17),
                        (37, 37, 17),
                        (-37, 37, 17),
                    ]
                ]
            )
            pr, dep = proj(verts, 0.42, p * 1.3, 0.15, 1.35, (cx, cy))
            faces = [
                (0, 1, 2, 3),
                (4, 5, 6, 7),
                (0, 1, 5, 4),
                (1, 2, 6, 5),
                (2, 3, 7, 6),
                (3, 0, 4, 7),
            ]
            for face in sorted(
                faces, key=lambda f: np.mean(dep[list(f)]), reverse=True
            ):
                shade = [
                    (217, 180, 116),
                    (174, 131, 70),
                    (135, 104, 62),
                    (190, 151, 91),
                    (116, 89, 52),
                    (204, 163, 100),
                ][faces.index(face)]
                d.polygon([tuple(pr[i]) for i in face], fill=shade)
    elif mode == 1:
        for k in range(5, -1, -1):
            z = (k - 2.5) * 45 * (1 + 0.3 * math.sin(p * math.pi))
            v = [[-112, -70, z], [112, -70, z], [112, 70, z], [-112, 70, z]]
            pr, _ = proj(v, 0.55, 0.35 + p * 0.45, -0.23, 1.4, (cx, cy))
            d.polygon(
                [tuple(x) for x in pr],
                fill=(232 - k * 9, 229 - k * 9, 217 - k * 8),
                outline=(140, 134, 118),
            )
            for j in range(4):
                a = np.array(v[0]) + (np.array(v[3]) - v[0]) * (j + 1) / 5
                b = np.array(v[1]) + (np.array(v[2]) - v[1]) * (j + 1) / 5
                pr2, _ = proj([a, b], 0.55, 0.35 + p * 0.45, -0.23, 1.4, (cx, cy))
                line(d, pr2, (161, 155, 141), 1)
    else:
        for k in range(5):
            r = 38 + k * 23
            pts = [
                [r * math.cos(i * math.pi / 48), r * math.sin(i * math.pi / 48), 0]
                for i in range(97)
            ]
            pr, _ = proj(pts, 0.75 + p * 0.4, 0.8, 0.2, 1.55, (cx, cy))
            line(d, pr, (215 - k * 13, 179 - k * 11, 119 - k * 8), 4 if k == 0 else 2)
        d.ellipse((cx - 8, cy - 8, cx + 8, cy + 8), fill=GOLD)
    label = ["Designed\nto impress.", "Engineered\nto perform.", "Built\nto scale."][
        mode
    ]
    for i, s in enumerate(label.split("\n")):
        txt(
            d,
            (38, 206 + i * 69 + 20 * (1 - ease(p * 3))),
            s,
            56,
            WHITE if dark else INK,
            "Bold",
        )


cuts = [
    0,
    1.05,
    2.05,
    3.85,
    4.85,
    5.75,
    7.35,
    8.55,
    9.75,
    11.0,
    12.2,
    13.2,
    14.75,
    15.85,
    16.8,
    17.65,
    20,
]


def scene_frame(t):
    i = min(len(cuts) - 2, np.searchsorted(cuts, t, side="right") - 1)
    p = (t - cuts[i]) / (cuts[i + 1] - cuts[i])
    dark = i in [0, 2, 4, 6, 8, 10, 12, 13, 15]
    im = bg(dark)
    d = ImageDraw.Draw(im)
    if i == 0:
        # One luminous geometric seed, moving from abstract idea into type
        for k in range(8):
            r = 24 + k * 20 + 45 * p
            c = (int(65 + k * 8), int(54 + k * 6), int(39 + k * 3))
            d.ellipse((480 - r, 270 - r, 480 + r, 270 + r), outline=c, width=1)
        txt(d, (480, 270), "WHAT IF?", 94, WHITE, "Bold", "mm")
    elif i == 1:
        headline(im, ["Your next", "big idea."], p, False)
    elif i == 2:
        x = round(60 + 840 * ease(p))
        line(d, [(50, 356), (910, 356)], (74, 75, 75), 1)
        line(d, [(50, 356), (x, 356)], GOLD, 3)
        txt(d, (480, 220), "Stayed an idea?", 79, WHITE, "Bold", "mm")
        txt(
            d,
            (480, 301),
            "Or became something real?",
            26,
            (183, 184, 180),
            "Medium",
            "mm",
        )
    elif i in [3, 4, 5]:
        mock(im, ["web", "app", "dash"][i - 3], p)
    elif i in [6, 7, 8]:
        sculpture(im, p, i - 6)
    elif i == 9:
        headline(im, ["What you imagine"], p, False, small=True)
        d = ImageDraw.Draw(im)
        line(d, [(480, 346), (480, 400)], INK, 2)
        d.ellipse((474, 397, 486, 409), fill=GOLD)
    elif i == 10:
        headline(im, ["What's possible?"], p, True, small=True)
    elif i == 11:
        # Gap becomes a bridge, an actual moving spatial metaphor
        for j in range(7):
            q = ease(p * 1.8 - j * 0.11)
            xx = 95 + j * 112
            yy = 300 - 80 * math.sin(j / 6 * math.pi)
            rr(
                d,
                (xx, yy + 130 * (1 - q), xx + 100, yy + 28 + 130 * (1 - q)),
                7,
                (203, 164, 98) if j in [3, 4] else (54, 56, 58),
            )
        txt(d, (480, 118), "Close the gap.", 62, INK, "Bold", "mm")
    elif i == 12:
        # Three devices enter together; brief compressed proof montage
        warp(im, E, 170 - 26 * p, 210, 0.32, 0.10, -0.32, -0.13)
        warp(im, A, 795 + 26 * p, 210, 0.32, 0.10, 0.32, 0.13)
        warp(im, B, 285 - 15 * p, 247, 0.50 + 0.05 * p, 0.10, -0.17, -0.08)
        warp(im, D, 660 + 15 * p, 245, 0.47 + 0.06 * p, 0.08, 0.22, 0.06)
        warp(im, P, 475, 288 - 15 * p, 0.70 + 0.08 * p, 0.03, -0.12)
        txt(d, (480, 480), "One team. Real software.", 32, WHITE, "Bold", "mm")
    elif i == 13:
        txt(d, (480, 231), "That's where", 78, WHITE, "Bold", "mm")
        txt(d, (480, 322), "we come in.", 78, GOLD, "Bold", "mm")
    elif i == 14:
        putlogo(im, 480, 270, 150 + 20 * ease(p))
        # use dark backing to match original logo contrast
        # Override light bg: logo is ivory, so reveal over black square
        im = bg(True)
        putlogo(im, 480, 270, 160 + 20 * ease(p))
    else:
        putlogo(im, 480, 178, 130 + 8 * ease(p * 2))
        d = ImageDraw.Draw(im)
        txt(d, (480, 279), "Hash Decode", 48, WHITE, "Bold", "mm")
        txt(d, (480, 340), "Build what's next.", 31, GOLD, "Medium", "mm")
        rr(d, (367, 406, 593, 447), 21, (238, 235, 225))
        txt(d, (480, 427), "hashdecode.com  ↗", 17, INK, "SemiBold", "mm")
    if i < 14:
        meta(
            ImageDraw.Draw(im),
            [
                "IDEA",
                "IDEA",
                "POSSIBILITY",
                "WEB",
                "MOBILE",
                "SYSTEMS",
                "DESIGN",
                "ENGINEERING",
                "SCALE",
                "VISION",
                "POSSIBILITY",
                "BRIDGE",
                "BUILD",
                "REVEAL",
            ][i],
            i + 1,
            dark,
        )
    # A directional wipe on two transitions, not overlaid on every cut.
    if i in [3, 9, 11] and p < 0.055:
        q = ease(p / 0.055)
        ImageDraw.Draw(im).rectangle(
            (int(q * W), 0, W, H), fill=(203, 164, 98) if i == 3 else (15, 17, 20)
        )
    return im


def frame(t):
    im = scene_frame(t)
    idx = min(len(cuts) - 2, np.searchsorted(cuts, t, side="right") - 1)
    q = (t - cuts[idx]) / (cuts[idx + 1] - cuts[idx])
    scale = 1.0 + 0.025 * smooth(q)
    if idx not in [3, 4, 5, 6, 7, 8, 12, 14, 15]:
        nw, nh = int(W * scale), int(H * scale)
        im = im.resize((nw, nh), Image.Resampling.BICUBIC).crop(
            ((nw - W) // 2, (nh - H) // 2, (nw - W) // 2 + W, (nh - H) // 2 + H)
        )
    if idx in [3, 6, 9, 11, 12, 14] and t - cuts[idx] < 0.13:
        a = smooth((t - cuts[idx]) / 0.13)
        prev = scene_frame(cuts[idx] - 0.035)
        im = Image.blend(prev, im, a)
    return im


def audio():
    sr = 48000
    N = 20 * sr
    voice = np.zeros(N, np.float32)
    music = np.zeros(N, np.float32)
    rng = np.random.default_rng(12)
    phrases = [
        (0.07, 3.82, "What if your next big idea... didn't have to stay an idea?"),
        (3.88, 4.83, "A website."),
        (4.89, 5.72, "An app."),
        (5.78, 7.30, "An entire business system."),
        (7.4, 8.52, "Designed to impress."),
        (8.58, 9.67, "Engineered to perform."),
        (9.73, 10.86, "Built to scale."),
        (11.0, 14.63, "The gap between what you imagine and what's possible?"),
        (14.72, 16.7, "That's where we come in."),
        (16.85, 19.78, "Hash Decode. Build what's next."),
    ]
    with tempfile.TemporaryDirectory() as td:
        for j, (start, end, s) in enumerate(phrases):
            textfile = Path(td) / "line.txt"
            textfile.write_text(s)
            raw = Path(td) / "raw.wav"
            out = Path(td) / "fit.wav"
            subprocess.run(
                [
                    "ffmpeg",
                    "-loglevel",
                    "error",
                    "-y",
                    "-f",
                    "lavfi",
                    "-i",
                    f"flite=textfile={textfile}:voice=slt",
                    "-ar",
                    str(sr),
                    str(raw),
                ],
                check=True,
            )
            r, y = wavfile.read(raw)
            y = y.astype(np.float32) / 32768
            inds = np.where(np.abs(y) > 0.008)[0]
            if len(inds):
                y = y[max(0, inds[0] - 240) : min(len(y), inds[-1] + 960)]
            wavfile.write(raw, sr, (np.clip(y, -1, 1) * 32767).astype("int16"))
            ratio = len(y) / sr / (end - start - 0.04)
            ratio = max(0.5, min(2, ratio))
            subprocess.run(
                [
                    "ffmpeg",
                    "-loglevel",
                    "error",
                    "-y",
                    "-i",
                    str(raw),
                    "-af",
                    f"atempo={ratio:.5f},highpass=f=100,lowpass=f=7900,acompressor=threshold=0.08:ratio=2.5:attack=8:release=70",
                    str(out),
                ],
                check=True,
            )
            _, y = wavfile.read(out)
            y = y.astype(np.float32) / 32768
            y = y[: int((end - start) * sr)]
            y *= 0.72 / (np.max(np.abs(y)) + 0.001)
            a = int(start * sr)
            voice[a : a + len(y)] += y

    def add(at, x, vol):
        k = int(at * sr)
        l = min(len(x), N - k)
        if l > 0:
            music[k : k + l] += vol * x[:l]

    beat = 60 / 112
    for j in range(38):
        t = np.arange(int(0.35 * sr)) / sr
        kick = np.sin(2 * np.pi * (65 * t + 30 * (1 - np.exp(-t * 20)) / 20)) * np.exp(
            -t * 15
        )
        add(j * beat, kick, 0.17 if j < 33 else 0.09)
        t = np.arange(int(0.085 * sr)) / sr
        noise = rng.normal(size=len(t))
        hat = np.diff(noise, prepend=0) * np.exp(-t * 55)
        add(j * beat + 0.25, hat, 0.012)
        if j % 2 == 1:
            t = np.arange(int(0.13 * sr)) / sr
            add(j * beat, rng.normal(size=len(t)) * np.exp(-t * 38), 0.035)
        root = [55, 55, 65.406, 49][(j // 8) % 4]
        t = np.arange(int(0.42 * sr)) / sr
        env = np.minimum(t * 30, 1) * np.exp(-t * 5)
        add(j * beat, np.sin(2 * np.pi * root * t) * env, 0.09)
        if j > 6 and j < 35:
            t = np.arange(int(0.3 * sr)) / sr
            f = root * [4, 6, 8, 10][j % 4]
            x = (
                (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t))
                * np.exp(-t * 12)
                * np.minimum(t * 80, 1)
            )
            add(j * beat + 0.13, x, 0.024)
    for cut in cuts[1:-1]:
        t = np.arange(int(0.22 * sr)) / sr
        add(cut, np.sin(2 * np.pi * (250 * t + 2000 * t * t)) * np.exp(-t * 22), 0.038)
        if cut in [3.7, 7.35, 10.95, 14.7, 16.75]:
            t = np.arange(int(0.48 * sr)) / sr
            add(
                cut - 0.35,
                rng.normal(size=len(t)) * np.sin(np.pi * t / 0.48) ** 2,
                0.024,
            )
    # Brief silence before final logo, then a distinct tonal hit.
    music[int(14.38 * sr) : int(14.70 * sr)] *= 0.12
    t = np.arange(int(2.5 * sr)) / sr
    chord = sum(np.sin(2 * np.pi * f * t) for f in [110, 164.81, 220, 329.63])
    add(17.55, chord * np.exp(-t * 2) * np.minimum(t * 60, 1), 0.055)
    env = np.ones(N)
    env[-int(0.28 * sr) :] = np.linspace(1, 0, int(0.28 * sr))
    mix = np.tanh((voice * 0.94 + music * 0.65) * 1.10) * env
    bed = np.tanh(music * 0.65 * 1.10) * env
    wavfile.write(
        OUT / "hashdecode_polished_music.wav", sr, (bed * 32767).astype("int16")
    )
    wavfile.write(
        OUT / "hashdecode_polished_voice.wav", sr, (voice * 32767).astype("int16")
    )
    wavfile.write(
        OUT / "hashdecode_polished_mix.wav", sr, (mix * 32767).astype("int16")
    )


def main():
    cv2.setNumThreads(1)
    audio()
    target = OUT / "hashdecode_polished_20s.mp4"
    cmd = [
        "ffmpeg",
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
        str(OUT / "hashdecode_polished_mix.wav"),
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
        "160k",
        "-movflags",
        "+faststart",
        "-t",
        "20",
        str(target),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for j in range(FPS * 20):
        proc.stdin.write(np.asarray(frame(j / FPS)).tobytes())
    proc.stdin.close()
    assert proc.wait() == 0
    sheet = Image.new("RGB", (960, 4 * 146), (12, 13, 15))
    sd = ImageDraw.Draw(sheet)
    for i in range(16):
        t = (cuts[i] + cuts[i + 1]) / 2
        thumb = frame(t).resize((232, 130), Image.Resampling.LANCZOS)
        x = (i % 4) * 240 + 4
        y = (i // 4) * 146
        sheet.paste(thumb, (x, y))
        txt(
            sd,
            (x, y + 131),
            f"{cuts[i]:04.1f}s  /  {i+1:02d}",
            11,
            (211, 209, 201),
            "Medium",
        )
    sheet.save(OUT / "hashdecode_polished_storyboard.jpg", quality=93)


if __name__ == "__main__":
    main()
