// 片尾三个入口共用：从暗里亮起，参考资料、声明、落款依次出现，留到最后。
// 时间点读 film-data.json 的 end，和 tools/sound.py 里片尾的三声提示音是同一套；
// 出现的方式和正片的文字是同一套（text-motion.js）：参考资料和落款照字幕，中间的声明照大标题。
import film from "./film-data.json" with { type: "json" };
import { MOTION, smooth } from "./text-motion.js";

const { fade, rise } = film.end;
const blocks = [
  ["refs", MOTION.captionIn, MOTION.captionRise],
  ["claim", MOTION.headlineIn, MOTION.headlineRise],
  ["who", MOTION.captionIn, MOTION.captionRise],
].map(([id, ...motion]) => [document.getElementById(id), ...motion]);
const cover = document.getElementById("fade");

function show(t) {
  cover.style.opacity = String(1 - smooth(t / fade));
  for (const [i, [block, enter, lift]] of blocks.entries()) {
    const p = smooth((t - rise[i]) / enter);
    block.style.opacity = p.toFixed(3);
    block.style.transform = `translateY(${((1 - p) * lift).toFixed(2)}px)`;
  }
}
window.addEventListener("hf-seek", e => show(e.detail.time));
show(0);
