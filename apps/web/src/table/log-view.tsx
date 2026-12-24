/**
 * The game log sheet's body, written as 2G writes it: "Chris posts $1 · Marcus raises to $7 · Dev
 * calls", boards and shown hands as small cards, "🐀 Marcus threw a rat at Dev", "Dev rebought $200,
 * approved by Hunter". Your own cards ("You: A♥ K♥") come from your private record only.
 * Stud (3A): "Chris brings in $1 · Marcus completes to $2", up cards as dealt ("Marcus 9♣ up").
 * ¡Destino! (5A): the offer and who's in, the cards turned over, "Sam leads: Straight, eight high",
 * "Dev is out".
 */
import type { GameChoice, LogEvent, PrivateEvent } from "@home-game/dealer";
import { DESTINO, GAME_TYPES, isFriend, menuShort, SIDE_GAMES } from "@home-game/dealer";
import type { LogEntry, PublicPlayer } from "@home-game/protocol";
import type { ReactNode } from "react";
import { ordinal } from "../home/format";
import { dollars, tableAmount } from "../money";
import { CardsXs } from "./cards";
import { type Group, type Item, logView } from "./log";
import { FRIEND_NAME, REACTION_EMOJI, REACTION_LABEL, REACTION_THREW } from "./reactions";

export interface Names {
  you: string | null;
  players: Record<string, PublicPlayer>;
}

/** What one log line needs from the rest of the log: ¡Destino!'s offers (hand → stake). */
export interface LogContext {
  offers?: Record<number, number>;
}

/** ¡Destino!'s offers in a log: the hand each was for, and its stake. */
export function destinoOffers(log: LogEntry[]): Record<number, number> {
  const out: Record<number, number> = {};
  for (const { event: e } of log)
    if (e.type === "sit-out-ask" && e.next.stake !== undefined) out[e.hand] = e.next.stake;
  return out;
}

const COUNT_WORDS = [
  "none",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
];
const countWord = (n: number) => COUNT_WORDS[n] ?? String(n);

/** What the clock did for someone who ran out of time. */
const TIMED_OUT: Record<string, [string, string]> = {
  check: ["checks", "check"],
  fold: ["folds", "fold"],
  "stand pat": ["stands pat", "stand pat"],
  "no straddle": ["doesn’t straddle", "don’t straddle"],
  "bring in": ["brings in", "bring in"],
  flip: ["the next card turns over", "the next card turns over"],
};

/** The name everyone sees: their display name. */
export function firstName(players: Record<string, PublicPlayer>, id: string): string {
  return players[id]?.displayName?.trim() || id;
}

function gameShort(id: string): string {
  return GAME_TYPES[id]?.short ?? id.toUpperCase();
}

const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** "PLO", "dealer’s choice (NLHE, PLO)". */
function choiceText(g: GameChoice): string {
  return g.mode === "fixed"
    ? (GAME_TYPES[g.gameType]?.name ?? gameShort(g.gameType))
    : `dealer’s choice (${g.gameTypes.map(menuShort).join(", ")})`;
}

/** One action in a street's row: `<span class="a">`. */
/**
 * Which way a share of the pot was won, in a game that splits it more than one way (Celestial:
 * the best Omaha hand and your own five): "Omaha high", "own five". Null in a one-way game.
 */
export function wayLabel(game: string, way: string): string | null {
  const gameType = GAME_TYPES[game];
  if (way === "uncontested") return null;
  if (!gameType || gameType.ways.length < 2) return way === "lo" ? "low" : null;
  if (way === "own") return "own five";
  if (way === "hi") return gameType.holeCards >= 4 ? "Omaha high" : "high";
  if (way === "lo") return "low";
  return gameType.ways.find((w) => w.id === way)?.name.toLowerCase() ?? null;
}

/** A shown hand's names: per board, and per way in a split-pot game. */
export function shownNames(game: string, hands: { board: number; way: string; name: string }[]) {
  const parts = hands.map((h) => {
    const w = wayLabel(game, h.way);
    return w ? `${w}: ${h.name}` : h.name;
  });
  return [...new Set(parts)].join(" / ");
}

export function Action({
  entry,
  n,
  game,
  runs = 1,
  complete = false,
}: {
  entry: LogEntry;
  n: Names;
  game: string;
  /** The hand ran twice: its second board is "run 2". */
  runs?: 1 | 2;
  /** Stud: this bet completes the bring-in. */
  complete?: boolean;
}) {
  const e = entry.event;
  const who = "player" in e && typeof e.player === "string" ? e.player : null;
  const you = who !== null && who === n.you;
  const name = who === null ? null : you ? "you" : firstName(n.players, who);
  const verb = (theirs: string, yours: string) => (you ? yours : theirs);
  const allIn = "allIn" in e && e.allIn ? ", all in" : "";
  let cls = "a";
  let body: ReactNode = null;
  switch (e.type) {
    case "post":
      body =
        e.blind === "ante"
          ? game === DESTINO.id
            ? `${verb("puts in", "put in")} ${tableAmount(e.amount)}${allIn}`
            : `${verb("antes", "ante")} ${tableAmount(e.amount)}${allIn}`
          : e.blind === "straddle"
            ? `${verb("straddles", "straddle")} ${tableAmount(e.amount)}${allIn}`
            : e.blind === "bring-in"
              ? `${verb("brings in", "bring in")} ${tableAmount(e.amount)}${allIn}`
              : `${verb("posts", "post")} ${tableAmount(e.amount)}${allIn}`;
      break;
    case "up":
      // Stud's up cards as they're dealt; ¡Destino!'s cards as they're turned over.
      if (game === DESTINO.id) {
        body = (
          <>
            {e.cards.length > 1 ? verb("turns over", "turn over") : verb("flips", "flip")}{" "}
            <CardsXs cards={e.cards} />
          </>
        );
        break;
      }
      body = (
        <>
          <CardsXs cards={e.cards} /> up
        </>
      );
      break;
    case "lead":
      cls = "a lead";
      body = `${verb("leads", "lead")}: ${e.hand}`;
      break;
    case "out":
      cls = "a fold";
      body = verb("is out", "are out");
      break;
    case "no-straddle":
      cls = "a fold";
      body = verb("doesn’t straddle", "don’t straddle");
      break;
    case "fold":
      cls = "a fold";
      body = verb("folds", "fold");
      break;
    case "check":
      body = verb("checks", "check");
      break;
    case "call":
      body = `${verb("calls", "call")}${allIn}`;
      break;
    case "bet":
      body = complete
        ? `${verb("completes to", "complete to")} ${tableAmount(e.to)}${allIn}`
        : `${verb("bets", "bet")} ${tableAmount(e.to)}${allIn}`;
      break;
    case "raise":
      body = `${verb("raises to", "raise to")} ${tableAmount(e.to)}${allIn}`;
      break;
    case "draw":
      body =
        e.count === 0
          ? verb("stands pat", "stand pat")
          : `${verb("draws", "draw")} ${e.count} ${e.count === 1 ? "card" : "cards"}`;
      break;
    case "face-up":
      // "Sam's replacement: K♠, face up"
      return (
        <span className={you ? "a you" : "a"}>
          <b>{you ? "your" : `${name}’s`}</b> replacement: <CardsXs cards={[e.card]} />, face up
        </span>
      );
    case "keep":
      body = (
        <>
          {verb("keeps", "keep")} <CardsXs cards={[e.card]} />
        </>
      );
      break;
    case "reject":
      body = (
        <>
          {verb("rejects", "reject")} <CardsXs cards={[e.card]} />
          {GAME_TYPES[game]?.steps.some(
            (st) => st.kind === "draw" && st.faceUpSingle?.afterReject === "face-down",
          )
            ? " · next card face down"
            : ""}
        </>
      );
      break;
    case "return":
      body = `${verb("takes", "take")} back ${tableAmount(e.amount)}`;
      break;
    case "show":
      body = (
        <>
          {verb("shows", "show")} <CardsXs cards={e.cards} />
          {e.hands.length ? `, ${shownNames(game, e.hands)}` : ""}
        </>
      );
      break;
    case "muck":
      cls = "a fold";
      body = verb("mucks", "muck");
      break;
    case "award": {
      const extra = [
        wayLabel(game, e.way) ?? "",
        e.pot > 0 ? `side pot ${e.pot}` : "",
        e.board > 0 ? `${runs === 2 ? "run" : "board"} ${e.board + 1}` : "",
      ].filter(Boolean);
      body = `${verb("wins", "win")} ${tableAmount(e.amount)}${extra.length ? ` (${extra.join(", ")})` : ""}`;
      break;
    }
    case "timeout": {
      cls = "a fold";
      const did = TIMED_OUT[e.action];
      body = did ? `ran out of time: ${you ? did[1] : did[0]}` : "ran out of time";
      break;
    }
    case "rabbit":
      return (
        <span className="a">
          {e.boards.map((cards, i) => (
            <span key={cards.join("")}>
              {i ? " · " : ""}
              {e.boards.length > 1 ? `Board ${i + 1} ` : ""}
              <CardsXs cards={cards} />
            </span>
          ))}
        </span>
      );
    case "board":
      return (
        <span className="a">
          {e.board > 0 ? (
            <span className="muted">
              {runs === 2 ? "run" : "board"} {e.board + 1}{" "}
            </span>
          ) : null}
          <CardsXs cards={e.cards} />
        </span>
      );
    case "reshuffle":
      return <span className="a muted">the discards are shuffled in</span>;
    case "run-twice-ask":
      return <span className="a muted">run it twice? everyone in the pot is asked</span>;
    case "run-twice-answer":
      body = e.yes
        ? verb("says yes to running it twice", "say yes to running it twice")
        : verb("says run it once", "say run it once");
      break;
    case "runs":
      return (
        <span className="a muted">
          {e.runs === 2
            ? "running it twice: each run is half the pot"
            : e.reason === "time"
              ? "running it once (no answer in time)"
              : "running it once"}
        </span>
      );
    default:
      return null;
  }
  return (
    <span className={you ? `${cls} you` : cls}>
      {name !== null ? <b>{name}</b> : null} {body}
    </span>
  );
}

/** Your own cards in a street's row: "You: A♥ K♥" (stud: "You: A♥ K♥ down"), or "You drew …". */
function Mine({ event, down = false }: { event: PrivateEvent; down?: boolean }) {
  if (event.type === "hole") {
    return (
      <span className="a you">
        <b>You:</b> <CardsXs cards={event.cards} />
        {down ? " down" : ""}
      </span>
    );
  }
  // "You drew 9♣ 4♦ for J♠ 2♥" (after a rejected face-up card there's nothing it replaced).
  return (
    <span className="a you">
      <b>You</b> drew <CardsXs cards={event.received} />
      {event.discarded.length ? (
        <>
          {" "}
          for <CardsXs cards={event.discarded} />
        </>
      ) : (
        ", face down"
      )}
    </span>
  );
}

/** How a vote on a round came out: "Nit round is on: 4 of 6 said yes". */
export const roundResult = (e: Extract<LogEvent, { type: "round-vote" }>) =>
  `${e.passed ? "" : "No "}${SIDE_GAMES[e.game]?.name ?? e.game} round${e.passed ? " is on" : ""}: ${e.yes} of ${e.of} said yes`;

/** A line for anything outside a hand's actions: `<div class="ev">`. */
export function eventText(e: LogEvent, n: Names, ctx: LogContext = {}): ReactNode {
  const nm = (id: string, start = true) =>
    id === n.you ? <b>{start ? "You" : "you"}</b> : <b>{firstName(n.players, id)}</b>;
  const is = (id: string, theirs: string, yours: string) => (id === n.you ? yours : theirs);
  switch (e.type) {
    case "game-open":
      return <>{nm(e.host)} opened the game</>;
    case "sit":
      return (
        <>
          {nm(e.player)} sat down with {tableAmount(e.buyIn)}
        </>
      );
    case "stand":
      return (
        <>
          {nm(e.player)} stood up with {tableAmount(e.stack)}
        </>
      );
    case "sit-out":
      return (
        <>
          {nm(e.player)}{" "}
          {e.reason === "away"
            ? `${is(e.player, "is", "are")} away: sitting out`
            : e.reason === "broke"
              ? `${is(e.player, "is", "are")} out of chips`
              : `${is(e.player, "is", "are")} sitting out`}
        </>
      );
    case "sit-in":
      return (
        <>
          {nm(e.player)} {is(e.player, "is", "are")} back in
        </>
      );
    case "rebuy-request":
      return (
        <>
          {nm(e.player)} asked to rebuy {tableAmount(e.amount)}
        </>
      );
    case "rebuy":
      return e.approvedBy === e.player ? (
        <>
          {nm(e.player)} rebought {tableAmount(e.amount)}
        </>
      ) : (
        <>
          {nm(e.player)} rebought {tableAmount(e.amount)}, approved by {nm(e.approvedBy, false)}
        </>
      );
    case "rebuy-denied":
      return (
        <>
          {nm(e.by)} turned down {nm(e.player, false)}’s rebuy
        </>
      );
    case "side-game": {
      const game = SIDE_GAMES[e.game];
      const icon = game && game.icon !== game.name ? `${game.icon} ` : "";
      const won = e.player
        ? e.transfers.filter((t) => t.to === e.player).reduce((s, t) => s + t.amount, 0)
        : 0;
      const amount = won > 0 && !e.text.includes("$") ? `, ${tableAmount(won)}` : "";
      // A settle-up (the nit game's end) says who paid whom.
      const paid =
        e.kind === "settle" && e.transfers.length
          ? e.transfers.map((t, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: a logged event's transfers never change.
              <span key={i}>
                {i ? " · " : ": "}
                {t.from ? nm(t.from, false) : "the kitty"} {t.from === n.you ? "pay" : "pays"}{" "}
                {t.to ? nm(t.to, false) : "the kitty"} {tableAmount(t.amount)}
              </span>
            ))
          : null;
      return (
        <>
          {icon}
          {e.player ? <>{nm(e.player)} </> : null}
          {e.text}
          {amount}
          {paid}
        </>
      );
    }
    case "reaction":
      if (e.kind === "sandworm" && e.from !== e.to)
        return (
          <>
            {REACTION_EMOJI[e.kind]} {nm(e.from)} hailed {nm(e.to, false)} as the{" "}
            {REACTION_LABEL[e.kind]}
          </>
        );
      if (isFriend(e.kind))
        return e.from === e.to ? (
          <>
            {REACTION_EMOJI[e.kind]} {nm(e.from)} called {FRIEND_NAME[e.kind]} over
          </>
        ) : (
          <>
            {REACTION_EMOJI[e.kind]} {nm(e.from)} sent {FRIEND_NAME[e.kind]} to {nm(e.to, false)}
          </>
        );
      return (
        <>
          {REACTION_EMOJI[e.kind]} {nm(e.from)} threw {REACTION_THREW[e.kind]} at {nm(e.to, false)}
        </>
      );
    case "pick-due":
      return (
        <>
          {nm(e.player)} {is(e.player, "is", "are")} picking the game
        </>
      );
    case "game-pick":
      return e.auto ? (
        <>
          {nm(e.player)} didn’t pick: {menuShort(e.game)} carries on
        </>
      ) : (
        <>
          {nm(e.player)} picked {menuShort(e.game)} for the orbit
        </>
      );
    case "time-bank":
      return (
        <>
          {nm(e.player)} {is(e.player, "is", "are")} into {is(e.player, "their", "your")} time bank:{" "}
          {e.seconds}s
        </>
      );
    case "side-game-propose":
      return (
        <>
          {nm(e.player)} asked {e.config === null ? "to stop" : "for"}{" "}
          {SIDE_GAMES[e.game]?.name ?? e.game}
        </>
      );
    case "settings":
      if (e.sideGame) {
        const g = SIDE_GAMES[e.sideGame.game];
        const { config, proposedBy } = e.sideGame;
        return (
          <>
            {nm(e.by)} {config === null ? "switched off" : "set"} {g?.name ?? e.sideGame.game}
            {config === null || !g ? "" : `: ${g.describe(config)}`}
            {proposedBy ? (
              <> ({proposedBy === n.you ? "your" : <>{nm(proposedBy)}’s</>} idea)</>
            ) : null}
          </>
        );
      }
      return <>{nm(e.by)} changed the game’s settings</>;
    case "bomb-pot-called":
      return <>💣 {nm(e.by)} called a bomb pot</>;
    case "lineup-add": {
      const bomb = e.entry.play.kind === "bomb-pot" ? "💣 " : "";
      return e.by === null ? (
        <>
          {bomb}
          {capital(e.text)} is due: it joins the lineup
        </>
      ) : (
        <>
          {bomb}
          {nm(e.by)} lined up {e.text}
          {e.proposedBy ? (
            <>, {e.proposedBy === n.you ? "your" : <>{nm(e.proposedBy)}’s</>} idea</>
          ) : null}
        </>
      );
    }
    case "lineup-propose":
      return (
        <>
          {nm(e.player)} asked for {e.text}
        </>
      );
    case "lineup-propose-end":
      return e.by === e.player ? (
        <>
          {nm(e.player)} took back the ask for {e.text}
        </>
      ) : (
        <>
          {nm(e.by)} said no to {e.text}
        </>
      );
    case "host":
      return (
        <>
          {nm(e.by)} made {nm(e.to, false)} the host
        </>
      );
    case "round-ask": {
      const amount = (e.config as { amount?: number } | null)?.amount;
      return (
        <>
          {nm(e.by)} asked the table for a {SIDE_GAMES[e.game]?.name ?? e.game} round
          {amount ? `, ${tableAmount(amount)} a button` : ""}
        </>
      );
    }
    case "round-answer":
      return (
        <>
          {nm(e.player)} said {e.yes ? "yes" : "no"} to {SIDE_GAMES[e.game]?.name ?? e.game}
        </>
      );
    case "round-vote":
      return <>{roundResult(e)}</>;
    case "lineup-move":
      return <>{nm(e.by)} changed the lineup’s order</>;
    case "lineup-remove":
      return e.text ? (
        <>
          {nm(e.by)} took {e.text} out of the lineup
        </>
      ) : (
        <>{nm(e.by)} took one out of the lineup</>
      );
    case "lineup-skip":
      return <>Too few in for hand {e.hand}: it’s skipped</>;
    case "main-game":
      return e.by === null ? (
        <>The main game is now {choiceText(e.game)}</>
      ) : (
        <>
          {nm(e.by)} made {choiceText(e.game)} the main game
          {e.bombAnte ? ` · bomb pots ${tableAmount(e.bombAnte)} ante` : ""}
        </>
      );
    case "sit-out-ask":
      return e.next.stake !== undefined ? (
        <>¡Destino! {tableAmount(e.next.stake)} each, winner takes all: who’s in?</>
      ) : (
        <>
          Next hand: {e.text}. {e.orbit ? "Sit this orbit out?" : "Sit this one out?"}
        </>
      );
    case "sit-this-out": {
      const stake = ctx.offers?.[e.hand];
      if (stake !== undefined)
        return e.out ? (
          <>
            {nm(e.player)} {is(e.player, "passes", "pass")}
          </>
        ) : (
          <>
            {nm(e.player)} {is(e.player, "is", "are")} in · {tableAmount(stake)}
          </>
        );
      return e.out ? (
        <>
          {nm(e.player)} {is(e.player, "sits", "sit")} hand {e.hand} out
        </>
      ) : (
        <>
          {nm(e.player)} {is(e.player, "is", "are")} in for hand {e.hand}
        </>
      );
    }
    case "deal-limit": {
      // "Tyler sits this hand out: stud deals seven".
      const game = (GAME_TYPES[e.game]?.short ?? e.game).toLowerCase();
      const one = e.players.length === 1;
      return (
        <>
          {e.players.map((p, i) => (
            <span key={p}>
              {i === 0 ? "" : i === e.players.length - 1 ? " and " : ", "}
              {nm(p, i === 0)}
            </span>
          ))}{" "}
          {one ? is(e.players[0] as string, "sits", "sit") : "sit"} this hand out: {game} deals{" "}
          {countWord(e.most)}
        </>
      );
    }
    case "timeout": {
      const did = TIMED_OUT[e.action];
      return (
        <>
          {nm(e.player)} ran out of time: {did ? (e.player === n.you ? did[1] : did[0]) : e.action}
        </>
      );
    }
    case "start":
      return <>{nm(e.by)} started the game</>;
    case "pause":
      return <>{nm(e.by)} paused the game</>;
    case "resume":
      return <>{nm(e.by)} resumed the game</>;
    case "ending":
      return <>{nm(e.by)} is ending the game after this hand</>;
    case "idle-end":
      return <>No hand for {e.minutes} minutes, so the game is ending</>;
    case "level":
      return (
        <>
          Blinds up: level {e.level}, {tableAmount(e.smallBlind)}/{tableAmount(e.bigBlind)}
        </>
      );
    case "finish":
      return (
        <>
          {nm(e.player)}{" "}
          {e.place === 1
            ? is(e.player, "wins the sit & go", "win the sit & go")
            : `${is(e.player, "is", "are")} out in ${ordinal(e.place)}`}
          {e.prize ? ` · ${dollars(e.prize)}` : ""}
        </>
      );
    case "called-off":
      return <>Called off: every entry goes back</>;
    case "game-end":
      return <>The game is over</>;
    default:
      return null;
  }
}

function ItemView({ item, n, game, runs }: { item: Item; n: Names; game: string; runs: 1 | 2 }) {
  if (item.kind === "mine") return <Mine event={item.event} down={item.down} />;
  return <Action entry={item.entry} n={n} game={game} runs={runs} complete={item.complete} />;
}

function GroupView({
  g,
  n,
  ctx,
  live,
  youToAct,
  onWatch,
}: {
  g: Group;
  n: Names;
  ctx: LogContext;
  live: number | null;
  youToAct: boolean;
  onWatch?: (hand: number) => void;
}) {
  if (g.kind === "between") {
    return (
      <>
        <h3>Between hands</h3>
        {g.events.map((entry) => (
          <div className="ev" key={entry.seq}>
            {eventText(entry.event, n, ctx)}
          </div>
        ))}
      </>
    );
  }
  const now = live === g.hand;
  const small = [
    gameShort(g.game),
    g.modifiers.includes("bomb-pot") ? (g.boards > 1 ? "Bomb pot · double board" : "Bomb pot") : "",
    now ? "now" : "",
  ].filter(Boolean);
  return (
    <>
      <h3>
        Hand <span className="fig">{g.hand}</span> <small>{small.join(" · ")}</small>
        {onWatch && !now ? (
          <button type="button" className="btn sm watch" onClick={() => onWatch(g.hand)}>
            ▶ Watch
          </button>
        ) : null}
      </h3>
      {g.rows.map((r, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a hand's rows only ever grow at the end.
        <div className="log-street" key={i}>
          <span>{r.label}</span>
          <div>
            {r.items.map((item, j) => (
              <ItemView
                key={item.kind === "event" ? item.entry.seq : `mine-${j}`}
                item={item}
                n={n}
                game={g.game}
                runs={g.runs}
              />
            ))}
            {now && youToAct && i === g.rows.length - 1 ? (
              <span className="a now">you to act</span>
            ) : null}
          </div>
        </div>
      ))}
      {g.events.map((entry) => (
        <div className="ev" key={entry.seq}>
          {eventText(entry.event, n, ctx)}
        </div>
      ))}
    </>
  );
}

export function LogBody({
  log,
  currentOnly = false,
  page,
  mine,
  names,
  liveHand,
  youToAct,
  onWatch,
}: {
  log: LogEntry[];
  currentOnly?: boolean;
  page?: { start: number; end: number | undefined };
  mine: Record<number, PrivateEvent[]>;
  names: Names;
  /** The hand in play, if any: its heading says "now". */
  liveHand: number | null;
  /** It's your turn in the hand in play: "you to act" ends its last row. */
  youToAct: boolean;
  /** Watch a finished hand played back on the table (the hand replayer). */
  onWatch?: (hand: number) => void;
}) {
  const start = currentOnly ? log.findLastIndex((e) => e.event.type === "hand-start") : 0;
  if (start < 0) return <p className="lead">Waiting for the first deal.</p>;
  const groups = currentOnly
    ? logView(log.slice(start), names.you, {}).filter((g) => g.kind === "hand")
    : page
      ? logView(log.slice(page.start, page.end), names.you, mine).sort(
          (a, b) => Number(b.kind === "hand") - Number(a.kind === "hand"),
        )
      : logView(log, names.you, mine);
  const ctx: LogContext = { offers: destinoOffers(log) };
  return (
    <>
      {page && !groups.length && <p className="lead">Waiting for the first deal.</p>}
      {!page && !currentOnly && (
        <p className="lead">
          The whole game, newest first. Your own cards show; nobody else’s unless shown.
        </p>
      )}
      {groups.map((g, i) => (
        <GroupView
          key={g.kind === "hand" ? `h${g.hand}` : `b${groups.length - i}`}
          g={g}
          n={names}
          ctx={ctx}
          live={liveHand}
          youToAct={youToAct}
          onWatch={onWatch}
        />
      ))}
    </>
  );
}
