---
checked: 2026-12-07
covers: [packages/dealer/src/table.ts, packages/dealer/src/hand.ts, packages/dealer/src/rules/types.ts, packages/dealer/src/side-games/types.ts]
---

# Home Game: the words

The design session's terms ([session.md](design-sessions/2026-12-07-home-game/session.md),
Terms), as the code uses them.

- **Player**: anyone with an account, made with the invite key. Their username never changes.
- **Crew** and **guest**: the core friends, and someone who plays now and then. Same account,
  same leaderboard; the code makes no difference.
- **Admin**: a player whose username is in the `ADMINS` setting. Sees and changes the invite
  key; makes one-time password reset links. Nothing else.
- **Invite key**: the one key sign-up needs, carried by an invite link (`/join?key=…`).
  Changing it stops old links.
- **Game**: one night's play, with its own permanent link (`/g/<id>`), opened by its **host**
  and ended by them. Played at its **table** (`TableRoom`, a Durable Object; `TableState` in the
  dealer).
- **Host**: whoever opened the game. Approves rebuys, changes the settings, calls bomb pots, ends
  the game.
- **Hand**: one deal. The **dealer** (`packages/dealer/src/hand.ts`) runs it from a **hand plan**.
- **Game type**: the poker itself (NLHE, PLO, …), written as a **rules package** (`GameType`).
- **Dealer's choice**: each player, when the pick comes to them on the button, picks the game
  type for the next **orbit** (one hand more than there are players, so the pick passes left).
- **Hand modifier**: changes one hand's plan. The **bomb pot**: everyone antes, no preflop
  betting, optionally two boards; every N hands or when the host calls one.
- **Run it twice**: a game setting (`runItTwice`: off, or ask). At an all-in with board cards
  still to come (one board only), everyone still in the pot is asked; if all say yes in time, the
  rest of the board is dealt twice and every pot splits half per **run**. The **first run** is the
  one that counts for side games, hands won and streaks; the second only moves chips.
- **Badges**: at each seat, the hands that player has won this game and their **streak** (hands
  won in a row; a hand they're dealt and lose resets it, a hand they sit out doesn't).
- **Side game**: money on top of the poker, triggered by what happens in hands, as a plug-in
  (`SideGame`): the **bounty** (N in a row), the **SB bounty** (the button feeds a bounty; win
  from the small blind to take it), the **7-2 game** (win with 7-2 and show it). Its payouts are
  **transfers** between stacks, logged the moment they happen.
- **Game log**: everything the table saw, in order (`LogEvent`): every hand's public events and
  everything between hands. Chat is kept beside it, not in it.
- **Whisper**: a player's own cards (`PrivateEvent`), sent only to them and stored only in their
  record.
- **View**: what one person may see of the table (`tableView`, `handView`).
- **Ledger**: each player's buy-ins and cash-outs in a game. **Net** = cashed out − bought in.
- **Settle-up**: at the end of a game, the fewest payments that square the nets, each paid on
  Venmo, then marked: "I've paid" by the payer, "Got it" or "It didn't arrive" by the receiver.
- **Stats**: worked out from the log. **VPIP**, **PFR** (preflop raise), **aggression** (bets
  and raises per call), **total bet**.
