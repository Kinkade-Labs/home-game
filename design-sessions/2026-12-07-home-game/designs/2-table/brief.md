---
status: exploring
summary: A game's table, phone-first with a desktop version: your cards on your seat, one bet control, bubbles at seats, chat, log and settings sheets.
---

# The table

Kind: app
Mode: model

## What we're designing

Where a game is played. Home Game is a private poker room for one group of friends; it's a scorekeeper (chips and a ledger), with money settled over Venmo outside it. Each game has its own permanent link. Players sit, play hands, chat, throw rats at each other, rebuy and stand up.

Design it at high fidelity from the agreed wireframe **2F**, in Home Game's agreed look (Home **1G**, Midnight and amber). Two layouts in one page: **phone** (390 wide, portrait, the main one: many people play on their phones) and **desktop** (1440 wide, the web page version). Its structure is settled; spend the work on making it elegant, calm and uncrowded, and on the desktop layout.

Five-second sentence: **"It's your turn: $45 to call, pot $120."**

## Who uses it

Friends who know poker well, often on a phone, sometimes on a laptop. They want it to feel native and seamless: few gestures (taps and the standard slider), very economical with what's on screen.

## The facts and rules

- You see your own hole cards. Nobody, the host included, sees anyone else's until they're shown or reach showdown.
- Every player still in the hand shows two small card backs; folded players fade.
- **The bet control is one amount and one button.** The button always says what it will do: "Call $45", "Raise to $120", "All in $262" (and "Check" / "Bet $X" when there's nothing to call). − and + move the amount by your step (here 5 big blinds = $10); below the minimum raise, − goes back to Call. The slider is the platform's own range input. Quick sizes (from your settings): Min $90, ½ pot $150, ⅔ pot $185, Pot $255; "123" types an exact amount. Fold is a separate, smaller button. Make this work for real in the page.
- When it isn't your turn: "Check / fold" and "Call any" toggles to act ahead.
- **Chat pops up as a bubble at the speaker's seat** and fades after about 8 seconds; game events (a bounty, a hand won) pop at the player they're about. Bubbles keep popping above any open sheet.
- **Top right: chat, game log, your settings** (three icon buttons; chat shows a count of unread). On the phone each opens a sheet from the bottom.
- The **game log** is the whole game, newest first: every action, between-hand events (rebuys, side-game payouts, reactions, game type picks).
- Under the title, a quiet strip of what's riding now: the side games and their live state.
- Tap a player: their name and stack, quick reactions (🐀 Rat, 🤡 Clown, 👏 Nice, 🧂 Salty) that fly across the table, Profile, Mute their reactions. Make "Rat!" fly.
- Tapping the game's name (ⓘ) opens the game's info (game type, dealer's choice orbit, blinds, side games); this page only needs the button.

## Sample content

Game **Sunday Hold'em** · NLHE · $1/$2 · hand 84 · dealer's choice, Marcus's orbit · hosted by Hunter.

Board K♠ 9♥ 4♠ (turn and river to come). Pot $120. Marcus (dealer button) bet $45. You (Hunter, 🦈 shark avatar) have A♥ K♥, stack $262, your turn, 14 seconds left.

Seats (avatar, stack, in the hand?): Marcus 🤠 cowboy $412 in · Dev 🐟 fish $188 in · Tyler 🤖 robot $305 folded · Nate 🦊 fox $140 in · Chris 🎩 top hat $220 in (small blind) · Sam 👻 ghost $150 in · Alex 👽 alien $305 folded · You at the bottom.

Side-game strip: 🎯 Bounty: Hunter 1 in a row · 🔘 SB bounty $3.50 · 🐢 Nit: 3 left · 7-2: $2 · 💣 Bomb pot in 4.

Chat: Tyler "who invited Dev" · Dev "you'll miss me when I'm gone" · Sam "it was a good call at the time" · Marcus threw a 🐀 at Dev · Dev "rat behaviour". 3 unread.

Game log (newest first): **Hand 84 · NLHE · now**: Chris posts $1 · Sam posts $2 · You: A♥ K♥ · Alex folds · Marcus raises to $7 · Dev calls · Tyler folds · Nate calls · Chris calls · Sam calls · you call · Flop K♠ 9♥ 4♠ · Chris checks · Sam checks · you check · Marcus bets $45 · Dev calls · Nate calls · Chris calls · Sam calls · you to act · 🐀 Marcus threw a rat at Dev. **Between hands**: Dev rebought $200, approved by Hunter · 🔘 Hunter added $0.50 to the SB bounty ($3.50). **Hand 83 · NLHE**: … Hunter wins $86, shows Q♣ Q♦ · 🎯 Hunter 1 in a row (Marcus's run of 2 ends). **Hand 82**: … Marcus wins $40.

(Pot arithmetic is loose in this sample: don't show a running total that has to add up.)

Your settings also hold how the table looks to you (only you): **Cards**: two-colour or four-colour suits (four-colour: ♠ black, ♥ red, ♦ blue, ♣ green), and a few card backs; **Table**: a few felt colours (the default is the 1G navy room; e.g. classic green, deep red, slate). Show these choices in the settings sheet and make picking one actually change the table.

Your settings: quick sizes preflop 2.5×, 3×, Pot; after the flop ½, ⅔, Pot; − / + step 5 big blinds; chat bubbles at the table On; reactions On.

## What it holds

The structure is **2F** (`designs/2-table/f-slider-cards-on-seat/index.html`): click through its Prototype switcher.

| Item | Rank | Why |
|---|---|---|
| Your cards on your seat, the bet control, Fold | Primary | The only thing that needs you |
| Board, pot, seats with stacks, card backs, bets, dealer button, who's acting and their timer | Primary | What you read to decide |
| Bubbles at seats | Secondary | The table talk, without a chat window |
| Side-game strip | Secondary | What's riding |
| Chat, log, settings (icon buttons, sheets) | Secondary | One tap away |
| Player menu with reactions | Secondary | Throwing rats is half the fun |
| Game info, host controls, rebuy, sit out, stand up | Rare | Behind ⓘ and the player menu; show only the ⓘ button |

States (Prototype switcher): your turn; their turn (Sam acting); chat sheet; log sheet; settings sheet; type an amount; a player tapped (Marcus); rat thrown.

## Desktop (1440)

No wireframe for it: lay it out from 2F's structure. The table centred and larger, your seat and cards at its bottom, the bet control as a compact bar under your seat (not stretched full width). Chat and the log open as a panel on the right instead of a bottom sheet, and the table makes room for it. Keyboard shortcuts shown subtly on the buttons: F fold, C check/call, R raise, ↑/↓ adjust, Enter confirms.

## Look at

- `designs/2-table/f-slider-cards-on-seat/index.html`: the agreed wireframe. Keep its structure.
- `designs/1-home/g-midnight-and-amber/index.html`: the agreed look. Lift its `:root` system (Courier Prime for figures, IBM Plex Sans for everything else, navy-slate surfaces, amber as the one accent, up/down colours, the card colours) and its avatar set (copy the SVG avatars from it so players look the same everywhere).

## Pictures

None generated. Avatars: the SVG set from 1G. Cards drawn in HTML/CSS (faces in 1G's card colours, backs in `--card-back`).

## Must and must not

- Phone first; on the phone, everything needed to act is on screen without scrolling.
- Elegant and uncrowded. Not a casino: no felt texture cliché, no chips raining, no gold. The table surface can be a subtle shape in the navy room, lit by the amber lamp.
- Taps and the standard slider only; no custom gestures.
- Never show a card a player didn't show.
- Dark theme (Home Game's look).

## Direction

(Filled in per designer.)
