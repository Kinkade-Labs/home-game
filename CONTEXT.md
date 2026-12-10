---
checked: 2026-12-09
covers: [packages/dealer/src/table.ts, packages/dealer/src/hand.ts, packages/dealer/src/lineup.ts, packages/dealer/src/stakes.ts, packages/dealer/src/stats.ts, packages/dealer/src/rules/types.ts, packages/dealer/src/side-games/types.ts, packages/dealer/src/side-games/games.ts]
---

# Home Game: the words

The design sessions' terms ([session.md](design-sessions/2026-12-07-home-game/session.md),
Terms; [choosing the game](design-sessions/2026-12-10-the-table-feel-and-finish/designs/2-choosing-the-game/brief.md)),
as the code uses them.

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
- **Host**: whoever opened the game. Approves rebuys, changes the settings, steers the lineup
  (and calls bomb pots), ends the game.
- **Hand**: one deal. The **dealer** (`packages/dealer/src/hand.ts`) runs it from a **hand plan**.
- **Game type**: the poker itself (NLHE, PLO, …), written as a **rules package** (`GameType`).
- **Stakes**: the table's blinds. Each game type's stakes are worked out from them
  (`stakesFromBlinds`: at $1/$2, Hold'em, PLO and Celestial play the blinds, 2-7 triple draw
  adds a $2/$4 limit, seven-card stud a $0.50 ante, $1 bring-in and $2/$4 limit); the host
  overrides a game type's only if they want (`stakesByGame`).
- **Main game**: what's played when the lineup is empty: one game type, or dealer's choice.
- **Lineup**: what's played in the coming hands, in order, and only the host changes it
  (`LineupEntry`): a game type for one hand, N hands, an orbit, or **from now on** (it becomes
  the main game), or a bomb pot. Each starts next hand, in N hands, or after what's queued.
  Everyone sees it ("Next: PLO bomb pot · two boards").
- **Orbit**: one time round with the button: as many hands as players dealt in when it starts,
  however many then sit a hand out.
- **Dealer's choice**: a main game with a menu. When the lineup runs out, the next player picks a
  game type, and an orbit of it (and one more hand, so the pick passes left) joins the lineup.
  Those hands count as the main game.
- **Hand modifier**: changes one hand's plan. The **bomb pot**: everyone antes, no preflop
  betting, one board or two, playing Hold'em or PLO. The host calls one (it joins the lineup for
  the next hand) or lines one up; a **repeating bomb pot** comes back every N hands, joining the
  end of what's queued when it falls due (so one due mid-orbit waits for the orbit).
- **Sit this one out**: before each hand that isn't the main game, everyone dealt in has a few
  seconds to sit it out (`SIT_OUT_SECONDS`); in by default. Sitting out skips that hand (no
  blinds or antes); they're dealt back in the next hand they don't sit out. Different from
  **sitting out** (the seat's own switch, until they're back).
- **Straddle**: a game setting (off, or up to single, double or triple; Hold'em and PLO). Before
  the cards, the player left of the big blind may post twice the big blind, then the next may
  re-straddle twice that, up to the limit, each in a short window (`STRADDLE_SECONDS`). Preflop
  starts after the last straddler, who acts last.
- **Run it twice**: a game setting (`runItTwice`: off, or ask). At an all-in with board cards
  still to come (one board only), everyone still in the pot is asked; if all say yes in time, the
  rest of the board is dealt twice and every pot splits half per **run**. The **first run** is the
  one that counts for side games, hands won and streaks; the second only moves chips.
- **Badges**: at each seat, the hands that player has won this game and their **streak** (hands
  won in a row; a hand they're dealt and lose resets it, a hand they sit out doesn't).
- **Side game**: money on top of the poker, triggered by what happens in hands, as a plug-in
  (`SideGame`): the **bounty** (N in a row), the **SB bounty** (the button feeds a bounty; win
  from the small blind to take it), the **7-2 game** (win with 7-2 and show it) and the **nit
  game**. Its payouts are **transfers** between stacks, logged the moment they happen.
- **Nit game** (`NIT`): a set of **nit buttons** in play (a setting; by default the players at the
  table when it starts, plus two), each worth a set amount. Each hand won alone takes one (a split
  pot, or pots won by different players, gives none; run twice, the first run counts), but only
  once the winner's cards are shown: at a showdown they are; a winner nobody called is asked
  ("Nit's on: show to take the button", `TableView.showAsks`) and must show before the next deal or
  the button stays in play. When the last button goes, everyone tied for the fewest pays everyone
  else (their buttons − the fewest) × the button's worth: its **settle-up**, transfers like any
  side game's. Only the nit game's players still at the table settle; a game ended (or a nit game
  switched off) before the last button ends it with nobody paying.
- **Show to take**: between hands, a side game may ask a player to show their cards to claim
  something (`SideGame.asksToShow`); showing is the same `show` that claims a 7-2.
- **Game log**: everything the table saw, in order (`LogEvent`): every hand's public events and
  everything between hands. Chat is kept beside it, not in it.
- **Whisper**: a player's own cards (`PrivateEvent`), sent only to them and stored only in their
  record.
- **View**: what one person may see of the table (`tableView`, `handView`).
- **Ledger**: each player's buy-ins and cash-outs in a game. **Net** = cashed out − bought in.
- **Settle-up**: at the end of a game, the fewest payments that square the nets, each paid on
  Venmo, then marked: "I've paid" by the payer, "Got it" or "It didn't arrive" by the receiver.
- **Stats**: worked out from the log. **VPIP**, **PFR** (preflop raise), **aggression** (bets
  and raises per call), **total bet**, **tank time**.
- **Tank time**: how long a player takes to decide, as a total and an average per decision, per
  game and lifetime. Each betting or drawing decision is timed from the hand event before it (what
  put the turn on them) to the decision's own time in the log (`tankTimes`).
