// 爆炸图的棱块轮廓。先画可见块的编号，再按像素距离着色；两块棱前后相邻也能分开。
// 看得到贴纸的棱用亮金实线；两张贴纸都背向镜头的棱用细而暗的金色虚线勾出整块，十二条都数得到。
// 此段机位、拆件位置、局面均固定，只有镜头极慢地变焦：按给定的参考变焦算一次遮罩，之后跟着镜头整体缩放。
import * as THREE from "three";

// 整块在画面上的外轮廓：把圆角块和贴纸的顶点投到屏幕，取凸包（圆角盒是凸的）。
function silhouette(cubie, camera, width, height) {
  const points = [], v = new THREE.Vector3();
  for (const mesh of [cubie.body, ...cubie.stickers.map(s => s.tile)]) {
    const position = mesh.geometry.getAttribute("position");
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).project(camera);
      points.push([(v.x + 1) * width / 2, (1 - v.y) * height / 2]);
    }
  }
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => {
    const hull = [];
    for (const p of list) {
      while (hull.length > 1 && turn(hull.at(-2), hull.at(-1), p) <= 0) hull.pop();
      hull.push(p);
    }
    return hull.slice(0, -1);
  };
  return [...half(points), ...half(points.reverse())];
}

export function explodedOutline(renderer, camera, cubies, referenceZoom) {
  const { width, height } = renderer.domElement;
  const overlay = document.createElement("canvas");
  overlay.width = width;
  overlay.height = height;
  overlay.className = "exploded-outline";
  overlay.hidden = true;
  renderer.domElement.after(overlay);

  function paint() {
    // 不管先渲染到哪一帧，都按同一个参考变焦来画，保证每一帧只由时间决定。
    const zoom = camera.zoom;
    camera.zoom = referenceZoom;
    camera.updateProjectionMatrix();
    const ids = new THREE.Scene();
    ids.background = new THREE.Color(0);
    const edges = new Set();
    const material = new THREE.ShaderMaterial({
      uniforms: { cubieId: { value: 0 }, sticker: { value: 0 } },
      vertexShader: `
        varying float viewDepth;
        varying float normalZ;
        void main() {
          vec4 view = modelViewMatrix * vec4(position, 1.0);
          viewDepth = -view.z;
          normalZ = normal.z;
          gl_Position = projectionMatrix * view;
        }`,
      fragmentShader: `
        varying float viewDepth;
        varying float normalZ;
        uniform float cubieId;
        uniform float sticker;
        void main() {
          gl_FragColor = vec4(cubieId / 255.0, floor(viewDepth) / 255.0, fract(viewDepth), sticker * step(0.999, normalZ));
        }`,
    });
    for (const [k, cubie] of cubies.entries()) {
      const id = k + 1;
      if (cubie.stickers.length === 2) edges.add(id);
      for (const source of [cubie.body, ...cubie.stickers.map(s => s.tile)]) {
        const mesh = new THREE.Mesh(source.geometry, material);
        mesh.matrixAutoUpdate = false;
        mesh.matrix.copy(source.matrixWorld);
        // RGBA 分别标识最前面的小块、两字节的相机深度，以及是否看到贴纸正面。
        mesh.onBeforeRender = () => {
          material.uniforms.cubieId.value = id;
          material.uniforms.sticker.value = source !== cubie.body ? 1 : 0;
          material.uniformsNeedUpdate = true;
        };
        ids.add(mesh);
      }
    }
    const target = new THREE.WebGLRenderTarget(width, height);
    const pixels = new Uint8Array(width * height * 4);
    const previous = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    renderer.render(ids, camera);
    renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels);
    renderer.setRenderTarget(previous);
    target.dispose();
    material.dispose();

    // 两张贴纸都藏在后面的棱只露出黑色背面，不套亮金实框，留给下面的虚线。
    const visibleEdges = new Set();
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] && edges.has(pixels[i])) visibleEdges.add(pixels[i]);
    }

    // 将可见轮廓向两侧各扩 4 像素；外围光晕平滑衰减。只着色窄带，保留贴纸原色。
    const radius = 16, halfStroke = 4;
    const kernel = [];
    for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
      const r = Math.hypot(dx, dy);
      if (r > radius) continue;
      const core = THREE.MathUtils.clamp(halfStroke + 0.5 - r, 0, 1);
      const halo = 0.48 * Math.exp(-0.5 * (Math.max(0, r - halfStroke) / 3.8) ** 2);
      kernel.push([dx, dy, Math.round(255 * (core + (1 - core) * halo))]);
    }
    const ctx = overlay.getContext("2d");
    const image = ctx.createImageData(width, height);
    const rgba = image.data, stride = width * 4;
    function depth(i) {
      return 255 * pixels[i + 1] + pixels[i + 2];
    }
    // 只在棱块自身的外沿起笔。若轮廓在另一块后面消失，不沿遮挡者的剪影补线。
    function exposed(i, neighbor) {
      return pixels[neighbor] !== pixels[i] && (!pixels[neighbor] || depth(i) < depth(neighbor));
    }
    for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * 4, id = pixels[i];
      if (!visibleEdges.has(id)) continue;
      if (!(exposed(i, i - 4) || exposed(i, i + 4) || exposed(i, i - stride) || exposed(i, i + stride))) continue;
      for (const [dx, dy, alpha] of kernel) {
        const sx = x + dx, sy = y + dy;
        if (sx < 0 || sx >= width || sy < 0 || sy >= height) continue;
        // 笔画的宽度和柔光也要受遮挡，否则中心线虽已断开，外扩像素仍会盖上前景。
        const dest = (sy * width + sx) * 4;
        if (pixels[dest] && pixels[dest] !== id && depth(dest) <= depth(i)) continue;
        const j = ((height - 1 - sy) * width + sx) * 4;
        if (alpha <= rgba[j + 3]) continue;
        rgba[j] = 255; rgba[j + 1] = 203; rgba[j + 2] = 38; rgba[j + 3] = alpha;
      }
    }
    // 背面的棱：沿整块外轮廓画虚线，不加柔光。露在外面的一段较亮，穿过前景块的一段更淡，读作“在后面”。
    const scratch = document.createElement("canvas");
    scratch.width = width;
    scratch.height = height;
    const pen = scratch.getContext("2d", { willReadFrequently: true });
    pen.strokeStyle = "#fff";
    pen.lineWidth = 4;
    pen.lineCap = "round";
    pen.lineJoin = "round";
    const center = new THREE.Vector3();
    for (const [k, cubie] of cubies.entries()) {
      const id = k + 1;
      if (!edges.has(id) || visibleEdges.has(id)) continue;
      const hull = silhouette(cubie, camera, width, height);
      // 虚线周期按周长取整，首尾相接处不留半截。
      const length = hull.reduce((sum, p, i) => {
        const q = hull[(i + 1) % hull.length];
        return sum + Math.hypot(q[0] - p[0], q[1] - p[1]);
      }, 0);
      const period = length / Math.round(length / 21);
      pen.clearRect(0, 0, width, height);
      pen.setLineDash([period * 0.6, period * 0.4]);
      pen.beginPath();
      hull.forEach(([x, y], i) => i ? pen.lineTo(x, y) : pen.moveTo(x, y));
      pen.closePath();
      pen.stroke();
      const xs = hull.map(p => p[0]), ys = hull.map(p => p[1]);
      const x0 = Math.max(0, Math.floor(Math.min(...xs)) - 4), y0 = Math.max(0, Math.floor(Math.min(...ys)) - 4);
      const x1 = Math.min(width, Math.ceil(Math.max(...xs)) + 4), y1 = Math.min(height, Math.ceil(Math.max(...ys)) + 4);
      // 露出来的黑色背面铺一层很淡的金色，框里不是空的。
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const j = (y * width + x) * 4;
        if (pixels[((height - 1 - y) * width + x) * 4] !== id || rgba[j + 3]) continue;
        rgba[j] = 255; rgba[j + 1] = 203; rgba[j + 2] = 38; rgba[j + 3] = 34;
      }
      const dash = pen.getImageData(x0, y0, x1 - x0, y1 - y0).data;
      const own = 255 * -center.setFromMatrixPosition(cubie.node.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const coverage = dash[((y - y0) * (x1 - x0) + (x - x0)) * 4 + 3];
        if (!coverage) continue;
        const i = ((height - 1 - y) * width + x) * 4;
        const covered = pixels[i] && pixels[i] !== id && depth(i) < own;
        const alpha = Math.round(coverage * (covered ? 0.3 : 0.95));
        const j = (y * width + x) * 4;
        if (alpha <= rgba[j + 3]) continue;
        rgba[j] = 255; rgba[j + 1] = 203; rgba[j + 2] = 38; rgba[j + 3] = alpha;
      }
    }
    ctx.putImageData(image, 0, 0);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
  }

  let painted = false;
  // center 是镜头主点在画面里的位置（0–1），变焦以它为中心。
  return (visible, center) => {
    if (visible && !painted) {
      paint();
      painted = true;
    }
    overlay.hidden = !visible;
    overlay.style.transformOrigin = `${center.x * 100}% ${center.y * 100}%`;
    overlay.style.transform = `scale(${camera.zoom / referenceZoom})`;
  };
}
