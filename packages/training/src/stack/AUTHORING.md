# Writing a Stack Builder hand

A day is five of these, the same five for everybody, with one stack carried through them. A setup
is one hand: who's there, what's happened so far, everybody's real cards, the board to come, and
what the coach says afterwards. The player takes over at a decision and plays it out against our
bots, who hold the cards you gave them.

The format is `StackSetup` in [types.ts](types.ts). [pool/openers.ts](pool/openers.ts) is the
standard: read three before you write one. Put yours in `pool/<theme>.ts` as an array and add it to
`POOL` in [pool/index.ts](pool/index.ts). Nothing the browser loads may import the pool.

## The loop

From `packages/training`:

```
bun scripts/stack.ts <id> --quick     the spot, their range, what each first move is worth
bun scripts/stack.ts <id>             the same at every decision, and every line to its end
bun scripts/stack.ts <id> --again 1   one of its other versions
bun scripts/stack.ts check <id>       does it hold, warnings included
bun scripts/stack.ts                  the pool, and the days ahead
```

1. Write the spot, the holds and the runout with one-word notes. Run `--quick`.
2. Read the **range** column: that's what's right. **Today** is only what happens with these cards.
   If the play you want to teach isn't at or near the top of **range**, the spot is wrong or you
   are. Change it before you write a word.
3. Run the whole thing. It walks every sensible line, so you'll see the turns and rivers people
   will really be on, including the ones you didn't plan.
4. Write the coach. Run it again: `>>` marks a grade the estimate disagrees with. Fix the grade, fix
   the spot, or be sure. A few dollars either way means nothing; the opponents are our bots.
5. `check`. No errors, and every warning read.

## The spot

An ordinary `Spot` (see [the lesson guide](../content/AUTHORING.md#spots)), stopped at your
decision, with a few rules of its own:

- **Write it at $1/$2**, `stack` $40 to $400 ($200 if you leave it out). The table multiplies
  everything to suit the stack somebody brings, the dollars in your words too, so `$35` is always
  35 at $1/$2 and comes out as $175 when they have $1,000. Nobody can play for more than `stack`,
  so the depth you write is the depth they get.
- **Straddles** go in the line, first: `UTG straddle, HJ call`. The dealer decides who may (left of
  the big blind, then the next seat; three-handed it's the button), and each is twice the one
  before, so there's no amount to write and it grows with the stakes. A $200 `stack` is fifty
  straddles deep. With the option, your move is a `check` or a `raise`, never a `bet`. Our bots
  still defend their own straddle like a cold call, so don't rest a grade on how often it folds.
- **Take over early.** The flop or before it, mostly. The turn or river when that one decision is
  the hand.
- **Name everybody who matters** and give each of them cards in `holds`. Anyone else folds when it's
  their turn, or checks if it's free.
- **One note at most**, on one person: something seen, not advice. "Folded a pair face up to a turn
  bet", never "folds too much". The player sees it before they act.
- `runout` is all five cards, starting with the ones in the line. Every card once.
- The people have to play like people. The checker warns if our bot of that type would hardly ever
  have those cards after that line.

## The coach

Read only once the day's done, and by somebody who may have played it any way at all. So:

- **Every note must be true however they got there.** "If the turn went check, check…" is fine.
  "After your big flop bet" isn't.
- `streets` needs a note for the street you take over on and **every one after it**. `they` is what
  they can have, `want` is what you want, and `choices` is what each move does.
- `choices` are looked up by what the player did. The first that fits is the one they read, so put
  sized ones above the open-ended one:
  - `act`: fold, check, call, bet, raise.
  - `facing: "bet"` or `"raise"`: only when that's what they were up against. A bet, then a raise of
    it, are different spots: cover both.
  - `size: [0, 0.45]`: shares of the pot (after calling, for a raise). `to: [14, 20]`: totals in
    dollars, for raises before the flop.
  - A bet or raise past three times the pot isn't covered by an open-ended choice, and is never
    better than fine unless your `size` or `to` reaches it.
  - After the flop, neither is one under about a seventh of the pot, unless your `size` starts above 0. A
    bluff that needs folds should say from what size: `[0.4, 1.1]`, with a `fine` one below it.
  - All in is never too small: a `size` from 0 that isn't `strong` is skipped when it's the last of
    the money.
- `grade` is `strong`, `fine` or `leak`. It's your call and it beats the estimate, so only give one
  where it's true on every road there. Leave it out when it depends, and say what it depends on.
- `plan` is the whole hand in two or three sentences. `about` is why the hand is worth playing.
- `whatIf`: one or two, with one thing changed. Answer it properly.
- **The right play is allowed to lose.** Then write `luck` and say so. About one in five is right:
  people should trust the reasoning, not the river.
- **Suits are dealt again every time**, in the cards, in `[Ah Kd]` and in the words hearts, spades,
  diamonds and clubs. Never write "red" or "black".
- **Money is always `$80`**, never "eighty dollars": only figures change with the stakes. No
  amounts in the title.
- The title is only seen afterwards, so it may give the idea away. The note and the line may not.

Voice, words to avoid and glossary links are the lesson guide's.

## Coming round again

`again` is other ways the same lesson can land: different cards for them, a different river, its own
`luck`. Give two if you can. The second time somebody meets the hand it has new suits, new stakes
and one of these. The coach's words must hold for each version.

The days are mixed so that neighbours differ in player, street, seat and idea, and a setup only
comes back when all the others have been played. So the pool wants variety more than depth: before
you write, run the list and see which players, streets and `tests` are thin. `level` is 1 for a hand
with a clear right answer, 3 for one good players would discuss; a day climbs.
