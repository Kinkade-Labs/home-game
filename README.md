---
kind: app
company: personal
state: building
patterns: [stack, workers-and-deploys, data, secrets-and-access, testing]
checked: 2026-12-24
covers: [package.json, packages/arcade/src/rat-and-man, apps/worker/src/arcade.ts, apps/worker/src/training.ts, apps/worker/src/stack.ts, apps/worker/src/practice-arena.ts, packages/training/src, apps/worker/src/battle.ts, apps/worker/src/battle-room.ts, apps/worker/wrangler.jsonc, apps/worker/src/practice-room.ts, apps/worker/src/app.ts, apps/worker/src/accounts.ts, apps/worker/src/table-room.ts, apps/web/vite.config.ts, .github/workflows/home-game.yml, .env.example, scripts]
---

# Home Game

A private poker room for one group of friends: a core crew plus the odd guest. It's a
scorekeeper, not a gambling site: chips and a ledger, with money settled outside it over Venmo.
One permanent link: Home shows the live games, your money, past games, the group and your
profile. Each game has its own permanent link and is played at its table. The games: No-limit
Hold'em, PLO (and double-board PLO bomb pots in a Hold'em game), Celestial, seven-card stud and
2-7 triple draw (both pot-limit), with the bounty, SB bounty, 7-2 and nit side games. The host steers
what's played hand to hand with the **lineup** (a few hands or an orbit of another game, bomb pots
now or every N hands, and ¡Destino!, the end-of-night flip for a stake that everyone opts into),
everyone may sit a lineup hand out, and Hold'em and PLO can be straddled. Stud's table lays the
up cards out at each seat, triple draw's tracks the draws, and ¡Destino! turns the table into
lanes of cards with a fiesta. **Practice** (`/practice`) seats you with bots at any of them, or
walks through a demo of each rule with a stacked deck; it never counts towards stats, money or
the settle-up.

**Where:** https://home-game.hhop.workers.dev

- The words: [CONTEXT.md](CONTEXT.md)
- Rules for agents: [AGENTS.md](AGENTS.md)
- The dealer (game types, the table, side games, the settle-up, stats): [packages/dealer/README.md](packages/dealer/README.md)
- The design session it's built from: [design-sessions/2026-12-07-home-game/session.md](design-sessions/2026-12-07-home-game/session.md)
- Open work: the [workspace tracker](../../../hq-home/tracker/README.md), area `home-game`

## On a phone

Home always shows written installation steps at the top, even in the installed app.
A direct Install button appears when the browser offers it.

The table stays fixed on screen. Tap the game title for the table name, hand number,
all side games and practice details. Tap the recent actions at the top right for the full hand log.

While a nit round is on, a small “Nit game is on” pill above the table says how many buttons are left.
The last two turn it amber.
Each participant’s count sits beside their stack, with a dashed zero until they take a button.
Bounty shows the streak target and amount per player. When someone wins a side game, a
banner says who won what and everyone who paid, while their chips fly over. The same banner says when
a nit round starts, and at the start of a hand when someone is one win from the bounty.
Once seated, you see occupied seats spaced around the table in order. The felt, cards, seats and
bets scale together as the window or chat panel changes. At showdown, look above the board for the winner,
payout and winning hand as each pot or run is awarded.

Tap a player to see how they're playing this game: VPIP, PFR, aggression, hands and hands won, dimmed
until there are ten hands to go on. Tap your own seat for yours, with your total buy-ins and your
profit or loss (chips in the pot and a rebuy on its way included) in a cash game. **Your game so
far** there is a line of your stack at the start of every hand, with the chips you bought marked. A past game's results
have the line too. Only you are shown it.

From the same menu, throw something at them: a rat, cheese, a clown, applause or salt;
a chicken, a baby bottle, tissues, a limp noodle, a fish, a whale or a white flag for weak play.
Or send a friend over (mostly from A Song of Rat and Man). One visits at a time.

| Button | What happens at the seat |
| --- | --- |
| **Rat Jack** | Rat Jack pushes his taco cart in and shakes his maracas. |
| **From the Ashes** | Sol nods off, crumbles to ash and rises as a butterfly. |
| **Steaming** | Dumpling Sam steams until he blows. |
| **You Rat** | Rat King Sam marches in and eats his cheese. |
| **Cocky** | Connor the peacock struts out of a closet and fans his tail. |
| **Gotcha** | Hunter the lion pounces on the seat and roars. |
| **Screw You** | Jake stomps over, flips his hair, scowls, brushes it back and walks off. |
| **Lisan al-Ghaib** | Charlie rides a sandworm over to cheer on the player. |
| **Running Cold** | An ice surfer shivers, freezes solid and shatters into ice cubes. |
| **Suck Out** | A vacuum rolls over and gobbles up a trail of chips. |
| **Sloth** | A sloth checks its watch, yawns and falls asleep waiting. |

Tap your own seat to celebrate with any of them (Dumpling Sam skips in laughing).
Rat Jack opens ¡Destino! too, while everyone decides.

After everyone folds, tap a **?** on the board to rabbit hunt, or press `R`.

Tap the chat button above the bottom left of the action
bar to read messages, then tap the input to type. The badge counts unread messages. On
desktop, use the top bar or press `/` to open chat. Choose **Pop out chat** to drag it by
the header and resize it from the bottom right. **Dock chat** puts it back beside the table.
The browser remembers the layout. Recent actions appear in the upper right of the table.

Tap a chat message to put an emoji on it or reply. A reply quotes the message it answers; tap the quote
to go to it. Both last as long as the game: a past game's chat keeps only the messages.

Practice offers six-, nine- and ten-handed Hold’em tables. Choose **Sit down** beside the
table size you want and bots fill the other seats.

## During and after a game

Home keeps a live mini-table for each game you host or sit in. Tap it to return. The host can
end a game there or in Game info at the table. The hand finishes before the settle-up opens.
Game info also has Sit out and I'm back for your seat, and Pause game and Resume game for the
host. Pausing lets the current hand finish and holds the next deal.

Rebuys go through by themselves and are in play from the next hand. With **Match the stack** on
(it is, unless the host turns it off), sitting down or rebuying can go up to the biggest stack at the
table. A host who’d rather approve them
can turn off **Automatic rebuys** when starting the game or in Game info. Then a rebuy pops up as a card at the top left of their table, with a sound, and stays
until they answer it.

The host can hand the game to anyone else at the table (Game info, **Change host**); they're the
host right away. Anyone seated can open the **Lineup** and propose another game in one tap: it waits
there, with a count on the host's Lineup button, for a yes or no.

**Side games** opens from the bar over the table (on a phone, the chip beside the title) or from Game
info. The host switches games on and off there and sets their amounts; anyone else seated asks the
host for the same.

Run out of time with a bet to answer and your **time bank** starts: a minute for the game, with a
little back every ten hands. Big pots and big bets give you longer before that, without touching it.

The **nit game** is played by the round. Anyone seated asks for one in **Side games**, choosing how
many buttons and what each is worth, and the table votes. If more than half say yes it starts next hand with everyone in, and when the
last button goes it's off again.

A new game waits for its host. Players sit down, and nothing deals until the host taps **Start the
game** (two players must be ready; the host needn't be seated). A game nobody starts ends itself
like any idle one.

## Mini Games

**Mini Games** on Home (`/mini-games`; `arcade` in the code) touch no money, stats or poker. A dot on
the tab says someone's waiting to play. There's one so far:

**A Song of Rat and Man** (`/mini-games/rat-and-man`): the friends as animals, in three kingdoms: the men,
the rats and the wild. Pick one and pack five characters. Your **tokens are your life**: they pay
for everyone you send out, the others are after them, and with none left and nobody on the field you're
bust. Tap a card, then the field, to land someone near your castle or on a token pile you hold. They
fight by themselves; drag a box round them (two fingers, or scrolling, move the view), then drag them (or tap) to a spot, an enemy, a castle or
a store of tokens. The round buttons use their powers. Tokens come from patches, from fighters you flatten,
from thieves, and from hitting a castle.

Drag with two fingers (or scroll) to move the view, pinch or use + and − to zoom, and touch the
overview map to jump there.

**Play solo**: one rival after another. Each level is a captain to bust, every third is a **ground
war** against both other kingdoms, and each starts with a fresh pile plus a tip from the last. The
leaderboard goes by the last level beaten, then points: what the fighters you flattened had cost, plus
the tokens you took from castles (patches pay no points).

**Start a game** opens a lobby for up to five; send the link, or friends join from the game's page. Any kingdom, repeats included: colour belongs to the seat. The host can put the
computer in empty seats, and it minds your seat if you drop off. The map grows with the players. Wins
between people go on their own leaderboard. The host can call a battle off before it starts, and an
admin any time.

Friends without finished art have a "?" for a face. An **open spot** can be claimed from its card
(one each), and admins can switch any character but the foot soldiers off for everyone. To
add someone's art, see
[the art guide](apps/web/src/arcade/rat-and-man/art/README.md).

The rules are `packages/arcade` (pure, seeded, no I/O; the computer plays through
`mind.ts`). After changing a price, a number or a power, run the balance lab,
`bun packages/arcade/scripts/balance.ts`: each kingdom should win about half its battles. In the app,
the screen is `apps/web/src/arcade`, and claims, switches and runs are `apps/worker/src/arcade.ts`.
Runs on your own are played in the browser, so scores are taken on trust. Each battle with friends is
run by its own Durable Object (`apps/worker/src/battle-room.ts`, its rules in `battle.ts`), which
sends every screen the field ten times a second and keeps going through a deploy.

## Training

Lessons, drills and practice on how to think a hand through at a live table. The curriculum, the spots
it's taught on and the drill logic are `packages/training`: pure, no I/O, and in the browser, which marks
the answers. The words are in [CONTEXT.md](CONTEXT.md#training). Writing a lesson:
[AUTHORING.md](packages/training/src/content/AUTHORING.md).

**What loads.** Opening Training fetches the glossary and an outline: every title and count, no lessons.
`apps/web/training-outline.ts` works it out at build time by running `packages/training/scripts/outline.ts`
with Bun, and a module that won't load stops the build. Each module's lessons are a chunk of their own
(`src/content/loaders.ts`, the one list of modules), fetched when you open the module. Only the drills hub
fetches them all, and its quick math works meanwhile.

**What's kept** (`apps/worker/src/training.ts`): the furthest step in each lesson, the last answer to each
question and when it's due back, and the days you practised. Only you see any of it, and nobody is ranked;
the group sees only who finished a module lately. Scores are taken on trust. The Worker doesn't have
the curriculum, so it checks an id's shape and no more: the browser skips ids that are gone, and changing
an id loses everyone's progress on it. A drill is kept as `<lesson>/<drill>`, a checkpoint's as
`<module>/<drill>`; quick math (`math:<kind>`) counts towards what you're good at and never comes due. A module is finished when its checkpoint is, kept as a lesson
under the module's own id (no dot).

The browser keeps the rest: a lesson, set of drills or checkpoint left halfway, answers still to send, and
where you'd got to last time, so the path is right with no connection. A page that can't be fetched (offline,
or a deploy moved its file) says so and offers a way back (`apps/web/src/trouble.tsx`).

**What comes next** (`packages/training/src/drills`): `schedule` says when an answer comes back, and
`pickSession` builds a drill session: reviews that are due, then more of what you're weak at, then
something new, mixed up and with the rivers last.

**Practice bank.** `src/content/bank` holds extra drills that belong to no lesson (multiway and limped pots,
the middle seat, bomb pots and straddles). Only the drills hub loads it.

**The arena** (`/training/arena`): a practice table you fill with bots by player type, or with mystery ones to
work out. It's a practice table like the rest (`apps/worker/src/practice-arena.ts` has its setup and who may
be told what), so nothing at it counts. After a hand it shows what each opponent could have had, street by
street: worked out from the public action and how their type plays, never from their cards.

**The bots** (`packages/training/src/bots`): `policy` gives each action's odds from what that player can see,
`decide` picks one, and `rangeAfter` runs the same policy over every hand they might hold. They're our guess
at how people play, not evidence of it: a lesson's sum beats a bot. After changing them run the lab
(`bun scripts/bot-lab.ts` in `packages/training`) and keep `players.ts`, which people read, in step.

**The Stack Builder** (`/training/daily`): the same five hands for everyone each day, one stack carried through
them, against bots holding real cards. The Worker plays it (`apps/worker/src/stack.ts`): the browser sends
moves and gets back only what a player may see. The same line gets the same answer for everyone. The day is
New York's (`DAY_ZONE`). Hands are in `packages/training/src/stack/pool`, with
[a guide](packages/training/src/stack/AUTHORING.md); `bun scripts/stack.ts check` checks them.

**Changing content.** From `packages/training`: `bun scripts/check.ts <module>` proves a module (every hand
deals, every sum adds up, one change per what-if) and `bun scripts/show.ts <lesson or spot>` prints it with
its numbers. The checker can't tell whether the poker is right. Somebody has to.

## Sit and go

**Start a sit & go** on Home opens a one-table tournament: an entry fee, starting chips, blinds that
go up on a clock, and payouts by place. The preview says about how long it runs and what it pays for
however many you expect, and your last settings are remembered. Tap an empty seat to enter; the host
starts it when everyone's in, and entries close. In **Game info** the host can change the settings
until then, and the level length while it's running. Entries and prizes go in the settle-up like any
game's. **Call it off** ends it early with every entry returned.

## Voice

While anyone's in voice and you're not, the microphone at the table glows green with how many are in.
Tap it to see who's in and **Join voice**. You join listening, with your
microphone off and not asked for. Then there are two small controls: the talk button, and a chip that
says how you are (**Mic off**, **Mic on**, **Sound off**) and how many are in. Tap the chip for the
rest: who's in and how each of them is, muting someone just for you, your sound, your microphone, and
leaving.

- **Push to talk** (the default): hold the button, or on a computer your key (V until you change it).
  Sliding off the button keeps talking; leaving the window stops. The first hold asks for the
  microphone, which then stays ready so your first word isn't clipped: the device shows it in use,
  but nothing you say is sent until you hold.
- **Always on**: tap to turn your microphone on and off. Off lets it go completely.
- **Sound off**: you stay in but hear nobody, and your microphone is off too.

The choice and the key are remembered on each device. Anyone at the table can join, seated or
watching, up to ten, on one device each. Practice has none.

Voice carries on while you look round the rest of Home Game (Home, profiles, past games, Mini Games).
A bar along the bottom has the talk button, whose turn it is, the way back to the table, and leaving
voice. You're still in the game: on your turn the bar says so with the clock, and you hear it; not
answering in time folds you as usual. The table page stays open out of sight to do this
(`apps/web/src/app.tsx`). Refreshing, closing the app or opening another table leaves voice.

A badge at each avatar shows who's in: a microphone, a crossed one for a listener, crossed headphones
for sound off. Everyone at the table sees it; for players in voice it also lights up as that person
talks, worked out in each browser from the sound it receives.

The sound goes straight between the players' browsers (WebRTC), encrypted; the table's socket only
says who's in and connects them (`apps/worker/src/voice.ts`, `apps/web/src/table/voice.ts`).
Nothing is recorded or stored. Connecting directly shows players' devices each other's IP address.
Some networks, often mobile data, can't connect directly: set `TURN_KEY_ID` and
`TURN_KEY_API_TOKEN` (a TURN key from Cloudflare's Realtime page) to relay those. Without it, two such
players can each hear everyone else and never each other.

A connection that isn't through is called again, by itself, for as long as both are in; the panel
says who you can't hear, on both sides. It also has a bar that moves when your microphone hears you
and, with more than one, a choice of which. A microphone that's on but picks up nothing says so.

Admins can open a finished game's results in Past games and confirm **Delete test game**.
This removes the whole game from D1, including hands, card records, chat, payments and results
that feed stats and leaderboards. In The group, open another player's row to delete an unused
account. Deletion removes the Google connection and their training, and invalidates sessions and reset links. A game the player hosted or bought into
keeps the account in place so its history and settle-up stay attached to the right person.

When one person has two accounts, open the row of the one to keep, pick the duplicate and
**Merge**. Its games, results, payments, chat, card records, notes, training and signed-in devices move
to the kept account, along with its Google connection if the kept one has none, and the duplicate is
deleted. It can't be undone. A merge is refused while either is in a live game, if both played in
the same game, if the duplicate is an admin, or into another admin's account
(`apps/worker/src/merge.ts`).
Remove an admin from `ADMINS` before deleting their account so a new signup cannot inherit the role.

## Feedback

Tap the pencil on the table, **Note an issue** in Game info or **Feedback** on Home. Everyone signed in can
read the notes. Admins can mark them done or reopen them. Real tables attach the game link.
Deleting a game clears that link. Deleting an unused account removes the notes it wrote.

With Wrangler signed in, run `bun run feedback` from the repo root to read open notes from
remote D1 as JSON, newest first. The command runs a single SELECT.

## The rule about cards

Nobody, the host and admins included, ever sees another player's hole cards unless they were
shown or reached showdown. There's no admin view and no debug route for them. How the code makes
that true, so anyone can check it:

- The dealer's state, with every hole card and the deck, lives only in the table's Durable
  Object storage (`apps/worker/src/table-room.ts`). No route returns it.
- A socket is sent only `tableView(state, thatPlayer)` (`packages/dealer/src/view.ts`): the one
  function that turns a hand into what a screen may show, with that player's own cards only.
- The dealer's output is split by type (`packages/dealer/src/events.ts`): public events go in
  the game log; a player's own cards are a `Whisper` sent only to them and stored only in their
  own record (`hole_cards`), read back only for them (`apps/worker/src/home.ts`, `pastGame`).
- Side games see only a public summary of each hand: to claim a 7-2, show it.
- The tests play thousands of random games and check every view, log entry and whisper
  (`packages/dealer/test/privacy.test.ts`, `src/conformance.ts`).
- Shuffles use the Web Crypto API's `crypto.getRandomValues` with an unbiased Fisher-Yates
  (`packages/dealer/src/shuffle.ts`). Only the tests, the practice table (a separate Durable
  Object class, `apps/worker/src/practice-room.ts`, that never holds a real game) and Training's
  lessons and daily hands (`packages/training`) stack a deck.

The footer shows the commit the site runs, linked to the code and the GitHub Actions run that
deployed it.

## Commands

Home Game is its own repository, cloned into the projects folder at `applications/home-game`.
Install and run everything from this folder (Bun, and Node 22 for Wrangler and Vite).

```bash
bun install
bun run dev              # the Worker on 6210 (wrangler dev, local D1) and the front end on 6200
bun run seed:dev         # the sample group (password "password123") and a played game
bun run home-game        # the app's CLI: seed, soak the dealer, migrate, check
bun run test             # every package's tests
bun run lint && bun run typecheck && bun run build
```

`bun run dev` needs `ADMINS` in `.dev.env` (your username: the first account must be an admin's).
Set `GROUP_PASSCODE` for local signups and `seed:dev`.

## How it's built

One Cloudflare Worker (`apps/worker`, Hono) serves the front end (`apps/web`, Vite and React,
with Home Game's own CSS lifted from the agreed designs), the API and the tables. Each game is one
Durable Object, `TableRoom`: its live state, its WebSockets (hibernating), its log, chat and
each player's private card record, and the clock (alarms). D1 (`packages/db`, Drizzle) holds
players, sessions, reset links, games, and each finished game's log, results,
chat, private card records and settle-up. Every rule of the game is in the dealer
(`packages/dealer`), pure TypeScript with no I/O; the Worker only stores, times and sends.

## Sign-in

Share the home address. Signed-in players go straight to Home, even from sign-in or an old
`/join?key=…` link. New players choose **Create an account** and enter the group passcode.
The Worker checks it before showing **Sign up with Google** or the username, password
and profile fields. Old links automatically try their key and skip this step if it matches.
Matching ignores capitalization and surrounding whitespace. Ten failed attempts from an
address block all signup paths for the rest of a 15-minute window.

Set the Worker secret `GROUP_PASSCODE` to open sign-ups. The first player must use a password
and a username listed in `ADMINS`. The Worker ignores legacy D1 invite keys. To keep old
links working, set the secret to the same passcode. An absent or blank secret closes sign-ups
without affecting existing players. The app never displays the secret, even to admins.

Players can sign in with a username and password or Google. Connect Google to an existing
player in **My profile**, or choose **Sign in to connect Google** after Google returns and
enter the existing password. Each Google identity belongs to one player. An unlinked Google
sign-in creates nothing: it first asks **Have you played here before?** and connects the account
they have. New players enter the passcode and finish their profile. Players who started Google
signup after entering the passcode skip it. A sign-up whose name, display name or Venmo matches a
player asks whether that's them before making another account.
Signed HttpOnly cookies carry proof of verification through Google and hold the pending
identity for ten minutes. The Worker checks the current passcode again before creating the
account. Google email stays private.
The Worker uses authorization code flow with state, S256 PKCE and verified UserInfo.

Passwords use PBKDF2-SHA256 with 100,000 iterations and individual salts. Admins make
one-time reset links. Sessions use random HttpOnly SameSite=Lax cookies, Secure over HTTPS.
D1 stores only the token hash. Both expirations roll forward to one year once a day on use.

### Enable Google

In a Google Cloud project, open Google Auth Platform and configure Branding and an External
audience. Select only `openid`, `email` and `profile` under Data Access. Publish the app under
Audience. Create a Web application OAuth client under Clients with these authorized redirect URIs.

- `https://home-game.hhop.workers.dev/auth/google/callback`
- `http://127.0.0.1:6200/auth/google/callback` (open Vite at this host)

Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.dev.env` for local development and
in `.prod.env` for production. The existing `bun run secrets:push` path puts both directly on
the Worker along with `ADMINS` and `GROUP_PASSCODE`. No new GitHub settings are needed. Google buttons stay hidden when
either credential is missing.

### Enable the beacon

Run `bun run vapid:keys` once per environment and keep the pair together. Set
`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and a `VAPID_SUBJECT` contact URI (HTTPS or mailto)
through the existing Worker secrets process. Changing the key pair requires devices to subscribe
again. With any setting missing the controls stay hidden.

Turn on **Get the beacon** in **My profile** on each device. On iPhone, install Home Game
first and open it from the home screen. In **Game info**, the host can **Send the beacon**
with an optional line every 30 minutes. The count includes each other player once when a push
service accepts at least one notification for them.

## Deployment

Production deploys only from [the workflow](.github/workflows/home-game.yml), started by hand on
`main` while `DEPLOY_HOME_GAME` is `on`. It applies the D1 migrations, then deploys with the
commit and run for the footer.

Deploying during a game is safe: each live table restarts on the new code at once
(`code_update_strategy` in `apps/worker/wrangler.jsonc`), open pages reconnect, and the hand goes
on from storage. Players refresh to get the new page.
