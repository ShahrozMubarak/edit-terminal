import numpy as np
from scipy.io.wavfile import write
from scipy.signal import butter, sosfilt

R = 48000
a = np.zeros((R * 30, 2))
rng = np.random.default_rng(44)


def add(at, d, fn, p=0):
    k = round(at * R)
    v = a[k : k + int(d * R)]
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


for i, b in enumerate([38, 34, 41, 36, 38, 34, 41, 36, 34, 36, 38, 41, 36, 38]):
    t = 2 + i * 2
    f = 440 * 2 ** ((b - 69) / 12)
    for j, h in enumerate([2, 3, 4, 5 if b in [34, 41, 36] else 4.7568, 6]):
        add(
            t,
            2.6,
            lambda x: 0.029
            * (s(x, h * f) + 0.6 * s(x, h * f + 0.42))
            * np.clip(x / 0.28, 0, 1)
            * np.clip((2.6 - x) / 0.6, 0, 1),
            (-1) ** j * 0.38,
        )
    if t < 26:
        for j in [0, 0.75, 1.25, 1.75]:
            add(
                t + j,
                0.52,
                lambda x: 0.21 * (s(x, f) + 0.27 * s(x, f * 2)) * np.exp(-5 * x),
            )
        for j, k in enumerate([3, 6, 4, 8, 6, 4, 3, 6]):
            if (i + j) % 3 == 1:
                continue
            bell(t + j * 0.25, f * k, 0.05 if j % 2 else 0.075, 0.24 * (-1) ** j)
for t in np.arange(2, 25.9, 0.5):
    if 11.45 < t < 12.48 or 17.4 < t < 18.45:
        continue
    add(t, 0.42, lambda x: 0.41 * s(x, 48 + 97 * np.exp(-33 * x)) * np.exp(-9 * x))
    if t % 1:
        add(
            t,
            0.19,
            lambda x: 0.18 * n(x, 7800) * np.exp(-25 * x)
            + 0.14 * s(x, 183) * np.exp(-29 * x),
        )
    for j in [0.25, 0.375]:
        add(
            t + j,
            0.1,
            lambda x: 0.035 * (n(x, 18000) - n(x, 3800)) * np.exp(-50 * x),
            0.3 * (-1 if j == 0.25 else 1),
        )
for t in [
    0.15,
    1.27,
    2.12,
    4.94,
    5.93,
    8.95,
    10.74,
    12.25,
    17.4,
    18.94,
    21.5,
    22.9,
    24.3,
    26.18,
    27.43,
]:
    add(
        t,
        0.8,
        lambda x: 0.27 * s(x, 45 + 58 * np.exp(-12 * x)) * np.exp(-5 * x)
        + 0.16 * n(x, 850) * np.exp(-6 * x),
    )
    if t > 1.6:
        for j in [-1, 1]:
            add(
                t - 0.47 + j * 0.06,
                0.85,
                lambda x: 0.21 * n(x, 2700) * np.exp(-(((x - 0.385) / 0.155) ** 2)),
                j * 0.7,
            )
for i, t in enumerate(
    [
        0.41,
        1.23,
        1.42,
        3.05,
        5.14,
        5.7,
        6.38,
        6.75,
        7.11,
        9.95,
        10.72,
        12.97,
        14.4,
        15.6,
        17.45,
        19.28,
        19.44,
        21.55,
        22.95,
        24.36,
        26.2,
        27.32,
    ]
):
    add(
        t,
        0.16,
        lambda x: 0.37 * n(x, 6800) * np.exp(-88 * x)
        + 0.15 * s(x, 1250) * np.exp(-49 * x),
    )
    bell(t, [587.33, 440, 659.25, 880, 1174.66][i % 5], 0.095)
for t in [1.44, 10.8, 19.42, 26.22, 27.51]:
    for i, f in enumerate([587.33, 880, 1174.66]):
        bell(t + i * 0.0875, f, 0.096)
a *= np.clip((30 - np.arange(len(a)) / R) / 1.4, 0, 1)[:, None]
write("ad.wav", R, (0.84 * np.tanh(a * 1.85)).astype("float32"))
