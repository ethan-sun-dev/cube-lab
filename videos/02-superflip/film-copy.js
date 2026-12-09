// 两种竖版分别断行。镜头上的记号、公式、逐手字幕都从同一个 move 对象读取。
import film from "./film-data.json" with { type: "json" };
import { SEQ, moveCaption } from "./film-sequence.js";

const { T, cue } = film;
const en = document.documentElement.lang === "en";
const tr = (zh, english) => en ? english : zh;
const byId = (id) => document.getElementById(id);
const copy = byId("copy"), algorithm = byId("algorithm"), inventory = byId("inventory");
const tokens = SEQ.map(({ name }) => {
  const span = document.createElement("span");
  span.textContent = name;
  byId("sequence").append(span);
  return span;
});

export const groupCounts = [
  [8, tr("个角块 · 每块 3 张贴纸", "corners · 3 stickers each")],
  [12, tr("条棱翻面 · 每条 2 张贴纸", "flipped edges · 2 stickers each")],
  [6, tr("个中心 · 每个 1 张贴纸", "centers · 1 sticker each")],
];
const rows = groupCounts.map(([count, caption]) => {
  const row = document.createElement("div");
  const number = document.createElement("b"), name = document.createElement("small");
  number.textContent = count;
  name.textContent = caption;
  row.append(number, name);
  inventory.append(row);
  return row;
});

const edgeLegend = document.createElement("p");
edgeLegend.id = "edge-legend";
edgeLegend.textContent = tr("金色 = 翻面的棱 · 虚线在背后", "Gold = flipped edges · dashed = behind");
inventory.append(edgeLegend);

function title(label = "", headline = "", caption = "") {
  byId("label").textContent = label;
  byId("headline").textContent = headline;
  byId("caption").textContent = caption;
}

const diagram = tr("示意", "Diagram");
const edge = tr("白绿棱", "White–green edge");
const minimum = tr("最少 20 步", "20 moves minimum");
const shorter = tr("还能少一步吗？", "Could one fewer work?");

function score(t, index) {
  const reset = t >= T.reset && t < T.second;
  const second = t >= cue.ready;
  let completed = index;
  if (reset) {
    const p = Math.min(1, Math.max(0, (t - cue.rewind) / (cue.ready - cue.rewind)));
    completed = Math.ceil((1 - p) * SEQ.length);
    index = second ? 0 : -1;
  }
  for (const [i, span] of tokens.entries()) {
    span.className = i === index ? "active" : i < completed ? "past" : "";
  }
  const n = index < 0 ? SEQ.length : Math.min(SEQ.length, index + film.firstNumber);
  byId("pass").textContent = second ? tr("第 2 遍", "Pass 2") : tr("第 1 遍", "Pass 1");
  byId("step").textContent = String(n).padStart(2, "0") + " / " + SEQ.length;
  algorithm.style.opacity = String(Math.min(1, Math.max(0, 1 - (t - T.restored) / 0.65)));
  title("", "", reset ? tr("同一串，再来一遍。", "Same sequence, one more time.")
    : t >= T.restored ? "" : moveCaption(SEQ[index], en));
}

export function updateCopy(t, index, example, group) {
  const showFormula = t >= T.first && t < T.restored + 0.65;
  algorithm.hidden = !showFormula;
  inventory.hidden = group < 0;
  edgeLegend.hidden = group !== 1;
  copy.className = showFormula ? "play" : t >= cue.minimum && t < T.question ? "proof" : "";
  copy.classList.toggle("shorter", en && t >= T.shorter && t < T.winter);
  if (showFormula) return score(t, index);
  if (group >= 0) {
    rows.forEach((row, i) => row.className = i === group ? "current" : "");
    return title(tr("示意 · 每块都在原位", "Diagram · Every piece in its home slot"), tr("26 块", "26 pieces"));
  }
  if (t < T.reveal) return title(t >= cue.expand ? diagram : "", tr("超级翻转", "Superflip"),
    t < cue.questionIn ? "" : tr("每块都在原位。\n你看出哪里变了吗？", "Every piece is in its home slot.\nCan you spot what changed?"));
  if (t < T.notation) {
    const state = t < cue.flipCut ? tr("还原态", "Solved") : tr("超级翻转", "Superflip");
    if (t < cue.flipCut) return title(diagram + "  /  " + state, edge, tr("白贴纸朝顶，绿贴纸朝前。", "White faces up. Green faces front."));
    // 绕行时白绿棱会转到背面，小标题换成说整组棱。
    if (t < cue.orbit) return title(diagram + "  /  " + state, edge, tr("只有 12 条棱翻了面。", "Only the twelve edges are flipped."));
    return title(diagram + "  /  " + state, tr("翻面的棱", "Flipped edges"),
      tr("角块朝向照旧，\n中心还在各自的面上。", "The corners keep their orientation.\nThe centers stay on their faces."));
  }
  if (t < T.challenge) {
    if (!example) return title(tr("转面记号", "Face notation"), "",
      tr("顶 U · 底 D　左 L · 右 R\n前 F · 后 B", "Top U · Bottom D\nLeft L · Right R · Front F · Back B"));
    // 最后一例先空出第二行，R2 停住的那一刻才落「三种各算一步」，上面的字不跳动。
    const settled = t >= cue.examplesStart.at(-1) + cue.exampleDuration;
    return title(tr("1 步", "1 move"), example.name, moveCaption(example, en) + (example.name !== "R2" ? ""
      : settled ? tr("。\n三种各算一步。", ".\nEach counts as one move.") : "\n\u00a0"));
  }
  if (t < T.first) return title("", "", tr("只靠转面，能让 12 条棱\n都在原位翻面吗？", "Can face turns flip\nall twelve edges in place?"));
  if (t < T.shorter) return title(diagram + "  /  " + edge, t < cue.compareFlipped || t >= cue.compareRestored
    ? tr("两遍之后", "After two passes") : tr("一遍之后", "After one pass"),
    tr("每条棱再翻一次，魔方就还原了。", "Each edge flips again,\nand the cube is solved."));
  if (t < T.winter) return title(edge, shorter, tr("同一串转法，20 步就能还原。", "The same 20 moves solve it."));
  if (t < T.reid) return title("1992  /  Dik T. Winter", t < cue.sufficient ? "" : tr("20 步够用", "Twenty suffice"),
    tr("Winter 给出了另一套 20 步解法。", "Winter published another\ntwenty-move solution."));
  if (t < cue.minimum) return title(tr("1995 年 1 月  /  Michael Reid", "January 1995  /  Michael Reid"),
    tr("19 步或更少？", "Nineteen or fewer?"),
    tr("Reid 证明，这些步数都解不开。", "Reid proved that no solution\nthat short exists."));
  if (t < T.other) return title(minimum, tr("超级翻转", "Superflip"), tr("因此，最少要 20 步。", "Twenty is the minimum."));
  if (t < T.return) return title(minimum, tr("另一种局面", "Another position"), t < cue.found
    ? tr("需要 20 步的不止它一个。", "Other positions also\nneed twenty moves.")
    : tr("已找到超过一亿种这样的局面。", "Over one hundred million such positions have been found."));
  if (t < T.question) return title(minimum, tr("超级翻转", "Superflip"), t < cue.firstProof
    ? tr("12 条棱原地翻面，\n最少 20 步还原。", "Twelve edges flipped in place. Twenty moves minimum to solve.")
    : tr("它是第一个被证明\n需要 20 步的局面。", "The first position proven to require twenty moves."));
  title("", "", tr("那 20 步，\n是怎么找到的？", "How did anyone find\nthose twenty moves?"));
}
