# cube-lab

**中文** | [English](README.en.md)

**以魔方为主题、全部由 AI 写代码做出来的作品系列：视频、游戏、可视化。**

没用视频生成模型。每一帧画面、每一个声音，都是 AI 写的代码算出来的；魔方的每一步转动都是真的，用脚本验证过。

> 公开源码，**允许非商业使用，禁止商用**。见 [许可](#许可)。

## 作品

| 编号 | 作品 | 类型 | 状态 |
| --- | --- | --- | --- |
| 01 | [上帝之数：魔方最多 20 步](videos/01-gods-number/) | 3D 短片，77 秒，横版、竖版、英文竖版，另有 8 秒片尾 | 已完成 |
| — | 魔方小游戏 | 游戏 | 计划中 |

### 01 上帝之数

一个魔方有 43,252,003,274,489,856,000 种样子，但不管多乱，最多 20 步就能还原。片子让你亲眼数出这 20 步：魔方被拧乱 20 下，变成“超级翻转”；再按同样的 20 步一步步还原。

为什么拧乱和还原能用同一串？因为超级翻转的这个公式自己就是自己的逆。`npm run verify` 会用代码把这件事验一遍。说法和来源见 [SOURCES.md](videos/01-gods-number/SOURCES.md)。

## 自己渲染

仓库里不放成片，下载代码后自己渲染。

**需要：**

- Node.js 22.19 或更新（HyperFrames 0.10.18 要求 ≥22.19.0）
- FFmpeg
- Python 3（只用到 numpy）
- 渲染时要联网（`npx` 从 npm 下载 HyperFrames 0.10.18；第一次会自动下载 headless Chrome；动画库 GSAP 从 CDN 加载）
- 中文字体用的是 macOS 自带的宋体和苹方。在 Windows、Linux 上也能渲染，但中文会换成系统里别的字体。

**步骤：**

```bash
git clone https://github.com/ethan-sun-dev/cube-lab.git
cd cube-lab

# 1. 声音：用 numpy 合成，生成 assets/sound.wav 和 assets/end.wav
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cd videos/01-gods-number
../../.venv/bin/python tools/sound.py
```

Windows 原生终端把 `.venv/bin/` 换成 `.venv\Scripts\`。用 `.venv` 的 Python 运行声音脚本。`npm run sound` 按 `PATH` 查找 `python3`。

```bash
# 2. 安装依赖并检查
npm ci
npm run verify
npm run check     # 横版入口的 lint/布局检查；其他入口见 .agents/skills/cube-film

# 3. 预览（浏览器里拖时间轴看；会占住终端，渲染前 Ctrl+C 退出或另开一个终端）
npm run dev

# 4. 渲染，输出到 out/
npm run render:h          # 横版正片 1920×1080
npm run render:v          # 竖版正片 1080×1920
npm run render:v-en       # 英文竖版正片
npm run render:end-h      # 横版片尾（另有 render:end-v、render:end-v-en）
```

渲染时间看机器，77 秒的正片要逐帧算 2310 帧，耐心等。

## 用 AI 一起做：技能对所有模型通用

这个系列本身就是和 AI 编程工具一起做的。做的过程中积累的经验，整理成了三个技能（skill），放在 [`.agents/skills/`](.agents/skills/)。

技能用的是 [Agent Skills 开放格式](https://agentskills.io)：每个技能是一个文件夹，里面一份 `SKILL.md`（开头几行写名字和用途，下面是普通 Markdown），有的还附带脚本。内容不绑定任何一家的模型或工具，规则对所有模型一样。每个技能有中文 `SKILL.md` 和英文 `SKILL.en.md` 两份，内容相同。

| 技能 | 讲什么 | 附带 |
| --- | --- | --- |
| [cube-film](.agents/skills/cube-film/SKILL.md) | 做一支片子的流程（立项 → 样帧 → 样片 → 全片 → 渲染）、画面标准、HyperFrames 的已知坑 | `stage.sh` |
| [cube-truth](.agents/skills/cube-truth/SKILL.md) | 魔方状态模型、怎么验证一串转动、事实核查、常见的错误说法 | `cube.js`、`verify-superflip.mjs` |
| [cube-sound](.agents/skills/cube-sound/SKILL.md) | 用 numpy 合成配乐和音效，让每一步转动落在拍子上 | — |

**怎么用：**

- **支持 Agent Skills 的工具**：打开仓库就能用，它们会从 `.agents/skills/` 自己发现。Claude Code 读 `.claude/skills/`，仓库里这是指向同一目录的链接。
- **读 `AGENTS.md` 的工具**：[AGENTS.md](AGENTS.md)（英文 [AGENTS.en.md](AGENTS.en.md)）里有一张表，告诉 AI 做什么事之前读哪份技能。
- **其他任何模型（网页聊天也行）**：把对应的 `SKILL.md` 内容贴进对话，或者让它先读这个文件。
- **只想要魔方模型**：复制 `.agents/skills/cube-truth/scripts/cube.js`，装 `three`，就能在自己的视频、游戏、可视化里用。

> Windows 上如果没开 git 的符号链接支持，`.claude/skills` 会变成一个小文本文件。不影响其他工具；用 Claude Code 的话，把 `.agents/skills` 复制一份到 `.claude/skills` 即可。

## 目录

```
.agents/skills/      经验整理成的技能（通用格式，附脚本）
videos/
  01-gods-number/    上帝之数
    BRIEF.md         这支片子讲什么、怎么做的（英文 BRIEF.en.md）
    SOURCES.md       片中每个说法的来源、不能说的话（英文 SOURCES.en.md）
    index.html       横版入口；compositions/ 里是竖版、英文版、片尾
    film.js          3D 场景、灯光、镜头
    cube.js          魔方模型：转动记号 → 每个小块的位置和朝向
    tools/           sound.py（声音）、verify.mjs（自检）、stage.sh（检查别的入口）
```

## 用到的工具

- [HyperFrames](https://hyperframes.heygen.com)：把 HTML 逐帧渲染成视频（固定版本 0.10.18）
- [three.js](https://threejs.org)：3D（r170，MIT 许可，文件随仓库附带）
- [GSAP](https://gsap.com)：字幕和版面动画
- numpy：合成声音

## 许可

- **代码**：[PolyForm Noncommercial 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0)
- **内容**（文档、分镜、字幕、技能、图片，以及用本仓库渲染出的视频和声音）：[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)
- 第三方文件保留各自的许可（three.js 为 MIT）。

可以学习、研究、修改、非商业地分享，分享时注明出处。**任何商业使用都不允许**，包括用作商业内容的素材、放进收费课程或产品。这是对本项目自有材料的概括，具体以 `LICENSE` 中对应许可为准。three.js 按 MIT 许可使用。严格说，这是“源码公开”，不是 OSI 定义的开源。详见 [LICENSE](LICENSE)。

“Rubik's”是其所有者的注册商标。本项目与商标所有者无关，未获其授权；这个词只用于指称这种益智玩具。

