import localFont from "next/font/local";

// A book face for each script: EB Garamond, and Amiri for Arabic. Weight 900 in
// the styles is a heading, and is set in a medium cut so it stays light.
// Fallback metrics are set in globals.css.
const latin = localFont({
  src: [
    { path: "./fonts/eb-garamond-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/eb-garamond-latin-600-normal.woff2", weight: "600 700" },
    { path: "./fonts/eb-garamond-latin-500-normal.woff2", weight: "800 900" },
  ],
  variable: "--f-latin",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2212" }],
});
const arabic = localFont({
  src: [
    { path: "./fonts/amiri-arabic-400-normal.woff2", weight: "400" },
    { path: "./fonts/amiri-arabic-700-normal.woff2", weight: "600 900" },
  ],
  variable: "--f-arabic",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "size-adjust", value: "112%" }, { prop: "unicode-range", value: "U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFC" }],
});

export const fonts = `${latin.variable} ${arabic.variable}`;
