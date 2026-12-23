# Giving someone their real art

Everyone's pictures are in `apps/web/public/arcade/rat-and-man/`. A character without an entry in
`ART` (`../art.ts`) is drawn in full from `<id>.webp`, with a "?" where their face goes.

1. Make the art in the style of the finished six: their real face on a photo-real little animal,
   facing right, on a transparent background.
2. Save each move as one WebP strip: square cells of 240 px, frames left to right, feet at the same
   height in every frame. For example `max-walk.webp` with four frames is 960 by 240.
3. Add them to `ART` under the character's id. Only `walk` is required:

   | Clip | Plays |
   | --- | --- |
   | `walk` | moving; its first frame is standing still |
   | `attack` | across a hit, which lands on the clip's middle frame |
   | `power` | once, when they use their power |
   | `busy` | while their quirk has them busy (Charlie hiding, Jack's lunch) |
   | `sleep` | while asleep |

   Without an `attack`, `../moves.ts` bends the walk frames into one.
4. In `packages/arcade/src/rat-and-man/characters.ts`, set their `face` to `"ready"`, and, if
   the spot was open, their `person`, `name` and jokes.

The original photos never go in this repository: everything in `public` can be opened by anyone who
has its address.

The faceless ones, foot soldiers, castles and gold are drawn by `apps/web/art/rat-and-man.ts`.
