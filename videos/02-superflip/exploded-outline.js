// 爆炸图的棱块轮廓。先画可见块的编号，再按像素距离着色；两块棱前后相邻也能分开。
// 此段相机、拆件位置、局面均固定，第一次跳到该段时计算一次遮罩即可。
import * as THREE from "three";

export function explodedOutline(renderer, camera, cubies) {
  const { width, height } = renderer.domElement;
  const overlay = document.createElement("canvas");
  overlay.width = width;
  overlay.height = height;
  overlay.className = "exploded-outline";
  overlay.hidden = true;
  renderer.domElement.after(overlay);

  function paint() {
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

    // 两张贴纸都藏在后面时，裸露的黑色背面不单独套一个容易误读的空框。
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
    ctx.putImageData(image, 0, 0);
  }

  let painted = false;
  return (visible) => {
    if (visible && !painted) {
      paint();
      painted = true;
    }
    overlay.hidden = !visible;
  };
}
