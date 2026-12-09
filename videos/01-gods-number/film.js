// 魔方：一个 3D 场景，一条时间线。画面只由时间 t 决定（hf-seek），可以任意跳帧。
// 同一个场景出四条片子：画布的宽高说是横是竖，画布上的 data-shot 说是正片还是片尾。
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { MOVES, parse, statesAfter, poseAt } from "./cube.js";

const canvas = document.getElementById("stage");
const W = canvas.width, H = canvas.height, TALL = H > W;
const SHOT = canvas.dataset.shot || (TALL ? "v" : "h"); // h 横版正片｜v 竖版正片｜end-h 横版片尾｜end-v 竖版片尾
const IS_END = SHOT.startsWith("end");
// 时间表（秒）。字幕和声音读同一张表：window.FILM。
export const T = { scramble: 6.5, galaxy: 13, rings: 38, dive: 54, solve: 58.5, done: 68.5, total: 77 };
const END_AT = T.total; // 片尾里的魔方接着正片最后一帧的角度往下转
const SUPERFLIP = "U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2"; // 20 步；再做一遍就还原（超级翻转自己是自己的逆）
const SEQ = parse(SUPERFLIP);
const SCRAMBLE_STEP = 0.25, SOLVE_STEP = 0.5;
window.FILM = { T, moves: SEQ.length, SCRAMBLE_STEP, SOLVE_STEP };

const COLORS = { U: 0xdcdcd8, D: 0xffd21a, F: 0x00b75a, B: 0x1456ff, R: 0xf2202e, L: 0xff7a0f };
const BG = 0x05060a;
const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p));
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ── 渲染器 ──
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(BG);
scene.fog = new THREE.FogExp2(BG, TALL ? 0.0052 : 0.0075); // 竖版要退得更远才装得下圆环，雾相应调淡，远处的亮度和横版对齐
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.42;
// 横版竖直视角 30°。竖版是同一支镜头把机身竖过来：水平视角 30°，竖直视角约 50.9°
const FOV = TALL ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(15)) * 16 / 9)) : 30;
const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.1, 600);

// ── 灯：暖主光、冷轮廓光 ──
const key = new THREE.SpotLight(0xfff0dc, 210, 60, 0.42, 0.7, 1.6);
key.position.set(7, 11, 8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.radius = 6;
const rim = new THREE.DirectionalLight(0x6f8cff, 2.2); rim.position.set(-8, 5, -9);
const fill = new THREE.DirectionalLight(0xffffff, 0.35); fill.position.set(-5, 2, 8);
scene.add(key, key.target, rim, fill);

// ── 地面 ──
const floor = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ color: 0x0a0c13, roughness: 0.42, metalness: 0.55 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -2.35; floor.receiveShadow = true;
scene.add(floor);

// ── 主角：26 个小块 ──
const hero = new THREE.Group(); scene.add(hero);
const bodyGeo = new RoundedBoxGeometry(0.985, 0.985, 0.985, 5, 0.1);
const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x0b0c10, roughness: 0.38, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.3 });
const tile = new THREE.Shape(); { const s = 0.4, r = 0.09; tile.moveTo(-s + r, -s); tile.lineTo(s - r, -s); tile.quadraticCurveTo(s, -s, s, -s + r); tile.lineTo(s, s - r); tile.quadraticCurveTo(s, s, s - r, s); tile.lineTo(-s + r, s); tile.quadraticCurveTo(-s, s, -s, s - r); tile.lineTo(-s, -s + r); tile.quadraticCurveTo(-s, -s, -s + r, -s); }
const tileGeo = new THREE.ExtrudeGeometry(tile, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 6 });
const tileMats = {};
for (const f in COLORS) tileMats[f] = new THREE.MeshPhysicalMaterial({ color: COLORS[f], emissive: COLORS[f], emissiveIntensity: 0.05, roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.25 });
const FACES = [["R", 1, 0, 0], ["L", -1, 0, 0], ["U", 0, 1, 0], ["D", 0, -1, 0], ["F", 0, 0, 1], ["B", 0, 0, -1]];
const cubies = []; // {home: Vector3, node: Group}
for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
  if (!x && !y && !z) continue;
  const node = new THREE.Group();
  const body = new THREE.Mesh(bodyGeo, bodyMat); body.castShadow = true; node.add(body);
  for (const [f, nx, ny, nz] of FACES) {
    if ((nx && nx !== x) || (ny && ny !== y) || (nz && nz !== z)) continue;
    const s = new THREE.Mesh(tileGeo, tileMats[f]);
    s.position.set(nx * 0.478, ny * 0.478, nz * 0.478);
    s.lookAt(nx * 2, ny * 2, nz * 2); // 贴纸朝外
    node.add(s);
  }
  hero.add(node);
  cubies.push({ home: new THREE.Vector3(x, y, z), node });
}
const homes = cubies.map((c) => c.home);
const KEYS = statesAfter(homes, SEQ);            // 还原 → 超级翻转
const KEYS2 = statesAfter(homes, SEQ, KEYS[SEQ.length]); // 超级翻转 → 还原

// ── 其余的状态：一大片小魔方（实例化），先是星盘，后排成 20 圈 ──
function miniGeometry(seed) { // 一个“乱的”小魔方：黑色方块 + 54 片随机颜色的小面，颜色写在顶点上
  const r = rng(seed), pos = [], col = [], nor = [], cols = Object.values(COLORS).map((c) => new THREE.Color(c));
  const quad = (c, n, u, v, h, color) => {
    const p = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
    for (const [a, b] of p) { pos.push(c.x + u.x * a * h + v.x * b * h, c.y + u.y * a * h + v.y * b * h, c.z + u.z * a * h + v.z * b * h); nor.push(n.x, n.y, n.z); col.push(color.r, color.g, color.b); }
  };
  const black = new THREE.Color(0x08090c);
  for (const [f, nx, ny, nz] of FACES) {
    const n = new THREE.Vector3(nx, ny, nz), u = new THREE.Vector3(ny || nz ? 1 : 0, nx ? 1 : 0, 0), v = new THREE.Vector3().crossVectors(n, u);
    quad(n.clone().multiplyScalar(0.5), n, u, v, 0.5, black);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const c = n.clone().multiplyScalar(0.505).addScaledVector(u, a / 3).addScaledVector(v, b / 3);
      quad(c, n, u, v, 0.14, seed < 0 ? cols[FACES.findIndex((q) => q[0] === f)] : cols[Math.floor(r() * 6)]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const RING = (d) => 3.4 + d * 1.9, SPACING = 1.32;
const minis = []; // {gal: Vector3, ring: Vector3, d, q: Quaternion, spin}
{ const r = rng(11);
  for (let d = 1; d <= 20; d++) {
    const cap = Math.floor((2 * Math.PI * RING(d)) / SPACING), n = d === 1 ? 18 : d === 20 ? Math.round(cap * 0.14) : cap /* 真的要 20 步的局面极少（约 900 亿分之一），最外圈画得稀 */, off = r() * 6.28;
    for (let k = 0; k < n; k++) {
      const a = off + (k / n) * Math.PI * 2 + (d === 20 ? (r() - 0.5) * 0.08 : 0), i = minis.length;
      const gr = 3.4 + Math.sqrt(i + 1) * 0.94, ga = i * 2.399963;
      minis.push({ d, ring: new THREE.Vector3(Math.cos(a) * RING(d), -1.2, Math.sin(a) * RING(d)), gal: new THREE.Vector3(Math.cos(ga) * gr, (r() - 0.5) * gr * 0.16, Math.sin(ga) * gr),
        q: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.floor(r() * 4) * Math.PI / 2 + (r() - 0.5) * 0.5, r() * 6.28, Math.floor(r() * 4) * Math.PI / 2 + (r() - 0.5) * 0.5)), spin: (r() - 0.5) * 0.5 });
    }
  }
}
const miniMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.05 });
const VARIANTS = 3, miniMesh = [];
for (let v = 0; v < VARIANTS; v++) { const m = new THREE.InstancedMesh(miniGeometry(101 + v), miniMat, Math.ceil(minis.length / VARIANTS)); m.frustumCulled = false; scene.add(m); miniMesh.push(m); }
// 还原好的那一个：在第 20 圈
const goal = new THREE.Mesh(miniGeometry(-1), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, emissive: 0xffffff, emissiveIntensity: 0 }));
const GOAL_A = TALL ? 3.316 : 2.2; /* 在第 20 圈的哪个方向：竖版放在画面左上，不被下面的平台界面挡住 */ goal.position.set(Math.cos(GOAL_A) * RING(20), -1.2, Math.sin(GOAL_A) * RING(20)); scene.add(goal);
const goalLight = new THREE.PointLight(0xbfd0ff, 0, 30, 1.6); goalLight.position.copy(goal.position).setY(1.5); scene.add(goalLight);
// 更远处：数不清的光点
const far = (() => { const r = rng(5), n = 26000, p = new Float32Array(n * 3), c = new Float32Array(n * 3), cols = Object.values(COLORS).map((x) => new THREE.Color(x));
  for (let i = 0; i < n; i++) { const rad = 46 + Math.pow(r(), 0.7) * 260, a = r() * 6.28; p.set([Math.cos(a) * rad, (r() - 0.5) * rad * 0.16, Math.sin(a) * rad], i * 3); const k = cols[Math.floor(r() * 6)]; c.set([k.r, k.g, k.b], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.55, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, fog: true })); scene.add(m); return m; })();

// ── 后期：只让最亮的地方泛光 ──
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType }));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.2, 0.55, 0.98); composer.addPass(bloom);
composer.addPass(new OutputPass());

// ── 镜头：关键帧之间平滑过渡 ──
const CAMS = {
  h: [
    [0, 8.8, 5.8, 12.6, -1.7, 0, 1.2], [6, 7.2, 4.8, 10.2, -1.5, 0, 1.0], [11.7, 6.9, 4.6, 9.8, -1.6, 0, 1.05], [13.4, 6.4, 4.3, 9.2, 0, 0, 0], // 拧乱时魔方留在右边，给左边的计数让位
    [20, 6, 30, 44, 0, -2, 0], [30, 0, 62, 86, 0, -6, 0], [37, 0, 70, 92, 0, -6, 0],
    [45, -17, 118, 62, -17, 0, 6], [53.5, -17, 112, 70, -17, 0, 6],
    [58.2, 7.0, 4.7, 10.0, 1.4, 0, -1.0], [68.5, 6.2, 4.2, 9.0, 1.3, 0, -0.9], [80, 8.0, 5.3, 11.4, 1.5, 0, -1.1], // 正片在 77 秒结束；最后一个关键帧留在 80，镜头和原来 80 秒版走的是同一条线
  ],
  // 竖版：字在上面一条（y 300–700），魔方在它下面，所以近景里镜头正对魔方、看的点比魔方高出近一个单位。
  // 远景不硬塞进窄画面：星盘从脚下一直铺到远处（两侧出画），圆环从高处看、占下面三分之二
  v: [
    [0, 9.14, 6.08, 13.05, 0, 0.43, 0], [6, 8.7, 5.8, 12.42, 0, 0.43, 0], [11.7, 8.58, 5.71, 12.25, 0, 0.43, 0], [13.4, 8.38, 5.59, 11.96, 0, 0.43, 0],
    [20, 5.55, 22.5, 39.45, 0, -1.6, 0], [30, 4.55, 38.1, 65.0, 0, -2.6, 0], [37, 10.15, 44.6, 72.2, 0, -3.0, 0],
    [45, 54.7, 129.3, 150.4, -2.4, -1.2, -6.6], [53.5, 65.3, 129.3, 146.7, -2.6, -1.2, -6.0],
    [58.2, 8.75, 5.83, 12.49, 0, 0.43, 0], [68.5, 8.64, 5.75, 12.33, 0, 0.43, 0], [80, 9.0, 6.0, 12.85, 0, 0.43, 0],
  ],
  // 片尾（8 秒）：还原好的魔方接着转，镜头慢慢后退。横版魔方在左，竖版魔方在下
  "end-h": [[0, 7.5, 5.0, 10.7, 1.45, 0, -1.05], [8, 8.0, 5.3, 11.4, 1.5, 0, -1.1]],
  "end-v": [[0, 16.03, 10.69, 22.87, 0, -10.85, 0], [8, 16.7, 11.14, 23.83, 0, -11.2, 0]], // 魔方在上面（y 约 205–512），字排在它下面
};
const CAM = CAMS[SHOT];
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t > CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[i + 1], p = smooth((t - a[0]) / (b[0] - a[0])), L = (k) => a[k] + (b[k] - a[k]) * p;
  camera.position.set(L(1), L(2), L(3)); camera.lookAt(L(4), L(5), L(6));
}

const M4 = new THREE.Matrix4(), V = new THREE.Vector3(), Qy = new THREE.Quaternion(), Qt = new THREE.Quaternion(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
function renderAt(ts) {
  const t = IS_END ? ts + END_AT : ts; // 片尾：场景停在“还原好了”之后，只有镜头按片尾自己的时间走
  // 主角的姿态
  let keys = KEYS, i = 0, p = 0;
  if (t >= T.solve) { keys = KEYS2; const u = (t - T.solve) / SOLVE_STEP; i = Math.min(SEQ.length, Math.floor(u)); p = i < SEQ.length ? ease(u - i) : 0; }
  else if (t >= T.scramble) { const u = (t - T.scramble) / SCRAMBLE_STEP; i = Math.min(SEQ.length, Math.floor(u)); p = i < SEQ.length ? ease(u - i) : 0; }
  cubies.forEach((c, k) => { const s = poseAt(keys, SEQ, i, p, k); c.node.position.copy(s.pos); c.node.quaternion.copy(s.quat); });
  hero.rotation.set(0, 0.35 + t * 0.11 - 0.68 * (1 - smooth((t - 6) / 6.5)), 0); // 片名时摆成能看见三个面的角度，拧乱时再转回来
  const done = smooth((t - T.done) / 0.5) * (1 - 0.6 * smooth((t - T.done - 0.6) / 2.5));
  for (const f in tileMats) tileMats[f].emissiveIntensity = 0.05 + 0.55 * done;
  bloom.strength = 0.2 + 0.3 * done;

  // 其余的状态
  const gone = 1 - smooth((t - T.dive) / 3), morphing = t > T.rings;
  minis.forEach((m, k) => {
    const gr = Math.hypot(m.gal.x, m.gal.z), appear = smooth((t - T.galaxy - 0.6 - (gr / 48) * 6.5) / 0.7);
    const mo = morphing ? smooth((t - T.rings - 0.8 - m.d * 0.13) / 2.6) : 0, s = 0.62 * appear * gone;
    V.lerpVectors(m.gal, m.ring, mo);
    Qy.setFromAxisAngle(UP, t * m.spin * (1 - mo)); Qt.copy(m.q).premultiply(Qy);
    M4.compose(V, Qt, S.setScalar(Math.max(s, 1e-4)));
    miniMesh[k % VARIANTS].setMatrixAt(Math.floor(k / VARIANTS), M4);
  });
  miniMesh.forEach((m) => { m.instanceMatrix.needsUpdate = true; });
  far.material.opacity = 0.75 * smooth((t - T.galaxy - 4) / 5) * (1 - smooth((t - T.rings) / 3));
  far.rotation.y = t * 0.004;
  const g = smooth((t - T.rings - 5.5) / 1.2) * gone;
  goal.scale.setScalar(Math.max(1.5 * g, 1e-4)); goal.rotation.y = t * 0.6; goal.material.emissiveIntensity = 0.35 * g; goalLight.intensity = 260 * g;

  setCamera(ts);
  composer.render();
}

window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
renderAt(0);
