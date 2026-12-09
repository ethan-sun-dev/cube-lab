// 自检：片中用的 20 步确实把还原的魔方变成“超级翻转”，再做一遍确实还原。
// 运行：把 cube.js 和本文件放在同一目录，装好 three（npm i three），node verify-superflip.mjs
import { Vector3 } from "three";
import { parse, statesAfter } from "./cube.js";

const SEQ = parse("U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2");
const homes = [];
for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x || y || z) homes.push(new Vector3(x, y, z));

const once = statesAfter(homes, SEQ), flipped = once[SEQ.length];
const twice = statesAfter(homes, SEQ, flipped), back = twice[SEQ.length];
const kind = (h) => ["center", "edge", "corner"][Math.abs(h.x) + Math.abs(h.y) + Math.abs(h.z) - 1];
const turned = (q) => Math.abs(q.w) < 0.999; // 朝向不是原样

let ok = true;
const say = (label, pass) => { console.log(pass ? "ok  " : "FAIL", label); ok = ok && pass; };
say("步数是 20", SEQ.length === 20);
say("做一遍后：每个小块都在原位", flipped.every((s, k) => s.pos.distanceTo(homes[k]) < 1e-6));
say("做一遍后：8 个角块朝向不变", flipped.every((s, k) => kind(homes[k]) !== "corner" || !turned(s.quat)));
say("做一遍后：12 条棱全部翻面", flipped.filter((s, k) => kind(homes[k]) === "edge" && turned(s.quat)).length === 12);
// 中心块只会绕自己的轴原地自转，单色的面看不出来，所以不查它的朝向。
say("做两遍后：每个小块都在原位", back.every((s, k) => s.pos.distanceTo(homes[k]) < 1e-6));
say("做两遍后：角块和棱块朝向全部还原", back.every((s, k) => kind(homes[k]) === "center" || !turned(s.quat)));
process.exit(ok ? 0 : 1);
