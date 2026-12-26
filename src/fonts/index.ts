import localFont from "next/font/local";

/* Latin letters only. next/font/google would preload every Japanese subset of
   Zen Maru Gothic: 121 files. Letters these files lack fall back to the
   visitor's own rounded font. Both fonts are under the Open Font License. */

const bagel = localFont({ src: "./bagel-latin.woff2", weight: "400", variable: "--font-bagel" });

/** Łukasz and Şule should get the round letters too. Fetched only when needed. */
const bagelMore = localFont({
  src: "./bagel-latin-ext.woff2",
  weight: "400",
  variable: "--font-bagel-more",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-024F, U+1E00-1EFF" }],
});

const zen = localFont({
  src: [
    { path: "./zen-500-latin.woff2", weight: "500" },
    { path: "./zen-700-latin.woff2", weight: "700" },
  ],
  variable: "--font-zen",
});

export const fonts = `${bagel.variable} ${bagelMore.variable} ${zen.variable}`;
