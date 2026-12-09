# cube-lab

以魔方为主题、全部由 AI 写代码做出来的系列：视频、游戏、可视化。公开源码，仅供学习研究，禁止商用（见 `LICENSE`）。

## 目录

```
.claude/skills/     做这个系列的经验，做事前先读对应的那个
  cube-film/        做视频：流程、画面标准、HyperFrames 的坑
  cube-truth/       魔方模型 cube.js、转动验证、事实核查、不能说的话
  cube-sound/       用 numpy 合成配乐和音效
videos/
  01-gods-number/   上帝之数：魔方最多 20 步（3D，77 秒，横竖版、中英文）——已完成
games/              （计划中）
work/               本地工作区，不进 git：成片、样帧、过程记录、试片
```

## 约定

- 每个作品一个目录：`videos/NN-英文短名/`、`games/NN-英文短名/`，编号按立项顺序。
- 根下放 `BRIEF.md`（讲什么、怎么做、当前状态）。讲事实的作品再放 `SOURCES.md`。这两份是公开的，只写作品本身。
- 作品之间不互相引用文件；共用的知识写进 `.claude/skills/`。
- **过程文件和成片不进仓库**：渲染出来的 mp4、样帧、截图、内部工作记录、试片都放 `work/NN-短名/`。`assets/*.wav` 由脚本生成，也不提交。
- 仓库里不放公司标识、内部路径、个人隐私信息、平台账号信息。片尾落款只用“老孙 | Ethan Sun”（英文 Ethan Sun）。
- 项目说明写 `AGENTS.md`，不建 `CLAUDE.md`。

## 流程

立项写 `BRIEF.md` → 分镜表加 3 张样帧 → 前 10–20 秒样片 → 铺全片 → 合声音，`check` 无错误后渲染到 `out/`（再挪进 `work/`）。上一步没确认，不做下一步。细节见 `cube-film`。

## 环境

- Node.js 22+、FFmpeg；HyperFrames 用 `npx --yes hyperframes@0.10.18`，第一次运行会自己下载 headless Chrome。
- Python 3：`python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`（只需要 numpy）。

## 提交

- GitHub 账号 ethan-sun-dev；提交身份 `Ethan Sun <297407535+ethan-sun-dev@users.noreply.github.com>`。
