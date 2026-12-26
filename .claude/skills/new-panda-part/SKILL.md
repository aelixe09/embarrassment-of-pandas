---

name: new-panda-part
description: Add a hat, a mood, or something for a panda to hold, eat or wear, so that it works in the pile, the panda maker and saved pictures. Use when asked for new hats, accessories, faces, expressions, snacks or props.
---

# A new part for a panda

Everything is SVG markup made by functions in `src/panda/`. A panda's head is centred on 0 0 and is about 190 wide. Its
eyes are at x ±37, y -27, the nose is just below 0, and the top of the head is at y -90.

| Part          | Draw it in               | Offer it in the maker | Let strangers in the pile have it  |
| ------------- | ------------------------ | --------------------- | ---------------------------------- |
| Hat           | `HATS` in `wardrobe.ts`  | `hat` in `menu.ts`    | `CROWD_HATS` in `src/pile/cast.ts` |
| Thing to hold | `HOLDS` in `wardrobe.ts` | `hold` in `menu.ts`   | `CROWD_HOLDS`                      |
| Mood          | `MOODS` in `faces.ts`    | `mood` in `menu.ts`   | `CROWD_MOODS`                      |

A snack also goes in the list in `feed()` in `src/pile/pile.ts` if it should be thrown.

## Drawing it

- Build it from the helpers in `svg.ts` and `props.ts`: `oval`, `line`, `plump`, `put`, `leaves`, `star`, `heart`.
  `smile` puts a tiny face on an object. Most of the snacks have one.
- Give it the visitor's favorite color (the `color` argument) somewhere, unless the thing has a color of its own, like a
  strawberry.
- Use flat fills, round corners and one soft shadow (black at 0.13 to 0.16 opacity) on the right. No outlines and no
  gradients.
- Fur, ears and shadows use CSS variables, so night works by itself. If you need a new variable, add it to `DAY` in
  `src/components/maker/picture.ts` as well, or it will be missing from saved pictures.
- A tall hat needs a place in `headroom()` in `cast.ts`, or the speech bubble will cover it.

## Letting it move

- Hats and things to hold move by themselves: `headOf` and `POSES` wrap them in `.hat` and `.item`, a hat drops on and an
  item pops up when it changes. They turn around their joint in `JOINTS` in `src/life/moves.ts`.
- A new mood with closed eyes goes in `ASLEEP` in `src/life/figure.ts`, or the panda will look around with its eyes shut.
- New arms are one curve in `ARMS` in `poses.ts`, with the same points in the same order as the others. That is what lets
  one position swing into the next.

## Checking it

1. `pnpm see maker --zoom 3` shows the thumbnail. `pnpm see maker --panda hat=<name>` shows it being worn. Look at both,
   by day and with `--night`.
2. `pnpm test`. Adding to a `CROWD_` list changes who is in the opening pile, so the tests that compare the pile with the
   archive will fail. That is expected: it means the site has moved on from the original on purpose. Say so, and take the
   opening pile out of those comparisons (`tests/unit/pile.test.ts` and the hero in
   `tests/e2e/same-as-archive.spec.ts`). Leave the other comparisons as they are.
