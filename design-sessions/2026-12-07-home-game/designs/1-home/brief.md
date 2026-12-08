---
status: agreed
summary: The one link everyone opens: the live game up front, Start a game, your money, past games with their hands and stats, the group, and your profile.
---

# Home

Kind: app
Mode: model

## What we're designing

Home Game is a private poker room for one group of friends: a core crew plus the odd guest. It replaces Poker Now. It's a scorekeeper, not a gambling site: chips and a ledger here, and money settled outside it over Venmo.

Home is the one permanent link everyone opens. It answers: is a game running, can I sit down, do I owe anyone, how's everyone doing. It's also where a game starts. Design it at high fidelity from the agreed wireframe **1C** (its structure is settled; spend your direction on the look, the hierarchy and the feel).

Five-second sentence: **"Sunday PLO is live with five seated; you owe Marcus $40."**

## Who uses it

Friends who know poker well and don't want to learn an app. Signed in. Many are on their phones, so it must be just as good at 390 wide as at 1440. Tone: a group of friends who give each other a hard time. Fun, not corporate, not a casino.

## The facts

- Product name: **Home Game**.
- Games: PLO (the only one built), and later double-board PLO bomb pots, Omaha Hi-Lo, 2-7 triple draw and Celestial.
- Money is settled over Venmo; Home Game never moves money.
- Stats, all worked out from the hand log: **VPIP** (how often a player puts money in preflop by choice), **PFR** (preflop raise: how often they raise preflop), **aggression** (bets and raises per call), **total bet** (everything they put in the middle).
- Cards: you see your own hole cards and anything that was shown or reached showdown. Never anyone else's mucked cards.
- The footer shows the commit the site is running, linked to the code and the deploy: "Running a1b2c3d · deployed by GitHub Actions, Dec 6 · the code".

## Sample content

You are **Hunter Hopkins** (username `hunter`, Venmo `@hunter-h`, avatar: shark), and an admin.

The group (9 players; name, username, Venmo, avatar, all-time net, games, VPIP, PFR):

| Name | Username | Venmo | Avatar | Net | Games | VPIP | PFR |
|---|---|---|---|---|---|---|---|
| Marcus Bell | marcus | @marcus-bell | cowboy | +$1,240 | 31 | 29% | 18% |
| Hunter Hopkins | hunter | @hunter-h | shark | +$610 | 34 | 33% | 21% |
| Sam Reyes | sam | @samreyes | ghost | +$95 | 22 | 41% | 12% |
| Chris Lane | chris | @chrislane | top hat | +$40 | 12 | 30% | 17% |
| Nate Park | nate | @nate-park | fox | −$60 | 9 | 38% | 14% |
| Jordan Ames | jordan | @james22 | octopus | −$75 | 3 | 45% | 10% |
| Tyler Kim | tyler | @tkim | robot | −$380 | 29 | 25% | 15% |
| Alex Cho | alex | @alexcho | alien | −$405 | 18 | 36% | 20% |
| Dev Shah | dev | @dev-s | fish | −$1,565 | 30 | 58% | 9% |

Live games:
- **Sunday PLO**: PLO, bomb pots every 8 hands, $1/$2, buy-in $200, hand 84, hosted by Hunter. Seated (stack): Hunter $262, Marcus $412, Dev $188, Tyler $305, Sam $150; 2 open seats of 7. Link `homegame.example/g/sunday-plo`.
- **Late one**: dealer's choice, $0.50/$1, hand 12, hosted by Chris; Chris, Nate, Jordan seated, 3 of 6 seats.

Your money: all time +$610, this month +$65. You owe Marcus $40 (Bomb pot night, Nov 30). Nate owes you $65 (Thursday PLO, Dec 4, 3 days unpaid). You're seated at Sunday PLO, so its button says "Back to your seat".

Past games:
- **Thursday PLO**, Dec 4, PLO $1/$2, 6 players, 112 hands, 3h 40m, hosted by Hunter. Biggest winner Marcus +$310. Settle-up: 3 of 4 paid.
- **Bomb pot night**, Nov 30, PLO double board, 7 players, 96 hands. Marcus +$185 (Hunter −$40). Settle-up: 5 of 6 paid (Hunter hasn't paid Marcus $40).
- **Thursday PLO**, Nov 27, PLO $1/$2, 5 players, 88 hands. Sam +$240. Settled.

Thursday PLO (Dec 4) results (in, out, net, VPIP, PFR, aggression, total bet):
Marcus $200, $510, +$310, 31%, 19%, 2.8, $1,840 · Hunter $200, $265, +$65, 35%, 22%, 2.2, $1,310 · Sam $200, $230, +$30, 44%, 11%, 1.1, $990 · Tyler $200, $170, −$30, 24%, 16%, 1.9, $720 · Nate $200, $90, −$110, 38%, 14%, 1.5, $860 · Dev $400, $135, −$265, 61%, 8%, 0.9, $2,050.
Its settle-up: Dev pays Marcus $265 (paid) · Nate pays Marcus $45 (paid) · Nate pays Hunter $65 (not marked paid) · Tyler pays Sam $30 (paid).

Hand 107 of that game (PLO, pot $474): Hunter on the button, Sam posts $1, Tyler posts $2. Your cards A♥ K♥ J♦ 10♣. Marcus raises to $7, Dev calls, Hunter calls, Sam and Tyler fold. Flop K♠ 9♥ 4♠: Marcus bets $20, Dev calls, Hunter calls. Turn 2♦: Marcus bets $45, Dev calls, Hunter folds. River J♠: Marcus bets $150, Dev calls. Showdown: Marcus shows A♠ Q♠ 8♣ 5♦ (flush), Dev mucks (his cards are never shown). Marcus wins $474 (+$252 on the hand).

Hands list for that game: 112 Marcus +$96 · 111 Sam +$14 · 110 bomb pot, split · 109 Hunter +$40 · 108 Dev +$6 · 107 Marcus +$252 …

Invite key: `river-rat-42`.

## The data model

- **Player**: username (fixed), real name, Venmo handle, avatar (one of a set of fun drawn avatars), password. Admin if their username is in the app's `ADMINS` setting.
- **Game**: name, its own permanent link, host, status (live, ended, settled), blinds, buy-in, the game type now playing and its options (dealer's choice on or off; bomb pots on or off, every N hands, amount, double board), hands played, start and end times, seats (player, stack), each player's buy-ins and cash-out.
- **Hand**: number, game type, the log (every action, the board, cards shown), pot, winners.
- **Settle-up**: one per ended game: payments, each from a player to a player, an amount, paid or not. "I've paid" marks it paid; the receiver can say it didn't arrive.
- **Stats**: worked out from the logs, per game and all time.
- **Invite key**: one at a time; changing it stops old invite links. Admins only.
- Actions: start a game, sit down, watch, pay on Venmo (opens Venmo with the person and amount filled in), I've paid, got it, nudge, open a past game, step through a hand, share a hand in chat, edit my profile, sign out; admins: make a password reset link for a player, copy the invite link, change the invite key.

## What it holds

The structure is **1C v2** (`designs/1-home/c-tabs-game-first/index.html`): click through its Prototype switcher. Three tabs: **Games**, **The group**, **My profile**.

| Item | Rank | Why |
|---|---|---|
| The main live game, big: name, game type and options, stakes, every seat with avatar, name and stack, open seats, Sit down, Watch, its link | Primary | Why most people open the link |
| + Start a game | Primary action | Up front, beside the live game; opens a full multi-step modal (designed later: just show the button) |
| Other live games, smaller | Secondary | Rarely more than one |
| Your money: all-time and this month net, what you owe (Pay on Venmo, I've paid) and are owed (Nudge, Got it), or "You're all square" | Secondary | The thing people forget |
| Past games: name, date, game, players, biggest winner, hands, settle-up status | Secondary | Opens the past game |
| A past game, over the page: hands down the side; "Results and stats" (the table above, plus its settle-up) or one hand's log street by street, with your cards, shown cards, mucked as hidden, step buttons and Share in chat | Secondary | Replays and the night's numbers |
| The group: a card per player (avatar, name, username, Venmo, net, games, VPIP, PFR), sortable by net (the leaderboard), games, name; all time or this month | Secondary | Its own tab |
| My profile: avatar picker (9 fun options), real name, Venmo handle, username (fixed), change password, sign out; your all-time numbers | Secondary | Its own tab |
| Admin (only for admins): invite key with Copy invite link and Change the key; on a player's profile, Make a password reset link | Rare | One or two people |
| Footer trust line | Rare | Quiet |
| Badges, roasts, chat | Cut | Chat lives at the table |

Hunter's all-time extras for My profile: 2,914 hands, aggression 2.4. "This month" in The group can stay a control that isn't wired.

States to show (Prototype switcher): Games; Games with no live game ("Nobody's playing" with Start a game); a past game's results; a past hand; The group; My profile (as an admin).

## Look at

- `designs/1-home/c-tabs-game-first/index.html`: the agreed wireframe. Keep its structure; don't add surfaces.

## Pictures

- **Avatars are part of the design**: a set of 8 fun drawn avatars (shark, fish, cowboy, robot, ghost, fox, top hat, octopus, plus alien for Alex), one consistent style that fits your direction. Generate them, or draw them in SVG.
- Playing cards: draw them in HTML/CSS.
- No photographs.

## Must and must not

- Phone and desktop both first-class; at 390 wide the live game and Start a game are on the first screen.
- Not a casino: no slot-machine gold, no chips raining, no "JACKPOT".
- Never show a card a player didn't show.
- Light theme by default.

## Direction

(Filled in per designer.)
