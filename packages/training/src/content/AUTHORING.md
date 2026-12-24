# Writing a lesson

A lesson is data. You write what happened in a hand and what you want to say about it; the table
deals the hand, works out the pots, and refuses a line that couldn't happen. The checker proves the
rest: combo counts, sums, legal moves, one change per what-if.

Copy the shape of [example.ts](example.ts): it uses every block and every kind of question once.
The formats are [types.ts](types.ts) and [../spot/types.ts](../spot/types.ts).

## The loop

From `packages/training`:

```
bun scripts/show.ts bet-sizing.jt-top-pair --vs "QQ+, AK, KQs"   # what's true at this spot
bun scripts/check.ts bet-sizing                                  # does the module hold
bun scripts/check.ts bet-sizing --warn                           # what a person should reread
bun scripts/show.ts bet-sizing.elastic                           # read the lesson as numbers
```

1. Write the spot and export it from your module file. `show` finds an exported spot before any
   lesson uses it.
2. Run `show`. Read the pot, the price, SPR, the hand and the board. Correct your idea of the spot
   now, before there's prose built on it.
3. Write the prose and questions with the numbers `show` printed. Never guess a combo count or an
   equity: put the hands in a `sort` or a `--vs` and copy what comes out.
4. Run `check`, then `check --warn`. Fix every error. Read every warning; some are fine as they are.
5. Run `show` on the whole lesson and read the options beside their real dollar amounts.

`show` options:

- `--vs "88, 55, A8s"`: your equity against that range and whether it's enough for the price.
- `--vs` more than once: each part, then all of it as one range. This is how you find out how many
  bluffs a call needs. With enough players in the pot it also prints one range per player.

## A module file

`src/content/modules/bet-sizing.ts`:

```ts
import { type Spot, vary } from "../../spot";
import type { Module } from "../types";

export const jackTen: Spot = { id: "bet-sizing.jt-top-pair", /* … */ };

export const BET_SIZING: Module = {
  id: "bet-sizing",            // never changes once people have progress
  title: "Bet sizing",
  promise: "Pick a size for a reason.",  // one line: what you'll be able to do
  intro: "…",                  // short: why it matters, what it leans on
  needs: ["ranges"],           // earlier modules
  lessons: [ /* … */ ],
  checkpoint: [ /* drills: whole spots, mixed, no labels */ ],
};
```

A big module can be a folder; the scripts load every `.ts` file under `modules/`. The module joins
the app when it's added to `MODULES` in [index.ts](index.ts), in teaching order.

| Id | Looks like | Unique within |
| --- | --- | --- |
| Module | `bet-sizing` | everything |
| Lesson | `bet-sizing.elastic` | everything |
| Spot | `bet-sizing.jt-top-pair` | everything: the same id must be the same spot |
| Step | `will-size-matter` | its lesson |
| Question | `flop-move` | its lesson's steps, what-ifs included; or its drill |
| Drill | `aj-whale` | its lesson, or the checkpoint |
| Option, twist, bucket, item | `big` | its question or what-if |

Ids are what progress is kept by. Name them for what they're about, not `q1`.

## Lesson

- `asks`: the question at the table this answers. "Does the size change his answer?"
- `teaches`: glossary ids. Until a lesson has taught a term, link it the first time you use it.
- `steps`: one screen each. One idea, usually a table, usually a question. Two to four blocks.
- `takeaways`: two to four lines worth remembering in a hand.
- `drills`: the reps. Three to eight, easy to hard, on different people and boards from the lesson's.

A shape that works: show a spot and ask something before you've explained it; explain with the
answer in view; the same idea on a second spot with less help; a what-if; takeaways.

## Spots

```ts
{
  id: "bet-sizing.jt-top-pair",
  hero: "HJ",
  cards: "Jd Td",
  villains: { BB: { type: "station", tendencies: ["calls-any-size"], notes: "Hasn't folded a pair." } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Ts 8h 3c", acts: "BB check, HJ bet 15, BB call" },
    turn: { card: "3d", acts: "BB check" },
  },
}
```

That's six players at $1/$2 with $200 each unless you say `players`, `blinds` or `stack`. A
villain's own `stack` wins over the spot's.

**Seats** by table size:

| Players | Seats, in the order they act before the flop |
| --- | --- |
| 9 | UTG UTG1 MP LJ HJ CO BTN SB BB |
| 8 | UTG UTG1 LJ HJ CO BTN SB BB |
| 7 | UTG LJ HJ CO BTN SB BB |
| 6 | UTG HJ CO BTN SB BB |
| 5 | HJ CO BTN SB BB |
| 4 | CO BTN SB BB |
| 3 | BTN SB BB |
| 2 | BTN BB (the button posts the small blind) |

**Acts** are a seat, a verb and, for `bet` and `raise`, that player's **total for the street**:
`fold`, `check`, `call`, `bet 25`, `raise 60`, `allin`, `straddle`.

- A raise from $10 to $35 is `raise 35`, not `raise 25`.
- Before the flop, anyone you skip folds, and the big blind checks if nobody raised. A limp is
  `call`. So `"HJ raise 10, BB call"` is the whole street.
- After the flop, write every act by everyone still in, in order.
- Straddles come first: `"UTG straddle, CO raise 20, UTG call"`. Up to three, never past the button.
- **Stop at the decision.** The last act is the one before yours. A line that finishes the betting
  needs the next card; a line that ends the hand is refused, because nobody has anything to decide.

**Stopping early.** One hand can carry a whole lesson: `table: { spot, at: { street: "flop", acts: 1 } }`
stops after the first act of the flop. Write the full line once and walk through it with `at`.
`acts: 0` is just after the cards land.

**Villains.** Name the people worth knowing about. Anyone else in the line is "unknown". `notes`
are things you saw, in our words: "Has shown down two rivers, both the nuts." Not a conclusion.

**Realistic lines.** Live $1/$2 opens are $8 to $15 with more over limpers; $2/$5 opens are $15 to
$25. Check that every player would really take every step with the hands you give them. If the nit
only gets to your river by playing badly, find another nit.

### The same spot, changed

```ts
const deeper = vary(jackTen, { id: "bet-sizing.jt-deep", stack: 600 });
const nit = vary(jackTen, { id: "bet-sizing.jt-nit", villains: { BB: { type: "nit" } } });
const otherTurn = vary(jackTen, { id: "bet-sizing.jt-nine", line: { turn: { card: "9d", acts: "BB check" } } });
```

Villains merge by seat; `BB: undefined` takes one away. A villain with a new `type` is a new person
and loses the old notes and tendencies. Streets in `line` are replaced whole; `flop: null` removes
the flop and everything after it. Give each variation its own id.

## Words

Small Markdown: blank lines between paragraphs, `**bold**`, `*italic*`, `- ` and `1. ` lists,
`### ` headings.

- `[Ah]`, `[Jd Td]`: cards, drawn. Only cards go in square brackets.
- `{polar}` or `{polar|polarized}`: a glossary word, tap for its meaning. On its own it shows the
  glossary's term; after the bar, your words. Ids are in [glossary.ts](glossary.ts).
- `“He'll call”`: quote marks are fine. Curly braces and square brackets aren't, for anything else.

Voice: a friend who plays a lot, talking to friends. Short sentences, real hands, dollar amounts.
Sources, coaches and videos are never named: the repository is public.

## Blocks

| Block | Use it for |
| --- | --- |
| `text` | The explanation. One to three short paragraphs beside a table. |
| `callout` | `key`: the idea to keep. `trap`: the mistake people make. `table`: how it sounds in a live game. At most one or two a lesson each. |
| `thinking` | The four questions answered out loud for the spot above: `read`, `goal`, `predict`, `choose`. Use the ones that matter here. |
| `range` | A 13×13 grid. Layers paint in order and later ones win, so put the special hands last. It can't show suits: say in `note` which flush draws are hiding. |
| `spectrum` | A range as a strip from strong to weak. For shape, caps and who calls what. Shares add to 100 and are rough; say so in `note`. |
| `compare` | A small table: two players, two sizes, two boards. Three columns fit a phone, four barely. |
| `math` | Sums a line at a time. Each `sum` is worked out and checked against `is`. |
| `question` | See below. |
| `what-if` | See below. |
| `tool` | A calculator, already filled in with this spot's numbers. |

**Math.** `sum` takes `+ - * / ^`, brackets, `$`, commas and `35%`. `is` is checked as precisely as
you write it: 31 covers 30.5 to 31.5, 30.9 covers 30.85 to 30.95. With `unit: "%"`, write
`sum: "17 / 55", is: 31`.

**Tool presets** (dollars, cards, notation):

| Tool | Needs | May have |
| --- | --- | --- |
| `odds` | `pot` (before the bet), `bet` | |
| `equity` | `hand`, `range` | `board` |
| `outs` | `hand`, `board` | `villain` (two cards) |
| `spr` | `stack`, `pot` | |
| `combos` | `range` | `dead` (cards) |

## Questions

Every question has a `think` (which of the four it serves), `concepts` (glossary ids, for review),
a `prompt`, an `explain` and maybe a `hint`. Within a hand, ask in order: early street to late,
read before choose.

| Kind | Use it when | Watch for |
| --- | --- | --- |
| `choice` | There's one best answer and the wrong ones are things people really think | Options the same length and tone. Each `why` says what's wrong with the idea, not "no". |
| `pick` | Several are right: which hands pay, which cards hurt | At least one tempting wrong one, with a `why`. |
| `act` | The decision itself | Needs a table where it's your turn. Real alternatives only. |
| `size` | The lesson is about how much | Bands run in order from `from` and end exactly at `to`. |
| `number` | One piece of arithmetic they should be able to do in their head | `within` as wide as a good guess: 2 or 3 points for a percent. Percents are 25, not 0.25. |
| `sort` | Building his range, or splitting it by what it does | With `hands`, the live combos are counted and shown. |
| `range` | Painting a range from nothing | Put the arguable hands in neither `must` nor `not`. |
| `say` | A plan, or a read with a reason | `points` are what a good answer has, so they can mark themselves. |

**act.** `size` is a share of the pot. For a raise it's the share after calling: `size: 1` facing
$20 into $21 calls the $20 and raises $61 more, to $81. Before the flop use `to` instead, in
dollars: `{ act: "raise", to: 35 }`. Amounts are rounded to a dollar, and to $5 from $100; the
buttons show the dollars, so check them with `show`. Use `allin` for all in. Writing prose about a
bet, use the dollar amount on the button.

**Verdicts.** `best` for the play you'd make, `fine` for one a good player could make here, `wrong`
for the rest. Two options can be `best` if you really can't choose. If `fine` needs a paragraph to
defend, it's `wrong`.

**sort.** Items are groups people think in ("K-J and K-T"), four to eight of them. `hands` is range
notation: `TT+`, `A5s-A2s`, `KJ` (suited and not), `T9s-76s`, `76s:0.5`, or exact cards, `AhTh`.
Your cards and the board are taken out. No combo may be in two items: if the flush draws overlap
your ace-highs, write the exact heart combos in one and use offsuit hands in the other. An idea with
no combos (a statement to sort) leaves `hands` out. `in` can be two buckets when either is right.

**explain.** Lead with the fact that decides it. Then what would have to be true for the other play
to be right. It's shown whether they were right or wrong, so don't write "Correct!".

**prompt.** Set the scene and stop. "He checks. $21 in the middle." If the prompt has the reason in
it ("his range is capped, so…"), it has the answer in it.

## What-ifs

You answer a spot, one thing changes, you think again.

- `start`: a table and a question. Usually `act`.
- `twists`: two to four. `from: "start"` or `from: "last"`, a table from `vary`, a question, and
  `shift`: what moved in the thinking **and what didn't**. That line is the point of the exercise.
- `changes` is checked against the two spots:

| `changes` | May differ | Must differ |
| --- | --- | --- |
| `cards` | your cards | your cards |
| `depth` | stacks | stacks |
| `player` | a villain's type, tendencies, notes | the same |
| `board` | board cards | board cards |
| `size` | bet and raise amounts, same acts | an amount |
| `position` | your seat, the villains' seats, who acts when; same people, same preflop amounts | your seat |
| `players` | the table size, or somebody added or dropped with their acts | who's in |
| `action` | what people do, further streets included | an act |

A line only counts up to `at`, so "same hand, one street later" is an `action` twist with a later
`at`. Good runs change the answer at least once and leave it alone at least once.

## Drills and checkpoints

A drill is a spot with one question or several asked in turn, or a what-if. `tags` feed the
filters, so the checker holds them to the spot:

- `street`: where the table is. `multiway`: more than one villain still in.
- `pot`: raises before the flop. None is `limped`, then `single`, `3bet`, `4bet`.
- `position`: `in` if you act last of those left, `out` if first, otherwise `middle`.
- `depth`: `short` to 60 big blinds, `deep` from 150, by the shorter stack at the start of the hand.
- `players`: types that are in the spot. `level`: 1 one idea, 2 two ideas, 3 it's close.

A checkpoint's drills mix the module's ideas and never say which one they're about.

## What the checker says, and what to do

| Error | Usually |
| --- | --- |
| `BB can't check: facing $25` | The act before was a bet. Write `call`, `raise` or `fold`. |
| `the smallest raise here is $30 (the number is their total for the street)` | You wrote how much more, not the total. |
| `HJ acts before BTN: write HJ's act first` | Preflop acts are out of order. |
| `it's your turn (HJ): write what you do` | You were skipped before the flop. Everyone else folds by default; you don't. |
| `BB plays the flop but never called before the flop` | Add the preflop call. |
| `that finishes the flop betting: add the turn, or stop before it` | The line runs one act past the decision. Drop the last act or add the card. |
| `it's still HJ's turn on the flop` | Someone hasn't acted and the line went on to the turn. |
| `Kh is on the flop and in your hand` | A card is used twice. |
| `asks for a move, but it's BB's turn` | Add their act, or stop `at` a point where it's yours. |
| `isn't legal here: you can't bet, only raise` | Someone has bet. Use `raise`. |
| `1.5 of the pot is $120, but it comes to "All in $90"` | The stacks are too short for that size. Use `allin`. |
| `shares 3 combos with item sets` | Two items count the same hands. |
| `no combos of "KK" are left` | Your cards and the board have them all. |
| `"17 / 55" comes to 30.909, not 25%` | The sum or the answer is wrong. Find out which. |
| `spot "x" is a different spot in …` | You changed a copy and kept its id. |
| `says it changes the cards, but also changes stacks: $200 → $400` | Two changes. Split the twist. |
| `"value" isn't in the glossary` | Use the id: `{value-bet}`. |

| Warning | Look for |
| --- | --- |
| `says always`, `never`, `every` | A counterexample. If there's one, soften it. |
| `the prompt may give it away: "capped" is only in the right answer` | Reword the prompt or the options. |
| `the right answer is much the longest` | Trim it, or give the others the same care. |
| `uses "SPR" before a lesson teaches it` | Link the first use: `{spr}`. |
| `a 104-word paragraph` | Split it or cut it. |
| `0.33 of the pot is "fine" in one and "wrong" in the other` | Two questions on one table disagree. |

What it can't tell: whether the villain would play that way, whether the best play is best, whether
the reasoning is any good. That's yours.
