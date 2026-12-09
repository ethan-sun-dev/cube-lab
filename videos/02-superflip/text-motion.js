// 全片只有这一套文字动效，正片的字幕、标题、公式和片尾的三块字共用。时长是秒，位移是像素。
// 动效一律由时间算出来，不用 CSS 的 transition 和 animation，任意一帧单独截出来都是同一个样子。
export const MOTION = {
  captionIn: 0.3, captionRise: 8,      // 字幕：淡入，同时从下方上移到位
  out: 0.2,                            // 字幕和大标题在换句前淡出
  cross: 0.3,                          // 小标题：新旧两句在原位交叉淡化
  headlineIn: 0.35, headlineRise: 10,  // 大标题：淡入加轻微上移
  tint: 0.15,                          // 公式里每一手的底色和字色渐变
  glide: 0.25,                         // 版式变了：没换字的行滑到新位置，不跟着跳
  dwell: 1.2,                          // 停留不到这么久的句子（逐手字幕）不提前淡出，改成和下一句交叠
};

export const clamp = v => Math.max(0, Math.min(1, v));
export const smooth = v => { const u = clamp(v); return u * u * (3 - 2 * u); };
export const easeOut = v => 1 - (1 - clamp(v)) ** 3;

// 把透明度和上下位移写到元素上；完全显示时不留内联样式。
export function place(element, opacity, shift = 0) {
  element.style.opacity = opacity >= 1 ? "" : opacity.toFixed(3);
  element.style.transform = Math.abs(shift) < 0.01 ? "" : `translateY(${shift.toFixed(2)}px)`;
}
