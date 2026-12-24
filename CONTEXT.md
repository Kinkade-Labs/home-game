---
checked: 2026-12-24
covers: [packages/dealer/src/table.ts, packages/dealer/src/hand.ts, packages/dealer/src/lineup.ts, packages/dealer/src/stakes.ts, packages/dealer/src/runout.ts, packages/dealer/src/stats.ts, packages/dealer/src/tournament.ts, packages/dealer/src/rules/types.ts, packages/dealer/src/rules/stud.ts, packages/dealer/src/rules/triple-draw.ts, packages/dealer/src/rules/destino.ts, packages/dealer/src/side-games/types.ts, packages/dealer/src/side-games/games.ts, packages/training/src/content/types.ts, packages/training/src/drills]
---

# Home Game: the words

The design sessions' terms ([session.md](design-sessions/2026-12-07-home-game/session.md),
Terms; [choosing the game](design-sessions/2026-12-10-the-table-feel-and-finish/designs/2-choosing-the-game/brief.md)),
as the code uses them.

- **Player**: anyone with an account, made with the group passcode. Their username never changes.
- **Crew** and **guest**: the core friends, and someone who plays now and then. Same account,
  same leaderboard; the code makes no difference.
- **Admin**: a player whose username is in the `ADMINS` setting. Makes one-time password reset links, merges duplicate accounts, and can delete finished test
  games and other players’ unused accounts. Hosting or buying into a game keeps that account tied to its history.
- **Group passcode**: the shared secret required to create an account with Google or a password.
  The Worker checks `GROUP_PASSCODE`, ignoring case and surrounding whitespace. Old invite
  links (`/join?key=…`) try it automatically. A missing or blank setting closes sign-ups.
  Changing it leaves existing accounts alone.
- **Connect Google**: link one verified Google identity to an existing player after signing in.
  Their email is private. An unlinked Google sign-in offers this choice alongside signing up.
- **Game**: one night's play, with its own permanent link (`/g/<id>`), opened by its **host**
  and ended by them, or by the table itself once no hand has been dealt for 45 minutes
  (`IDLE_END_MINUTES`; a paused game counts as idle). Its name is optional: without one it's
  known by what it plays and the stakes ("PLO $1/$2", `gameTitle`). Played at its **table**
  (`TableRoom`, a Durable Object; `TableState` in the dealer).
- **Host**: whoever opened the game, until they **hand it over** (`pass-host`) to someone else at the
  table, who's the host from then on, with whatever was waiting. Approves top-ups for players with
  chips (only with **automatic rebuys** off, `autoRebuys`; they're on unless the host says; they
  never go in mid-hand, only from the next deal), changes the settings, steers the lineup (and calls bomb pots), says yes or no to **ideas**,
  pauses, resumes and ends the game.
- **Match the stack** (`matchStack`, on unless the host says): sitting down or rebuying may go up to
  the biggest stack at the table when that's more than the most you can buy in for. Off: never past it.
- **Beacon**: the host’s call to the group. A push notification goes to every other player who
  turned it on, with an optional line from the host. Once every 30 minutes per game.
- **Merge**: an admin says two accounts are one person. Everything the **duplicate** did becomes the
  kept account's and the duplicate is deleted. The one exception to the append-only log: past
  games' entries carry the kept username, and nothing else in them changes (`renamePlayer`).
- **Sit and go**: a game played as a tournament (`TableSettings.tournament`): one **entry** each,
  the same **starting chips**, blinds that go up every **level**, no rebuys, until one player has
  every chip. Hold'em or PLO, with no side games, bomb pots, straddles or lineup. Entries close when
  the host starts it. Sitting out (or dropping off) still deals you in; the table checks or folds.
- **Tournament chips**: a sit and go's stacks, blinds and pots: whole numbers, not cents, and worth no
  fixed money. They never go in the ledger; entries and prizes do.
- **Place** and **prize**: where a player finished, and what it pays (`finish` in the log). Out on the
  same hand, the one who started it with more chips finishes higher; equal chips share the place.
  The **payouts** split the prize pool: standard (by turnout: one place to 3 players, two to 6, then
  three) or the host's own.
- **Called off**: a sit and go ended without a winner (`called-off`): every entry goes back.
- **Start**: the host deals the first hand. Until then a new game is open but **not started**
  (`TableView.started`): players sit down and nothing deals.
- **Voice**: the table's voice chat, browser to browser. Anyone at the table may join, and everyone
  there can see who's in and how each of them is: **mic on**, **listening** (microphone off) or
  **sound off** (hears nobody, so their microphone is off too).
- **Voice bar**: voice while you're off the table page: talk, whose turn it is, back to the table, or
  leave voice. You're still in the game.
- **Stack history** (`stackHistory`): your stack at the start of every hand you were dealt, with the
  chips you bought in between. Worked out from the log; shown only to you.
- **Push to talk** and **always on**: how your microphone works in voice. Push to talk is heard only
  while you hold the button or your **talk key**; always on, until you turn it off.
- **Paused**: the current hand plays out on its normal clock. The next deal waits for the host
  to resume. Sitting out affects only your own seat.
- **Hand**: one deal. The **dealer** (`packages/dealer/src/hand.ts`) runs it from a **hand plan**.
- **Game type**: the poker itself, written as a **rules package** (`GameType`): No-limit
  Hold'em, PLO, Celestial, seven-card stud and 2-7 triple draw, played hand after hand; and
  ¡Destino!, a **special hand** (`special`) that's only ever lined up on its own.
- **Stakes**: the table's blinds. Each game type's stakes are worked out from them
  (`stakesFromBlinds`: at $1/$2, Hold'em, PLO, Celestial and 2-7 triple draw play the blinds,
  seven-card stud a $0.50 ante, a $1 bring-in and a $2 smallest bet); the host
  overrides a game type's only if they want (`stakesByGame`).
- **Limit** (fixed limit): one bet size a round, the **small bet** (the big blind) on the early
  rounds and the **big bet** (twice it) on the later ones; a bet and three raises **cap** a round.
  No game the group plays is limit any more: stud and triple draw are pot-limit (Hunter, Dec 20),
  but the dealer still plays limit for a rules package that asks for it.
- **Up cards** and **down cards** (stud): cards dealt face up for everyone, and face down for the
  player alone. 3rd street is two down and one up, 4th to 6th one up each, 7th one down.
- **Bring-in** (stud): on 3rd street the lowest up card (ties by suit: clubs, diamonds, hearts,
  spades) must open for the bring-in, or **complete** to the small bet. From 4th street the
  **best hand showing** (the up cards alone) acts first (`HandView.opener`).
- **Deal limit**: a game that deals fewer than are in (stud deals seven): the player on the
  button sits the hand out, then the next on their right, as many as it takes (`deal-limit` in
  the log). The button moves every hand, so it goes round.
- **Community card** (stud): if the deck can't give everyone still in a 7th-street card, one card
  goes face up in the middle for everyone instead.
- **Draw** (triple draw, Celestial): in turn from the button's left, throw away cards and get as
  many new ones; everyone else sees only how many (`SeatInHand.drew`). Triple draw has three
  **draw rounds** between four betting rounds; Celestial's one draw goes straight to the turn. When the deck runs out, the cards already thrown
  away are shuffled into a new one, never the drawing player's own from that draw.
- **Main game**: what's played when the lineup is empty: one game type (Hold'em or PLO may be
  played as a bomb pot every hand, `GameChoice.bomb`), or dealer's choice.
- **Lineup**: what's played in the coming hands, in order, and only the host changes it
  (`LineupEntry`): a game type for one hand, N hands, an orbit, or **from now on** (it becomes
  the main game), bomb pots for as long, or one hand of ¡Destino! with a stake. Each starts next hand, in N
  hands, or after what's queued. Everyone sees it ("Next: PLO bomb pot · two boards").
- **Counting hand**: a hand the bounty, the nit game and streaks take notice of. The main game's
  hands always are (dealer's-choice picks and bomb pots as the main game too). A lineup hand or a
  repeating bomb pot is only if whoever lined it up ticked "Count these hands" (`counts`);
  otherwise (`uncounted` in the log) winning it adds nothing and losing it resets nothing. ¡Destino!
  never is. It's still a hand won, and the 7-2 game and the SB bounty run as usual.
- **Idea** (`LineupProposal`): something a seated player who isn't the host asks to have lined up.
  Everyone sees it waiting; the host's yes adds it to the lineup, and the log says whose it was. One
  waiting per player: asking again replaces it.
  The same goes for side games (`SideGameIdea`): switching one on or off, or changing its amounts.
- **¡Destino!**: a one-off for a **stake**, set up by the host through the lineup (`{ kind:
  "destino", stake }`). Its **offer** asks everyone seated who can cover the stake to **opt in**
  (unanswered is a pass: `TableView.sitOut.optIn`); those in put the stake in, no betting. Each
  gets 52 ÷ players cards (at most ten) face down and turns five over; the best five showing
  **leads**. Then, round from the leader's left, anyone not leading with cards left **chases**,
  turning one card at a time (a tap, or the table's flip clock, `FLIP_SECONDS`) until their best
  five beats the leader's (a tie keeps the leader; it carries on from the new leader's left) or
  they run out (**out**). When only the leader has cards left, the leader takes the pot. Side
  games skip it; it counts as a hand won; it isn't in VPIP, PFR or aggression.
- **Orbit**: one time round with the button: as many hands as players dealt in when it starts,
  however many then sit a hand out.
- **Dealer's choice**: a main game with a menu. When the lineup runs out, the next player picks a
  game type, and an orbit of it (and one more hand, so the pick passes left) joins the lineup.
  Those hands count as the main game. **Double-board PLO** bomb pots are a choice of their own on
  the menu (`packages/dealer/src/menu.ts`), at the table's bomb pot ante.
- **Hand modifier**: changes one hand's plan. The **bomb pot**: everyone antes, no preflop
  betting, one board or two, playing Hold'em or PLO. The host calls one (it joins the lineup for
  the next hand) or lines up one or more; a **repeating bomb pot** comes back every N hands, joining the
  end of what's queued when it falls due (so one due mid-orbit waits for the orbit).
- **Sit this one out**: before each hand that isn't the main game, everyone dealt in has a few
  seconds to sit it out (`SIT_OUT_SECONDS`); in by default. A dealer's-choice pick that isn't
  Hold'em asks too: once for the whole orbit, or before each hand when it's bomb pots. Sitting out skips that hand (no
  blinds or antes); they're dealt back in the next hand they don't sit out. Different from
  **sitting out** (the seat's own switch, until they're back).
- **Straddle**: a game setting (off, or up to single, double or triple; Hold'em and PLO). Before
  the cards, the player left of the big blind may post twice the big blind, then the next may
  re-straddle twice that, up to the limit, each in a short window (`STRADDLE_SECONDS`). Preflop
  starts after the last straddler, who acts last.
- **Run it twice**: a game setting (`runItTwice`: off, or ask). At an all-in with board cards
  still to come (one board only; never in stud, triple draw or ¡Destino!), everyone still in the
  pot is asked; if all say yes in time, the
  rest of the board is dealt twice and every pot splits half per **run**. The **first run** is the
  one that counts for side games, hands won and streaks; the second only moves chips.
  The first run is dealt out and paid, then the second.
- **Runout**: the rest of the board once nobody can bet any more. It comes a street at a time, each
  wait longer than the last and all of them longer in a big pot (`runoutPace`,
  `packages/dealer/src/runout.ts`); the next hand waits for all of it.
- **Friends** (`FRIENDS`): characters you can send to someone's seat, or your own to celebrate.
  Each does an act at the seat, one visit at a time. The [buttons](README.md#on-a-phone) signal what you're
  saying, like **Cocky** for Connor the peacock and **Gotcha** for Hunter the lion.
- **Badges**: at each seat, the hands that player has won this game and their **streak** (hands
  won in a row; a counting hand they're dealt and lose resets it, a hand they sit out doesn't).
- **Side game**: money on top of the poker, triggered by what happens in hands, as a plug-in
  (`SideGame`): the **bounty** (N chips in a row: a win is a chip, but after the first only a win you
  show; not showing leaves you where you were, losing a hand you're dealt starts you over. From the Nth on, every chip pays again), the **SB bounty** (the button feeds a bounty; win
  from the small blind to take it), the **7-2 game** (win with 7-2 and show it) and the **nit
  game**. Its payouts are **transfers** between stacks, logged the moment they happen. Each says
  which games it works with: the bounty and the nit game every game but ¡Destino!, the SB
  bounty games with blinds (not stud's or Celestial's antes), the 7-2 game Hold'em.
- **Nit game** (`NIT`): played by the **round**, voted for at the table. A round is a set of **nit
  buttons** in play (the players at the table when it starts, plus two), each worth a set amount. Each hand won alone takes one (a split
  pot, or pots won by different players, gives none; run twice, the first run counts), but only
  once the winner's cards are shown: at a showdown they are; a winner nobody called has until the
  next deal to show, and nobody reminds them, or
  the button stays in play. When the last button goes, everyone tied for the fewest pays everyone
  else (their buttons − the fewest) × the button's worth: its **settle-up**, transfers like any
  side game's. Only the nit game's players still at the table settle; a game ended (or a round
  the host calls off) before the last button ends it with nobody paying.
- **Round** and **round vote**: anyone seated may ask the table for a nit round (`round-call`), for a
  number of buttons and an amount each. Everyone seated votes; asking is a yes. Once more than half have said yes it
  starts next hand with everyone in, the noes too. It's dropped once that can't happen, or after
  `ROUND_VOTE_SECONDS`. When the round's over, nit is off until the next vote.
- **Nobody's asked to show**: the table never prompts a player to show for a side game (Hunter, Dec
  23). While one that counts only shown hands is on, it waits a little longer between hands
  (`TIME_TO_SHOW_MS`).
- **Time bank**: each player's extra time for the game (`TIME_BANK_SECONDS`). It starts by itself when
  their turn runs out with a bet to answer, instead of folding them; what they don't use is kept, and
  a little comes back every few hands (`TIME_BANK_REFILL`). Not while they're disconnected. Before
  it, a **big decision** has a longer turn anyway: with a bet to answer, a big pot (`BIG_POT`) or a big
  call (`BIG_CALL`) adds to the ordinary clock.
- **Showdown order**: cards go face up from whoever made the last bet or raise (nobody bet: the
  first to act), then round to the left. The first must show, beaten or not; after them a hand shows
  only if it beats or ties what's up for some pot it's in, and **mucks** otherwise. At an all-in with
  cards to come, everyone in the pot is face up.
- **Showing cards**: between hands you may show all your cards or some of them, a card at a time. A
  side game counts only a whole hand shown.
- **Rabbit hunt**: after everyone but one folds, anyone at the table can reveal the undealt
  board cards before the next deal. Everyone sees them dimmed. They never count toward a win.
- **Seat status**: an emoji you set or clear on your seat. Everyone sees it while you sit there.
- **Feedback note**: a problem, fix or idea shared with the group. **Note an issue** in Game
  info links it to that game. Everyone can read the notes on Home under **Feedback**, and
  admins can mark them done or reopen them.
- **Game log**: everything the table saw, in order (`LogEvent`): every hand's public events and
  everything between hands. Chat is kept beside it, not in it.
- **Hand replayer**: a finished hand played back on the real table, step by step (Watch in the
  game log at the table, or "Watch it on the table" in a past game). Built from the game log and
  your own cards only (`replayHand`), so it shows exactly what the table showed you.
- **Whisper**: a player's own cards (`PrivateEvent`), sent only to them and stored only in their
  record.
- **View**: what one person may see of the table (`tableView`, `handView`).
- **Ledger**: each player's buy-ins and cash-outs in a game. **Net** = cashed out − bought in.
- **Settle-up**: at the end of a game, the fewest payments that square the nets, each paid on
  Venmo, then marked: "I've paid" by the payer, "Got it" or "It didn't arrive" by the receiver.
- **Combined payment**: several open payments between the same two people, shown in Your money as
  their net with each game underneath, and marked together by that net (`markCombined`,
  `combinedId`). It covers only the games on screen when it was marked; "It didn't arrive" reopens
  them all. Any one of them can still be marked by itself, which takes it out of the net.
- **The group**: everyone's stats in one table. A player's overall net is sent only to them, so
  nobody is ranked by money.
- **Stats**: worked out from the log. **VPIP**, **PFR** (preflop raise), **aggression** (bets
  and raises per call), **total bet**, **tank time**. "Preflop" is the first betting round: 3rd
  street in stud, before the first draw in triple draw, the flop in Celestial.
- **Tank time**: how long a player takes to decide, as a total and an average per decision, per
  game and lifetime. Each betting or drawing decision is timed from the hand event before it (what
  put the turn on them) to the decision's own time in the log (`tankTimes`).

## Training

- **Training**: learning to think a hand through, against the kind of players we actually play. Its own
  part of the app: never money, never poker stats. Yours is private; the group sees only that you
  finished a module.
- **Module**: a run of lessons on one part of the game, ending in its checkpoint. Some need others first.
- **Lesson**: one question you'd ask yourself at the table, taught in **steps** (a screen each) that
  explain it, show it on the table and ask you, then its drills.
- **Spot**: one Hold'em hand told up to a decision, always with how it got there. The dealer deals it, so
  its pot, stacks and choices are real.
- **Player type**: the bucket you'd put somebody in (nit, reg, rec, station, whale, maniac). A lean, not
  a script. Not a **player**, who has an account.
- **Concept**: one idea with a glossary entry. Every question says which it's about, and how you're
  doing is kept by concept (**strength**: your last answers on it, recent ones counting for more).
- **Drill**: a question, or a few about one hand, for the reps after a lesson. A **session** is a run of
  them, mixed (`pickSession`), or picked with the **filters**.
- **What-if**: the same spot with one thing changed (your cards, the depth, who it's against), asked again.
- **Checkpoint**: a module's last test: whole spots, mixed, with nothing saying which idea they're
  about. Finishing it finishes the module.
- **Review**: something you've answered, back again when it's **due**: tomorrow after a miss, then 1, 3, 7,
  16 and 35 days out as you keep getting it right (`schedule`). A daily hand never comes back.
- **Practice bank**: drills that belong to no lesson, for reps in spots we play a lot. Found in the drills hub.
- **Route**: a short list of lessons picked for a reason ("An hour before Friday"), followed in its own order.
- **Arena**: a practice table you fill with bots by player type. A **mystery** bot's type is kept back until you
  guess it.
- **Range after a line**: the hands a type of player could hold given what they did in public. Never what a bot
  actually had.
- **Stack Builder**: the day's five hands, the same for everyone, with one stack carried through. A **setup** is
  one written hand with its coach's notes; the **pool** is all of them. One **scored run** a day; more are practice.
- **Staked**: put back up to a playing stack after going broke in the Stack Builder. It comes off your score.

## Mini Games

- **Mini Games**: the little games in their own tab (`arcade` in the code). Never money, never poker
  stats.
- **A Song of Rat and Man**: the first mini game. A **run** is one go at playing solo, until you
  go bust or cash out.
- **Kingdom**: the men, the rats or the wild. You play one for the whole run; nobody changes sides.
- **Side** (or **seat**): one player in a battle, with a castle and a colour. Two sides may play the
  same kingdom.
- **Ground war**: a battle between three or more sides; the last one not bust wins.
- **Battle** (between friends): two to five seats, opened by its **host** as a **lobby** and joined by link. Not a
  **game**, which is always poker.
- **Tokens**: what everything costs, and a side's life (`gold` in the code).
- **Bust** and **all in**: no tokens for even a foot soldier, and nobody left on the field; and no tokens,
  with somebody still out there.
- **Level** and **captain**: one step of a run, and the rival you have to bust there. The
  **tip** is what you carry from one level to the next.
- **Token pile**: tokens on the field that pay whoever holds it, and where they may land people.
- **Character** and **fighter**: who can be sent out (The Mane Event, a lion who is
  really Hunter: their **person**), and one copy of them on the
  field. **Foot soldiers** (townsmen, rats, squirrels) are nobody in particular.
- **Pack**: the five characters you bring, besides the foot soldiers.
- **Quirk** and **power**: something a character always does, and the move you tap for.
- **Face pending** and **open spot**: a friend whose art isn't made yet, and a character nobody has
  **claimed**. Both have a "?" for a face.
