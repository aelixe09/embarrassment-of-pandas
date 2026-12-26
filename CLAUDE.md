# Embarrassment of pandas

A playful site about giant pandas: a pile to poke, true facts, hide and seek, a cub to raise, a panda maker, and a page for
each of them. Next.js
App Router and TypeScript, exported as static files and served by Cloudflare.

@AGENTS.md

## Rules

1. **Never change or delete anything in `archive/`.** It is the original page, kept for good. A hook refuses, and a test
   checks its fingerprint.
2. **It has to stay cute.** Round, soft, blushing and a bit embarrassed. If a new effect is impressive but not cute,
   change the effect. Look at every visual change with the `see-pandas` skill before calling it done.
3. **Every fact is true and has a source.** On the first page it is in `src/components/footer/Footer.tsx`. On the others it
   stands next to the fact: `src/lib/incidents.ts` and `src/lib/real.ts`. Don't write one from memory. The pandas' names
   and what they say are made up, and the site says so.
4. **Movement is free only if it is cheap.**
   - Animate `transform` and `opacity` only.
   - Anything that repeats stops when it is off screen or the tab is hidden.
   - With reduced motion, everything still works and nothing travels. Use `calm()` and `play()` from `src/lib/motion.ts`.
   - Painting is the bottleneck, not JavaScript: the hero has over 5,000 SVG nodes. Think before adding more.
   - Never put a CSS animation or `element.animate()` on a part inside an `<svg>`. Each start and stop makes Chrome work
     out the layers of the whole page again. Set the part's `transform` with `keepMoving()` from `src/lib/tween.ts`, and
     return `"slowly"` for gentle movements. A whole `<svg>` may use CSS.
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
- `src/life/` makes drawings move. `figure.ts` is a panda that finds its own way from one look to the next, `moves.ts` has
  the joints and every movement, `gaze.ts` is eyes that follow things, `LivePanda.tsx` is a figure for React, and
  `Onlookers.tsx` lets drawings marked `alive` blink, watch the cursor and flick an ear.
- `src/pile/` is the heap. `world.ts` is the physics (pure), `cast.ts` is who they are and what they say, `land.ts` draws
  the hollow they sit in, `pile.ts` moves them on the page, `life.ts` is what they do when left alone (look around, yawn,
  snore), and `butterfly.ts` is the butterfly.
- `src/components/incidents/` is the walk through the forest. `Incidents.tsx` is the six facts, `Forest.tsx` what
  surrounds them, and `SledRun.tsx` the way down afterwards. The repeating forest is SVG files from `src/panda/forest.ts`,
  served at `/art/` by `src/app/art/[file]/route.ts`. The hill and Tofu's route are in `src/panda/snow.ts`.
- `src/components/Shortcuts.tsx` sends far links by rolling panda (`src/lib/roll.ts`). New pages get this for free.
- `src/app/(pages)/` is every page but the first: the six incidents, `hide-and-seek`, `make` and `real`. Their words are in
  `src/lib/incidents.ts` and `src/lib/real.ts`, their top and sources in `src/components/page/`.
- `src/components/toys/` has a toy per incident. The rules are in `src/lib/games.ts` (pure) and the drawings in
  `src/panda/toys.ts`. `useGame.ts` has timers that stop with the page, and `Controls.tsx` says what happened out loud.
- `src/components/kitchen/` is hide and seek in the dark (rules in `src/lib/kitchen.ts`), and
  `src/components/maker/Shelf.tsx` the pandas somebody made.
- `src/lib/voices.ts` makes Bean's sounds with Web Audio. Nothing makes a sound until somebody presses a button for it.
- `src/lib/friend.ts` packs a panda into a link and unpacks it. Anyone can write such a link: let only what is on the menu
  through, and show the name as text.
- `src/components/` has a folder per section with its CSS Module. Shared colors and buttons are in `src/app/globals.css`.
- `src/lib/` holds what sections share: night, motion, timers and what is saved in the visitor's browser.

## Scrolling

- Movement that follows the scroll is CSS: `animation-timeline` with a named `view-timeline`, on whole elements, `transform`
  and `opacity` only. No scroll listeners.
- It lives inside `@supports (animation-timeline: view())` and `prefers-reduced-motion: no-preference`. Everyone else
  (reduced motion, older browsers, windows under 540px tall) gets the original six tiles from the same HTML. Change
  something in one and look at the other.
- Name the keyframes in every `animation:` shorthand, even if a later rule sets `animation-name`: CSS Modules takes the
  first word of a nameless one for the name. Keyframes made in TypeScript are passed in through a CSS variable.
- `color-scheme: dark` on part of the page doesn't flip the `light-dark()` variables from `:root`. Set the color itself.

## Good to know

- `Drawing` is how SVG markup gets into React. Never pass it anything a visitor typed.
- React renders the hero once and `Pile` owns what is inside it. Don't let React render individual pandas: they move on
  every frame.
- Drawings in `main` have `content-visibility: auto`, which makes every frame on the page much cheaper. It cuts off
  whatever sticks out of the `viewBox` by more than 90px, and it puts the drawing on top of elements that come before it,
  so an invisible input under a drawing needs a `z-index`. Opt out in the section's CSS Module where that shows.
- Class names inside drawings (`.lids`, `.who`, `.chew`, `.head`, `.face`, `.ear`, `.arm`) are global. CSS Modules reach them with `:global()`.
- The first pile is the same on every visit because its randomness is seeded. Adding, removing or reordering a call to
  `random()` in `cast.ts` or `world.ts` changes it.
- Visitors have pandas saved in `localStorage` (`panda` and `myPandas`), some from the original page. Keep reading old
  ones. Their best scores are in `best`.
- `src/panda/toys.ts` changes existing drawings with `swap()`, which stops the build when the
  drawing no longer has what it looks for. Fix the call, don't loosen it.
- `tests/e2e/same-as-archive.spec.ts` compares each section with the archive, pixel by pixel. When you redesign a section
  on purpose, take it off that list and say so. It runs with reduced motion, so it sees the six tiles, not the walk. Small
  things the archive doesn't have, like links to other pages, get `data-new`, and the test leaves them out.
- `checkVisibility()` says yes to a part of a drawing with `display: none`. Ask `getComputedStyle(el).display` in tests.
- Colors are `light-dark()` pairs. `.night` on `<html>` is for the few things that need more than a color change.
- Static export means no server: no redirects, headers or cookies in Next. Headers go in `public/_headers`.
