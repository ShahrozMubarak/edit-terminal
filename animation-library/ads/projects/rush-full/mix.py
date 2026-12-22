"""Run from animation-library/ads with Python, NumPy, SciPy and FFmpeg."""

import numpy as np, subprocess
from scipy.io.wavfile import write
from scipy.signal import butter, sosfilt

R = 48000
rng = np.random.default_rng(1234)


def add(at, d, fn, p=0, track=None):
    if track is None:
        track = bed
    k = round(at * R)
    v = track[k : k + int(d * R)]
    x = np.arange(len(v)) / R
    y = fn(x) * np.clip(x / 0.003, 0, 1) * np.clip((d - x) / 0.04, 0, 1)
    v += y[:, None] * np.array([1 - p, 1 + p])


def s(x, h):
    return np.sin(2 * np.pi * h * x)


def n(x, h=3000):
    return sosfilt(butter(2, h, fs=R, output="sos"), rng.normal(size=x.shape))


def bell(at, h, vol=0.1, p=0):
    for j in range(3):
        add(
            at + 0.1875 * j,
            1.5,
            lambda x: vol
            * (0.28**j)
            * (s(x, h) + 0.3 * s(x, 2.01 * h) + 0.135 * s(x, 3 * h))
            * np.exp(-5 * x),
            p if not j else 0.42 * (-1) ** j,
        )


N = 38 * R
bed = np.zeros((N, 2))
for i, b in enumerate(
    [38, 34, 41, 36, 38, 34, 41, 36, 38, 41, 36, 38, 34, 41, 36, 38, 41, 36, 38]
):
    t = i * 2
    f = 440 * 2 ** ((b - 69) / 12)
    for j, h in enumerate([2, 3, 4, 5 if b in [34, 41, 36] else 4.7568, 6]):
        add(
            t,
            2.5,
            lambda x: 0.026
            * (s(x, h * f) + 0.68 * s(x, h * f + 0.42))
            * np.clip(x / 0.28, 0, 1)
            * np.clip((2.5 - x) / 0.7, 0, 1),
            (-1) ** j * 0.38,
        )
    for j in [0, 0.75, 1.25, 1.75]:
        add(
            t + j,
            0.48,
            lambda x: 0.19 * (s(x, f) + 0.32 * s(x, f * 2)) * np.exp(-5 * x),
        )
    for j, k in enumerate([3, 6, 4, 8, 6, 4, 3, 6]):
        if (i + j) % 3 == 1:
            continue
        bell(t + j * 0.25, f * k, 0.048 if j % 2 else 0.072, 0.24 * (-1) ** j)
for t in np.arange(0.5, 36, 0.5):
    if 7.4 < t < 9.5 or 16 < t < 18 or 31.4 < t < 34:
        continue
    add(t, 0.38, lambda x: 0.28 * s(x, 48 + 97 * np.exp(-33 * x)) * np.exp(-9 * x))
    if t % 1:
        add(
            t,
            0.19,
            lambda x: 0.12 * n(x, 7800) * np.exp(-25 * x)
            + 0.09 * s(x, 183) * np.exp(-29 * x),
        )
    for j in [0.25, 0.375]:
        add(
            t + j,
            0.1,
            lambda x: 0.032 * (n(x, 18000) - n(x, 3800)) * np.exp(-50 * x),
            0.3 * (-1 if j == 0.25 else 1),
        )
fx = np.zeros_like(bed)
for t in [
    0.54,
    2.23,
    4.48,
    6.3,
    7.72,
    9.6,
    10.94,
    12.71,
    14.47,
    16.32,
    18.08,
    19.46,
    21.23,
    22.88,
    24.01,
    25.5,
    26.83,
    28.06,
    30.45,
    32.07,
    33.12,
    34.89,
]:
    add(
        t,
        0.48,
        lambda x: 0.21 * s(x, 56 + 36 * np.exp(-14 * x)) * np.exp(-6 * x),
        track=fx,
    )
    for j in [-1, 1]:
        add(
            t - 0.32 + j * 0.03,
            0.58,
            lambda x: 0.16 * n(x, 2200) * np.exp(-(((x - 0.27) / 0.115) ** 2)),
            j * 0.6,
            fx,
        )
for i, t in enumerate(
    [
        0.74,
        0.82,
        0.88,
        0.99,
        1.08,
        1.16,
        1.25,
        1.44,
        1.51,
        1.62,
        1.72,
        1.81,
        1.89,
        2.17,
        3.9,
        5.68,
        6.88,
        9.68,
        11.92,
        13.05,
        14.55,
        14.93,
        15.31,
        15.69,
        16.07,
        16.45,
        16.83,
        17.21,
        18.43,
        20.84,
        23.71,
        24.94,
        26.8,
        28.62,
        32.12,
        35.64,
    ]
):
    add(
        t,
        0.11,
        lambda x: 0.22 * n(x, 7200) * np.exp(-80 * x)
        + 0.057 * s(x, 840 + i % 5 * 50) * np.exp(-54 * x),
        track=fx,
    )
for t in [2.16, 18.38, 20.89, 26.76, 32.12, 35.92]:
    for i, f in enumerate([587.33, 880, 1174.66]):
        add(t + i * 0.08, 0.8, lambda x: 0.04 * s(x, f) * np.exp(-6 * x), track=fx)


def ff(args, data=None):
    return subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", *args],
        check=True,
        input=data,
        stdout=subprocess.PIPE,
    ).stdout


raw = ["-ar", "48000", "-ac", "1", "-f", "f32le"]
vo = np.frombuffer(
    ff(["-i", "projects/rush-full/narration.mp3", *raw, "-"]), np.float32
)


def rms(a):
    return np.mean(a * a) ** 0.5


for short in [False, True]:
    secs = 30 if short else 37.4
    a = np.arange(round(secs * R)) / R
    pos = (
        np.round((a * 1.03 + (a >= 7.6) * 1.9) * R).astype(int)
        if short
        else np.arange(len(a))
    )
    voice = vo
    if short:
        # Cut between phrases, retain the free offer. Fit the edit at unchanged pitch.
        voice = np.r_[vo[: int(7.60 * R)], vo[int(9.50 * R) : int(32.80 * R)]]
        voice = np.frombuffer(
            ff([*raw, "-i", "-", "-af", "atempo=1.03", *raw, "-"], voice.tobytes()),
            np.float32,
        )
    voice = np.pad(voice, (0, max(0, len(a) - len(voice))))[: len(a)]
    duck = np.clip(
        sosfilt(butter(1, 6, fs=R, output="sos"), abs(voice)) / rms(voice) * 2, 0, 1
    )
    env = np.clip((secs - a) / 0.63, 0, 1)
    music = bed[: len(a)] / rms(bed) * 0.029 * (1 - 0.4 * duck[:, None])
    effects = fx[pos] / rms(fx) * 0.016
    mix = voice[:, None] / rms(voice) * 0.112 + (music + effects) * env[:, None]
    ff(
        [
            "-ar",
            "48000",
            "-ac",
            "2",
            "-f",
            "f32le",
            "-i",
            "-",
            "-af",
            "loudnorm=I=-15:TP=-2:LRA=8",
            "-ar",
            "48000",
            "-b:a",
            "256k",
            "public/rush/" + ("short" if short else "full") + ".m4a",
        ],
        mix.astype("float32").tobytes(),
    )
