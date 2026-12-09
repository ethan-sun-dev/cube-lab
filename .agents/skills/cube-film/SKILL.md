---
name: cube-film
description: 用代码做魔方视频（HyperFrames + Three.js，不用视频生成模型）：立项、分镜、样帧、样片、全片、渲染的流程，画面质量标准，HyperFrames 的已知坑（多入口、竖版安全区、AAC 真峰值、本机字体）。在 cube-lab 里新做或修改任何视频前使用。Make Rubik's-cube films from code with HyperFrames and Three.js — workflow, quality bar, known pitfalls.
license: CC-BY-4.0
compatibility: 需要 Node.js ≥22.19、FFmpeg、联网（HyperFrames 0.10.18 经 npx 运行，首次自动下载 headless Chrome；GSAP 走 CDN）。任何能读文件、跑命令的 AI 编程工具都能用；能看图的模型可以自己检查截帧。
metadata:
  project: cube-lab
  version: "1.0"
---

# 做一支魔方片

**中文** | [English](SKILL.en.md)

这个系列的片子全部由 AI 写代码逐帧算出来，不用视频生成模型。工具是 HyperFrames（把 HTML 逐帧渲染成视频，命令行固定 `npx --yes hyperframes@0.10.18`）加 Three.js。示范工程是 `videos/01-gods-number/`，动手前先读它的 `BRIEF.md`。

讲事实、做转动动画时配合 `cube-truth`，做声音配合 `cube-sound`。HyperFrames 本身的写法查 `npx hyperframes docs <topic>`，或 https://hyperframes.heygen.com/llms.txt 。

## 流程：上一步没确认，不做下一步

1. **立项**：新建 `videos/NN-英文短名/`（编号按立项顺序），先写 `BRIEF.md`：讲什么、给谁看、一句话、要求和否定过的方向、状态。和人对齐方向再动手。
2. **查事实**：讲事实的片子先查一手来源，写 `SOURCES.md`（见 `cube-truth`）。
3. **分镜表 + 3 张样帧**，其中至少一张贴近主角的特写。等人确认。
4. **前 10–20 秒样片**。等人确认。
5. **铺全片**：做完一章，截图检查一章。
6. **合声音**，`check` 无错误后渲染。

方向被否了的试片挪进 `work/NN-短名/drafts/vN-短名/`，在工作记录里写清为什么没过，不删。

## 画面标准

- **是电影，不是动态 PPT。** 要有场景、灯光、镜头运动。文字只当字幕：一句字幕对应画面上一个动作。
- **主角经得起特写。** 3D 主角从一开始就按特写的精细度做（圆角块、贴纸的厚度和高光、缝隙）。只给远景的样帧看不出模型粗糙，到成片才被否。
- **一个主角。** 背景可以有几千个魔方，观众的眼睛只跟一个。
- **魔方的转动必须是真的。** 画面上的每一步都用 `cube.js` 算，序列先用脚本验过（见 `cube-truth`）。
- 静音看也要能看懂。

## 新开一集

- 从 `videos/01-gods-number/` 复制 `cube.js`、`film-data.json`、`film-sequence.js`、`tools/verify.mjs`、`tools/stage.sh`、`assets/vendor/three/`、`package.json`、`hyperframes.json`、`meta.json`、`AGENTS.md` 和 `AGENTS.en.md`，改 `package.json` 的 name 和 `meta.json`，并更新两份作品说明。`stage.sh` 也在本技能的 `scripts/` 里。
- 在 `film-data.json` 里换成新一集的序列、步数和时间表，并按新序列的预期结果调整 `tools/verify.mjs`。更新 `package.json` 的 render 脚本和 `-o` 文件名。
- 每一集是独立工程，集与集之间不互相引用文件。`cube.js` 改进后要同步到各集时逐个复制，并各自跑 `npm run verify`。

## HyperFrames 的已知坑（0.10.18 实测）

- **一个工程只认一个根合成。** 根目录放多个带 `data-composition-id` 的 HTML，`check` 报 `multiple_root_compositions`。横版放 `index.html`；竖版、英文版、片尾放 `compositions/`，各写成完整的 HTML 文档，用 `render -c compositions/x.html -o out/x.mp4` 渲染。文件里的路径从视频目录算起。
- **`check` 和 `snapshot` 只看 `index.html`。** 查别的入口：`bash tools/stage.sh compositions/x.html <临时目录>`，再进临时目录跑。
- **一个 3D 场景供多个入口。** 画布宽高决定横竖，画布上的 `data-shot` 决定走哪张镜头表。竖版单独一张镜头表，不要裁横版。
- **竖版安全区（1080×1920）**：`check` 用 TikTok、Reels、Shorts 三家的交集，字放在 y 288–1248、x 120–888 里，y 840 以下右边收到 780。它量的是字体内容区，比 `line-height: 1` 的盒子上面多出约 0.2em。
- **可替换的字做成变量。** `data-composition-variables` + `data-var-text`；渲染时 `--variables-file x.json` 覆盖，值为空字符串配 `div:empty { display: none }` 可隐藏一行。
- **AAC 真峰值保护。** 渲染器把音轨压成 AAC 后会量真峰值，超过 −1 dBTP 会再限幅重编，响的段落可能比母带低零点几 dB。交付前量 mp4 里的音轨，不只量 wav。
- **字体。** 01 的中文用 macOS 本机字体（`local()`），`check` 会给 `font_face_local_only` 提示，换系统渲染字会变。要跨系统一致，就把可再分发的开源字体放进 `assets/fonts/` 用 `@font-face` 引用。
- **确定性。** 每一帧只由时间决定：不用 `Date.now()`、不带种子的随机数、定时器、无限循环的动画。

## 检查和渲染

```bash
npm run verify                          # 魔方序列自检
../../.venv/bin/python tools/sound.py   # 生成 assets/*.wav
npm run check                           # 横版入口
bash tools/stage.sh compositions/vertical.html /tmp/x && (cd /tmp/x && npx --yes hyperframes@0.10.18 check)
npx --yes hyperframes@0.10.18 snapshot --at 2,10,30   # 截帧
npm run render:h                        # 其他入口见 package.json
```

## 交付前诚实说明

- `check` 通过不代表好看。改过的地方要截帧检查：能看图的模型自己看；不能看图的，把截帧交给人看，不要说“看过了”。
- 声音同理：能听音频的模型才能说“听过”；否则如实说“只按数字核对过”，请人听一遍。
- 成片、样帧、工作记录放仓库根的 `work/`（不进 git）。
