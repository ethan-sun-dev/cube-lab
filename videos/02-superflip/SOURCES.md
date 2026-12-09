# 02 超级翻转：事实和来源

**中文** | [English](SOURCES.en.md)

核查日期为 2026-12-09。这里讨论普通单色中心的三阶魔方。下文的「最少步数」指在给定计步规则下，从指定局面还原所需的最短长度。cube20.org 首页直连不稳定时，可用 [Internet Archive 2026-12-02 的首页快照](https://web.archive.org/web/20261202192210/https://www.cube20.org/) 复核。

## 片里要说的

| 说法 | 核查结论 | 来源 | 核查日期 |
| --- | --- | --- | --- |
| 超级翻转的每个块都在原位，12 条棱全部翻面 | 已核实。8 个角块的位置和朝向都与还原态相同，6 个中心仍在各自的面。每条棱仍在由它两种颜色确定的棱位，但两张贴纸朝向对调。按本集配色，白绿棱在白顶与绿前之间，超级翻转时绿贴纸朝顶、白贴纸朝前。 | [Rokicki 等人论文 §2](https://tomas.rokicki.com/rubik20.pdf#page=2)；[Kociemba 的块与朝向定义](https://kociemba.org/math/cubielevel.htm)；[Cubing Standards 草案 §1.2–1.3](https://standards.cubing.net/draft/1/fundamental-cube-terms/) | 2026-12-09 |
| 同一套超级翻转转法做两遍就还原 | 已核实，由状态的结构推出。一整套转法结束时，各块回到各自起始位置，唯一看得见的变化是每个棱位的棱块翻面。第二遍会对同一条棱再做一次同样的朝向交换，两次交换相消，角块照样回到起始朝向。这就是超级翻转自逆。用 `cube.js` 复核（自己算的）。连做两遍后所有块回到原位，棱块和角块的朝向全部还原。 | [Rokicki 等人论文 §2](https://tomas.rokicki.com/rubik20.pdf#page=2)；[Kociemba 的块与朝向合成规则](https://kociemba.org/math/cubielevel.htm)；[Reid 1997 年的公式原帖](https://cube20.org/cubelovers/CL23/045.txt) | 2026-12-09 |
| 一个面转 90° 或 180° 都算一步 | 已核实。一个外层面顺时针或逆时针转 90°，或者转半圈，各算一步。整体换个观察方向不计步。论文称这个口径为半圈计数（HTM）。 | [Rokicki 等人论文 §1](https://tomas.rokicki.com/rubik20.pdf#page=1)；[研究团队的两种计步说明](https://www.cube20.org/qtm/) | 2026-12-09 |
| 面名记号为顶 `U`、底 `D`、左 `L`、右 `R`、前 `F`、后 `B` | 已核实。`R` 是右面顺时针转 90°，`R'` 是右面逆时针转 90°，`R2` 是右面转 180°。顺逆时针都从被转面的外侧正对该面判定，与 `cube.js`「从外面看这一面顺时针为正」的记号约定一致。 | [Cubing Standards 草案 §1.1.2](https://standards.cubing.net/draft/1/fundamental-cube-terms/)；[WCA 规则 12a](https://www.worldcubeassociation.org/regulations/#12a) | 2026-12-09 |
| 到 1995 年 1 月，超级翻转已有 20 步解法 | 已核实。Dik T. Winter 在 1992 年 5 月已发出一套 20 步解法。它说明 20 步够用。 | [Winter 1992 年 5 月的原帖](https://cube20.org/cubelovers/CL08/063.txt) | 2026-12-09 |
| 1995 年 1 月，Michael Reid 证明超级翻转用 19 步或更少无法还原，它是第一个被证明最少需要 20 步的局面 | 已核实。Reid 于 1995 年 1 月 18 日公布结果。结合已有的 20 步解法，最短长度恰为 20。从三阶魔方整体看，这把最坏情况下的已知下界提高到 20。 | [Reid 1995 年 1 月 18 日的原帖](https://www.math.rwth-aachen.de/~Martin.Schoenert/Cube-Lovers/michael_reid__superflip_requires_20_face_turns.html)；[cube20.org 首页与时间表](https://www.cube20.org/)；[Rokicki 等人论文 §2](https://tomas.rokicki.com/rubik20.pdf#page=2) | 2026-12-09 |
| 需要 20 步的局面还有别的 | 已核实。结尾拟用 cube20.org 首页「What are the Hardest Positions?」中的示例。该例可从还原态做 `F U' F2 D' B U R' F' L D' R' U' L U B' D2 R' F U2 D2` 得到。名单比对（自己做的）确认，该局面在对称和求逆意义下命中 2025-07-25 的已知 20 步名单，命中的打乱为 `U1R3U2L3D1R1F3U3B1L3F3R3B1R1D3L2F3U1R2L2`，因此最短解恰为 20 步。 | [研究团队给出的另一个局面](https://www.cube20.org/)；[同一局面的转动与花色](https://alg.cubing.net/?alg=F_U-_F2_D-_B_U_R-_F-_L_D-_R-_U-_L_U_B-_D2_R-_F_U2_D2)；[cube20.org 已知 20 步局面名单](https://www.cube20.org/distance20s/) | 2026-12-09 |
| 已找到的 20 步局面超过一亿种 | 已核实。cube20.org 首页所说的约 1200 万种是早期统计。片中采用名单页的更新数据，截至 2025 年 7 月 25 日已知 102,772,698 种局面。 | [cube20.org 首页](https://www.cube20.org/)；[cube20.org 已知 20 步局面名单](https://www.cube20.org/distance20s/) | 2026-12-09 |
| 主角使用西式配色 | 已核实。白顶绿前时，红右、橙左、蓝后、黄底。片中白绿棱的示范用同一套参照方向。 | [Cubing Standards 草案 §1.2.1、§1.2.3](https://standards.cubing.net/draft/1/fundamental-cube-terms/) | 2026-12-09 |

## 备查（不上片）

| 说法 | 核查结论 | 来源 | 核查日期 |
| --- | --- | --- | --- |
| 这类局面估计不到全部局面的十亿分之一 | 已核实为研究团队给出的量级。自己算的校验为 4.9 亿（项目网站估计）÷ 43,252,003,274,489,856,000（全部局面）≈ 1.13 × 10⁻¹¹，远低于 10⁻⁹。论文 §5 也给出「不到十亿分之一」的量级。 | [cube20.org 的距离分布](https://www.cube20.org/)；[Rokicki 等人论文 §5](https://tomas.rokicki.com/rubik20.pdf#page=12) | 2026-12-09 |
| 参考用的超级翻转公式 | Reid 在 1997 年列出一个最短解 `U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2`。按本片口径数为 20 步。从还原态也可用同一串转动得到超级翻转，因为它实现的状态变换自逆。 | [Reid 1997 年的公式原帖](https://cube20.org/cubelovers/CL23/045.txt) | 2026-12-09 |
| 三阶魔方所有局面都能在 20 步内还原 | 已核实。Tomas Rokicki、Herbert Kociemba、Morley Davidson 和 John Dethridge 在 2010 年 7 月公布结论，论文在 2013 年发表。这个结果给出全体局面的上界，和 Reid 针对超级翻转的结果合起来说明 20 是全体局面中最短解长度的最大值。 | [cube20.org 时间表](https://www.cube20.org/)；[Rokicki 等人论文](https://doi.org/10.1137/120867366) | 2026-12-09 |
| 若半圈算两步，最坏情况下需要 26 步 | 已核实。Tomas Rokicki 和 Morley Davidson 于 2014 年证明了这种计步方式下的全局最大值为 26。按这套规则，Jerry Bryan 的结果确立了超级翻转的最短长度为 24，见 Reid 1997 年的记载。 | [Rokicki 与 Davidson 的公告](https://www.cube20.org/qtm/)；[Reid 1997 年原帖对 24 步结论的说明](https://cube20.org/cubelovers/CL23/045.txt) | 2026-12-09 |
| 最少需要 20 步的局面一共有多少 | **未核实。** 项目首页约 4.9 亿、论文表 5.1 约 3 亿，都是估计。名单确认其中超过一亿种，未给出精确总数。 | [cube20.org 的距离分布](https://www.cube20.org/)；[Rokicki 等人论文表 5.1](https://tomas.rokicki.com/rubik20.pdf#page=11)；[已知局面名单](https://www.cube20.org/distance20s/) | 2026-12-09 |

## 不能说的话

1. 「只要照着一条 20 步公式拧完，就证明最少要 20 步。」演示只能说明这种转法用 20 步。最短性还要排除 19 步或更少的解。
2. 「超级翻转是唯一最远的局面。」它是第一个被证明需要 20 步的局面。已有其他并列的例子。
3. 「恰好有 4.9 亿种」或「总共只有一亿多种」。前者是估计，后者只是截至名单日期已经找到的量级。
4. 「1995 年 Reid 证明所有局面最多只要 20 步。」Reid 的结论针对超级翻转。全局上界到 2010 年才获证。
5. 「不管怎么数都需要 20 步」「一共只能做 20 次动作」或「这意味着速拧耗时最长」。20 指把单面半圈算一步时的最短解长度。
6. 「同一套公式再做一遍」等于把每一步倒过来拧或把公式倒着念。本片说的是保持参照方向，按原顺序、原方向重复同一串转动。
7. 「可以把一条棱在整块魔方上单独原地翻掉」或「有图案的中心朝向也一定没变」。棱块特写只比较整个操作完成后的状态。普通单色中心原地自转在画面上看不出来。
8. 「L、D、B 的顺时针按正面看。」这三面同样要从被转面的外侧正对该面判定顺逆时针。

## 画面上的简化

- 自逆段落用静止状态之间的剪辑、棱位标记和朝向示意箭头来比对朝向，画面标「示意」。同一条棱上的示意箭头只说明整套转法的最终效果，画面不给出单独翻棱的操作。演示中的逐手弯箭头标在正在转的那一层，方向由 `cube.js` 的当前面转数据计算。
- 记号段在三个可见面直接显示 `U`、`F`、`R`。`R`、`R'`、`R2` 各用一个从还原态起步的真实面转片段，片段之间用硬切重置，每例标「1 步」。正式演示中，各面的转动方向由逐手弯箭头标明。制作时用动画所用的状态模型验证可见转动和各对照局面。
- 两个已知的 20 步局面在同一机位硬切对照，共用「最少 20 步」标记，随后切回超级翻转收尾。估计比例不上片。
