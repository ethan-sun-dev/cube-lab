// 魔方的转动：标准记号（U D L R F B，' 逆时针，2 转半圈）→ 每个小块在任意时刻的位置和朝向。
// 只依赖 three 的数学类，浏览器和 node 都能用（node 里用来自检：tools/verify.mjs）。
import { Vector3, Quaternion } from "three";

// 面 → [转轴, 这一层在轴上的坐标, 顺时针（从外面看）对应的角度符号]
export const MOVES = {
  U: [new Vector3(0, 1, 0), 1, -1], D: [new Vector3(0, 1, 0), -1, 1],
  R: [new Vector3(1, 0, 0), 1, -1], L: [new Vector3(1, 0, 0), -1, 1],
  F: [new Vector3(0, 0, 1), 1, -1], B: [new Vector3(0, 0, 1), -1, 1],
};
const AX = (v) => (v.x ? "x" : v.y ? "y" : "z");

// "R U2 F'" → [{axis, layer, angle}]
export function parse(text) {
  return text.trim().split(/\s+/).map((m) => {
    const [axis, layer, sign] = MOVES[m[0]];
    const turns = m[1] === "2" ? 2 : m[1] === "'" ? -1 : 1;
    return { name: m, axis, layer, angle: (sign * turns * Math.PI) / 2 };
  });
}

const inLayer = (pos, mv) => Math.round(pos[AX(mv.axis)]) === mv.layer;
function turn(state, mv, angle) {
  const q = new Quaternion().setFromAxisAngle(mv.axis, angle);
  return state.map((s) => (inLayer(s.pos, mv) ? { pos: s.pos.clone().applyQuaternion(q), quat: s.quat.clone().premultiply(q) } : s));
}
const snap = (state) => state.map((s) => ({ pos: new Vector3(Math.round(s.pos.x), Math.round(s.pos.y), Math.round(s.pos.z)), quat: s.quat.clone().normalize() }));

// 每一步之后的完整状态：keys[0] 是起点，keys[n] 是做完 n 步
export function statesAfter(homes, seq, start) {
  const keys = [start || homes.map((h) => ({ pos: h.clone(), quat: new Quaternion() }))];
  for (const mv of seq) keys.push(snap(turn(keys[keys.length - 1], mv, mv.angle)));
  return keys;
}

// 第 i 步转到 p（0..1）时，第 k 个小块的姿态
export function poseAt(keys, seq, i, p, k) {
  const s = keys[Math.min(i, seq.length)][k];
  if (i >= seq.length || p <= 0) return s;
  const mv = seq[i];
  if (!inLayer(s.pos, mv)) return s;
  const q = new Quaternion().setFromAxisAngle(mv.axis, mv.angle * p);
  return { pos: s.pos.clone().applyQuaternion(q), quat: s.quat.clone().premultiply(q) };
}
