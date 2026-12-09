---
name: cube-truth
description: 让魔方作品“说的对、拧的真”：魔方状态模型 cube.js（附在 scripts/）、用脚本验证一串转动、事实核查和 SOURCES.md 写法、已核实的魔方事实和常见错误说法。写字幕、做转动动画、写解法或游戏逻辑前使用。Rubik's-cube state model, move verification, verified facts and common false claims.
license: CC-BY-NC-4.0
compatibility: scripts/ 里的代码需要 Node.js 和 three（npm i three）。不依赖任何特定的 AI 工具或模型。
metadata:
  project: cube-lab
  version: "1.0"
---

# 说的对、拧的真

**中文** | [English](SKILL.en.md)

这个系列的卖点是“看到的都是真的”：画面上每一步转动都对应一个真实可达的魔方状态，屏幕上每一句话都有来源。AI 写出来的东西“像”很容易，“是”要查得了。

## 魔方模型：`scripts/cube.js`

本技能附带一份 `scripts/cube.js`（和 `videos/01-gods-number/cube.js` 相同），只依赖 three 的 `Vector3`、`Quaternion`，浏览器和 node 都能跑。视频、游戏、可视化都可以复制它来用。

```js
import { Vector3 } from "three";
import { parse, statesAfter, poseAt } from "./cube.js";

const homes = [];  // 26 个小块的初始坐标，x、y、z ∈ {−1, 0, 1}，去掉中心
for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++)
  if (x || y || z) homes.push(new Vector3(x, y, z));

const seq = parse("R U R' U'");          // 标准记号：U D L R F B，' 逆时针，2 半圈
const keys = statesAfter(homes, seq);    // keys[n] = 做完 n 步后 26 个小块的 {pos, quat}
const pose = poseAt(keys, seq, i, p, k); // 第 i 步转到 p（0..1）时第 k 个小块的姿态
```

- 每步结束后坐标四舍五入回整数，误差不累积。
- 记号以“从外面看这一面顺时针”为正。坐标系：y 向上（U），x 向右（R），z 朝前（F）。
- 只支持面转（U D L R F B）。中层转（M E S）、整体转（x y z）、宽转（Rw）要用的话先扩展 `MOVES` 并补验证。

## 规则

1. **画面上出现、游戏里判定的每一串转动，都要有一个脚本验证它的结果。** 照 `scripts/verify-superflip.mjs` 写：断言步数、断言做完后每个小块的位置和朝向。验证不通过就不渲染、不发布。
2. **画面和验证用同一份代码。** 动画从 `cube.js` 取姿态，不另写一套“看起来像”的转动。
3. **讲事实先查一手来源。** 写在作品目录的 `SOURCES.md`：说法 | 结论 | 来源；再列“不能说的”和“画面上的简化”。示意图在画面上标“示意”。
4. **算得出来的数自己算一遍**（状态数、时间换算），在 `SOURCES.md` 里写“自己算的”。
5. **会变的事实用之前重查**，比如速拧纪录。不要凭模型记忆写数字。

## 已核实的事实（2026-12 核查，来源见 `videos/01-gods-number/SOURCES.md`）

- 三阶魔方状态数 43,252,003,274,489,856,000 = 8!·3⁷·12!·2¹¹ ÷ 2（中心不动，不算整体转向）。
- 上帝之数是 20：一个面转 90° 或 180° 都算一步（半圈计数 HTM）。只算 90° 为一步（四分之一圈计数 QTM）时是 26（2014 年证明）。
- 2010 年 7 月由 Rokicki、Kociemba、Davidson、Dethridge 公布；论文 2013 年刊于 SIAM J. Discrete Math. 27(2)。
- 超级翻转：`U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2`，自逆；Michael Reid 1995 年证明它需要 20 步。
- 通行配色：白顶绿前时，红右、橙左、蓝后、黄底。

## 不能说的

- 只说“20 步”不说怎么算一步。
- “计算机算出了每种状态的最短解法”：证明只给每种状态找到不超过 20 步的解，没有逐个求最短。
- “大多数状态需要 20 步”：绝大多数是 17 或 18 步；需要 20 步的极少。
- “超级翻转是最难的／唯一需要 20 步的”：同样需要 20 步的估计有几亿种。
- “人类高手也是 20 步还原”：人用的方法通常要 40 步以上。

## 商标

“Rubik's”是注册商标。项目名、文件名、logo 里不用；正文或片名里描述性地提到可以。不出现官方标志。
