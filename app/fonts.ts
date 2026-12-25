import localFont from "next/font/local";

// One family for both scripts. Zain is drawn as a pair, so Arabic titles stand
// as tall and as black as English ones. Fallback metrics are set in globals.css.
const latin = localFont({
  src: [
    { path: "./fonts/zain-latin-400.woff2", weight: "400" },
    { path: "./fonts/zain-latin-700.woff2", weight: "700" },
    { path: "./fonts/zain-latin-900.woff2", weight: "900" },
  ],
  variable: "--f-latin",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2212" }],
});
const arabic = localFont({
  src: [
    { path: "./fonts/zain-arabic-400.woff2", weight: "400" },
    { path: "./fonts/zain-arabic-700.woff2", weight: "700" },
    { path: "./fonts/zain-arabic-900.woff2", weight: "900" },
  ],
  variable: "--f-arabic",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFC" }],
});

export const fonts = `${latin.variable} ${arabic.variable}`;
