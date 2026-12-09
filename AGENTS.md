# cube-lab

**中文** | [English](AGENTS.en.md)

以魔方为主题、全部由 AI 写代码做出来的系列：视频、游戏、可视化。原创代码采用 MIT 许可证，原创内容采用 CC BY 4.0，均可商用（见 `LICENSE`）。

## 给 AI 工具：先读技能

不管用哪家模型、哪个工具，动手前先读对应的技能文件（Agent Skills 开放格式，就是普通 Markdown）：

| 要做的事 | 先读 |
| --- | --- |
| 做或改视频 | `.agents/skills/cube-film/SKILL.md` |
| 写字幕和事实、做转动动画、写解法或游戏逻辑 | `.agents/skills/cube-truth/SKILL.md` |
| 做或改声音 | `.agents/skills/cube-sound/SKILL.md` |

每个技能另有英文版 `SKILL.en.md`，内容相同；和用户用英文交流时读英文版。支持技能的工具会自己从 `.agents/skills/` 发现它们；`.claude/skills` 是指向同一个目录的链接。不支持的，照上表直接读文件。技能里的规则对所有模型一样；“能不能看图、能不能听声音”按你自己的能力如实说。

## 目录

```
.agents/skills/     做这个系列的经验（唯一一份，改这里）
  cube-film/        做视频：流程、画面标准、HyperFrames 的坑；scripts/stage.sh
  cube-truth/       魔方模型、转动验证、事实核查、不能说的话；scripts/cube.js、verify-superflip.mjs
  cube-sound/       用 numpy 合成配乐和音效
.claude/skills      → .agents/skills 的链接
videos/
  01-gods-number/   上帝之数：魔方最多 20 步（3D，77 秒，横竖版、中英文）——已完成
games/              （计划中）
work/               本地工作区，不进 git：成片、样帧、过程记录、试片
```

## 约定

- 每个作品一个目录：`videos/NN-英文短名/`、`games/NN-英文短名/`，编号按立项顺序。
- 根下放 `BRIEF.md`（讲什么、怎么做、当前状态）。讲事实的作品再放 `SOURCES.md`。这两份是公开的，只写作品本身。
- 作品之间不互相引用文件；共用的知识写进 `.agents/skills/`。技能要对所有模型通用：不写某个工具专有的命令或功能，`name` 和目录名一致（小写字母、数字、连字符），`description` 不超过 1024 字。技能里的 `scripts/cube.js` 和 `videos/*/cube.js` 改了要保持一致。
- **过程文件和成片不进仓库**：渲染出来的 mp4、样帧、截图、内部工作记录、试片都放 `work/NN-短名/`。`assets/*.wav` 由脚本生成，也不提交。
- 仓库里不放公司标识、内部路径、个人隐私信息、平台账号信息（公开的 GitHub 用户名和 noreply 提交邮箱除外）。片尾落款只用“老孙 | Ethan Sun”（英文 Ethan Sun）。
- **公开文档中英双语**：中文是 `X.md`，英文是同目录的 `X.en.md`（技能是 `SKILL.md` / `SKILL.en.md`），两份内容一致，开头互相链接。改一份就同步改另一份。适用于 README、AGENTS、技能、各作品的 BRIEF 和 SOURCES；代码注释用中文。
- 项目说明写 `AGENTS.md`，不建 `CLAUDE.md`。

## 流程

立项写 `BRIEF.md` → 分镜表加 3 张样帧 → 前 10–20 秒样片 → 铺全片 → 合声音，`check` 无错误后渲染到 `out/`（再挪进 `work/`）。上一步没确认，不做下一步。细节见 `cube-film`。

## 环境

- Node.js ≥22.19、FFmpeg；HyperFrames 用 `npx --yes hyperframes@0.10.18`，第一次运行会自己下载 headless Chrome。
- Python 3：`python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`（只需要 numpy）。

## 提交

- GitHub 账号 ethan-sun-dev；提交身份 `Ethan Sun <297407535+ethan-sun-dev@users.noreply.github.com>`。
