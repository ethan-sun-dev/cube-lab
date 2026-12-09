# 02 超级翻转

**中文** | [English](AGENTS.en.md)

本集用 HyperFrames 和 Three.js 计算 115 秒正片，用 numpy 合成声音。制作规格见 [BRIEF.md](BRIEF.md)，事实和例图见 [SOURCES.md](SOURCES.md)，逐镜安排与样帧时间点见 [STORYBOARD.md](STORYBOARD.md)。

修改前按内容阅读 [cube-film](../../.agents/skills/cube-film/SKILL.md)、[cube-truth](../../.agents/skills/cube-truth/SKILL.md) 和 [cube-sound](../../.agents/skills/cube-sound/SKILL.md)。

## 入口

| 画幅与语言 | HTML | 渲染命令 |
| --- | --- | --- |
| 中文横版 | `index.html` | `npm run render:h` |
| 中文竖版 | `compositions/vertical.html` | `npm run render:v` |
| 英文竖版 | `compositions/vertical-en.html` | `npm run render:v-en` |

三版共用 `film-data.json` 的段落、动作时间与公式。`film-sequence.js` 调用 `cube.js` 解析转动。`film.js` 用同一个 move 对象算姿态与箭头，`film-copy.js` 据此生成公式高亮和逐手字幕。临时贴面字母只在讲记号时显示。

## 本地复核

按[仓库说明](../../README.md)在根目录装好 numpy，在本集目录运行：

```sh
npm ci
../../.venv/bin/python tools/sound.py
npm run verify
npm run check
bash tools/stage.sh compositions/vertical.html ../../work/02-superflip/check-zh
(cd ../../work/02-superflip/check-zh && npx --yes hyperframes@0.10.18 check)
bash tools/stage.sh compositions/vertical-en.html ../../work/02-superflip/check-en
(cd ../../work/02-superflip/check-en && npx --yes hyperframes@0.10.18 check)
npx --yes hyperframes@0.10.18 snapshot --at 8.1,36.55,78.8 --no-end --keep -o ../../work/02-superflip/samples
```

三个入口共用生成的 `assets/sound.wav`。样帧存入仓库根的 `work/02-superflip/`。本机宋体和苹方由 CSS 的 `local()` 加载，GSAP 由 CDN 加载。
