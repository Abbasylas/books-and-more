// Text measuring for the build scripts. Every title is fitted here, once, so
// the browser never has to measure or shift anything.
import { fileURLToPath } from "node:url";
import * as fontkit from "fontkit";

const at = (f) => fontkit.openSync(fileURLToPath(new URL(`./fonts/${f}.ttf`, import.meta.url)));
const FACES = {
  black: [at("eb-garamond-latin-500"), at("amiri-arabic-700")],
  bold: [at("eb-garamond-latin-600"), at("amiri-arabic-700")],
};
const cache = new Map();

/** Width of a string in em. */
export function width(text, face = "black") {
  const key = face + text;
  if (cache.has(key)) return cache.get(key);
  const fonts = FACES[face];
  let total = 0;
  let run = "";
  let font = fonts[0];
  const flush = () => {
    // The Arabic face is shown a little larger (app/fonts.ts), so it is measured that way.
    if (run) total += (font.layout(run).advanceWidth / font.unitsPerEm) * (font === fonts[1] ? 1.12 : 1);
    run = "";
  };
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    const next = ch === " " ? font : (fonts.find((f) => f.hasGlyphForCodePoint(cp)) ?? fonts[0]);
    if (next !== font) {
      flush();
      font = next;
    }
    run += ch;
  }
  flush();
  cache.set(key, total);
  return total;
}

/** Best way to break a title over exactly n lines, by even width. */
function breakLines(text, n) {
  const words = text.split(" ");
  if (n === 1) return [text];
  if (words.length < n) return null;
  let best = null;
  const walk = (start, left, lines) => {
    if (left === 1) {
      const all = [...lines, words.slice(start).join(" ")];
      const w = Math.max(...all.map((l) => width(l)));
      if (!best || w < best.w - 1e-6) best = { w, all };
      return;
    }
    for (let i = start + 1; i <= words.length - left + 1; i++) walk(i, left - 1, [...lines, words.slice(start, i).join(" ")]);
  };
  walk(0, n, []);
  return best.all;
}

/** Height of the first line and of each further line, in em. */
export const LEADING = { ltr: [0.92, 0.98], rtl: [1.3, 1.3] };

/** Largest setting of `text` inside length by depth, cut with an ellipsis below the floor. */
export function fit(text, length, depth, { rtl = false, max = 60, maxLines = 3, floor = 0, earn = 1.12 } = {}) {
  const [one, more] = LEADING[rtl ? "rtl" : "ltr"];
  let best = null;
  for (let n = 1; n <= maxLines; n++) {
    const lines = breakLines(text, n);
    if (!lines) break;
    const size = Math.min(max, length / Math.max(...lines.map((l) => width(l))), depth / (one + more * (n - 1)));
    // Another line has to earn its place.
    if (!best || size > best.size * earn) best = { size, lines };
  }
  if (best.size >= floor) return { size: Math.floor(best.size * 10) / 10, lines: best.lines };
  const words = text.split(" ");
  while (words.length > 1 && width(`${words.join(" ")}…`) * floor > length) words.pop();
  return { size: floor, lines: [`${words.join(" ")}…`], cut: true };
}

/**
 * A title set like a poster: every line is as wide as the box, so each has its
 * own size. Sizes are in hundredths of the box width, and so is `height`.
 */
export function poster(text, { rtl = false, target = 0.68, max = 32 } = {}) {
  const lead = rtl ? 1.3 : 0.98;
  const words = text.split(" ");
  let best = null;
  const weigh = (lines) => {
    // A hair under the full width, so rounding never pushes a letter out.
    const sizes = lines.map((l) => Math.min(max, 99 / width(l)));
    const height = sizes.reduce((sum, s) => sum + s * lead, 0);
    const over = Math.log(height / (target * 100));
    const uneven = Math.log(Math.max(...sizes) / Math.min(...sizes));
    const loose = sizes.filter((s) => s === max).length;
    const cost = (over > 0 ? over * 2.2 : -over) + uneven * 0.55 + loose * 0.35;
    if (!best || cost < best.cost - 1e-9) best = { cost, height, lines, sizes };
  };
  const walk = (start, lines) => {
    if (start === words.length) return weigh(lines);
    if (lines.length === 7) return;
    for (let i = start + 1; i <= words.length; i++) walk(i, [...lines, words.slice(start, i).join(" ")]);
  };
  walk(0, []);
  const round = (n) => Math.floor(n * 100) / 100;
  return { height: Math.ceil(best.height * 10) / 10, lines: best.lines.map((l, n) => [l, round(best.sizes[n])]) };
}
