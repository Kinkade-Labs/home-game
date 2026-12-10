---
status: agreed
summary: 2-7 triple draw at the table, and straddling, in 1C's look and feel.
---

# Triple draw and straddles at the table

Kind: app
Mode: explore (neither is in the dealer yet)

## What we're designing

Two additions to the table as built (1C v5), in its look, motion and sound, on a phone (and desktop):

1. **2-7 triple draw**: five cards each, no board, four betting rounds with three draws between them. Lowball: the best hand is the lowest (2-3-4-5-7, aces high, straights and flushes count against you). The app already has a draw bar for Celestial's single draw (you tap your cards to mark them, one amber button names itself: "Stand pat", "Draw 1", "Draw 3"); reuse that idea.
2. **Straddles** in Hold'em and PLO: before the deal, the player left of the big blind can straddle (put out 2× the big blind and act last preflop); then the next player can re-straddle (2× again), up to the game's limit (single, double or triple). Design how you're offered it (a quick prompt or toggle before the hand), how a straddle shows at the seat and in the pot, and that preflop action starts after the last straddler.

## The rules (for the sample)

- Triple draw at $1/$2: blinds $1/$2, limit $2/$4 (small bet on the first two rounds, big bet on the last two).
- Each draw: in turn, discard 0–5 and get that many new cards. Others see how many each player drew ("Marcus draws 2", "Dev stands pat").
- Straddles: game setting up to triple. Hunter is under the gun: straddle $4; Marcus next: re-straddle $8; Dev: could triple to $16 but declines.

## Sample content

Sunday Hold'em seats: You (Hunter, 🦈) $262, Marcus 🤠 $412, Dev 🐟 $188, Tyler 🤖 $305, Nate 🦊 $140, Chris 🎩 $220, Sam 👻 $150, Alex 👽 $305.

**Triple draw** (an orbit from the lineup, "2-7 · hand 3 of 8"): your cards 2♠ 4♦ 7♣ 9♥ K♠. First draw, your turn: you mark 9♥ and K♠ ("Draw 2") and get 5♣ 3♥ → 2-3-4-5-7, the nuts ("Number one"). Show the draw counts at each seat for the round (Marcus draws 1, Dev draws 3, Nate stands pat, Chris folded). Show the draw-round label ("Draw 1 of 3") and the betting between draws with the limit control (Fold / Call $2 / Raise to $4). Showdown: you show 7-5-4-3-2 and win.

**Straddles** (a Hold'em hand): before the deal, your prompt "Straddle $4?" (a few seconds, default no); you straddle; Marcus re-straddles $8; Dev declines. The seats show STRADDLE $4 / $8 pills like the bet pills; preflop action begins at Dev.

## What it holds

| Item | Rank | Why |
|---|---|---|
| Your five cards, tap to mark, the one draw button | Primary | Your hand and your decision |
| How many each player drew, this round | Primary | The only information in draw |
| Which draw / betting round it is | Primary | Three draws, easy to lose track |
| The limit bet control | Primary | One size per round |
| The straddle offer, and straddles shown at seats | Primary (straddle hands) | Money before the deal |
| Everything else from 1C | Secondary | Same table |

## Look at

- `designs/1-the-table-moments/c-snappy/index.html` (1C v5): **this folder's `index.html` is a copy of it — start from it**, keep its look, motion, sound, `TUNE`, badges, glows, Moments and sound board.
- `/Users/hunterhopkins/dev/projects/applications/home-game/apps/web/src/table/draw-bar.tsx` and `felt.tsx`: how the live app marks cards and draws today.

## Must and must not

- Phone first (390), desktop via the page's existing Phone/Desktop switch.
- Never show a card a player didn't show; others only see draw counts.
- Taps only.
- Moments: deal five, mark cards, your draw, others' draw counts, the draw animation (cards out, new cards in, one sound), each draw round, showdown; straddle offer, you straddle, re-straddle, preflop starting after the straddler. Keep it quick: no review rounds.
