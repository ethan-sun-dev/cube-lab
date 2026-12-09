"""80 BPM。两遍 20 手共用拍长与落拍时间；立体声音乐和机械音效分轨合成。"""
import json
from pathlib import Path
import wave
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
FILM = json.loads((ROOT / "film-data.json").read_text())
T, CUE = FILM["T"], FILM["cue"]
SR = 48000
BEAT = FILM["step"]
N = round(T["total"] * SR)
MUS, FX = np.zeros((2, N)), np.zeros((2, N))
rng = np.random.default_rng(202)

def put(bus, sig, t, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= N or i < 0: return
    sig = sig[: N - i] * gain
    bus[0, i:i + len(sig)] += sig * (1 - max(0, pan))
    bus[1, i:i + len(sig)] += sig * (1 + min(0, pan))


def env(n, a, d):  # 起音秒数，指数衰减速度
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t * d)


def tone(f, dur, a=0.004, d=18, harm=(1.0,), bend=0.0):
    n = int(dur * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * f * (t + bend * t * t / (2 * dur))
    return sum(h * np.sin(ph * (k + 1)) for k, h in enumerate(harm)) * env(n, a, d)


def noise(dur, lo, hi, a=0.01, d=10):
    n = int(dur * SR); x = rng.standard_normal(n)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(X, n); y /= np.abs(y).max() + 1e-9
    return y * env(n, a, d)


def swell(dur, lo=400, hi=5000, peak=0.6):  # 一阵风：在 peak 处最响
    n = int(dur * SR); t = np.arange(n) / n
    shape = np.where(t < peak, (t / peak) ** 2, ((1 - t) / (1 - peak)) ** 1.5)
    return noise(dur, lo, hi, a=1, d=0) * shape


def pad(freqs, dur, a=0.6, r=0.8):
    n = int(dur * SR); t = np.arange(n) / SR
    e = np.minimum(1, t / a) * np.minimum(1, (dur - t) / r)
    return sum(np.sin(2 * np.pi * f * dt * t + ph) for f in freqs for dt, ph in ((1.0, 0.0), (1.005, 1.3), (0.996, 2.1))) * e


def add(*sigs):  # 把长短不一的几段声音叠在一起（都从 0 开始）
    out = np.zeros(max(len(s) for s in sigs))
    for s in sigs: out[: len(s)] += s
    return out


def click(turn):  # 魔方转一层：先是塑料摩擦的沙沙声，转到位时“咔”一下
    n = int((turn + 0.09) * SR); out = np.zeros(n)
    rub = swell(turn, 900, 3200, peak=0.7) * 0.22
    out[: len(rub)] += rub
    snap = add(noise(0.035, 1500, 7000, a=0.0005, d=160), tone(1150, 0.05, a=0.0005, d=110) * 0.5, tone(190, 0.08, a=0.001, d=55) * 0.7)
    i = int(turn * SR); out[i:i + len(snap)] += snap[: n - i]
    return out


# 低音、玻璃似的短音和塑料扣合都从振荡器或带限噪声生成。
chords = ((130.81, 196, 246.94), (110, 164.81, 220), (87.31, 174.61, 220), (98, 146.83, 196))
scale = (261.63, 329.63, 392, 440, 523.25)
for j, (name, start) in enumerate(list(T.items())[:-1]):
    end = list(T.values())[j + 1]
    notes = chords[j % len(chords)]
    put(MUS, pad(notes, end - start, a=0.50, r=0.72), start, 0.020)
    if name in ("first", "second"):
        for i in range(FILM["moves"]):
            t = start + i * BEAT
            pan = 0.2 * np.sin(i * 1.31)
            # 摩擦先起，紧贴该手末帧扣合。下一手立即接上。
            put(FX, click(BEAT), t, 0.42, pan)
            put(MUS, tone(scale[(i if name == "first" else i + i // 4) % 5], 0.53,
                          d=9, harm=(1, 0.24, 0.11)), t, 0.105, -pan)
            if i % 2 == 0:
                put(MUS, tone(67, 0.38, d=12, bend=-0.65), t, 0.23)
    elif name in ("winter", "reid", "other", "return"):
        for i, t in enumerate(np.arange(start, end, BEAT * 2)):
            put(MUS, tone(notes[i % 3] * 2, 0.72, d=5), t, 0.085)
    elif name in ("reset", "restored"):
        put(MUS, tone(notes[0] / 2, 1.2, d=3), start, 0.27)

for t in CUE["examplesStart"]:
    put(FX, click(CUE["exampleDuration"]), t, 0.57, 0.1)
for t in (CUE["expand"], CUE["reassemble"]):
    put(FX, swell(1.5, 240, 5200), t, 0.49)
for j in range(3):
    t = CUE["counts"] + j * (T["reveal"] - CUE["counts"]) / 3
    put(FX, tone(scale[j], 0.36, d=10), t, 0.12)
for j in range(FILM["moves"]):
    t = CUE["rewind"] + j * (CUE["ready"] - CUE["rewind"]) / FILM["moves"]
    put(FX, noise(0.029, 1600, 3900, a=0.001, d=70), t, 0.065)
for t in (CUE["flipCut"], CUE["compareFlipped"], CUE["compareRestored"],
          T["shorter"], T["other"], T["return"]):
    put(FX, noise(0.11, 150, 1800, a=0.002, d=28), t, 0.24)
for j, t in enumerate((T["restored"], CUE["minimum"], T["question"])):
    put(MUS, tone(scale[4 - j], 1.3, d=3.2, harm=(1, 0.15, 0.20)), t, 0.19)

mix = np.tanh((MUS + FX) * 1.6)
mix[:, -SR:] *= np.linspace(1, 0, SR)
mix *= 0.89 / np.abs(mix).max()
with wave.open(str(ROOT / "assets/sound.wav"), "wb") as output:
    output.setparams((2, 2, SR, N, "NONE", "not compressed"))
    output.writeframes((mix.T * 32767).astype("<i2").tobytes())
for (name, start), end in zip(T.items(), list(T.values())[1:]):
    part = mix[:, round(start * SR):round(end * SR)]
    print(f"{name:10} {start:>6.2f}–{end:<6.2f} peak {np.abs(part).max():.3f}  rms {np.sqrt((part ** 2).mean()):.3f}")
