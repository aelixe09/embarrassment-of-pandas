---

name: see-pandas
description: Photograph the panda site and look at it, by day and night, on desktop and phone, moving and still. Use after any change to how the site looks or moves, before saying it is done, and whenever someone asks how a section looks.
---

# See the pandas

1. Start the site if it isn't running: `pnpm dev` in the background. It answers at http://localhost:3000.
2. Take pictures with `pnpm see`. They go to `shots/`, which git ignores. Open them with Read.

| To check                        | Run                                                                           |
| ------------------------------- | ----------------------------------------------------------------------------- |
| One section                     | `pnpm see hiding`                                                             |
| Everything, before finishing    | `pnpm see --all`                                                              |
| A phone at night                | `pnpm see hero --phone --night`                                               |
| Movement                        | `pnpm see hero --frames 6 --every 120`                                        |
| The walk through the forest     | `pnpm see incidents`, and closer: `--along 6 --from 0.5 --to 0.7`             |
| What a poke or cuddle does      | `pnpm see hero --poke --frames 6` or `--hold`                                 |
| What a button does              | `pnpm see hero --press "Feed them" --frames 6`                                |
| Another page                    | `pnpm see dumpling`, or `kitchen`, `workshop`, `wild`; `--full` for all of it |
| A toy after a few presses       | `pnpm see mochi --press "Put something on Mochi" --times 6`                   |
| Small details                   | `pnpm see maker --zoom 3`                                                     |
| A particular panda in the maker | `pnpm see maker --panda hat=frog,mood=shy`                                    |
| What the original looked like   | `pnpm see hero --archive`                                                     |
| The built site                  | `pnpm build && pnpm preview`, then `pnpm see --url http://localhost:8787`     |

Sections: hero, incidents, hiding, growing, maker, real, footer. Pages: dumpling, noodle, mochi, biscuit, bean, tofu,
kitchen, workshop, wild.

What to look for:

- Is it still cute? Round shapes, big low eyes, blush. Compare with `--archive` when unsure.
- Text is readable over whatever is behind it, by day and by night.
- Nothing is cut off or sticking out on the phone.
- With `--still` (reduced motion) everything is there and nothing is caught halfway through a movement.
- On the walk, no words end up behind a tree or on top of the sun or the moon. Check `--night` too: letters are white from
  the start there.
- `pnpm see` prints errors from the page. There should be none.

A still picture can't show whether movement feels right. Use `--frames`, and say plainly when something has only been
seen in stills.
