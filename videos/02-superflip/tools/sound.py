"""80 BPM，一拍三份（每份 0.25 秒）。两遍 20 手共用拍长与落拍时间，段落起点都落在这张格子上；立体声音乐和机械音效分轨合成。
生成 assets/sound.wav（正片，三版共用）和 assets/end.wav（片尾，三版共用）。"""
import json
from pathlib import Path
import wave
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
FILM = json.loads((ROOT / "film-data.json").read_text())
T, CUE = FILM["T"], FILM["cue"]
SR = 48000
BEAT = FILM["step"]
PULSE, BAR = BEAT / 3, BEAT * 4
N = round(T["total"] * SR)
MUS, FX = np.zeros((2, N)), np.zeros((2, N))
rng = np.random.default_rng(202)

def put(bus, sig, t, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    n = bus.shape[1]
    if i >= n or i < 0: return
    sig = sig[: n - i] * gain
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


def pad(freqs, dur, a=0.2, r=0.35):  # 中音区的垫底和弦：失谐很小，带一点二次泛音，每小节重新起音
    n = int(dur * SR); t = np.arange(n) / SR
    e = np.minimum(1, t / a) * np.minimum(1, (dur - t) / r)
    return sum(np.sin(2 * np.pi * f * dt * t + ph) + 0.18 * np.sin(4 * np.pi * f * dt * t + ph)
               for f in freqs for dt, ph in ((1.0, 0.0), (1.0015, 1.3), (0.9985, 2.1))) * e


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


# 配乐只用 C 大调里除 B 以外的六个音，音区在中音：木琴似的短音一长一短地分解和弦，低音只拨一下就收。
# F 和弦里不放 E，G 和弦里不放 B，同时响的音之间没有小二度和三全音；不铺低频长音。
STEPS = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9}
def hz(name):
    return 261.6256 * 2 ** (STEPS[name[0]] / 12 + int(name[1]) - 4)


def tail(sig):  # 收尾 10 毫秒淡出，截断处不留咔哒声
    sig[-480:] *= np.linspace(1, 0, 480)
    return sig


def mallet(name, dur=0.7):  # 木琴似的短音
    return tail(tone(hz(name), dur, a=0.003, d=7, harm=(1, 0.2, 0, 0.08)))


def bass(name):  # 拨一下就收的低音，最低到 C3
    return tail(tone(hz(name), 0.9, a=0.008, d=4.5, harm=(1, 0.4, 0.15)))


def bell(name, dur=1.4):  # 清亮的提示音
    return tail(tone(hz(name), dur, a=0.002, d=3.2, harm=(1, 0.35, 0.12)))


CHORDS = {
    "C": ("C3", "C4 E4 G4", "C4 E4 G4 A4 G4 E4 D4 G4"),
    "F": ("F3", "C4 F4 A4", "F4 A4 C5 D5 C5 A4 G4 A4"),
    "C/E": ("E3", "E4 G4 C5", "E4 G4 C5 D5 C5 G4 E4 G4"),
    "G": ("G3", "D4 G4 C5", "D4 G4 A4 C5 A4 G4 D4 G4"),
}
LOOP = ("C", "F", "C/E", "G")


def bed(start, end, loop=LOOP, arp=0.075, low=0.10, air=0.016, swing=True, low_from=0, bus=MUS):
    """从 start 起每 4 拍换一个和弦：垫底和弦、每两拍一个低音、每拍第 1 份和第 3 份各一个分解和弦音。"""
    for b, t0 in enumerate(np.arange(start, end, BAR)):
        root, chord, notes = (part.split() for part in CHORDS[loop[b % len(loop)]])
        put(bus, pad([hz(n) for n in chord], min(end, t0 + BAR) - t0), t0, air)
        for k in range(4):
            t = t0 + k * BEAT
            if t >= end: break
            pan = 0.15 if k % 2 else -0.15
            if b >= low_from and k % 2 == 0: put(bus, bass(root[0]), t, low)
            put(bus, mallet(notes[2 * k]), t, arp, pan)
            if swing and t + 2 * PULSE < end: put(bus, mallet(notes[2 * k + 1]), t + 2 * PULSE, arp * 0.7, -pan)


# 两遍演示：每手起手处一个旋律音，每四手换一个和弦。第一遍停在九度音上，第二遍落回主音。
MELODY = {
    "first": "C4 E4 G4 A4  A4 C5 D5 C5  G4 E4 G4 C5  D5 C5 A4 G4  E4 G4 A4 D5".split(),
    "second": "E4 G4 C5 A4  C5 D5 C5 A4  G4 C5 E5 D5  C5 A4 G4 D5  E5 D5 C5 C5".split(),
}
PASS_LOOP = ("C", "F", "C/E", "G", "C")
for name, melody in MELODY.items():
    start = T[name]
    for i in range(FILM["moves"]):
        t = start + i * BEAT
        root, chord, _ = (part.split() for part in CHORDS[PASS_LOOP[i // 4]])
        pan = 0.2 * np.sin(i * 1.31)
        # 摩擦先起，紧贴该手末帧扣合。下一手立即接上。
        put(FX, click(BEAT), t, 0.42, pan)
        put(MUS, mallet(melody[i], 0.8), t, 0.105, -pan)
        put(MUS, mallet(chord[i % len(chord)], PULSE), t + 2 * PULSE, 0.04, pan)   # 只响到这一手结束，不拖进下一个和弦
        if i % 2 == 0: put(MUS, bass(root[0]), t, 0.12)
        if i % 4 == 0: put(MUS, pad([hz(n) for n in chord], BAR), t, 0.016)

bed(T["opening"], T["reveal"], low_from=1)                       # 第二小节（3 秒拆开时）低音才进来
bed(T["reveal"], T["notation"])
bed(T["notation"], T["challenge"], arp=0.045, low=0.08, swing=False)   # 讲记号时让出空间
bed(T["challenge"], T["first"], loop=("F", "G"), arp=0.06)        # 四级到五级，等第一遍落到主和弦
bed(T["reset"], T["second"], loop=("F",), arp=0.05, swing=False)
bed(T["restored"], T["shorter"], loop=("C", "F", "C/E"), arp=0.05, swing=False)
bed(T["shorter"], T["winter"], loop=("F", "G"), arp=0.05, swing=False)  # 问句停在五级上
bed(T["winter"], T["reid"], arp=0.06)
bed(T["reid"], T["other"])
bed(T["other"], T["return"], loop=("F", "C/E"), arp=0.06)
bed(T["return"], T["question"], loop=("C", "G"), arp=0.06)
put(MUS, pad([hz(n) for n in ("C4", "E4", "G4", "D5")], T["total"] - T["question"]), T["question"], 0.02)
put(MUS, bass("C3"), T["question"], 0.10)

for t in CUE["examplesStart"]:
    put(FX, click(CUE["exampleDuration"]), t, 0.57, 0.1)
for t in (CUE["expand"], CUE["reassemble"]):
    put(FX, swell(1.5, 700, 6000), t, 0.36)
for t, name in zip(CUE["groups"], ("C5", "E5", "G5")):   # 角块、棱、中心：一组上行的大三和弦
    put(FX, bell(name, 0.6), t, 0.11)
for j in range(FILM["moves"]):
    t = CUE["rewind"] + j * (CUE["ready"] - CUE["rewind"]) / FILM["moves"]
    put(FX, noise(0.029, 1600, 3900, a=0.001, d=70), t, 0.065)
for t in (CUE["flipCut"], CUE["compareFlipped"], CUE["compareRestored"],
          T["shorter"], T["other"], T["return"]):
    put(FX, noise(0.11, 150, 1800, a=0.002, d=28), t, 0.24)
# 还原落定、结论、最后一问：各落一组清亮的音。
for t, names in ((T["restored"], ("C5", "E5", "G5", "C6")), (CUE["minimum"], ("G5", "C6")), (T["question"], ("G4", "C5", "D5"))):
    for k, name in enumerate(names):
        put(MUS, bell(name), t + k * PULSE / 2, 0.12)

def save(name, mix):
    with wave.open(str(ROOT / "assets" / name), "wb") as output:
        output.setparams((2, 2, SR, mix.shape[1], "NONE", "not compressed"))
        output.writeframes((mix.T * 32767).astype("<i2").tobytes())

def rms(part):
    return np.sqrt((part ** 2).mean())

mix = np.tanh((MUS + FX) * 1.6)
mix[:, -SR:] *= np.linspace(1, 0, SR)
level = 0.86 / np.abs(mix).max()   # 采样峰值约 -1.3 dBFS，真峰值留在 -1 dBTP 以下
mix *= level
save("sound.wav", mix)
for (name, start), end in zip(T.items(), list(T.values())[1:]):
    part = mix[:, round(start * SR):round(end * SR)]
    print(f"{name:10} {start:>6.2f}–{end:<6.2f} peak {np.abs(part).max():.3f}  rms {rms(part):.3f}")

# 片尾单独一条。正片停在没落定的和弦上，片尾接着走四级、五级，最后落回主和弦。
# 三块字升起时各一声清亮的音，时间和换和弦的位置都读 film-data.json 的 end。音量用正片的同一个倍数，两段接得上。
END = FILM["end"]
CREDITS = np.zeros((2, round(END["total"] * SR)))
to_five, home = END["chord"]
bed(0, to_five, loop=("F",), arp=0.06, bus=CREDITS)
bed(to_five, home, loop=("G",), arp=0.06, bus=CREDITS)
for t, name in zip(END["rise"], ("C5", "F5", "A5")):
    put(CREDITS, bell(name, 0.9), t, 0.09)
put(CREDITS, pad([hz(n) for n in ("C4", "E4", "G4", "C5")], END["total"] - home), home, 0.02)
put(CREDITS, bass("C3"), home, 0.10)
for k, name in enumerate(("C5", "E5", "G5", "C6")):
    put(CREDITS, bell(name), home + k * PULSE / 2, 0.11)
credits = np.tanh(CREDITS * 1.6) * level
fade = int(1.5 * SR)
credits[:, -fade:] *= np.linspace(1, 0, fade)
save("end.wav", credits)
print(f"end.wav    {0:>6.2f}–{END['total']:<6.2f} peak {np.abs(credits).max():.3f}  rms {rms(credits):.3f}"
      f"（前 3 秒 rms {rms(credits[:, :3 * SR]):.3f}，正片最后 3 秒 rms {rms(mix[:, -3 * SR:]):.3f}）")
