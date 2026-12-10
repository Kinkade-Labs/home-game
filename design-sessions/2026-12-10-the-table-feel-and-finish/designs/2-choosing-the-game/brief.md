---
status: exploring
summary: How a game is set up and steered: which game types are played, dealer's choice, bomb pots (now, or every N hands), a round of another game, the new game types and a new side game.
---

# Choosing the game

Kind: app
Mode: explore (the new game types and side game aren't in the dealer yet)

## What Hunter asked for (Dec 10)

"The rest of the game types we want to add, as well as how we configure a game in terms of what games we're playing. How we say, 'Okay next hand we're gonna do a bomb pot,' or 'we do a bomb pot at this frequency and this is what shows up,' or 'next hand we're gonna do a round of a different game.' Then I want to add a few more game types in there and kind of work on the UX. And another sort of side silly game we've got."

## What exists today

- **Game types** (rules packages): No-limit Hold'em, PLO, Celestial. Omaha Hi-Lo and 2-7 triple draw were on paper in the first session, not built.
- **How the game type is chosen**: fixed for the game, or dealer's choice (the player on the button picks for the next orbit).
- **Hand modifiers**: the bomb pot (everyone antes, no preflop betting, optionally two boards), every N hands or called by the host.
- **Side games**: bounty (N in a row), SB bounty, 7-2. The nit game was discussed, not built.
- **Running it twice**: a game setting (Off / Ask at an all-in), being built now.
- The host changes settings during a game; the new-game modal walks through them in steps.

## What Hunter wants (Dec 10, second message)

**Game types to add**: 2-7 triple draw ("7 triple draw") and seven-card stud. Omaha Hi-Lo can wait (or be added).

**Steering the game, hand to hand** (design this first): "Let's play a few hands of this game, starting next hand," or "an orbit of this," or "in a few hands we'll play this." "A quick PLO bomb pot next hand," or "in an orbit we do an orbit of this." "Better controls to configure what the lineup of the next hands is."

**Sitting out a change**: "Anytime we deviate from the main game, it asks everybody to confirm: 'Do you want to sit this one out?' People can optionally sit out that hand."

**Straddles**: a game option; single, double or triple straddle, "as much as they want". Not in the dealer today.

**Destino** (Dec 10, more): a one-off, usually at the end of the night: "are we gonna flip for $20? for $50?" Someone proposes an amount, everyone chooses to opt in (opt in, not out), and the winner takes it all. It goes through the lineup as a single special hand, and it should feel like a celebration when it pops up ("a little Mexican celebration": festive, fun). Earlier notes: however many are in, everyone is dealt as many cards as the deck allows (about 10 to 12, at most 10 each?), face down. The best five-card hand from all of your cards wins. Played as a sweat: players flip cards one at a time; whoever's turn it is keeps flipping until their best hand beats the hand that's currently winning, or they run out of cards; then it passes on. An alternative: a spread of cards in the middle and players pick cards to take. Questions open: antes or betting, the card count, the order.

**The dice game for the blinds** (the small and big blind roll a die): parked.

## Decided

- 2026-12-10: Only the host changes the lineup (what's played in the coming hands).
- 2026-12-10: Sitting out a change is asked per hand, and you're in by default: before each hand that isn't the main game, a quiet "Sit this one out?" for a few seconds; nothing to do to play. A player who sits out is skipped (no blinds or antes) and is dealt back in on the next hand they don't sit out.

- 2026-12-10: An orbit is one time round with the button, however many sit out. The lineup's structure (2A) is fine "as long as it works"; a repeating bomb pot that falls due mid-orbit waits until the orbit ends.
- 2026-12-10: Track **tank time**: how long each player takes to act, totalled per game and lifetime, worked out from the log's timestamps (each action's time minus when the action reached them).

- 2026-12-10: Tank time shows as both the total and the average per decision.
- 2026-12-10: Each game type's stakes are worked out from the blinds; the host overrides them only if they want. At $1/$2: Hold'em, PLO and Celestial play the blinds; 2-7 triple draw plays limit $2/$4 with the same blinds; seven-card stud plays a $0.50 ante, $1 bring-in, $2/$4 limit.

- 2026-12-10: Starting a game (2B) is agreed: six steps (the game, stakes, the table, bomb pots, side games, review). Straddles start left of the big blind, up to single, double or triple, Hold'em and PLO only.

- 2026-12-10: Destino is set up by the host (the table agrees the amount in chat), through the lineup as a single special hand; each player opts in.

- 2026-12-10: Destino's flip: everyone in is dealt 52 ÷ players cards (at most 10), face down. Everyone flips five to start; the best five showing leads. Then, going round, anyone not leading who has cards left flips one at a time until their best five beats the leader (they lead, and it passes on) or they run out (they're out). A passed leader has to chase too. When nobody but the leader has cards left, the leader takes the pot. Each player taps to flip their own card; a short timer flips for them.

## Open

Settle the steering first (the ladder: the job, what it holds, its shape). Then straddles, Destino, and the new game types' table UX (stud's up cards, draw rounds).
