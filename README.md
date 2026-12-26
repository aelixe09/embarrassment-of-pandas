# An embarrassment of pandas

A playful website about giant pandas, with a heap of fluffy cartoon ones to poke, cuddle, feed and throw. An "embarrassment" is a word for a group of pandas.

![The first screen: a heap of cartoon pandas between stands of bamboo, one of them hiding its face after being poked and a butterfly on the title](screenshot.jpg)

## What's on it

- **The pile.** Poke a panda and it hides its face. Press and hold one for a cuddle, feed them, drag and throw them, drop in more, or shake the whole heap. Bedtime puts everyone to sleep under a moon. Leave them alone and they breathe, look around, watch your cursor and catch each other's yawns.
- **Six true facts** along a walk through the forest. Scroll from noon into the night past each scene, with a small panda called Tofu trotting along, who then sleds down the rest of the page. If you prefer less movement, they are six pictures side by side.
- **A page for every incident,** each with three more facts, their sources, and something to play with: feed Dumpling for 14 hours, see how high Noodle can reach, stack things on a sleeping Mochi, turn the weather down for Biscuit, listen to Bean, and push Tofu off a jump.
- **Hide and seek** with eight pandas in a kitchen, none of them any good at it. On its own page the lights are out, your cursor is the torch, and they sneak off when you look away.
- **A growth slider** that raises a cub from the size of a stick of butter to a 100 kg adult while you drag, with a family of pandas that walks along as you scroll.
- **A panda maker** with 12 moods, 11 hats, 11 things to hold and 6 colors. Name your panda, then throw it on the pile, save it as a picture, or send a friend a link that drops it onto theirs. The panda is in the link itself, after the `#`, so no server ever sees it. The workshop page keeps the last six on a shelf.
- **A very large panda** that rolls over the screen when you jump far down the page.
- **How the real ones are doing:** every wild panda counted since 1988 as a crowd of heads, a forest you can join up again, and panda cams at two zoos with the time it is there.

## Run it

You need [Node.js](https://nodejs.org) 22.19 or newer and [pnpm](https://pnpm.io/installation).

```bash
pnpm install
```

```bash
pnpm dev
```

Then open http://localhost:3000.

`pnpm build` writes the finished site to `out/`, and `pnpm preview` serves it the way Cloudflare does. `pnpm check` runs every test. The browser tests need Chromium once: `pnpm exec playwright install chromium`.

## Put it online

The site is static files, set up for [Cloudflare Workers static assets](https://developers.cloudflare.com/workers/static-assets/) in `wrangler.jsonc`. In the Cloudflare dashboard, make a new Worker from this repository and use:

| Setting        | Value                       |
| -------------- | --------------------------- |
| Build command  | `pnpm build`                |
| Deploy command | `pnpm exec wrangler deploy` |

Every push to the main branch then goes live. To publish from your own computer instead, run `pnpm run deploy` and sign in when it asks.

## How it is made

Next.js and TypeScript, exported as static files. The pandas are SVG, drawn by the functions in `src/panda` and brought to life in `src/life`, and the heap has its own small physics in `src/pile`. There are no animation or graphics libraries. Scrolling is tied to the scenes with CSS scroll-driven animations. Bean's voice is made by the browser, so there are no sound files. Pandas you make and your best scores are remembered in your own browser only.

`archive/index.html` is the original site in a single file. It still works: open it in a browser. It is kept as a reference and never changes, and the tests compare the new site with it.

`CLAUDE.md` has the house rules and a map of the code.

## Credits

The sources for the facts are linked in the footer of the first page, and next to each fact on the others. The fonts are [Bagel Fat One](https://fonts.google.com/specimen/Bagel+Fat+One) and [Zen Maru Gothic](https://fonts.google.com/specimen/Zen+Maru+Gothic), under the Open Font License. Copies are in `src/fonts`.
