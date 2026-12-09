// 字幕、标题、公式高亮都在这里。镜头上的记号、公式、逐手字幕从同一个 move 对象读取；两种竖版分别断行。
// 每一帧只由时间决定：stateAt(t) 给出这一刻显示什么，动效靠比较前后一小段时间的 stateAt 算出来。
import film from "./film-data.json" with { type: "json" };
import { SEQ, moveCaption } from "./film-sequence.js";
import { MOTION, clamp, smooth, easeOut, place } from "./text-motion.js";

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

// 一行字分两层：now 是现在这一句，was 是刚换掉的上一句，交叠时叠在同一个位置。
function line(host) {
  const box = document.createElement("span"), now = document.createElement("span"), was = document.createElement("span");
  box.className = "line";
  was.className = "was";
  // 上一句只是淡出时的残影，不参加版面检查。
  was.dataset.layoutIgnore = "";
  box.append(now, was);
  host.append(box);
  return { host, now, was };
}
const label = line(byId("label")), headline = line(byId("headline"));
const captions = [line(byId("caption")), line(byId("caption"))];
const pass = byId("pass");

const diagram = tr("示意", "Diagram");
const edge = tr("白绿棱", "White–green edge");
const minimum = tr("最少 20 步", "20 moves minimum");
const shorter = tr("还能少一步吗？", "Could one fewer work?");

// 公式以外的段落：这一刻的小标题、大标题、字幕。
function words(t, example, group) {
  if (group >= 0) return [tr("示意 · 每块都在原位", "Diagram · Every piece in its home slot"), tr("26 块", "26 pieces"), ""];
  if (t < T.reveal) return [t >= cue.expand ? diagram : "", tr("超级翻转", "Superflip"),
    t < cue.questionIn ? "" : tr("每块都在原位。\n你看出哪里变了吗？", "Every piece is in its home slot.\nCan you spot what changed?")];
  if (t < T.notation) {
    const state = t < cue.flipCut ? tr("还原态", "Solved") : tr("超级翻转", "Superflip");
    if (t < cue.flipCut) return [diagram + "  /  " + state, edge, tr("白贴纸朝顶，绿贴纸朝前。", "White faces up. Green faces front.")];
    // 绕行时白绿棱会转到背面，小标题换成说整组棱。
    if (t < cue.orbit) return [diagram + "  /  " + state, edge, tr("只有 12 条棱翻了面。", "Only the twelve edges are flipped.")];
    return [diagram + "  /  " + state, tr("翻面的棱", "Flipped edges"),
      tr("角块朝向照旧，\n中心还在各自的面上。", "The corners keep their orientation.\nThe centers stay on their faces.")];
  }
  if (t < T.challenge) {
    if (!example) return [tr("转面记号", "Face notation"), "",
      tr("顶 U · 底 D　左 L · 右 R\n前 F · 后 B", "Top U · Bottom D\nLeft L · Right R · Front F · Back B")];
    if (example.name !== "R2") return [tr("1 步", "1 move"), example.name, moveCaption(example, en)];
    // 最后一例先空出第二行，R2 停住的那一刻才落「三种各算一步」，上面的字不动。
    const settled = t >= cue.examplesStart.at(-1) + cue.exampleDuration;
    return [tr("1 步", "1 move"), example.name, moveCaption(example, en) + tr("。\n", ".\n") +
      (settled ? tr("三种各算一步。", "Each counts as one move.") : " ")];
  }
  if (t < T.first) return ["", "", tr("只靠转面，能让 12 条棱\n都在原位翻面吗？", "Can face turns flip\nall twelve edges in place?")];
  if (t < T.shorter) return [diagram + "  /  " + edge, t < cue.compareFlipped || t >= cue.compareRestored
    ? tr("两遍之后", "After two passes") : tr("一遍之后", "After one pass"),
    tr("每条棱再翻一次，魔方就还原了。", "Each edge flips again,\nand the cube is solved.")];
  if (t < T.winter) return [edge, shorter, tr("同一串转法，20 步就能还原。", "The same 20 moves solve it.")];
  if (t < T.reid) return ["1992  /  Dik T. Winter", t < cue.sufficient ? "" : tr("20 步够用", "Twenty suffice"),
    tr("Winter 给出了另一套 20 步解法。", "Winter published another\ntwenty-move solution.")];
  if (t < cue.minimum) return [tr("1995 年 1 月  /  Michael Reid", "January 1995  /  Michael Reid"),
    tr("19 步或更少？", "Nineteen or fewer?"),
    tr("Reid 证明，这些步数都解不开。", "Reid proved that no solution\nthat short exists.")];
  if (t < T.other) return [minimum, tr("超级翻转", "Superflip"), tr("因此，最少要 20 步。", "Twenty is the minimum.")];
  if (t < T.return) return [minimum, tr("另一种局面", "Another position"), t < cue.found
    ? tr("需要 20 步的不止它一个。", "Other positions also\nneed twenty moves.")
    : tr("已找到超过一亿种这样的局面。", "Over one hundred million such positions have been found.")];
  if (t < T.question) return [minimum, tr("超级翻转", "Superflip"), t < cue.firstProof
    ? tr("12 条棱原地翻面，\n最少 20 步还原。", "Twelve edges flipped in place. Twenty moves minimum to solve.")
    : tr("它是第一个被证明\n需要 20 步的局面。", "The first position proven to require twenty moves.")];
  return ["", "", tr("那 20 步，\n是怎么找到的？", "How did anyone find\nthose twenty moves?")];
}

// 这一刻全部要显示的内容。context(t) 由 film.js 给出当时演示到第几手、在讲哪个记号例子、标着哪一组块。
let context = null;
const memo = new Map();
function stateAt(t) {
  if (memo.has(t)) return memo.get(t);
  const { index, example, group } = context(t);
  const formula = t >= T.first && t < T.restored + 0.65;
  const state = {
    formula, group, shorter: en && t >= T.shorter && t < T.winter,
    mode: formula ? "play" : t >= cue.minimum && t < T.question ? "proof" : "",
    label: "", headline: "", caption: "", pass: "", step: "", active: -1, completed: 0,
  };
  if (formula) {
    const reset = t >= T.reset && t < T.second, second = t >= cue.ready;
    state.active = index;
    state.completed = index;
    if (reset) {
      state.completed = Math.ceil((1 - clamp((t - cue.rewind) / (cue.ready - cue.rewind))) * SEQ.length);
      state.active = second ? 0 : -1;
    }
    const n = state.active < 0 ? SEQ.length : Math.min(SEQ.length, state.active + film.firstNumber);
    state.pass = second ? tr("第 2 遍", "Pass 2") : tr("第 1 遍", "Pass 1");
    state.step = String(n).padStart(2, "0") + " / " + SEQ.length;
    state.caption = reset ? tr("同一串，再来一遍。", "Same sequence, one more time.")
      : t >= T.restored ? "" : moveCaption(SEQ[index], en);
  } else {
    [state.label, state.headline, state.caption] = words(t, example, group);
  }
  [state.caption0 = "", state.caption1 = ""] = state.caption.split("\n");
  // 版式由这些决定：它们没变，各行的位置就不会变。
  state.layout = [state.mode, state.shorter, formula, group >= 0, state.label, state.headline, state.caption].join("|");
  memo.set(t, state);
  return state;
}

const EPS = 1e-3;
// get 取出的内容在 (t - window, t] 里最近一次变化的时刻；这段时间里没变过就返回 null。
function changedAt(get, t, window) {
  const value = get(stateAt(t));
  if (get(stateAt(t - window)) === value) return null;
  let before = t - window, after = t;
  while (after - before > EPS) {
    const middle = (before + after) / 2;
    if (get(stateAt(middle)) === value) after = middle; else before = middle;
  }
  return after;
}
// get 取出的内容在 (t, t + window] 里下一次变化的时刻。
function changesAt(get, t, window) {
  const value = get(stateAt(t));
  if (get(stateAt(t + window)) === value) return null;
  let before = t, after = t + window;
  while (after - before > EPS) {
    const middle = (before + after) / 2;
    if (get(stateAt(middle)) === value) before = middle; else after = middle;
  }
  return after;
}
// 在 at 换掉的那一句，是不是只停留了很短的时间。
const brief = (get, at) => get(stateAt(at - MOTION.dwell)) !== get(stateAt(at - 2 * EPS));
// 一个开关在过去 span 秒里打开的比例：打开后线性升到 1，关掉后线性降到 0。
function share(on, t, span) {
  let sum = 0;
  for (let k = 0; k < 12; k++) sum += on(stateAt(t - span * k / 12)) ? 1 : 0;
  return sum / 12;
}
// 出现后淡入、消失前淡出的透明度。
function presence(get, t, enter = MOTION.captionIn) {
  const since = changedAt(get, t, enter), until = changesAt(get, t, MOTION.out);
  return (since === null ? 1 : smooth((t - since) / enter)) *
    (until === null ? 1 : 1 - smooth((t - until + MOTION.out) / MOTION.out));
}

// 按一个时刻的内容排好版，不带任何动效。
function layout(state) {
  copy.className = state.mode;
  copy.classList.toggle("shorter", state.shorter);
  algorithm.hidden = !state.formula;
  inventory.hidden = state.group < 0;
  edgeLegend.hidden = state.group !== 1;
  for (const [key, row] of [["label", label], ["headline", headline], ["caption0", captions[0]], ["caption1", captions[1]]]) {
    row.now.textContent = state[key];
    row.host.style.transform = "";
  }
  label.host.hidden = !state.label;
  headline.host.hidden = !state.headline;
  captions[0].host.hidden = !state.caption;
  pass.textContent = state.pass;
  byId("step").textContent = state.step;
}

// 一行字的淡入、淡出和交叠。cross 为真时新旧两句总是交叉淡化（小标题）。
function fade(row, key, t, enter, rise, cross = false) {
  const get = state => state[key], text = get(stateAt(t));
  let opacity = 1, shift = 0, old = "", oldOpacity = 0;
  if (text) {
    const since = changedAt(get, t, Math.max(enter, MOTION.cross));
    if (since !== null) {
      const progress = smooth((t - since) / enter);
      opacity = progress;
      shift = (1 - progress) * rise;
      const previous = get(stateAt(since - 2 * EPS));
      if (previous && (cross || brief(get, since))) {
        old = previous;
        oldOpacity = 1 - smooth((t - since) / (cross ? MOTION.cross : MOTION.out));
      }
    }
    const until = changesAt(get, t, MOTION.out);
    // 下一句会和这一句交叠时不提前淡出。
    if (until !== null && !(get(stateAt(until)) && (cross || brief(get, until)))) {
      opacity *= 1 - smooth((t - until + MOTION.out) / MOTION.out);
    }
  }
  place(row.now, opacity, shift);
  row.was.textContent = oldOpacity > 0.002 ? old : "";
  row.was.style.opacity = oldOpacity.toFixed(3);
}

const mix = (from, to, amount) => from.map((value, i) => Math.round(value + (to[i] - value) * amount));
const TOKEN = { ahead: [244, 240, 231], past: [149, 164, 173], active: [20, 32, 43], plate: [255, 198, 123] };
const ROW = { idle: [181, 197, 208], current: [255, 204, 129] };

export function updateCopy(t, at) {
  context = at;
  memo.clear();
  const state = stateAt(t);
  layout(state);
  // 版式刚变过：没换字的行从旧位置滑到新位置。
  const moved = changedAt(s => s.layout, t, MOTION.glide);
  if (moved !== null) {
    const before = stateAt(moved - 2 * EPS);
    // 小标题换字是原位交叠，只要前后都有就跟着滑；大标题和字幕换了字就直接在新位置淡入。
    const kept = [[label, "label"], [headline, "headline"], [captions[0], "caption0"]]
      .filter(([row, key]) => state[key] && (row === label ? before[key] : before[key] === state[key]))
      .map(([row]) => row.host);
    if (kept.length) {
      layout(before);
      const from = kept.map(host => host.getBoundingClientRect().top);
      layout(state);
      const left = 1 - easeOut((t - moved) / MOTION.glide);
      for (const [i, host] of kept.entries()) place(host, 1, (from[i] - host.getBoundingClientRect().top) * left);
    }
  }
  fade(label, "label", t, MOTION.cross, 0, true);
  // 小标题前面的短横线只在小标题从无到有、从有到无时跟着淡。
  label.host.style.setProperty("--dash", presence(s => !!s.label, t, MOTION.cross).toFixed(3));
  fade(headline, "headline", t, MOTION.headlineIn, MOTION.headlineRise);
  fade(captions[0], "caption0", t, MOTION.captionIn, MOTION.captionRise);
  fade(captions[1], "caption1", t, MOTION.captionIn, MOTION.captionRise);

  // 数量列表和图例：出现时淡入，离开前淡出；当前这一行的颜色渐变过去。
  if (state.group >= 0) {
    inventory.style.opacity = presence(s => s.group >= 0, t).toFixed(3);
    // 图例只停 2.5 秒，不提前淡出：棱这一组结束后再用 0.2 秒淡掉。它是绝对定位，不影响别的行。
    const edges = s => s.group === 1, flipped = changedAt(edges, t, state.group === 1 ? MOTION.captionIn : MOTION.out);
    const legend = state.group === 1 ? (flipped === null ? 1 : smooth((t - flipped) / MOTION.captionIn))
      : flipped === null ? 0 : 1 - smooth((t - flipped) / MOTION.out);
    edgeLegend.hidden = legend <= 0;
    edgeLegend.style.opacity = legend.toFixed(3);
    for (const [i, row] of rows.entries()) {
      row.style.color = `rgb(${mix(ROW.idle, ROW.current, share(s => s.group === i, t, MOTION.cross))})`;
    }
  }
  // 公式：整块淡入，结尾淡出；每一手的底色和字色用 0.15 秒渐变，计数照旧直接跳。
  if (state.formula) {
    algorithm.style.opacity = (presence(s => s.formula, t) * clamp(1 - (t - T.restored) / 0.65)).toFixed(3);
    pass.style.opacity = presence(s => s.pass, t).toFixed(3);
    for (const [i, span] of tokens.entries()) {
      const active = share(s => s.formula && s.active === i, t, MOTION.tint);
      const past = share(s => s.formula && s.active !== i && i < s.completed, t, MOTION.tint);
      span.style.color = `rgb(${mix(mix(TOKEN.ahead, TOKEN.past, past), TOKEN.active, active)})`;
      span.style.backgroundColor = `rgba(${TOKEN.plate}, ${active.toFixed(3)})`;
    }
  }
}
