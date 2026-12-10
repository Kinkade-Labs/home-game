---
status: agreed
summary: Destino, the end-of-night flip for a stake: the host sets it up, everyone opts in, a fiesta when it pops up, then a card-by-card sweat until one player is left leading.
---

# Destino

Kind: app
Mode: explore (not in the dealer yet)

## What it is

A one-off at the end of the night: "Are we gonna flip for $20? For $50?" The table agrees a stake in chat; the host sets it up through the lineup as a single special hand; **everyone has to opt in** (opt in, not out); the winner takes the whole pot. No betting. Hunter: "Maybe we should do a little celebration and make it look fun, like a little Mexican celebration."

## The rules

1. **Set-up (host):** in the lineup, "Destino" with a stake ($20), next hand.
2. **The offer:** when it comes up, every seated player gets "¡Destino! $20 · winner takes all" with **I'm in / Pass** and a short countdown (default: pass). Those in put their $20 in the pot.
3. **The deal:** everyone in gets 52 ÷ players cards (at most 10), face down.
4. **The opening flip:** everyone flips five; the best five-card hand showing leads.
5. **The sweat:** going round from the left of the leader, anyone not leading who has cards left flips **one card at a time** (they tap their next card; a short timer flips it if they're slow) until their best five from everything they've flipped beats the leader (they take the lead, and it passes on) or they run out (they're out). A passed leader has to chase too.
6. **The end:** when nobody but the leader has cards left, the leader wins the pot.

## Sample content

Sunday Hold'em, end of the night. The host (Hunter) sets up Destino for $20. Five opt in: You (Hunter, 🦈), Marcus 🤠, Dev 🐟, Nate 🦊, Sam 👻; Chris, Tyler and Alex pass. Pot $100. Ten cards each.

Opening flip: You 9♠ 9♦ K♣ 4♥ 2♠ (pair of nines) · Marcus Q♠ Q♥ 7♣ 5♦ 3♣ (pair of queens, **leads**) · Dev A♣ J♦ 8♥ 6♠ 2♦ (ace high) · Nate T♣ T♥ 6♦ 6♣ 3♥ (two pair, **leads**) · Sam K♦ 8♠ 7♦ 5♠ 4♣.

The sweat (sample, going round from Nate, the leader): Sam flips 3♦ (nothing), then 6♥: 4-5-6-7-8, **a straight: Sam leads**. Dev chases: flips five more, makes only a pair of jacks, **out**. Nate chases: flips T♠ — **three tens**, still short of the straight; flips on, runs out, **out**. Marcus chases: flips Q♦ (three queens), then 7♥ — **full house, queens full of sevens: Marcus leads**. You chase: 9♥ (three nines), K♦ (nines full of kings — not enough), then 9♣ — **four nines: you lead**. Sam chases and runs out; Marcus has two cards left, flips both, misses. Nobody but you has cards left: **you win $100**. Keep each card used once; the designer may adjust the cards so every hand is possible, keeping the order of lead changes: Nate → Sam → Marcus → you.

## What it holds

| Item | Rank | Why |
|---|---|---|
| The fiesta when it pops up, the offer, who's in, the pot | Primary | The moment people come for |
| Each player's row of cards: flipped and still face down, their best five highlighted | Primary | The sweat |
| Who leads, with what, and whose flip it is | Primary | The whole game |
| Your flip button (tap your next card) and the timer | Primary | Your part |
| Out players greyed | Secondary | Who's left |
| The host's set-up in the lineup (stake, next hand) | Secondary | One sheet; reuse the lineup's |

## Look at

- `designs/1-the-table-moments/c-snappy/index.html` (1C v5, the live table): **this folder's `index.html` is a copy — start from it**; keep its look, motion, sound system (`TUNE`, sound board, Moments, Play the hand, Phone/Desktop switch).
- `designs/3-stud-at-the-table/a-stud/index.html` (3A): how cards lie in rows at each seat when there's no board — a good start for Destino's rows of 10.

## Must and must not

- **The celebration:** festive and fun, rooted in Mexican fiesta craft: papel picado banners strung across the top of the table, marigold and bright fiesta colours (magenta, turquoise, marigold, lime) bursting over the Midnight and amber room for the moment, a big "¡Destino!" title card, a short festive sting (brass and guitar-strum feel, synthesized in Web Audio; a grito-like whoop is fine). **No caricature**: no sombreros, moustaches or stereotypes. Then it settles back to the table's own look with a little colour left (the banner stays during the hand), and flares again for the winner.
- Phone first (390), desktop via the switch. Taps only.
- Sounds: a flip, the lead changing, a player out, the winner. Muted browser checks only (Chrome --mute-audio).
- Keep it quick: the look and feel, not perfection.
