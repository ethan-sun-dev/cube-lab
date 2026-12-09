// 自检：片中用的 20 步确实把还原的魔方变成“超级翻转”，再做一遍确实还原。
// 运行：node tools/verify.mjs
import { isDeepStrictEqual } from "node:util";
import { Vector3 } from "three";
import { parse, statesAfter } from "../cube.js";
import film from "../film-data.json" with { type: "json" };
import { SEQ, EXAMPLES, OTHER, moveCaption } from "../film-sequence.js";

const homes = [];
for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x || y || z) homes.push(new Vector3(x, y, z));

const after = (seq, start) => statesAfter(homes, seq, start).at(-1);
const flipped = after(SEQ), back = after(SEQ, flipped);
const kind = (h) => ["center", "edge", "corner"][Math.abs(h.x) + Math.abs(h.y) + Math.abs(h.z) - 1];
const near = (a, b) => a.distanceTo(b) < 1e-6;
const upright = (q) => 1 - Math.abs(q.w) < 1e-6;
const fullySolved = (state) => state.every(({ pos, quat }, k) => near(pos, homes[k]) && upright(quat));

let ok = true;
const say = (label, pass) => { console.log(pass ? "ok  " : "FAIL", label); ok = ok && pass; };
const notation = film.superflip.trim().split(/\s+/);
say("影片使用的转动与共享数据逐步一致", isDeepStrictEqual(SEQ.map(({ name }) => name), notation));
say("影片步数与共享数据一致，都是 20", SEQ.length === film.moves && film.moves === 20);
say("做一遍后：每个小块都在原位", flipped.every((s, k) => near(s.pos, homes[k])));
say("做一遍后：8 个角块朝向不变", flipped.every((s, k) => kind(homes[k]) !== "corner" || upright(s.quat)));
// 棱块在两个非零坐标轴上各有一张贴纸，旋转后两张贴纸的法线应互换。
const edges = homes.flatMap((home, k) => kind(home) === "edge" ? [k] : []);
say("做一遍后：12 条棱的两张贴纸都互换", edges.length === 12 && edges.every((k) => {
  const normals = homes[k].toArray().flatMap((sign, axis) => sign ? [new Vector3().setComponent(axis, sign)] : []);
  const [a, b] = normals;
  const q = flipped[k].quat;
  return near(a.clone().applyQuaternion(q), b) && near(b.clone().applyQuaternion(q), a);
}));
// 中心块只会绕自己的轴原地自转，单色的面看不出来，所以不查它的朝向。
say("做两遍后：每个小块都在原位", back.every((s, k) => near(s.pos, homes[k])));
say("做两遍后：角块和棱块朝向全部还原", back.every((s, k) => kind(homes[k]) === "center" || upright(s.quat)));

// 从各面的外侧看，选一个角块，检查顺时针一格后的位置。
const clockwise = {
  U: [[1, 1, 1], [-1, 1, 1]],
  D: [[1, -1, 1], [1, -1, -1]],
  R: [[1, 1, 1], [1, 1, -1]],
  L: [[-1, 1, 1], [-1, -1, 1]],
  F: [[1, 1, 1], [1, -1, 1]],
  B: [[1, 1, -1], [-1, 1, -1]],
};
for (const [face, [from, to]] of Object.entries(clockwise)) {
  const initial = new Vector3(...from);
  const k = homes.findIndex((home) => home.equals(initial));
  say(`从外侧看 ${face} 顺时针转 90°`, near(after(parse(face))[k].pos, new Vector3(...to)));
}

const inverse = notation.toReversed().map((move) => {
  if (move.endsWith("2")) return move;
  return move.endsWith("'") ? move.slice(0, -1) : move + "'";
});
say("做一遍再做逆序列：所有小块的位置和朝向还原", fullySolved(after(parse(inverse.join(" ")), flipped)));
say("同一串做四遍：所有小块的位置和朝向还原", fullySolved(after([...SEQ, ...SEQ, ...SEQ, ...SEQ])));
const { T, cue, step } = film;
say("14 段连续时间从 0 到 115 秒", Object.keys(T).length === 15 && T.opening === 0 && T.total === 115
  && Object.values(T).every((v, i, all) => i === 0 || v > all[i - 1]));
say("每手 0.75 秒，两遍各 15 秒，停 3 秒，从 1 计数", step === 0.75 && film.firstNumber === 1
  && T.reset - T.first === SEQ.length * step && T.restored - T.second === SEQ.length * step
  && T.second - T.reset === 3 && cue.ready < T.second);
const centerTurns = { U: 0, F: 0, L: 180, R: 180, D: 90, B: 90 };
for (const [face, degrees] of Object.entries(centerTurns)) {
  const normal = { U: [0, 1, 0], D: [0, -1, 0], L: [-1, 0, 0], R: [1, 0, 0], F: [0, 0, 1], B: [0, 0, -1] }[face];
  const k = homes.findIndex(h => h.equals(new Vector3(...normal)));
  const q = flipped[k].quat;
  const angle = 2 * Math.acos(Math.min(1, Math.abs(q.w))) * 180 / Math.PI;
  say(`中心 ${face} 保持在该面，自转 ${degrees}°`, near(homes[k].clone().applyQuaternion(q), homes[k]) && Math.abs(degrees - angle) < 1e-5);
}
say("三个记号镜头各自从还原态起步", EXAMPLES.every((seq, j) => seq.length === 1
  && seq[0].name === ["R", "R'", "R2"][j] && fullySolved(statesAfter(homes, seq)[0])));
say("隐藏面的反向指示与半圈字幕", moveCaption(SEQ[12], false) === "底面逆时针转 90°"
  && moveCaption(SEQ[3], true) === "Back · 90° clockwise" && moveCaption(SEQ[5], false) === "后面转 180°");
// SOURCES 已独立核对过该例的最短距离；此处锁定片中实际画出的局面及配色。
const otherScramble = "F U' F2 D' B U R' F' L D' R' U' L U B' D2 R' F U2 D2";
say("同机位比较采用来源中已核对的另一局面", OTHER.map(m => m.name).join(" ") === otherScramble
  && after(OTHER).some((s, k) => !near(s.pos, flipped[k].pos)));
process.exit(ok ? 0 : 1);
