// 三个入口共用一座摄影棚。镜头转，魔方的世界坐标系固定。
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { explodedOutline } from "./exploded-outline.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { statesAfter, poseAt } from "./cube.js";
import film from "./film-data.json" with { type: "json" };
import { SEQ, OTHER, EXAMPLES } from "./film-sequence.js";

const { T, cue } = film;
const canvas = document.getElementById("stage");
const W = canvas.width, H = canvas.height, tall = canvas.dataset.shot === "v";
// 片尾和封面借正片的某一刻当画面：画布上的 data-at 是正片里的时间，data-x、data-y 是魔方在画面里的位置（0–1），
// data-zoom 是放大倍数，data-push 是每秒再推近多少。没有 data-at 就是正片，live 是本入口自己的时间。
const hold = canvas.dataset.at === undefined ? null : canvas.dataset;
let live = 0;
// 没有字幕区的入口不加载字幕。
const { updateCopy } = document.getElementById("copy") ? await import("./film-copy.js") : { updateCopy() {} };
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => { const u = clamp(v); return u * u * (3 - 2 * u); };
const mix = THREE.MathUtils.lerp;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = tall ? 1.06 : 1.03;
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
const camera = new THREE.PerspectiveCamera(tall ? 42 : 30, W / H, 0.1, tall ? 500 : 120);

const key = new THREE.SpotLight(0xffe7cb, tall ? 220 : 210, 65, 0.52, 0.8, 1.6);
key.position.set(-2, 9, 7);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.bias = -0.0004;
const rim = new THREE.DirectionalLight(0x9ccfff, 2.3);
rim.position.set(2, 5, -6);
const fill = new THREE.DirectionalLight(0xffeece, 0.68);
fill.position.set(5, 1, 5);
scene.add(key, key.target, rim, fill);
// 镜头绕开标准方位时，三盏灯和环境光跟着转，地面高光始终落在标准机位的位置，暗场背景不被反光扫白。
const rig = [key, rim, fill].map(light => ({ light, home: light.position.clone() }));
const up = new THREE.Vector3(0, 1, 0);
// 竖版在更远机位用薄雾；地面延伸至完全入雾处，远端自然融入暗场。
const floorSize = tall ? 600 : 180;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(floorSize, floorSize),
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
// 浅金线沿两张真实贴纸的外沿走，背面的线仍由深度缓冲遮挡。
const stickerRim = new THREE.Curve();
stickerRim.getPoint = (t, target = v3()) => {
  const p = shape.getPointAt(t);
  return target.set(p.x * 1.028, p.y * 1.028, 0.03);
};
const edgeRim = new THREE.TubeGeometry(stickerRim, 120, 0.007, 8, true);
const closeRim = tall ? new THREE.TubeGeometry(stickerRim, 120, 0.013, 8, true) : edgeRim;
const groupRim = new THREE.TubeGeometry(stickerRim, 120, 0.017, 8, true);
const gold = new THREE.MeshBasicMaterial({ color: 0xffca64, toneMapped: false });
// 只在爆炸图点亮十二条棱时压低角块和中心块的反光与贴纸饱和度。
const mutedBody = bodyMat.clone();
mutedBody.roughness = 0.55;
mutedBody.clearcoat = 0.28;
mutedBody.envMapIntensity = 0.62;
mutedBody.color.multiplyScalar(0.62);
const mutedTiles = Object.fromEntries(Object.entries(tiles).map(([face, material]) => {
  const muted = material.clone();
  const { r, g, b } = muted.color;
  const gray = new THREE.Color().setScalar(0.2126 * r + 0.7152 * g + 0.0722 * b);
  muted.color.lerp(gray, 0.045).multiplyScalar(0.25);
  muted.roughness = 0.45;
  muted.clearcoat = 0.27;
  muted.envMapIntensity = 0.65;
  return [face, muted];
}));
const brightTiles = Object.fromEntries(Object.entries(tiles).map(([face, material]) => {
  const bright = material.clone();
  bright.emissive.copy(material.color);
  bright.emissiveIntensity = 0.7;
  return [face, bright];
}));
const cubies = [];
for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
  if (!x && !y && !z) continue;
  const home = v3(x, y, z), node = new THREE.Group();
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  node.add(body);
  const stickers = [];
  for (const [face, normal] of faces) {
    if (home.dot(normal) !== 1) continue;
    const tile = new THREE.Mesh(tileGeo, tiles[face]);
    tile.position.copy(normal).multiplyScalar(0.49);
    tile.quaternion.setFromUnitVectors(front, normal);
    node.add(tile);
    const outline = new THREE.Mesh(edgeRim, gold);
    tile.add(outline);
    stickers.push({ tile, face, outline });
  }
  cubies.push({ home, node, body, stickers, whiteGreen: x === 0 && y === 1 && z === 1 });
  scene.add(node);
}
// 拆开后到绕行前一直极慢地推近，硬切前后接着同一条推近；绕行时收回标准机距。只改镜头变焦，不动机位。
const settled = cue.expand + film.expandDuration;
const pushAt = t => 1 + film.pushPerSecond * (cue.orbit - settled) * clamp((t - settled) / (cue.orbit - settled)) *
  (1 - smooth((t - cue.orbit) / (T.notation - cue.orbit)));
// 金边遮罩只算一次，按棱这一组正中的变焦来画，前后各缩放不到 1%。
const showOutline = explodedOutline(renderer, camera, cubies, pushAt((cue.groups[1] + cue.groups[2]) / 2));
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
  ? { x: 0.465, y: 0.575, drop: -0.016, distance: 15.0, play: 17.2, expanded: 22.6, close: 7.6 }
  : { x: 0.70, y: 0.505, drop: 0, distance: 10.9, expanded: 18.1, close: 6.2 };
const homeAzimuth = 0.535, orbitLift = 0.21;
function placeCamera(t, expansion) {
  const f = framing;
  let az = homeAzimuth, el = 0.44, d = mix(f.distance, f.expanded, expansion);
  const focus = v3();
  // 竖版公式段在左侧为底面、顶面记号留白，进出两遍演示时平滑换机位。
  const inset = tall ? smooth((t - T.challenge) / (T.first - T.challenge)) *
    (1 - smooth((t - T.restored) / (T.shorter - T.restored))) : 0;
  const screenX = hold?.x ? +hold.x : f.x + inset * 0.025;
  if (tall) d += (f.play - f.distance) * inset;
  if (t < cue.expand) d += (1 - smooth(t / cue.expand)) * 1.65;
  // 绕到左后侧，回到标准方位；主角始终保持同一世界坐标。
  const orbit = t >= cue.orbit && t < T.notation ? (t - cue.orbit) / (T.notation - cue.orbit) : 0;
  az -= 2 * Math.PI * smooth(orbit);
  // 绕行时把镜头抬高约 12°，前后三排块上下错开，后排不被前排整块挡住；收拢完之前落回标准俯角。
  el += orbitLift * smooth(orbit / 0.17) * (1 - smooth((orbit - 0.77) / 0.23));
  // 历史段慢慢绕向标准机位；另一局面的短弧在两次硬切处回到同一角度。
  const history = clamp((t - T.winter) / (T.other - T.winter));
  let zoom = 1;
  if (t >= T.winter && t < T.other) {
    az -= 0.32 * (1 - history);
    zoom += 0.105 * history;
  } else if (t >= T.other && t < T.return) {
    const p = (t - T.other) / (T.return - T.other);
    az += 0.09 * Math.sin(Math.PI * p) ** 2;
    zoom += 0.105 + 0.035 * Math.sin(Math.PI * p) ** 2;
  } else if (t >= T.return) {
    zoom += 0.105 * (1 - smooth((t - T.return) / (T.question - T.return)));
  }
  // 镜头偏离标准方位多少，三盏灯和环境光就跟着转多少，地面高光不扫进画面。
  const swing = az - homeAzimuth;
  for (const { light, home } of rig) light.position.copy(home).applyAxisAngle(up, swing);
  scene.environmentRotation.y = swing;
  // 缓推围绕画面中的主角，只放大摄影机画面，字幕和最短步数标记留在原位。
  canvas.style.transformOrigin = `${f.x * 100}% ${f.y * 100}%`;
  canvas.style.transform = zoom === 1 ? "none" : `scale(${zoom})`;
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
  // 竖版整体偏下，把魔方下方的空画面分一些到上方；拆开后的爆炸图更高，往回收一点。
  const screenY = hold?.y ? +hold.y : f.y + f.drop * expansion;
  camera.zoom = pushAt(t) * (hold ? (+hold.zoom || 1) * (1 + (+hold.push || 0) * live) : 1);
  camera.setViewOffset(W, H, W * (0.5 - screenX), H * (0.5 - screenY), W, H);
  camera.updateMatrixWorld();
  return { x: screenX, y: screenY };
}
const screen = point => {
  const p = point.clone().project(camera);
  return new THREE.Vector2((p.x + 1) * W / 2, (1 - p.y) * H / 2);
};
const ink = document.getElementById("ink"), arrow = document.getElementById("arrow"), symbol = document.getElementById("symbol");
const black = document.getElementById("black");
const faceMarks = document.getElementById("faces");
const markers = !symbol ? [] : faces.filter(([f]) => "UFR".includes(f)).map(([face, normal]) => {
  const marker = symbol.cloneNode(true);
  marker.removeAttribute("id");
  marker.querySelector("text").textContent = face;
  faceMarks.append(marker);
  return { marker, normal };
});
function path(points, head = 24) {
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
    const clearance = 1.65 / extent;
    radius = Math.max(radius, clearance);
    directions.push({ dir, clearance });
  }
  const origin = screen(v3());
  return directions.map(({ dir, clearance }, i) => {
    const point = screen(center.clone().addScaledVector(dir, mix(clearance, radius, 0.5)));
    // 提示浮在侧面环带上，箭头前端稍向外张开，与转层棱线分开。
    return point.clone().addScaledVector(point.clone().sub(origin).normalize(), mix(8, 35, i / 24));
  });
}
// 两遍演示锁机位，每个面的记号整手固定在该层扫过的轮廓外，竖版另排。
const badgeAnchors = tall
  ? { U: [155, 1075], D: [150, 1229], F: [545, 770], B: [775, 740], L: [235, 785], R: [595, 760] }
  : { U: [1795, 540], D: [1620, 1015], F: [1330, 130], B: [1665, 105], L: [820, 710], R: [1435, 115] };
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
    const [x, y] = badgeAnchors[move.name[0]];
    symbol.setAttribute("transform", `translate(${x} ${y})`);
    symbol.querySelector("text").textContent = move.name;
  } else if (t >= cue.compareFlipped && t < T.shorter) {
    // 静止的两个端点；沿同一棱位从白贴纸指向绿贴纸，匹配切换时方向交换。
    const points = [v3(0, 1.56, 1.03), v3(0, 1.56, 1.32), v3(0, 1.54, 1.51), v3(0, 1.33, 1.56), v3(0, 1.07, 1.56)];
    d = path((t < cue.compareRestored ? points.reverse() : points).map(screen), 12);
  }
  ink.setAttribute("d", d);
  arrow.setAttribute("d", d);
}

// 某一刻标着哪一组块（角块 0、棱 1、中心 2，没有是 -1），以及字幕要知道的三样：演示到第几手、在讲哪个记号例子、标着哪一组。
// 字幕的淡入淡出靠比较前后一小段时间的内容算出来，所以要能问任意时刻。
const groupAt = t => t < T.reveal ? cue.groups.findLastIndex(at => at <= t) : -1;
function copyAt(t) {
  const a = actionAt(t);
  return { index: a.i, example: a.seq.length === 1 ? a.seq[0] : null, group: groupAt(t) };
}

function renderAt(t) {
  const a = actionAt(t);
  const expand = smooth((t - cue.expand) / film.expandDuration) * (1 - smooth((t - cue.reassemble) / (T.notation - cue.reassemble)));
  // 角块、棱、中心三组的起点各自给定：棱这一组要留够时间读图例、数金边。
  const group = groupAt(t);
  const showFlippedEdges = group === 1;
  const locateEdge = (t >= T.reveal && t < T.notation) ||
    (t >= T.restored && t < T.winter) || t >= cue.firstProof;
  const detailRim = (t >= T.shorter && t < T.winter) || t >= cue.firstProof ? closeRim : edgeRim;
  for (const [face, material] of Object.entries(tiles)) {
    material.color.setHex(colors[face]).multiplyScalar(group >= 0 && !showFlippedEdges ? 0.38 : locateEdge ? 0.68 : 1);
  }
  for (const [k, c] of cubies.entries()) {
    const pose = poseAt(a.keys, a.seq, a.i, a.p, k);
    c.node.position.copy(pose.pos).multiplyScalar(1 + 1.08 * expand);
    c.node.quaternion.copy(pose.quat);
    const selected = group >= 0 && c.stickers.length === 3 - group;
    const muted = showFlippedEdges && !selected;
    c.body.material = muted ? mutedBody : bodyMat;
    const edge = c.whiteGreen && locateEdge;
    for (const { tile, face, outline } of c.stickers) {
      const accentSticker = (selected && !showFlippedEdges) || edge;
      tile.material = muted ? mutedTiles[face] : accentSticker ? brightTiles[face] : tiles[face];
      outline.visible = accentSticker;
      outline.geometry = selected ? groupRim : detailRim;
    }
  }
  // 竖版机距较远，减薄雾层以匹配横版贴纸的亮度与色彩。
  scene.fog.density = tall ? mix(0.025, 0.011, expand) : mix(0.039, 0.014, expand);
  key.shadow.intensity = 1 - expand;
  floor.position.y = -1.58 - 1.10 * expand;
  const center = placeCamera(t, expand);
  updateCopy(t, copyAt);
  if (ink) drawLabels(t, a);
  // 开场从全黑亮起，片尾淡到全黑，cue.black 时已经全黑。
  if (black) black.style.opacity =
    String(Math.max(1 - smooth(t / film.fade), smooth((t - cue.black + film.fade) / film.fade)));
  renderer.render(scene, camera);
  showOutline(showFlippedEdges, center);
}
const root = document.getElementById("root");
const tl = gsap.timeline({ paused: true });
tl.to({}, { duration: Number(root.dataset.duration), ease: "none" });
window.__timelines ??= {};
window.__timelines[root.dataset.compositionId] = tl;
const show = time => { live = time; renderAt(hold ? +hold.at : time); };
window.addEventListener("hf-seek", e => show(e.detail.time));
show(0);
