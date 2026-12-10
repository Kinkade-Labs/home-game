# Building 1C into the live table

Agreed 2026-12-10. The design is **1C v5** (`designs/1-the-table-moments/c-snappy/index.html`): build it 1:1 — its CSS values, timings, easings, sounds (Web Audio synthesis, its `TUNE` numbers), type (Barlow Semi Condensed for figures, IBM Plex Sans for words) and copy. Phone and desktop.

## The table (apps/web)

- **Motion and sound for every moment**, as 1C: your turn (rising two-note pop, the bet control springs up, cards lift 6px, Android buzz), the ring clock (4px stroke with a track; double tick at 10s; heartbeat under 5s, ring and bar turn the down colour), the turn moving on (amber spotlight pool glides to the acting seat), each action's pop label and sound (check, call, bet/raise, fold, all in), the deal as one burst then your two cards flip, board cards, chips snapping to the pot, the win count-up, chat bubbles (your own too, at your seat), the unread count, reactions flying. `prefers-reduced-motion`: fades, no travel. Sound starts on the first tap.
- **Who's in**: still-in seats are full strength with clear card backs and a faint blue pool; folded seats grey, dim, no card backs; amber replaces blue on the acting seat.
- **Bets** sit in a pale pill with dark figures.
- **The bet amount is always an input**: tapping it clears it (old amount as placeholder, restored if left empty), the number keypad, the slider, − / + and quick sizes all write to it, the main button follows each keystroke, a "min raise" hint in the turn row. No "123" button.
- **Badges**: hands won this game (a trophy and a number) and a 🔥 streak from 2 in a row, at each seat and your plate, worked out from the game log (first run only).
- **Desktop**: 1C's desktop layout — the table fills the screen, bigger seats, cards and board; the bet bar under your seat with F / C / R / ↑↓ / ↵.
- **Desktop side panel**: chat, log, settings and info open as a right panel; the table shrinks to make room (no seat goes off screen), and the panel stays open when you tap a player, throw a reaction or act (the bug Hunter hit).
- **The room's background**: 1C's quiet edge tint.

## Your settings (per player, only your own view)

Added beside the deck (two- / four-colour, card back) and felt: **Sound** (on/off, volume), **Vibrate on your turn**, and **Background** (a few room backgrounds: 1C's default navy with its edge tint, flat navy, and a couple of others in the Midnight and amber family).

## Running it twice (packages/dealer, protocol, worker, web)

- A **game setting**: Run it twice: Off / Ask at an all-in. Set by the host when starting a game (the new-game modal) and shown in the game info sheet. Default Off.
- **When it's offered**: when the hand reaches a runout (nobody can bet any more) with board cards still to come. Not in double-board hands.
- **Everyone still in the pot must agree**, within a short window timed by the table (10 seconds); No or silence runs it once. Each answer shows at that player's seat.
- **Two runs**: the rest of the board is dealt twice; each run shares the cards already out. Every pot (side pots too) splits half per run; an odd chip goes to the first run.
- **The first run counts** for side games, hands won, streaks, the bounty and any other tracking. The second run only moves chips.
- Logged like everything else; replays and past games show both runs.
- Passes the conformance and privacy suites, with tests added for it.

## Defaults chosen in the build (change if wrong)

- The decision window is 10 seconds.
- Not offered in double-board bomb pots.
