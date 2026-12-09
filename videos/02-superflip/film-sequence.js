import film from "./film-data.json" with { type: "json" };
import { parse } from "./cube.js";

// 超级翻转自己是自己的逆，拧乱和还原共用同一串。
export const SEQ = parse(film.superflip);

export const OTHER = parse(film.otherPosition);
export const EXAMPLES = film.examples.map(parse);

const FACE = {
  U: ["顶面", "Top"], D: ["底面", "Bottom"], L: ["左面", "Left"],
  R: ["右面", "Right"], F: ["前面", "Front"], B: ["后面", "Back"],
};

// 外侧看向该面；负层（L、D、B）与世界轴的正向相反。
export function moveCaption(move, english) {
  const face = FACE[move.name[0]][Number(english)];
  const degrees = Math.round(Math.abs(move.angle) * 180 / Math.PI);
  const clockwise = move.angle * move.layer < 0;
  if (english) {
    const direction = degrees === 180 ? "" : clockwise ? " clockwise" : " counterclockwise";
    return `${face} · ${degrees}°${direction}`;
  }
  const direction = degrees === 180 ? "" : clockwise ? "顺时针" : "逆时针";
  return `${face}${direction}转 ${degrees}°`;
}
