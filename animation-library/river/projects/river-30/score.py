# From animation-library/river run python projects/river-30/score.py
import numpy as np, json, subprocess
from pathlib import Path
from scipy.signal import butter, sosfilt, resample_poly
from scipy.io.wavfile import read, write

d = Path("projects/river-30")
R = 48000
N = R * 30
rng = np.random.default_rng(16)
bed = np.zeros((N, 2))
fx = bed.copy()
vo = np.zeros(N)


def note(n):
    return 440 * 2 ** ((n - 69) / 12)


def sin(p):
    return np.sin(2 * np.pi * p)


def noise(t, f=2000):
    return sosfilt(butter(2, f, fs=R, output="sos"), rng.normal(size=len(t)))


def add(at, L, fun, pan=0, tr=bed):
    i = round(at * R)
    v = tr[i : i + int(R * L)]
    t = np.arange(len(v)) / R
    if not len(t):
        return
    z = fun(t) * np.minimum(1, t / 0.004) * np.minimum(1, (L - t) / 0.028)
    v += z[:, None] * np.array([1 - pan, 1 + pan])


def bell(a, n, g=1):
    for j in range(4):
        h = note(n)
        add(
            a + j * 0.37,
            2.7,
            lambda t: g
            * 0.19
            * 0.36**j
            * np.exp(-2.2 * t)
            * (
                sin(h * t)
                + 0.47 * sin(2 * h * t) * np.exp(-4 * t)
                + 0.19 * sin(h * 3.008 * t)
                + 0.16 * sin(h * 5.02 * t) * np.exp(-9 * t)
            ),
            (-1) ** j * 0.38,
        )


chords = [
    [38, 45, 53, 64, 69],
    [34, 41, 50, 57, 65],
    [41, 48, 55, 60, 69],
    [36, 43, 52, 62, 67],
    [38, 45, 53, 60, 64],
    [34, 41, 50, 57, 65],
    [31, 38, 46, 57, 62],
    [36, 43, 50, 55, 64],
    [34, 41, 50, 60, 65],
    [36, 43, 52, 62, 67],
    [38, 45, 53, 60, 69],
    [38, 45, 53, 64, 69],
]
for i, ns in enumerate(chords):
    a = i * 2.5
    for j, n in enumerate(ns):
        f = note(n)
        for sign in [-1, 1]:
            detune = 1 + sign * 0.0026
            add(
                a,
                3.6,
                lambda t: (0.085 if j < 2 else 0.041)
                * np.clip(t / 0.86, 0, 1)
                * np.clip((3.6 - t) / 1.4, 0, 1)
                * sum(
                    sin(f * detune * t * k + 0.026 * k * sin(t * 4.4)) * k**-1.48
                    for k in range(1, 8)
                ),
                sign * 0.64,
            )
    if i not in [1, 9, 11]:
        for k, o in enumerate([0, 2, 3, 4, 6, 7]):
            h = note(ns[[1, 2, 3, 2, 4, 2][k]])
            add(
                a + o * 0.3125,
                0.68,
                lambda t: 0.14
                * np.exp(-7 * t)
                * (sin(h * t) + 0.5 * sin(h * 2 * t) + 0.19 * sin(h * 3 * t))
                * np.clip(t / 0.028, 0, 1),
                (-1) ** k * 0.3,
            )
    for j in ([0, 3, 6] if 2 <= i <= 8 else [0] if i != 11 else []):
        add(
            a + j * 0.3125,
            0.95,
            lambda t: 0.32 * np.exp(-5 * t) * sin(46 * t + 2.7 * (1 - np.exp(-29 * t)))
            + 0.25 * noise(t, 570) * np.exp(-22 * t),
        )
for a, n in [
    (0.24, 74),
    (1.53, 69),
    (3.21, 77),
    (4.1, 76),
    (5.66, 74),
    (7.94, 72),
    (9.37, 69),
    (11.8, 74),
    (13, 65),
    (14.55, 67),
    (16.15, 69),
    (18.42, 77),
    (19.16, 76),
    (20.3, 72),
    (22.4, 74),
    (23.55, 81),
    (24.18, 79),
    (25.1, 77),
    (26.15, 76),
    (26.77, 74),
    (27.44, 69),
    (28.12, 64),
]:
    bell(a, n, 1.2 if a > 23 else 0.85)
for a in [
    0.26,
    2.85,
    5.64,
    7.79,
    10.99,
    12.75,
    14.55,
    16.43,
    18.38,
    20.62,
    22.68,
    26.65,
]:
    for sign in [-1, 1]:
        add(
            max(0, a - 0.74) + 0.03 * sign,
            1.15,
            lambda t: 0.21 * np.exp(-(((t - 0.64) / 0.26) ** 2)) * noise(t, 1400),
            0.7 * sign,
            fx,
        )
    add(
        a,
        1.5,
        lambda t: 0.28 * sin(43 * t + 2 * (1 - np.exp(-17 * t))) * np.exp(-3.9 * t),
        0,
        fx,
    )
for a in [
    3.17,
    4.21,
    5.67,
    7.6,
    9.64,
    10.93,
    12.84,
    14.93,
    16.45,
    16.55,
    16.66,
    16.78,
    16.9,
    17.03,
    17.17,
    17.32,
    17.48,
    17.65,
    18.1,
    20.81,
    23.87,
    26.85,
]:
    add(
        a,
        0.25,
        lambda t: 0.14 * noise(t, 7700) * np.exp(-100 * t)
        + 0.07 * sin(950 * t) * np.exp(-41 * t),
        rng.uniform(-0.43, 0.43),
        fx,
    )
for i, c in enumerate(json.load(open(d / "narration.json"))["cues"]):
    r, b = read(d / f"vo{i}.wav")
    b = resample_poly(b, R, r)
    j = round(R * c["startSeconds"])
    vo[j : j + len(b)] = b / np.mean(b * b) ** 0.5 * 0.115
time = np.arange(N) / R
duck = np.clip(sosfilt(butter(1, 3, fs=R, output="sos"), np.abs(vo)) * 22, 0, 1)
mix = (bed * 0.32 * (1 - 0.56 * duck[:, None]) + fx * 0.25) * np.clip(
    (29.8 - time) / 1.62, 0, 1
)[:, None] + vo[:, None]
subprocess.run(
    [
        "ffmpeg",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "f32le",
        "-ar",
        str(R),
        "-ac",
        "2",
        "-i",
        "-",
        "-af",
        "loudnorm=I=-15:LRA=8:TP=-2",
        "-ar",
        "48000",
        "-b:a",
        "256k",
        "public/river/mix.m4a",
    ],
    input=mix.astype("float32").tobytes(),
    check=True,
)
