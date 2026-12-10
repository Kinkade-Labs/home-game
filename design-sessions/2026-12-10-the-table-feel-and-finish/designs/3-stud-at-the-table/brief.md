---
status: agreed
summary: Seven-card stud at the table, in 1C's look and feel: up cards at every seat, antes and the bring-in, seven streets, a limit bet control.
---

# Stud at the table

Kind: app
Mode: explore (stud isn't in the dealer yet)

## What we're designing

Seven-card stud is being added as a game type (main game, dealer's choice or a lineup orbit). The table as built (1C v5) is made for board games: everyone's cards are private and the board is in the middle. Stud has no board: each player gets two down cards and one up card, then up cards on 4th, 5th and 6th street and a last card down on 7th. Everyone's up cards are public and decide the action. Design how stud reads at the table on a phone (and desktop), in 1C's look, motion and sound.

## The rules (for the sample)

- Antes from everyone; the lowest up card on 3rd street posts the **bring-in** (by suit if tied: clubs lowest, then diamonds, hearts, spades) and can complete to the small bet.
- Limit betting: small bet on 3rd and 4th street, big bet on 5th, 6th and 7th. From 4th street on, the best showing up hand acts first.
- Seven cards: down, down, up (3rd street), up, up, up, down (7th). Best five of seven wins.
- Stakes at $1/$2 (worked out from the blinds): $0.50 ante, $1 bring-in, $2/$4 limit.
- Up to 7 players in stud (8 × 7 cards would exceed the deck) — sit the 8th out or show it with 7.

## Sample content

Sunday Hold'em, an orbit of seven-card stud from the lineup ("Stud · hand 2 of 7"). Seven in: You (Hunter, 🦈) $262, Marcus 🤠 $412, Dev 🐟 $188, Nate 🦊 $140, Chris 🎩 $220, Sam 👻 $150, Alex 👽 $305 (Tyler sat this orbit out).

3rd street: your down cards A♥ K♥, your up card K♣. Up cards: Marcus Q♠, Nate 9♣, Chris 2♣ (lowest: **Chris brings in $1**); Dev 3♦; Sam J♥; Alex 8♠. Marcus completes to $2, Dev folds, you call…

5th street (state to show as "your turn"): your up cards K♣ 7♦ K♦ (a pair of kings showing), Marcus Q♠ Q♣ 5♥, Nate 9♣ 9♦ 4♠, Sam folded; Alex J♣ T♣ 6♣. Pot $28. Marcus bets $4 into you.

7th street and showdown: your last card down, Marcus shows, you win with three kings.

## What it holds

| Item | Rank | Why |
|---|---|---|
| Every live player's up cards, readable at a glance | Primary | Stud is played by reading the up cards |
| Your own seven cards (down and up, which is which) | Primary | Your hand |
| Who acts and why (bring-in, best showing hand) | Primary | The order changes every street |
| The limit bet control (Fold / Call $4 / Raise to $8; no slider, no amount) | Primary | Limit: one size per street |
| Street name (3rd … 7th), pot | Secondary | Where you are |
| Everything else from 1C (chat, badges, glows, sounds) | Secondary | Same table |

## Look at

- `designs/1-the-table-moments/c-snappy/index.html` (1C v5, the agreed table): **this folder's `index.html` is a copy of it — start from it**, keep its look, motion, sound, `TUNE`, badges, glows, Moments and sound board.

## Must and must not

- Phone first (390), with desktop via the page's existing Phone/Desktop switch.
- No board in the middle; up cards sit at each seat, overlapping as they grow, still readable at 390.
- Never show a down card that wasn't shown.
- Taps only; the limit control replaces the slider and amount (no typing in limit).
- Moments: deal 3rd street (two down, one up), bring-in, each later street's up card, 7th down, showdown, your turn on 5th. Keep it quick: no review rounds.
