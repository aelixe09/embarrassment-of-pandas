# Embarrassment of pandas

A playful site about giant pandas: a pile to poke, true facts, hide and seek, a cub to raise and a panda maker. Next.js
App Router and TypeScript, exported as static files and served by Cloudflare.

@AGENTS.md

## Rules

1. **Never change or delete anything in `archive/`.** It is the original page, kept for good. A hook refuses, and a test
   checks its fingerprint.
2. **It has to stay cute.** Round, soft, blushing and a bit embarrassed. If a new effect is impressive but not cute,
   change the effect. Look at every visual change with the `see-pandas` skill before calling it done.
3. **Every fact is true and has a source** in `src/components/footer/Footer.tsx`. Don't write one from memory. The
   pandas' names and what they say are made up, and the site says so.
4. **Movement is free only if it is cheap.**
   - Animate `transform` and `opacity` only.
   - Anything that repeats stops when it is off screen or the tab is hidden.
   - With reduced motion, everything still works and nothing travels. Use `calm()` and `play()` from `src/lib/motion.ts`.
   - Painting is the bottleneck, not JavaScript: the hero has over 5,000 SVG nodes. Think before adding more.
5. **It works for everyone:** by keyboard, with a screen reader, on a 320px phone, by day and by night.
6. The shop is for later. Don't build towards it yet.

## Commands

Run `pnpm install` first in a fresh checkout.

|                          |                                                      |
| ------------------------ | ---------------------------------------------------- |
| `pnpm dev`               | The site at localhost:3000                           |
| `pnpm see`               | Take pictures of it (see the `see-pandas` skill)     |
| `pnpm format`            | Fix formatting and simple lint problems              |
| `pnpm test`              | Unit tests, about 2 seconds                          |
| `pnpm build && pnpm e2e` | Browser tests against the built site, about a minute |
| `pnpm check`             | All of it. Run this before pushing                   |

`pnpm e2e` tests `out/`, so build first or you will be testing the old site.

## Where things are

- `src/panda/` draws pandas. Plain functions that take a description and return SVG markup. No React and no DOM, so they
  run at build time, in the browser and in tests. To add a hat, mood or snack, use the `new-panda-part` skill.
- `src/pile/` is the heap. `world.ts` is the physics (pure), `cast.ts` is who they are and what they say, `land.ts` draws
  the hollow they sit in, `pile.ts` moves them on the page, and `butterfly.ts` is the butterfly.
- `src/components/` has a folder per section with its CSS Module. Shared colors and buttons are in `src/app/globals.css`.
- `src/lib/` holds what sections share: night, motion, timers and what is saved in the visitor's browser.

## Good to know

- `Drawing` is how SVG markup gets into React. Never pass it anything a visitor typed.
- React renders the hero once and `Pile` owns what is inside it. Don't let React render individual pandas: they move on
  every frame.
- Class names inside drawings (`.lids`, `.who`, `.chew`) are global. CSS Modules reach them with `:global()`.
- The first pile is the same on every visit because its randomness is seeded. Adding, removing or reordering a call to
  `random()` in `cast.ts` or `world.ts` changes it.
- Visitors have pandas saved in `localStorage` (`panda` and `myPandas`), some from the original page. Keep reading old
  ones.
- `tests/e2e/same-as-archive.spec.ts` compares each section with the archive, pixel by pixel. When you redesign a section
  on purpose, take it off that list and say so.
- Colors are `light-dark()` pairs. `.night` on `<html>` is for the few things that need more than a color change.
- Static export means no server: no redirects, headers or cookies in Next. Headers go in `public/_headers`.
