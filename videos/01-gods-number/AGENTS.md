# 01 上帝之数

**中文** | [English](AGENTS.en.md)

这支 77 秒的短片用 HyperFrames 和 Three.js 计算画面，用 numpy 合成声音。立项和入口见 [BRIEF.md](BRIEF.md)，事实和来源见 [SOURCES.md](SOURCES.md)。

## 动手前

- 做或改视频先读 [cube-film](../../.agents/skills/cube-film/SKILL.md)。
- 写事实或字幕、做转动动画先读 [cube-truth](../../.agents/skills/cube-truth/SKILL.md)。
- 做或改声音先读 [cube-sound](../../.agents/skills/cube-sound/SKILL.md)。

## 入口

`index.html` 是横版正片，也是 `npm run check` 默认检查的入口。`compositions/` 里的五个 HTML 都是独立的根入口。对应的 render 脚本通过 `render -c` 选入口，命令见下表。其他入口的检查方法见 [cube-film](../../.agents/skills/cube-film/SKILL.md)。

| 入口 | 渲染命令 |
| --- | --- |
| `index.html` | `npm run render:h` |
| `compositions/vertical.html` | `npm run render:v` |
| `compositions/vertical-en.html` | `npm run render:v-en` |
| `compositions/end.html` | `npm run render:end-h` |
| `compositions/end-vertical.html` | `npm run render:end-v` |
| `compositions/end-vertical-en.html` | `npm run render:end-v-en` |

## 本地检查

按 [仓库 README](../../README.md) 创建根目录的 `.venv` 并安装 numpy，再在本目录运行以下命令。Windows 原生终端把 `.venv/bin/` 换成 `.venv\Scripts\`。

```bash
npm ci
../../.venv/bin/python tools/sound.py   # 生成 assets/sound.wav 和 assets/end.wav
npm run verify                          # 验证 20 步超级翻转及其逆过程
npm run check                           # 检查横版入口
npm run dev                             # 浏览器预览，前台运行时按 Ctrl+C 退出
```

渲染输出在 `out/`。成片、样帧和工作记录放仓库根的 `work/01-gods-number/`。
