---
title: The table, feel and finish
status: open
started: 2026-12-10
---

The table works; now it should feel good to sit at. This session tunes the table at high fidelity, moment by moment: what it looks, sounds and moves like when it's your turn, when the action moves to someone else, when chat arrives, and the type it's all set in. The table's structure and look (2G, Midnight and amber, from the Home Game session) stay; this is the finish on top of them.

Sound and motion are designed here as working pages: each variant plays its sounds in the browser (made in the page, no sound files needed to start) and runs its animations, so they can be heard and tuned, not just described.

## Notes

- **What Hunter asked for.** High-fidelity work on the table: what it looks like when it's your turn or somebody else's new turn, the chat, maybe adjusting the fonts, plus sound effects in the browser and animations, tuned closely.
- **Sound in the browser.** A phone browser plays sound only after the player's first tap on the page, and an iPhone on silent mutes it. So sound starts on the first tap, and there's a mute in your settings.

- **Hunter on the live table (Dec 9).** No sound feels weird. The bets and stacks at your turn look off ("the font is strange"). The "123" button for typing an amount is awkward; the amount should always be an input. And a bug, not design: on desktop the chat panel closes when he does anything else, such as tapping a player to throw a rat. Sent to the build, not designed here.

- **About the method (for the skill).** Designers can't hear what they make. The reviewers rendered every sound offline and measured its loudness, which caught near-silent sounds in all four first drafts. A sound brief should give loudness targets (e.g. your turn about −16 dB, everything else −30 to −36 dB, nothing pitched below what a phone speaker plays) and ask the designer to measure before handing back. A layout switch (phone / desktop) belongs in the studio's own state switcher, not only in the page's side panel: Hunter looked for it in the studio and couldn't find it. Test browsers must run with audio muted (`--mute-audio`): the designers' headless runs played every hand out loud on Hunter's speakers.

- **How far to take the variants (Hunter, Dec 10).** Design 1 is for picking a feel, not finishing one: no more review-and-fix rounds on 1A–1D. Polish goes into the pick.

- **The nit game, progressive (Hunter, Dec 10).** Buttons in play = players at the table + 2. Each hand won takes one button (no limit: one player can win them all). Each button is worth a set amount ($1 or $2). The game ends when the last button is out. Then everyone holding the fewest buttons (several people can tie, at 0 or more) pays everyone else (their buttons − the fewest) × the button's value. Examples at $2 a button: you hold 3, two players hold 0: each of the two pays you $6. Everyone holds 1 except one player with 2: everyone with 1 pays that player $2. Only those with the fewest pay; nobody else pays anyone. The number of buttons is a setting (default players + 2). A split pot gives no button. Run twice, the button goes with the first run. To take a button you must show your hand: at a showdown it's already shown; if you win without one, the table shows "Nit's on: show to take the button" and you tap to show (like claiming the 7-2).

## Terms

- **Lineup** (proposed): the hands queued up ahead of the main game: a bomb pot next hand, 5 hands of stud, an orbit of triple draw in a few hands. The **main game** plays whenever the lineup is empty. Recurring bomb pots keep feeding it.

## Decisions

- 2026-12-09: The moments, in order: your turn (and its clock), the turn moving on, a new hand's deal, bets and the pot, a pot won, chat arriving, and the type. 2G's layout and the Midnight and amber colours stay; fonts may change.
- 2026-12-10: The table's feel is 1C, Snappy (over 1A Card room, 1B Lounge, 1D Broadcast): quick pops at the seat that acted, the bet control springing up, a ring clock with a heartbeat under 5s, Barlow Semi Condensed figures. Next, 1C v2: clearer who's still in, the deal as one burst then a flip, a glow on the acting seat.
- 2026-12-10: Running it twice goes in with the 1C build: designed in 1C first, then added to the dealer.
- 2026-12-10: Running it twice, the rules: it's a game setting (Off, or Ask at an all-in), set by the host. Everyone still in the pot must agree. Each run is worth half the pot, but the first run is what counts for side games, hands won, streaks, the bounty and any other tracking.
- 2026-12-10: 1C v5 is agreed and goes to the build. The room's background is a player setting too, beside the deck and felt, with sound, volume and vibrate.
- 2026-12-10: Only the host changes the lineup (design 2).
- 2026-12-10: The lineup (2A) is agreed. An orbit is one time round with the button.
- 2026-12-10: Starting a game (2B) is agreed.
- 2026-12-10: Stud at the table (3A) and triple draw and straddles (4A) are agreed.
- 2026-12-10: The progressive nit game's rules are agreed (Notes).
- 2026-12-10: Destino (5A) is agreed.
- 2026-12-10: Tank time becomes a stat, per game and lifetime, worked out from the log.
- 2026-12-10: Each seat shows hands won this session (a trophy and a number) and a 🔥 streak from 2 in a row, worked out from the log.
- 2026-12-10: The room's background stays subtle: close to the navy room, a gentle shift toward the edges (v4's first gradient was too much).

## To-do

- [x] Capture the table as it runs today (1·start)
- [x] List the moments to design, ranked
- [x] The moments at high fidelity, with sound and motion (design 1): 1A Card room, 1B Lounge, 1C Snappy, 1D Broadcast, on Opus
- [x] Hunter listens and reacts to 1A–1D: 1C picked
- [x] 1C v2: who's in vs folded, the deal in one burst, a glow on whoever's acting
- [x] 1C v3: a faint blue pool under everyone still in; the desktop layout (2G's) with a Phone / Desktop switch
- [x] 1C v4: desktop fills the screen with bigger seats, a light badge on every bet, a richer background, hands-won and streak badges by each avatar
- [x] 1C v4 also: running it twice, shown as proposed (the dealer doesn't support it yet)
- [x] 1C v5: trophy badge, a visible-but-quiet room tint, running it twice with the agreed rules and its game setting
- [x] Build 1C v5 into the live table, with running it twice, the new player settings (sound, vibrate, background) and the desktop panel fix (F1, the build brief)
- [x] Bug for the build: on desktop the chat panel closes when you tap a player or open anything else (in the 1C build)
- [x] Design 2, choosing the game (2A the lineup and 2B starting a game, both agreed; built from the wireframes in the app's look): the game types to add, the new side game, and how a game is set up and steered (bomb pot next hand or every N, a round of another game, dealer's choice)
- [x] Design 3, stud at the table: 3A agreed
- [x] Design 4, triple draw and straddles: 4A agreed (v2 fixes the straddle pill overlapping the next bet)
- [x] Build design 2: the lineup, starting a game, straddles, stakes per game, tank time (1C shipped 2026-12-10)
- [x] Build stud, triple draw and Destino (rules packages and their tables, from 3A, 4A v2 and 5A), after the nit game
- [x] Build the nit game (rules agreed, in Notes): button counts at each seat, "Nit: 3 left" in the strip, the show-to-take prompt, the settle-up as transfers; after the design 2 build
- [x] Design 5, Destino: 5A agreed (a tie keeps the leader; after a lead change the flip carries on from the new leader's left)
