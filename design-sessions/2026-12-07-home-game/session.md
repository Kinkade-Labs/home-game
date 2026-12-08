---
title: Home Game
status: open
started: 2026-12-07
---

Home Game is a private poker room for one group of friends: a core crew plus rotating guests. It replaces Poker Now, whose tables and chat are weak and which charges for the variants we play. It's a scorekeeper, not a gambling site: chips and a ledger, with money settled outside it over Venmo.

This session sets down what it is (who uses it and what they come to do), the things it's built from (players, tables, games, hands, the hand log, stats, the settle-up) and the first version: sign-up with an invite key, profiles, one permanent home page with live tables and leaderboards, tables with chat and trash talk, and PLO as the first game. The dealer is written in general terms (hole cards, boards, betting rounds, draw rounds, hand ranking, pot splitting), so the other variants can be added later as rules packages without rewriting it.

Moved here on 2026-12-07 from a Groundwork session ("What is Home Game, and who is it for?"), where the purpose was agreed and the first question was drafted. That draft is attached as F1.

## Notes

- **What Hunter asked for.** One permanent link: a home page with the live tables, the leaderboard and everyone's stats across all games. Each table is a long-lived room (a Durable Object), so its link never changes. Sign-up with one invite key Hunter sends around: a username and password (no outside sign-in), plus real name, Venmo handle and an avatar. Profiles with real name, handle, avatar, their games and leaderboards. Every action recorded in a hand log, with the stats worked out from it: VPIP, preflop raise, aggression, cumulative win/loss, hand histories and replays. A good chat, plus fun ways to talk trash: roasts and badges generated from hand history, and "look what he called with" replays. An end-of-night settle-up: who pays whom, with Venmo handles.
- **The games.** PLO, double-board PLO bomb pots, Omaha Hi-Lo, 2-7 triple draw and Celestial. PLO is built first; the others are tested against the dealer's design on paper but not built yet.
- **Celestial.** Everyone antes and is dealt 5 cards, and the flop comes out right away. Bet. Draw: discard any number; if you discard exactly one, the replacement comes face up and you can take it or reject it for another (what happens after a rejection is still open). Turn, bet, river, bet. The pot splits between the best Omaha hand (exactly 2 from your hand plus 3 from the board) and the best 5-card hand from your hand alone.

- **The build runs in parallel** (from 2026-12-07) in its own T3 thread, "Home Game: first build" (thread `mcp:launch:e52b535514d9ecf8d72b34b67699494afba29a5c193b973236bd3ea98bf6ba24`), from the hq tracker item `home-game-first-build` and its `build-brief.md`. When a design here is agreed, send it to that thread.

## The game, in layers

- **Game type**: the poker itself. How cards are dealt, the streets and draws, the betting (no-limit, pot-limit), how hands rank and how the pot splits. NLHE, PLO, Omaha Hi-Lo, 2-7 triple draw, Celestial. Each is a rules package.
- **How the game type is chosen**: fixed for the game, or **dealer's choice**: each player, when the button reaches them, picks the game type for the next orbit.
- **Hand modifiers**: change one hand. **Bomb pot**: everyone antes, no preflop betting, optionally two boards; every N hands or on demand.
- **Side games**: money on top of the poker, triggered by what happens in hands. Each says which game types it works with and whether players opt in.
  - **Bounty**: win 3 hands in a row and every player pays you a set amount.
  - **Nit game** and **progressive nit**: everyone's in until they win a hand; the last one left pays.
  - **7-2 game**: win a hand with 7-2 and everyone pays you (2-7 game in Hunter's words; hold'em).
  - **Small-blind game**: whoever has the button adds to a bounty that sits on the button (about $0.50); win a hand from the small blind and you collect it all.
- **Table talk**: chat, shared hand replays, and quick reactions aimed at a player (throw a rat).
- **Your settings**: default bet sizes for the quick buttons, set in your profile and changeable at the table.

## Terms

- **Player**: anyone with an account, made with the invite key. There is one kind of account.
- **Crew**: the core friends who play most weeks.
- **Guest**: a player who doesn't play often. Same sign-up, same profile, on the leaderboard like anyone.
- **Host**: whoever starts the night: opens a table, sets the game and stakes, calls the end of the night. Any player can host.
- **Table**: a long-lived room with its own permanent link. It remembers its game and seats between nights.
- **Game log**: everything that happened in a game, in order: every hand's actions and everything between hands. Stats, replays and the settle-up are worked out from it.
- **Settle-up**: the end of a night: who's up, who's down, and the fewest payments that square it, with Venmo handles.
- **Rules package**: one game variant, written for the general dealer.

## Decisions

- 2026-11-27: Scope: build the platform first, with PLO as the first game; the other variants wait as rules packages.
- 2026-11-27: The purpose above, agreed in Groundwork.
- 2026-11-27: A guest is the same kind of account as the crew, with no difference: same sign-up, same leaderboard.
- 2026-12-07: The hand log keeps what everyone at the table saw: actions, bets, boards, and cards that were shown or reached showdown. Nobody can see another player's unshown cards, during the hand or after.
- 2026-12-07: A player can always see their own hole cards in their own history, mucked hands included, as on most poker sites. (Replaces the first idea that hole cards are never stored at all.)
- 2026-12-07: Every past game can be replayed from its log, showing only what was public.
- 2026-12-07: Trust comes from open code, not cryptography. The repository is public, and nothing in it lets anyone (the host included) see another player's unshown cards: no admin view, no host view. The site shows the commit it's running, linked to that commit and to the GitHub Actions run that deployed it, so a friend (or their AI agent) can check the code they're playing on. No sealed deck.
- 2026-12-07: The game type can change during a game: the host can switch on bomb pots, change the game, or play dealer's choice.
- 2026-12-07: Home starts from 1B's layout (1A set aside), carried into 1C: tabs for Games, The group and My profile; Start a game and the main live game up front.
- 2026-12-07: The leaderboard is The group: everyone's profile, sortable by net.
- 2026-12-07: A past game opens over Home: hands down the side, the full log, results, and each player's VPIP, preflop raise, aggression and total bet for that game, all worked out from the log.
- 2026-12-07: My profile sets real name, avatar (picked from a few fun options) and Venmo handle.
- 2026-12-07: Many people play on their phones. Every page works on a phone, and the table is designed phone-first: portrait, one thumb, nothing important hidden.
- 2026-12-07: Admins are a comma-separated list of usernames in an environment setting (ADMINS), not set in the app. Only admins make password reset links and see or change the invite key.
- 2026-12-07: Sign-up: an invite link with the key built in, then username and password, then real name, Venmo handle and avatar, landing where the link pointed. No email, so a forgotten password means an admin makes a one-time reset link.
- 2026-12-07: 1C is the Home structure (from 1B), with the admin bits added in 1C v2. Next: high fidelity.
- 2026-12-07: Start a game opens a full modal that walks through the game's settings in steps.
- 2026-12-07: Home's look: Late-night clubhouse (1D) over group-chat (1E, set aside). The style is right; the typography isn't. Next: try other colours and fonts on 1D.
- 2026-12-07: Home is agreed: 1G (Midnight and amber: navy room, amber accent, Courier Prime numbers, IBM Plex Sans). Its colours and type are Home Game's look from here on.
- 2026-12-07: The group mostly plays no-limit hold'em, so NLHE joins the games (and is likely the first one built; PLO next).
- 2026-12-07: The game is described in four layers: the game type, how it's chosen (fixed or dealer's choice by orbit), hand modifiers (bomb pots) and side games (bounty, nit, 7-2, small-blind button bounty). New game types and side games must be addable without touching the rest; the build proves it with a test every rules package and side game must pass.
- 2026-12-07: Side-game payouts move chips between stacks at the table, the moment they happen.
- 2026-12-07: Each game has one log: every action in every hand, and everything between hands (sitting down and standing up, buy-ins and rebuys, side-game payouts, the host's changes, game type picks). Stats, replays, the past game's full log and the settle-up all read from it. Chat is kept beside it, not in it.
- 2026-12-07: Betting is one amount and one button that says what it does (Call $45, Raise to $120, All in $262), sized with − and +, your quick sizes and typing an amount; no row of separate buttons. Few gestures: taps and the standard slider only (from R1, Pokerrrr).
- 2026-12-07: Chat pops up as a bubble at the speaker's seat and fades after about 8 seconds; game events pop at the player they're about. Chat, the game log and your settings are three buttons at the top, each opening a sheet from the bottom.
- 2026-12-07: Every player in the hand shows two small card backs; folded players fade. Your cards sit on your own seat (from 2C), and the bet control is 2E's slider. Elegant and uncrowded.
- 2026-12-07: Each player can set how the table looks to them, in their settings: the deck (two-colour or four-colour suits, card back) and the table's felt colour. It changes only their own view.
- 2026-12-07: No generated badges or roasts. Trash talk is the chat, shared replays, and quick targeted reactions (throw a rat at someone).
- 2026-12-07: (replaced) No generated badges or roasts. Trash talk is the chat, plus sharing a hand's replay.
- 2026-12-07: The leaderboard and lifetime plus-minus are kept, worked out from the logs.
- 2026-12-07: The work is a handful of basic pages, designed in this session.

## To-do

- [x] Who it's for and what they come to do (F1): drafted. The bad-call scenario and badges are dropped
- [ ] What it's built from: players, tables, games, hands, the hand log, stats, the settle-up, and how a game is a rules package the dealer runs
- [ ] What's in the first version, and what waits
- [ ] Open questions carried over: who can end a night (only the host, or anyone?), and whether a settle-up tracks who has paid
- [x] Agree the list of pages to design
- [x] Home, The group, My profile and a past game: wireframe 1C picked
- [x] Home at high fidelity: 1D (clubhouse) and 1E (group chat); 1D liked
- [x] Home: 1G agreed (Midnight and amber)
- [~] The game's layers: game types, dealer's choice, bomb pots, side games
- [x] The table, again: wireframe 2C
- [x] The table's bet control: 2E (slider) over 2D (dial)
- [x] The table, combined: 2F picked
- [x] The table at high fidelity, phone and desktop: 2G, reviewed, fixed once, sent to the build thread
- [ ] Hunter looks at 2G (sent to the build before he saw it)
- [ ] Pin down the nit game's rules with Hunter
- [ ] Starting a game: a full modal walking through the settings (after Home)
- [ ] A game's settle-up: who pays whom, with Venmo
- [x] Replaying a past game: folded into 1C, the past game over Home
- [ ] Signing up and signing in: invite link, username and password, profile step, admin reset link
