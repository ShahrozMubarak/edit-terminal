# Original 144 BPM soundtrack. All cues are in beats. Seed 73 keeps the noise layers repeatable.
import numpy as np
from scipy import signal as s
from scipy.io.wavfile import write

r = 48000
n = r * 10
b = 60 / 144
rng = np.random.default_rng(73)
out = np.zeros((n, 2))
pi = np.pi


def tm(d):
    return np.arange(int(d * r)) / r


def add(beat, w, p=0):
    i = round(beat * b * r)
    j = min(n, i + len(w))
    k = max(0, i)
    if k < j:
        out[k:j] += w[k - i : j - i, None] * np.sqrt([1 - p, 1 + p])


def noise(t, f, typ="highpass"):
    return s.sosfilt(
        s.butter(2, f, btype=typ, fs=r, output="sos"), rng.normal(size=len(t))
    )


def kick(i):
    t = tm(0.39)
    ph = 2 * pi * (47 * t + 3.2 * (1 - np.exp(-55 * t)) + 0.42 * (1 - np.exp(-450 * t)))
    add(
        i,
        0.9 * np.tanh(1.55 * np.sin(ph)) * np.exp(-11 * t)
        + 0.15 * noise(t, 5100) * np.exp(-430 * t),
    )


def snare(i, v=1):
    t = tm(0.33)
    a = (
        0.33
        * noise(t, [1100, 9300], "bandpass")
        * (np.exp(-20 * t) + 0.6 * np.exp(-130 * t))
    )
    a += (
        0.49
        * np.sin(2 * pi * (183 * t + 0.9 * (1 - np.exp(-68 * t))))
        * np.exp(-36 * t)
    )
    add(i, a * v)
    for j in range(3):
        add(
            i + j * 0.026,
            noise(t, [750, 3900], "bandpass") * 0.42 * v * np.exp(-64 * t),
            0.45 * (-1) ** j,
        )


def hat(i, v, d, p):
    t = tm(d)
    add(i, noise(t, [6500, 15200], "bandpass") * np.exp(-t / d * 5) * v, p)


for i in [
    0,
    1.5,
    2.5,
    4,
    4.75,
    6,
    7.5,
    8,
    9.5,
    10.5,
    12,
    12.75,
    14.5,
    15.25,
    16,
    16.75,
    17.5,
    18,
    20,
    21.5,
]:
    kick(i)
for i in [1, 3, 5, 7, 9, 11, 13, 15, 17, 18.5, 21, 23]:
    snare(i, 0.78 if i != 23 else 0.45)
for i in np.arange(0, 23, 0.5):
    if 18.75 < i < 20:
        continue
    hat(
        i,
        0.15 if i % 1 else 0.08,
        0.15 if i % 2 == 0.5 else 0.07,
        0.3 if i % 1 else -0.45,
    )
for i in [3, 7, 11, 15, 18]:
    for j in range(4):
        hat(i + 0.25 * j, 0.05 + 0.035 * j, 0.055, j * 0.4 - 0.6)
for i, m, l in [
    (0, 29, 1.35),
    (1.5, 29, 0.63),
    (2.5, 36, 0.47),
    (3.25, 32, 0.5),
    (4, 25, 1.75),
    (6, 25, 0.63),
    (7.5, 27, 0.42),
    (8, 29, 1.38),
    (9.5, 41, 0.56),
    (10.5, 36, 0.95),
    (12, 32, 1.22),
    (13.5, 32, 0.58),
    (14.5, 27, 0.6),
    (15.25, 27, 0.5),
    (16, 25, 0.63),
    (16.75, 27, 0.57),
    (17.5, 29, 0.36),
    (18, 36, 0.52),
    (20, 29, 3.7),
]:
    t = tm(l * b)
    f = 440 * 2 ** ((m - 69) / 12)
    phase = 2 * pi * f * (t + 0.002 * (1 - np.exp(-100 * t)))
    a = np.sin(phase) + 0.32 * np.sin(phase * 2) + 0.15 * np.sin(phase * 3)
    env = (1 - np.exp(-45 * t)) * np.minimum(1, (t[-1] - t) * 33) * np.exp(-t * 1.7)
    add(i, 0.5 * np.tanh(1.45 * a) * env)


def synth(i, m, v, l, p):
    t = tm(l)
    f = 440 * 2 ** ((m - 69) / 12)
    phase = 2 * pi * f * t
    a = sum(
        np.sin(j * phase + np.sin(phase * 2) * 0.65 * np.exp(-12 * t))
        * np.exp(-j * t * 5)
        / j
        for j in range(1, 6)
    )
    a *= v * np.exp(-t * 1.1) * (1 - np.exp(-280 * t)) * np.minimum(1, (t[-1] - t) * 25)
    add(i, a, p)
    add(i + 0.73, a * 0.23, -p)
    add(i + 1.48, a * 0.12, p)


for i, m in [
    (0, 65),
    (0.75, 72),
    (1.5, 77),
    (2.5, 75),
    (3, 72),
    (4, 68),
    (4.75, 72),
    (5.5, 77),
    (6, 80),
    (7.5, 75),
    (8, 65),
    (8.75, 72),
    (9.5, 77),
    (10.5, 75),
    (11, 72),
    (12, 68),
    (12.75, 75),
    (13.5, 80),
    (14.5, 79),
    (15, 75),
    (16, 65),
    (16.75, 68),
    (17.5, 72),
    (18, 75),
    (20, 77),
    (21.5, 72),
    (22, 65),
]:
    synth(i, m, 0.19, 0.72, np.sin(i) * 0.4)
for i, chord in [
    (0, [53, 60, 68]),
    (4, [49, 56, 65]),
    (8, [53, 60, 68]),
    (12, [56, 63, 72]),
    (16, [49, 56, 65]),
    (20, [53, 60, 68, 72]),
]:
    for j, m in enumerate(chord):
        synth(i + 0.015 * j, m, 0.145, 1.35, (j - 1.5) * 0.36)
for i, d in [
    (0, 0.22),
    (2, 0.19),
    (4, 0.34),
    (6, 0.2),
    (8, 0.34),
    (10.5, 0.16),
    (12, 0.28),
    (14, 0.22),
    (16, 0.32),
    (18, 0.18),
    (20, 0.5),
]:
    t = tm(d * 1.6)
    x = t / d
    w = noise(t, [320, 5600], "bandpass") * 0.18 * np.exp(-np.abs(x - 1) * 5)
    w += (
        np.sin(2 * pi * (155 * t + 212 * t * t / d))
        * 0.094
        * np.exp(-np.abs(x - 1) * 6)
    )
    add(i - d / b, w, -0.55)
    add(i - d / b + 0.021, w * 0.77, 0.55)
for i in [0, 8, 16, 20]:
    t = tm(1.2)
    add(i, 0.10 * noise(t, 4700) * np.exp(-4.5 * t))
    add(
        i,
        0.3 * np.sin(2 * pi * (33 * t + 3.4 * (1 - np.exp(-13 * t)))) * np.exp(-6 * t),
    )
out = np.tanh(out * 1.29) * 0.88
out *= np.minimum(1, (n - np.arange(n))[:, None] / 14000)
write("score.wav", r, (out * 32767).astype(np.int16))
