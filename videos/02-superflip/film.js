// 三个入口共用一座摄影棚。镜头转，魔方的世界坐标系固定。
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { statesAfter, poseAt } from "./cube.js";
import film from "./film-data.json" with { type: "json" };
import { SEQ, OTHER, EXAMPLES } from "./film-sequence.js";
import { updateCopy } from "./film-copy.js";

const { T, cue } = film;
const canvas = document.getElementById("stage");
const W = canvas.width, H = canvas.height, tall = canvas.dataset.shot === "v";
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => { const u = clamp(v); return u * u * (3 - 2 * u); };
const mix = THREE.MathUtils.lerp;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.03;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101924);
scene.fog = new THREE.FogExp2(0x101924, 0.039);
const studio = new RoomEnvironment();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(studio, 0.04).texture;
scene.environmentIntensity = 0.62;
studio.dispose();
pmrem.dispose();
const camera = new THREE.PerspectiveCamera(tall ? 42 : 30, W / H, 0.1, 120);

const key = new THREE.SpotLight(0xffe7cb, 210, 65, 0.52, 0.8, 1.6);
key.position.set(-2, 9, 7);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.bias = -0.0004;
const rim = new THREE.DirectionalLight(0x9ccfff, 2.3);
rim.position.set(2, 5, -6);
const fill = new THREE.DirectionalLight(0xffeece, 0.68);
fill.position.set(5, 1, 5);
scene.add(key, key.target, rim, fill);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(180, 180),
  new THREE.MeshStandardMaterial({ color: 0x25323b, roughness: 0.33, metalness: 0.55 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const colors = { R: 0xd81023, L: 0xff6a10, U: 0xf2f1e6, D: 0xffc817, F: 0x00854a, B: 0x1747bc };
const faces = [
  ["R", v3(1)], ["L", v3(-1)], ["U", v3(0, 1)],
  ["D", v3(0, -1)], ["F", v3(0, 0, 1)], ["B", v3(0, 0, -1)],
];
const front = v3(0, 0, 1);
const bodyGeo = new RoundedBoxGeometry(0.978, 0.978, 0.978, 4, 0.108);
const bodyMat = new THREE.MeshPhysicalMaterial({
  color: 0x12151c, metalness: 0.14, roughness: 0.3, clearcoat: 0.5,
});
// 四角完全相同，贴纸无纹理或标志。中心转动 90° 后从同机位看仍相同。
const shape = new THREE.Shape();
const s = 0.409, r = 0.089;
shape.moveTo(s - r, s);
shape.lineTo(-s + r, s); shape.quadraticCurveTo(-s, s, -s, s - r);
shape.lineTo(-s, -s + r); shape.quadraticCurveTo(-s, -s, -s + r, -s);
shape.lineTo(s - r, -s); shape.quadraticCurveTo(s, -s, s, -s + r);
shape.lineTo(s, s - r); shape.quadraticCurveTo(s, s, s - r, s);
const tileGeo = new THREE.ExtrudeGeometry(shape, {
  depth: 0.018, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 8,
});
const tiles = Object.fromEntries(Object.entries(colors).map(([name, color]) =>
  [name, new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 0.48, clearcoatRoughness: 0.24 })]));
const accentTiles = Object.fromEntries(Object.entries(tiles).map(([name, tile]) => [name, tile.clone()]));
const outlineGeo = new THREE.BufferGeometry().setFromPoints(shape.getPoints(12).map(p => v3(p.x, p.y, 0.036)));
const outlineMat = new THREE.LineBasicMaterial({ color: 0xffcf87, toneMapped: false });
const litBody = bodyMat.clone();
litBody.emissive.setHex(0x775224);
litBody.emissiveIntensity = 0.52;
const cubies = [], edgeOutlines = [], guidePoints = [];
for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
  if (!x && !y && !z) continue;
  const home = v3(x, y, z), node = new THREE.Group();
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  node.add(body);
  for (const [face, normal] of faces) {
    if (home.dot(normal) !== 1) continue;
    const tile = new THREE.Mesh(tileGeo, x === 0 && y === 1 && z === 1 ? accentTiles[face] : tiles[face]);
    tile.position.copy(normal).multiplyScalar(0.49);
    tile.quaternion.setFromUnitVectors(front, normal);
    node.add(tile);
    if (x === 0 && y === 1 && z === 1) {
      const line = new THREE.LineLoop(outlineGeo, outlineMat);
      tile.add(line);
      edgeOutlines.push(line);
    }
  }
  guidePoints.push(home.clone(), home.clone().multiplyScalar(2.08));
  cubies.push({ home, node, body, stickers: Math.abs(x) + Math.abs(y) + Math.abs(z) });
  scene.add(node);
}
const guides = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(guidePoints),
  new THREE.LineBasicMaterial({ color: 0xf2c88e, transparent: true, depthWrite: false }));
scene.add(guides);
const homes = cubies.map(c => c.home);
const first = statesAfter(homes, SEQ);
const second = statesAfter(homes, SEQ, first.at(-1));
const other = statesAfter(homes, OTHER);
const trials = EXAMPLES.map(seq => statesAfter(homes, seq));

function actionAt(t) {
  if (t >= T.notation && t < T.challenge) {
    const j = cue.examplesStart.findLastIndex(at => at <= t);
    if (j >= 0) return { keys: trials[j], seq: EXAMPLES[j], i: 0, p: smooth((t - cue.examplesStart[j]) / cue.exampleDuration) };
  }
  const pass = t >= T.second ? second : first;
  const start = t >= T.second ? T.second : T.first;
  if ((t >= T.first && t < T.reset) || (t >= T.second && t < T.restored)) {
    const u = (t - start) / film.step, i = Math.floor(u);
    return { keys: pass, seq: SEQ, i, p: smooth(u - i) };
  }
  if (t >= T.other && t < T.return) return { keys: other, seq: OTHER, i: OTHER.length, p: 0 };
  const solved = (t >= T.reveal && t < cue.flipCut) || (t >= T.notation && t < T.first);
  const restored = (t >= T.restored && t < cue.compareFlipped) || (t >= cue.compareRestored && t < T.shorter);
  return { keys: restored ? second : first, seq: SEQ, i: solved ? 0 : SEQ.length, p: 0 };
}

// 分画幅设置原点在画面中的位置、标准机距和特写机距。
const framing = tall
  ? { x: 0.465, y: 0.537, distance: 16.6, expanded: 22.6, close: 7.6 }
  : { x: 0.70, y: 0.505, distance: 10.9, expanded: 18.1, close: 6.2 };
function placeCamera(t, expansion) {
  const f = framing;
  let az = 0.535, el = 0.44, d = mix(f.distance, f.expanded, expansion);
  const focus = v3();
  if (t < cue.expand) d += (1 - smooth(t / cue.expand)) * 1.65;
  if (t >= cue.orbit && t < T.notation) {
    // 绕到左后侧，回到标准方位；主角始终保持同一世界坐标。
    az -= 2 * Math.PI * smooth((t - cue.orbit) / (T.notation - cue.orbit));
  }
  let close = 0;
  if (t >= T.challenge && t < T.first) close = 0.6 * Math.sin(Math.PI * (t - T.challenge) / (T.first - T.challenge)) ** 2;
  if (t >= cue.compareRestored && t < T.shorter) close = 0.26 * smooth((t - cue.compareRestored) / (T.shorter - cue.compareRestored));
  if (t >= T.shorter && t < T.winter) close = mix(0.26, 1, smooth((t - T.shorter) / 4.6));
  if (t >= T.return) close = 0.78 * smooth((t - T.return) / (T.question - T.return));
  d = mix(d, f.close, close);
  focus.set(0, 0.85 * close, 0.85 * close);
  camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
    .multiplyScalar(d).add(focus);
  camera.lookAt(focus);
  camera.setViewOffset(W, H, W * (0.5 - f.x), H * (0.5 - f.y), W, H);
  camera.updateMatrixWorld();
}
const screen = point => {
  const p = point.clone().project(camera);
  return new THREE.Vector2((p.x + 1) * W / 2, (1 - p.y) * H / 2);
};
const ink = document.getElementById("ink"), arrow = document.getElementById("arrow"), symbol = document.getElementById("symbol");
const faceMarks = document.getElementById("faces");
const markers = faces.filter(([f]) => "UFR".includes(f)).map(([face, normal]) => {
  const marker = symbol.cloneNode(true);
  marker.removeAttribute("id");
  marker.querySelector("text").textContent = face;
  faceMarks.append(marker);
  return { marker, normal };
});
function path(points, head = 16) {
  const last = points.at(-1), dir = last.clone().sub(points.at(-2)).normalize();
  const tip = last.clone().addScaledVector(dir, -head), wing = new THREE.Vector2(-dir.y, dir.x).multiplyScalar(head * 0.64);
  const fmt = p => p.x.toFixed(2) + " " + p.y.toFixed(2);
  return "M" + points.map(fmt).join(" L") + " M" + fmt(tip.clone().add(wing)) + " L" + fmt(last) + " L" + fmt(tip.sub(wing));
}
function turnGuide(move, progress) {
  // 沿正在转的方层外缘取样，选择朝摄影机的一侧，背面、左面、底面也有可见提示。
  const axis = move.axis, center = axis.clone().multiplyScalar(move.layer);
  const radial = camera.position.clone().sub(center).projectOnPlane(axis).normalize();
  const directions = [];
  let radius = 0;
  for (let j = 0; j <= 24; j++) {
    const dir = radial.clone().applyAxisAngle(axis, (j / 24 - 0.5) * 1.15 * Math.sign(move.angle));
    const local = dir.clone().applyAxisAngle(axis, -progress * move.angle);
    const extent = Math.max(Math.abs(local.x), Math.abs(local.y), Math.abs(local.z));
    const clearance = 1.54 / extent;
    radius = Math.max(radius, clearance);
    directions.push({ dir, clearance });
  }
  return directions.map(({ dir, clearance }) => screen(center.clone().addScaledVector(dir, mix(clearance, radius, 0.48))));
}
function drawLabels(t, action) {
  const notation = t >= T.notation && t < T.challenge;
  faceMarks.style.display = notation ? "" : "none";
  if (notation) for (const { marker, normal } of markers) {
    const p = screen(normal.clone().multiplyScalar(1.53));
    marker.setAttribute("transform", `translate(${p.x} ${p.y})`);
  }
  const play = (t >= T.first && t < T.reset) || (t >= T.second && t < T.restored);
  symbol.style.display = play ? "" : "none";
  let d = "";
  if (play || (notation && action.seq !== SEQ)) {
    const move = action.seq[action.i], points = turnGuide(move, action.p);
    d = path(points);
    const outside = (p, adjacent) => p.clone().addScaledVector(p.clone().sub(adjacent).normalize(), 33);
    let badge = outside(points[0], points[1]);
    if (tall) {
      // 优先把记号贴在弧的端点。两端都进平台遮罩时，取离安全区最近的一端。
      const inside = p => new THREE.Vector2(
        THREE.MathUtils.clamp(p.x, 150, p.y + 22 > 840 ? 751 : 858),
        THREE.MathUtils.clamp(p.y, 314, 1224));
      const tip = outside(points.at(-1), points.at(-2));
      if (tip.distanceTo(inside(tip)) < badge.distanceTo(inside(badge))) badge = tip;
      const safe = inside(badge);
      if (safe.distanceTo(badge) > 30) {
        const anchor = badge.distanceTo(tip) < 1 ? points.at(-1) : points[0];
        d += ` M${anchor.x} ${anchor.y} L${safe.x} ${safe.y}`;
      }
      badge = safe;
    }
    symbol.setAttribute("transform", `translate(${badge.x} ${badge.y})`);
    symbol.querySelector("text").textContent = move.name;
  } else if (t >= cue.compareFlipped && t < T.shorter) {
    // 静止的两个端点；沿同一棱位从白贴纸指向绿贴纸，匹配切换时方向交换。
    const points = [v3(0, 1.56, 1.03), v3(0, 1.56, 1.32), v3(0, 1.54, 1.51), v3(0, 1.33, 1.56), v3(0, 1.07, 1.56)];
    d = path((t < cue.compareRestored ? points.reverse() : points).map(screen), 12);
  }
  ink.setAttribute("d", d);
  arrow.setAttribute("d", d);
}

function renderAt(t) {
  const a = actionAt(t);
  const expand = smooth((t - cue.expand) / 2.3) * (1 - smooth((t - cue.reassemble) / (T.notation - cue.reassemble)));
  const group = t >= cue.counts && t < T.reveal ? Math.floor(3 * (t - cue.counts) / (T.reveal - cue.counts)) : -1;
  for (const [k, c] of cubies.entries()) {
    const pose = poseAt(a.keys, a.seq, a.i, a.p, k);
    c.node.position.copy(pose.pos).multiplyScalar(1 + 1.08 * expand);
    c.node.quaternion.copy(pose.quat);
    c.body.material = group >= 0 && c.stickers === 3 - group ? litBody : bodyMat;
  }
  const locateEdge = (t >= T.reveal && t < T.notation) ||
    (t >= T.restored && t < T.winter) || t >= cue.firstProof;
  for (const line of edgeOutlines) line.visible = locateEdge;
  for (const [face, material] of Object.entries(tiles)) {
    material.color.setHex(colors[face]).multiplyScalar(locateEdge ? 0.68 : 1);
  }
  guides.material.opacity = 0.42 * expand;
  guides.visible = expand > 0;
  floor.position.y = -1.58 - 1.10 * expand;
  placeCamera(t, expand);
  updateCopy(t, a.i, a.seq.length === 1 ? a.seq[0] : null, group);
  drawLabels(t, a);
  document.getElementById("black").style.opacity = t >= cue.black ? "1" : "0";
  renderer.render(scene, camera);
}
const root = document.getElementById("root");
const tl = gsap.timeline({ paused: true });
tl.to({}, { duration: T.total, ease: "none" });
window.__timelines ??= {};
window.__timelines[root.dataset.compositionId] = tl;
window.addEventListener("hf-seek", e => renderAt(e.detail.time));
renderAt(0);
