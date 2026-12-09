"""配乐和音效：全部用 numpy 合成，不用采样，不用模型。
在视频目录下运行： python3 tools/sound.py（只需要 numpy）   →  assets/sound.wav（正片，横竖版共用）、assets/end.wav（片尾，横竖版共用）
120 BPM：一拍 0.5 秒。拧乱每步 0.25 秒（半拍），还原每步 0.5 秒（一拍），所以每一步都落在拍子上。
段落时间、步数和每步时长都来自 film-data.json。"""
import json
import wave
from pathlib import Path
import numpy as np

with (Path(__file__).resolve().parents[1] / "film-data.json").open(encoding="utf-8") as data:
    FILM = json.load(data)

SR = 48000
T = FILM["T"]
END_LEN = 8.0  # 片尾的长度，和 end.html、end-vertical.html 的 data-duration 一致
SCR, SOL, STEPS = FILM["SCRAMBLE_STEP"], FILM["SOLVE_STEP"], FILM["moves"]
BEAT, BAR = 0.5, 2.0
N = int((T["total"] + 0.5) * SR)
MUS, FX = np.zeros((2, N)), np.zeros((2, N))
rng = np.random.default_rng(11)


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


TICK = lambda f=1900: tone(f, 0.05, a=0.001, d=90)
DING = lambda f=1320: tone(f, 1.4, d=4.5, harm=(1, 0.0, 0.22)) + tone(f * 2, 1.4, d=7) * 0.25
KICK = lambda: add(tone(52, 0.32, a=0.002, d=15, bend=-0.5), tone(150, 0.06, a=0.001, d=70, bend=-1.5) * 0.6)
BOOM = lambda: tone(38, 1.6, a=0.004, d=3.2, harm=(1, 0.4), bend=-0.3)
HAT = lambda: noise(0.05, 7000, 12000, a=0.001, d=80)
PLUCK = lambda f, d=10: tone(f, 0.6, a=0.002, d=d, harm=(1, 0.35, 0.12))


def click(turn):  # 魔方转一层：先是塑料摩擦的沙沙声，转到位时“咔”一下
    n = int((turn + 0.09) * SR); out = np.zeros(n)
    rub = swell(turn, 900, 3200, peak=0.7) * 0.22
    out[: len(rub)] += rub
    snap = add(noise(0.035, 1500, 7000, a=0.0005, d=160), tone(1150, 0.05, a=0.0005, d=110) * 0.5, tone(190, 0.08, a=0.001, d=55) * 0.7)
    i = int(turn * 0.86 * SR); out[i:i + len(snap)] += snap[: n - i]
    return out


# ───────────────────────── 配乐 ─────────────────────────
A1, A2, F2, C3, G2 = 55.0, 110.0, 87.31, 130.81, 98.0
CH = {  # 低音根音，和弦音
    "Am": (A2, [220.0, 261.63, 329.63, 392.0]), "F": (F2, [174.61, 220.0, 261.63, 329.63]),
    "C": (C3, [261.63, 329.63, 392.0, 493.88]), "G": (G2, [196.0, 246.94, 293.66, 392.0]),
}
LOOP = ["Am", "F", "C", "G"]
PENT = [440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66]  # A 小调五声
ARP = [0, 2, 1, 3, 2, 1, 3, 2]

# 开场：一条很低的长音，片名出现时一声闷响
put(MUS, pad([A1, A1 * 1.5, A2], 6.6, a=2.0, r=0.8), 0.0, 0.011)
put(FX, BOOM(), 1.2, 0.30); put(FX, DING(880.0), 1.25, 0.06); put(FX, DING(1318.5), 1.7, 0.04)
put(FX, swell(1.0, 300, 4000, peak=0.92), 5.5, 0.16)

# 拧乱：每拍一脚鼓，低音越来越响，一串往下乱跳的拨弦
for k in range(STEPS):
    t = T["scramble"] + k * SCR; up = k / (STEPS - 1)
    put(FX, click(SCR), t, 0.5, pan=0.25 * np.sin(k * 1.7))
    put(MUS, PLUCK(PENT[int(rng.integers(0, 8))], d=16), t, 0.05 + 0.05 * up, pan=0.4 * (-1) ** k)
    if k % 2 == 0: put(MUS, KICK(), t, 0.30 + 0.25 * up); put(MUS, tone(A2, 0.3, a=0.005, d=9, harm=(1, 0.3)), t, 0.10 + 0.14 * up)
    else: put(MUS, HAT(), t, 0.03 + 0.03 * up)
put(FX, BOOM(), T["scramble"] + STEPS * SCR, 0.8); put(FX, noise(1.6, 3000, 11000, a=0.002, d=3.5), T["scramble"] + STEPS * SCR, 0.07)

# 星盘、圆环：四个和弦两小节一换，12 秒处进来
bar0 = 6
for b in range(bar0, 29):
    t0 = b * BAR; root, notes = CH[LOOP[((b - bar0) // 2) % 4]]
    lv = 0.45 if t0 < 16 else 0.75 if t0 < T["rings"] else 1.0 if t0 < T["dive"] else 0.5
    put(MUS, pad(notes[:3], BAR + 0.8), t0, 0.017 * (0.7 + 0.5 * lv))
    if t0 >= 16 and t0 < T["dive"]: put(MUS, tone(root, 1.6, a=0.01, d=2.6, harm=(1, 0.25)), t0, 0.20 * lv)
    for e in range(8):
        if lv < 0.7 and e % 2: continue
        if t0 >= T["dive"] and e % 2: continue
        put(MUS, PLUCK(notes[ARP[e]] * 2), t0 + e * BEAT / 2, (0.075 if e % 2 == 0 else 0.05) * lv, pan=0.35 if e % 2 else -0.35)
    if T["rings"] <= t0 < T["dive"]:
        for k in range(4): put(MUS, KICK(), t0 + k * BEAT, 0.34); put(MUS, HAT(), t0 + (k + 0.5) * BEAT, 0.045)

# 小魔方一个个冒出来：细碎的亮点声
for t in np.arange(T["galaxy"] + 0.6, T["galaxy"] + 7.8, 0.085):
    put(FX, TICK(float(rng.choice(PENT)) * 3), t + float(rng.uniform(0, 0.03)), 0.022, pan=float(rng.uniform(-0.8, 0.8)))
# 数字滚动 16.5 → 22.5：一串计数声，落定时“叮”
for i in range(144):
    u = i / 143; put(FX, TICK(2200 + 500 * u), 16.5 + 6 * u, 0.035 * np.sin(np.pi * u) ** 0.5 + 0.006)
put(FX, DING(1046.5), 22.5, 0.13); put(FX, DING(1567.98), 22.56, 0.07); put(FX, BOOM(), 22.5, 0.35)

# 排成 20 圈：一阵风，然后 20 声一路升高的滴答；发光的那个出现时“叮”
put(FX, swell(3.2, 300, 3500, peak=0.5), T["rings"] + 0.6, 0.13)
for d in range(1, 21): put(FX, TICK(900 + 70 * d), T["rings"] + 0.8 + d * 0.13 + 2.3, 0.07, pan=0.5 * np.sin(d))
put(FX, DING(1318.5), T["rings"] + 5.6, 0.15); put(FX, DING(1975.5), T["rings"] + 5.75, 0.07)
put(FX, BOOM(), 46.0, 0.55)

# 俯冲回去：越来越急的风，落地一声闷响，然后空一拍
put(FX, swell(4.0, 250, 6000, peak=0.95), T["dive"], 0.24)
put(FX, BOOM(), 58.0, 0.5)

# 还原：一步一拍。鼓、低音、一路往上爬的音，每一步都有“咔”
SOLVE_CH = ["Am", "F", "C", "G", "Am"]
CLIMB = [0, 1, 2, 3, 1, 2, 3, 4, 2, 3, 4, 5, 3, 4, 5, 6, 4, 5, 6, 7]
for k in range(STEPS):
    t = T["solve"] + k * SOL; up = k / (STEPS - 1); root, notes = CH[SOLVE_CH[k // 4]]
    put(FX, click(SOL * 0.9), t, 0.6, pan=0.25 * np.sin(k * 1.7))
    put(MUS, KICK(), t, 0.42); put(MUS, HAT(), t + SOL / 2, 0.04 + 0.03 * up)
    put(MUS, tone(root, 0.45, a=0.005, d=6, harm=(1, 0.3)), t, 0.2); put(MUS, tone(root, 0.2, a=0.005, d=12, harm=(1, 0.3)), t + SOL / 2, 0.12)
    put(MUS, PLUCK(PENT[CLIMB[k]], d=7), t + SOL * 0.86, 0.10 + 0.06 * up)
    if k % 4 == 0: put(MUS, pad(notes[:3], 2.6), t, 0.02)

# 还原完成：一声重的，加一个明亮的大三和弦；然后 C → F → C 收住，正片在 77 秒结束
put(FX, BOOM(), T["done"], 0.95); put(FX, noise(2.4, 2500, 12000, a=0.002, d=2.2), T["done"], 0.09)
for i, f in enumerate((523.25, 659.25, 783.99, 1046.5, 1318.5)): put(FX, DING(f), T["done"] + 0.02 + 0.05 * i, 0.10)
put(FX, DING(1046.5), 70.5, 0.07)  # “上帝之数”出现
# (和弦, 起点, 小节长, 拨弦的音)：前两小节和原来 80 秒版一样，F 缩成一小节，最后回到 C，拨弦往上走到主音
TAIL = (("C", T["done"], 4.0, None), ("F", T["done"] + 4, 2.0, None), ("C", T["done"] + 6, 2.5, (659.25, 783.99, 1046.5)))
for j, (name, t0, length, last) in enumerate(TAIL):
    root, notes = CH[name]
    put(MUS, pad(notes[:3], min(length + 0.8, T["total"] - t0), a=0.3 if j == 0 else 0.8), t0, 0.017); put(MUS, tone(root, 3.0, a=0.01, d=1.4, harm=(1, 0.25)), t0, 0.13)
    plucks = last or [notes[ARP[e]] * 2 for e in range(int(round(length / BEAT)))]
    for e, f in enumerate(plucks): put(MUS, PLUCK(f, d=6), t0 + e * BEAT, 0.06 * (1 - 0.25 * j), pan=0.35 if e % 2 else -0.35)

# ───────────────────────── 混响和总线 ─────────────────────────
ir_n = int(1.8 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR * 3.6); ir[: int(0.012 * SR)] = 0


def master(mus, fx, total, fade_in, fade_out, wet_gain=None, out_gain=None):
    """混响、收尾的渐弱、软限幅。正片先做，定下混响量和总增益；片尾用同一套数，这样两段接起来音量对得上。"""
    n = mus.shape[1]
    dry = mus + fx
    send = mus * 0.25 + fx * 0.8
    size = 1 << int(np.ceil(np.log2(n + ir_n)))
    IR = np.fft.rfft(ir, size)
    wet = np.stack([np.fft.irfft(np.fft.rfft(send[c], size) * IR, size)[:n] for c in (0, 1)])
    if wet_gain is None: wet_gain = 0.22 * np.abs(send).max() / (np.abs(wet).max() + 1e-9)
    mix = (dry + wet * wet_gain).T
    end = int(total * SR); mix = mix[:end]
    if fade_in: k = int(fade_in * SR); mix[:k] *= np.linspace(0, 1, k)[:, None]
    k = int(fade_out * SR); mix[end - k:] *= np.linspace(1, 0, k)[:, None]
    mix = np.tanh(mix * 2.4) / 2.4
    if out_gain is None: out_gain = 0.89 / np.abs(mix).max()
    return mix * out_gain, wet_gain, out_gain


def save(path, mix):
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype("<i2").tobytes())


rms = lambda m, a, b: float(np.sqrt((m[int(a * SR):int(b * SR)] ** 2).mean()))
mix, WET, GAIN = master(MUS, FX, T["total"], 0, 2.2)
save("assets/sound.wav", mix)
print(f"assets/sound.wav  {T['total']:.1f}s  peak {np.abs(mix).max():.2f}  rms {rms(mix, 0, T['total']):.3f}")
for name, a, b in (
    ("片名", 0, T["scramble"]),
    ("拧乱", T["scramble"], T["scramble"] + STEPS * SCR),
    ("星盘", T["galaxy"], T["rings"]),
    ("圆环", T["rings"], T["dive"]),
    ("俯冲", T["dive"], T["solve"]),
    ("还原", T["solve"], T["done"]),
    ("结尾", T["done"], T["total"]),
):
    print(f"  {name} {a:>5g}–{b:<5g} rms {rms(mix, a, b):.3f}")

# ───────────────────────── 片尾（单独的文件，8 秒）─────────────────────────
# 安静的一段：C 大三和弦的长音垫底，一串慢的拨弦，字出现时一声“叮”。开头渐入、结尾渐出，所以接在任何片子后面都不会“咔”一下。
N2 = int((END_LEN + 0.5) * SR)
N = N2  # put() 按 N 截断
MUS2, FX2 = np.zeros((2, N2)), np.zeros((2, N2))
root, notes = CH["C"]
put(MUS2, pad(notes[:3], 7.6, a=1.2, r=2.0), 0.1, 0.017); put(MUS2, pad([C3 / 2, C3], 7.2, a=1.5, r=2.0), 0.2, 0.012)
put(FX2, DING(1046.5), 0.5, 0.06); put(FX2, DING(1567.98), 0.56, 0.035)  # “谢谢观看”出现
for e, f in enumerate((523.25, 783.99, 659.25, 1046.5, 783.99, 1318.5)):
    put(MUS2, PLUCK(f, d=5), 1.0 + e * 2 * BEAT, 0.055 * (1 - 0.1 * e), pan=0.35 if e % 2 else -0.35)
end_mix, _, _ = master(MUS2, FX2, END_LEN, 0.25, 2.5, WET, GAIN)
save("assets/end.wav", end_mix)
print(f"assets/end.wav  {END_LEN:.1f}s  peak {np.abs(end_mix).max():.2f}  rms {rms(end_mix, 0, END_LEN):.3f}（正片最后 4 秒 rms {rms(mix, T['total'] - 4, T['total']):.3f}）")
