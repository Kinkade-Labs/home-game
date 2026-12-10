---
status: exploring
summary: The table's moments at high fidelity, with motion and sound: your turn, the turn moving on, the deal, bets, a pot won, chat arriving, and the type.
---

# The table's moments

Kind: app
Mode: model

## What we're designing

The table works and its layout is agreed (2G in the Home Game session, built 1:1 and live). It's quiet, though. When it's your turn nothing calls you: an amber ring and a seconds count, no sound, no motion. When a pot's won the chips don't move. Your own chat message doesn't pop at your seat. Hunter's words: "high-fidelity things for the chat: what it looks like when it's your turn or somebody's new turn… adjust some of the fonts… sound effects in the browser… the animations… pretty high-fidelity tweaking."

Design **how the table feels**: its motion, its sound and its type, moment by moment, on top of 2G's layout. The page is a working prototype someone can watch and listen to, then tune.

The moments, most important first:

1. **Your turn.** The action reaches you: how the table gets your attention (sound, motion on your seat and cards, the bet control arriving), and the clock running down (what changes at 10 seconds left, at 5, and the time bank if you like).
2. **The turn moving on.** Each time the action passes to another player: how the new seat lights up and the last one settles, and what each action looks and sounds like (check, call, bet or raise, fold, all in).
3. **A new hand: the deal.** Cards going to each seat, your two turning face up, the dealer button moving.
4. **Bets and the pot.** Chips going out in front of a seat, then gathering into the pot at the end of a street; the board cards coming out (flop, turn, river).
5. **A pot won.** The winning hand shown, the chips sliding to the winner, their stack counting up. When it's you, a little more.
6. **Chat arriving.** A bubble at the speaker's seat (yours too), the chat button's unread count, a reaction (🐀 Rat) flying across the table.
7. **The type.** The table's fonts: figures (stacks, pot, bets) and words.

### What Hunter said after playing the live table (Dec 9)

- "It's just weird without these sound effects."
- The bets and stack sizes look a little weird when it's his action: "the font is strange." Fix the figures' type (see Must and must not).
- **The "123" button is awkward**: "clicking the 1, 2, 3 thing is kind of weird to choose a number. Maybe that's always an option… or it has an adjustable input always." So in this design, **the amount itself is always an input**: the figure on the bet control (or right beside the slider) is a field you can tap to type into at any time, which brings up the number keypad; the slider, − / + and the quick sizes all update it, and the main button reads what it holds. Drop the separate "123" button. Show this working.

## Who uses it

Friends who know poker well, mostly on phones, playing with the table in one hand while doing something else, often with the phone face up on a couch or table while they talk. They need to know it's their turn without staring at the screen, and they want the table to feel alive, not like a spreadsheet. They'll hear these sounds hundreds of times a night: pleasant on the hundredth time beats impressive on the first.

## The facts and rules

- The layout is 2G's and stays: title row with chat, game log and settings icons; the side-game strip; the oval table with seats around it; the board and pot in the middle; your cards on your own seat at the bottom; the bet control under them (amount presets, − slider +, Fold and one button that says what it does: "Call $45", "Raise to $120", "All in $262"). When it isn't your turn, the bar says "Sam to act · act ahead" with "Check / fold" and "Call any" toggles.
- Chat pops as a bubble at the speaker's seat and fades after about 8 seconds. Game events (a bounty, a hand won) pop at the player they're about. Reactions (🐀 Rat, 🤡 Clown, 👏 Nice, 🧂 Salty) fly from the thrower to the target.
- Every player in the hand shows two small card backs; folded players fade.
- You never see a card a player didn't show.
- **Sound in a browser:** a phone browser plays nothing until the page's first tap, and an iPhone on silent mutes it. The sounds are made in the page with the Web Audio API (oscillators, noise, envelopes, filters), no sound files. Android can also vibrate (`navigator.vibrate`); propose where a short buzz helps (your turn), knowing iPhones ignore it.
- Respect `prefers-reduced-motion`: the same moments as fades, without travel.

## Sample content

Game **Sunday Hold'em** · NLHE · $1/$2 · hand 84 · hosted by Hunter. Same sample as 2G.

Seats (avatar, stack): You (Hunter, 🦈 shark) $262 at the bottom · Marcus 🤠 cowboy $412 (dealer button) · Dev 🐟 fish $188 · Tyler 🤖 robot $305 · Nate 🦊 fox $140 · Chris 🎩 top hat $220 (small blind $1) · Sam 👻 ghost $150 (big blind $2) · Alex 👽 alien $305.

**The hand to play through** (the prototype's "Play the hand"):

1. Deal. Chris posts $1, Sam posts $2. You get A♥ K♥.
2. Preflop: Alex folds · Marcus raises to $7 · Dev calls · Tyler folds · Nate calls · Chris calls · Sam calls · **your turn**: you call $7. Chips gather: pot $42.
3. Flop K♠ 9♥ 4♠. Chris checks · Sam checks · you check · Marcus bets $45 · Dev calls · Nate folds · Chris folds · Sam folds · **your turn**: you raise to $120 · Marcus calls · Dev folds. Pot $327.
4. Turn 2♦. You bet $100 · Marcus goes all in for $245 (his stack after the flop) · **your turn**: you call (you have $42 behind, so you're all in too: "All in $42"; make the pot arithmetic loose rather than wrong, and don't show a running total that has to add up).
5. River 7♣. Showdown: Marcus shows K♣ Q♣ (a pair of kings), you show A♥ K♥ (a pair of kings, ace kicker). **You win**, about $500.
6. Chat during the hand: Tyler "who invited Dev" (after he folds) · Dev "you'll miss me when I'm gone" · Marcus throws a 🐀 at Dev · after the river, Marcus "unreal" and You "nice hand" (your own bubble at your seat).

## What it holds

The structure is 2G's and doesn't change. Rank for this work:

| Moment | Rank | Why |
|---|---|---|
| Your turn, the clock | Primary | The one thing the table must never let you miss |
| The turn moving on, each action | Primary | Happens constantly; the table's rhythm |
| A pot won | Primary | The payoff; the moment people react to |
| The deal, bets into the pot, board cards | Secondary | The texture of every hand |
| Chat bubbles, reactions, unread count | Secondary | The talk that makes it a home game |
| Fonts | Secondary | Change only if a pairing reads better at the table |

**The page's controls** (on the page, outside the phone frame, as a designer's tool, not part of the product):

- **Play the hand**: runs the whole hand above at real speed, with sound, pausing at your turns until you tap your action (or auto-acting after a short wait so it can be watched hands-free; a toggle).
- **Moments**: a button per moment to replay just that one (your turn, 10s left, 5s left, someone else's turn, check, call, raise, fold, all in, deal, flop, turn, river, chips to pot, you win, someone else wins, chat bubble, your bubble, rat).
- **Sound board**: every sound listed by name with a play button, one master volume and a sound on/off, so each can be auditioned alone.
- **Tune**: the key timings and levels as CSS custom properties and JS constants at the top of the page (durations, easings, each sound's volume and pitch), clearly named, so they can be tweaked by hand later. Note any sliders you add for the most important ones (e.g. animation speed ×0.5 to ×2).
- The product's own settings sheet gets **Sound** (on/off, volume) and **Vibrate on your turn** (on/off), next to the existing card and felt choices.

Phone only (390×844 frame, centred on a dark page); desktop isn't needed this round.

## Look at

- `/Users/hunterhopkins/dev/projects/applications/home-game/design-sessions/2026-12-07-home-game/designs/2-table/g-midnight-table/index.html`: 2G, the agreed table. **Start from a copy of it**: keep its markup, layout, `:root` system, avatars and copy; add motion, sound and the controls above. Remove its desktop layout if it gets in the way.
- `/Users/hunterhopkins/dev/projects/applications/home-game/design-sessions/2026-12-10-the-table-feel-and-finish/designs/1-the-table-moments/start/`: screenshots of the live table today (your turn, someone else's turn, the chat sheet, a pot won), with `shots.json` captions saying what's missing.

## Pictures

None. Avatars are 2G's SVGs; cards and chips are drawn in HTML/CSS.

## Must and must not

- The colours stay: Midnight and amber (navy room, amber as the one accent, 2G's card colours). **Type may change**: today it's Courier Prime for figures and IBM Plex Sans for everything else. If your direction proposes a different pairing (Google Fonts only), say why in a line on the page; keep it if it's right.
- Phone first, 390 wide, one thumb, taps and the standard slider only.
- Sounds must be pleasant on the hundredth hearing: short, soft, nothing harsh, no casino jingles, no slot-machine wins. Your-turn must be noticeable from across a room at a normal volume.
- Not a casino: no chips raining, no gold, no confetti. Motion serves what happened (who acted, where the chips went), short and interruptible; nothing loops forever except the clock.
- Everything must still be readable mid-animation: never hide a stack, the pot or the bet amount.
- Never show a card a player didn't show.

## Direction

(Filled in per designer.)
