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
    const materials = [];
    for (const [k, cubie] of cubies.entries()) {
      // 非棱块也写入深度，挡住后方的编号。两张贴纸与机身共用同一个编号。
      const id = cubie.stickers.length === 2 ? k + 1 : 0;
      const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(id / 32, 0, 0), toneMapped: false });
      materials.push(material);
      for (const source of [cubie.body, ...cubie.stickers.map(s => s.tile)]) {
        const mesh = new THREE.Mesh(source.geometry, material);
        mesh.matrixAutoUpdate = false;
        mesh.matrix.copy(source.matrixWorld);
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
    materials.forEach(material => material.dispose());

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
    for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * 4, id = pixels[i];
      if (!id || (id === pixels[i - 4] && id === pixels[i + 4] &&
        id === pixels[i - stride] && id === pixels[i + stride])) continue;
      for (const [dx, dy, alpha] of kernel) {
        const sx = x + dx, sy = height - 1 - y + dy;
        if (sx < 0 || sx >= width || sy < 0 || sy >= height) continue;
        const j = (sy * width + sx) * 4;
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
