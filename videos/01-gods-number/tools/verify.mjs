// 自检：片中用的 20 步确实把还原的魔方变成“超级翻转”，再做一遍确实还原。
// 运行：node tools/verify.mjs
import { isDeepStrictEqual } from "node:util";
import { Vector3 } from "three";
import { parse, statesAfter } from "../cube.js";
import film from "../film-data.json" with { type: "json" };
import { SEQ } from "../film-sequence.js";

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
process.exit(ok ? 0 : 1);
