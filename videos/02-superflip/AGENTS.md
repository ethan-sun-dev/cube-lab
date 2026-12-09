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
| 中文横版片尾（8 秒） | `compositions/end.html` | `npm run render:end-h` |
| 中文竖版片尾（8 秒） | `compositions/end-vertical.html` | `npm run render:end-v` |
| 英文竖版片尾（8 秒） | `compositions/end-vertical-en.html` | `npm run render:end-v-en` |
| 封面方案 1–3，横版和竖版 | `compositions/cover-N.html`、`cover-N-vertical.html` | `npm run covers`（只截图） |

三版共用 `film-data.json` 的段落、动作时间与公式。`film-sequence.js` 调用 `cube.js` 解析转动。`film.js` 用同一个 move 对象算姿态与箭头，`film-copy.js` 据此生成公式高亮和逐手字幕。临时贴面字母只在讲记号时显示。

文字的淡入、淡出、交叠和公式高亮的渐变都在 `film-copy.js` 里按时间算出来，时长和位移集中在 `text-motion.js`，片尾的 `end.js` 用同一套。不用 CSS 的 transition 和 animation，任意一帧单独截出来都一样。

片尾和封面借正片的一帧当画面：画布上写 `data-at`（正片里的时间）等属性，`film.js` 就停在那一刻。片尾的出字时间读 `film-data.json` 的 `end`，声音是 `assets/end.wav`。标题和封面方案见 [TITLES.md](TITLES.md)。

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
bash tools/stage.sh compositions/end.html ../../work/02-superflip/check-end
(cd ../../work/02-superflip/check-end && npx --yes hyperframes@0.10.18 check)
npx --yes hyperframes@0.10.18 snapshot --at 8.1,36.55,78.8 --no-end --keep -o ../../work/02-superflip/samples
npm run covers
```

两个竖版片尾照 `end.html` 的办法各查一遍。`tools/sound.py` 一次生成两条声音：三个正片入口共用 `assets/sound.wav`，三个片尾入口共用 `assets/end.wav`。样帧存入仓库根的 `work/02-superflip/`。本机宋体和苹方由 CSS 的 `local()` 加载，GSAP 由 CDN 加载。
