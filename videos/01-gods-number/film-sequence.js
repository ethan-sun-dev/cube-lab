import film from "./film-data.json" with { type: "json" };
import { parse } from "./cube.js";

// 超级翻转自己是自己的逆，拧乱和还原共用同一串。
export const SEQ = parse(film.superflip);
