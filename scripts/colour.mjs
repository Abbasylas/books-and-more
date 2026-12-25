// Colour for the build: reading a cover, and making a flat ground for it.
import sharp from "sharp";

export const INK = "#24221f";
export const PAPER = "#ffffff";

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const hex = (c) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const toLinear = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const fromLinear = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

const lum = (h) => {
  const [r, g, b] = rgb(h).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
export const textOn = (bg) => (contrast(PAPER, bg) >= contrast(INK, bg) ? PAPER : INK);
export const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
export const far = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])) > 70;
/** Nudge a background until its text clears AA with room to spare. */
export function readable(bg) {
  const text = textOn(bg);
  let c = rgb(bg);
  for (let i = 0; i < 60 && contrast(hex(c), text) < 4.6; i++) c = c.map((v) => (text === PAPER ? v * 0.97 : v + (255 - v) * 0.04));
  return [hex(c), text];
}

/** sRGB 0 to 255 to OKLCH, hue in degrees. */
export function oklch([r, g, b]) {
  [r, g, b] = [r, g, b].map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}
/** OKLCH to hex, losing chroma until it fits the screen. */
export function fromOklch(L, C, H) {
  for (; ; C -= 0.004) {
    const a = C * Math.cos((H * Math.PI) / 180);
    const b = C * Math.sin((H * Math.PI) / 180);
    const [l, m, s] = [L + 0.3963377774 * a + 0.2158037573 * b, L - 0.1055613458 * a - 0.0638541728 * b, L - 0.0894841775 * a - 1.291485548 * b].map((v) => v ** 3);
    const c = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (C <= 0 || c.every((v) => v > -0.0005 && v < 1.0005)) return hex(c.map((v) => fromLinear(Math.max(0, Math.min(1, v)))));
  }
}

// How light and how strong a ground should be at each hue, so that every one
// of them carries black type and they all feel like one set.
const GROUND = [
  [0, 0.8, 0.13], [25, 0.75, 0.16], [45, 0.78, 0.155], [65, 0.83, 0.15], [90, 0.89, 0.155], [110, 0.89, 0.125], [130, 0.86, 0.12], [150, 0.84, 0.13],
  [170, 0.86, 0.11], [200, 0.85, 0.09], [230, 0.82, 0.1], [260, 0.78, 0.115], [290, 0.78, 0.115], [320, 0.8, 0.125], [345, 0.81, 0.125], [360, 0.8, 0.13],
];
export function ground(hue) {
  const at = GROUND.findIndex(([h]) => h > hue);
  const [[h0, l0, c0], [h1, l1, c1]] = [GROUND[at - 1], GROUND[at] ?? GROUND.at(-1)];
  const t = (hue - h0) / (h1 - h0 || 1);
  return fromOklch(l0 + (l1 - l0) * t, c0 + (c1 - c0) * t, hue);
}

/** The hue a cover is remembered by, or null if it has none. */
export async function coverHue(file) {
  const { data } = await sharp(file).resize(40, 60, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const bins = new Array(36).fill(0);
  for (let i = 0; i < data.length; i += 3) {
    const [L, C, H] = oklch([data[i], data[i + 1], data[i + 2]]);
    if (C > 0.045 && L > 0.2 && L < 0.95) bins[Math.floor(H / 10)] += (C - 0.03) ** 1.3;
  }
  const soft = bins.map((v, i) => v + 0.7 * (bins[(i + 1) % 36] + bins[(i + 35) % 36]));
  const top = soft.indexOf(Math.max(...soft));
  return soft[top] < 4 ? null : top * 10 + 5;
}
