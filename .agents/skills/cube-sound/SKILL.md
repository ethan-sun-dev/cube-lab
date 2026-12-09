---
name: cube-sound
description: 用 numpy 给魔方作品合成配乐和音效：和画面共用一套时间点、每一步转动落在拍子上、同一 numpy 版本下逐字节可复现、交付前怎么量音量。做或改声音前使用。Synthesize music and sound effects with numpy, beat-locked to cube moves.
license: CC-BY-NC-4.0
compatibility: 需要 Python 3 和 numpy（仓库根 requirements.txt）；量成片音量要 FFmpeg。不依赖任何特定的 AI 工具或模型。
metadata:
  project: cube-lab
  version: "1.0"
---

# 用代码合成声音

**中文** | [English](SKILL.en.md)

示范在 `videos/01-gods-number/tools/sound.py`：不用采样、不用模型，全部 numpy 合成。随机数用固定种子，逐字节一致只在使用同一份代码和同一 numpy 版本时成立。

## 环境

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt   # 仓库根，只需要 numpy
cd videos/01-gods-number && ../../.venv/bin/python tools/sound.py
```

wav 不进 git，下载代码后自己生成。

## 做法

- **一套时间点。** `sound.py` 里的 `T`、每步时长和 `film.js` 里的 `T`、`SCRAMBLE_STEP`、`SOLVE_STEP` 是同一套数，改的时候两边一起改。
- **定拍子，让转动落在拍上。** 01 是 120 BPM（一拍 0.5 秒）：拧乱每步 0.25 秒（半拍），还原每步 0.5 秒（一拍）。
- **两条总线。** 音乐（`MUS`）和音效（`FX`）分开叠，最后再混；`put(bus, sig, t, gain, pan)` 把一段信号放到某个时刻。
- **转动声分两段**（`click(turn)`）：先是塑料摩擦的沙沙声，转到位时“咔”一下。左右声像随步数轻轻摆动，避免每下都一样。撞击、爆炸类声音用噪声加物理过程，不用有音高的合成器音色。
- **音乐跟着画面的段落走**：拧乱段每步一个拨弦、隔步一个底鼓；还原段每拍一步，旋律一步步往上爬；第 20 步落定时一声低频“轰”加一串上行的“叮”。
- **片尾单独一条 wav**，开头的音量要和正片结尾接得上（01 的正片最后 4 秒 rms 0.084，片尾 0.072）。
- 脚本最后打印每一段的峰值和均方根，留作核对。

## 交付前

- 母带峰值留到约 −1 dBFS。
- 渲染器在 AAC 编码后会做真峰值保护，响的段落可能再低零点几 dB。用 `ffmpeg -i out/x.mp4 -af ebur128=peak=true -f null -` 测量 MP4 里的音轨，查看输出汇总中 `True peak` 下的 dBFS 读数。
- 大多数 AI 模型听不到声音。不能听的，交付时如实说“只按数字核对过”，请人听一遍。
