/**
 * The game log sheet's body, written as 2G writes it: "Chris posts $1 · Marcus raises to $7 · Dev
 * calls", boards and shown hands as small cards, "🐀 Marcus threw a rat at Dev", "Dev rebought $200,
 * approved by Hunter". Your own cards ("You: A♥ K♥") come from your private record only.
 */
import type { LogEvent, PrivateEvent } from "@home-game/dealer";
import { GAME_TYPES, SIDE_GAMES } from "@home-game/dealer";
import type { LogEntry, PublicPlayer } from "@home-game/protocol";
import type { ReactNode } from "react";
import { dollars } from "../money";
import { CardsXs } from "./cards";
import { type Group, type Item, logView } from "./log";
import { REACTION_EMOJI, REACTION_THREW } from "./reactions";

export interface Names {
  you: string | null;
  players: Record<string, PublicPlayer>;
}

export function firstName(players: Record<string, PublicPlayer>, id: string): string {
  return players[id]?.name.split(" ")[0] || id;
}

function gameShort(id: string): string {
  return GAME_TYPES[id]?.short ?? id.toUpperCase();
}

/** One action in a street's row: `<span class="a">`. */
function Action({ entry, n }: { entry: LogEntry; n: Names }) {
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
          ? `${verb("antes", "ante")} ${dollars(e.amount)}${allIn}`
          : `${verb("posts", "post")} ${dollars(e.amount)}${allIn}`;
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
      body = `${verb("bets", "bet")} ${dollars(e.to)}${allIn}`;
      break;
    case "raise":
      body = `${verb("raises to", "raise to")} ${dollars(e.to)}${allIn}`;
      break;
    case "draw":
      body =
        e.count === 0 ? verb("stands pat", "stand pat") : `${verb("draws", "draw")} ${e.count}`;
      break;
    case "face-up":
      body = (
        <>
          {verb("is dealt", "are dealt")} <CardsXs cards={[e.card]} /> face up
        </>
      );
      break;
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
        </>
      );
      break;
    case "return":
      body = `${verb("takes", "take")} back ${dollars(e.amount)}`;
      break;
    case "show":
      body = (
        <>
          {verb("shows", "show")} <CardsXs cards={e.cards} />
          {e.hands.length ? `, ${[...new Set(e.hands.map((h) => h.name))].join(" / ")}` : ""}
        </>
      );
      break;
    case "muck":
      cls = "a fold";
      body = verb("mucks", "muck");
      break;
    case "award": {
      const extra = [
        e.way === "lo" ? "low" : "",
        e.pot > 0 ? `side pot ${e.pot}` : "",
        e.board > 0 ? `board ${e.board + 1}` : "",
      ].filter(Boolean);
      body = `${verb("wins", "win")} ${dollars(e.amount)}${extra.length ? ` (${extra.join(", ")})` : ""}`;
      break;
    }
    case "timeout":
      cls = "a fold";
      body = "ran out of time";
      break;
    case "board":
      return (
        <span className="a">
          {e.board > 0 ? <span className="muted">board {e.board + 1} </span> : null}
          <CardsXs cards={e.cards} />
        </span>
      );
    case "reshuffle":
      return <span className="a muted">the discards are shuffled in</span>;
    default:
      return null;
  }
  return (
    <span className={you ? `${cls} you` : cls}>
      {name !== null ? <b>{name}</b> : null} {body}
    </span>
  );
}

/** Your own cards in a street's row: "You: A♥ K♥", or "You drew …". */
function Mine({ event }: { event: PrivateEvent }) {
  if (event.type === "hole") {
    return (
      <span className="a you">
        <b>You:</b> <CardsXs cards={event.cards} />
      </span>
    );
  }
  return (
    <span className="a you">
      <b>You</b> drew <CardsXs cards={event.received} />
    </span>
  );
}

/** A line for anything outside a hand's actions: `<div class="ev">`. */
export function eventText(e: LogEvent, n: Names): ReactNode {
  const nm = (id: string, start = true) =>
    id === n.you ? <b>{start ? "You" : "you"}</b> : <b>{firstName(n.players, id)}</b>;
  const is = (id: string, theirs: string, yours: string) => (id === n.you ? yours : theirs);
  switch (e.type) {
    case "game-open":
      return <>{nm(e.host)} opened the game</>;
    case "sit":
      return (
        <>
          {nm(e.player)} sat down with {dollars(e.buyIn)}
        </>
      );
    case "stand":
      return (
        <>
          {nm(e.player)} stood up with {dollars(e.stack)}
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
          {nm(e.player)} asked to rebuy {dollars(e.amount)}
        </>
      );
    case "rebuy":
      return e.approvedBy === e.player ? (
        <>
          {nm(e.player)} rebought {dollars(e.amount)}
        </>
      ) : (
        <>
          {nm(e.player)} rebought {dollars(e.amount)}, approved by {nm(e.approvedBy, false)}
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
      const amount = won > 0 && !e.text.includes("$") ? `, ${dollars(won)}` : "";
      return (
        <>
          {icon}
          {e.player ? <>{nm(e.player)} </> : null}
          {e.text}
          {amount}
        </>
      );
    }
    case "reaction":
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
          {nm(e.player)} didn’t pick: {gameShort(e.game)} carries on
        </>
      ) : (
        <>
          {nm(e.player)} picked {gameShort(e.game)} for the orbit
        </>
      );
    case "settings":
      return <>{nm(e.by)} changed the game’s settings</>;
    case "bomb-pot-called":
      return <>💣 {nm(e.by)} called a bomb pot</>;
    case "timeout":
      return (
        <>
          {nm(e.player)} ran out of time: {e.action === "stand pat" ? "stands pat" : e.action}
        </>
      );
    case "ending":
      return <>{nm(e.by)} is ending the game after this hand</>;
    case "game-end":
      return <>The game is over</>;
    default:
      return null;
  }
}

function ItemView({ item, n }: { item: Item; n: Names }) {
  if (item.kind === "mine") return <Mine event={item.event} />;
  return <Action entry={item.entry} n={n} />;
}

function GroupView({
  g,
  n,
  live,
  youToAct,
}: {
  g: Group;
  n: Names;
  live: number | null;
  youToAct: boolean;
}) {
  if (g.kind === "between") {
    return (
      <>
        <h3>Between hands</h3>
        {g.events.map((entry) => (
          <div className="ev" key={entry.seq}>
            {eventText(entry.event, n)}
          </div>
        ))}
      </>
    );
  }
  const now = live === g.hand;
  const small = [
    gameShort(g.game),
    g.modifiers.includes("bomb-pot") ? "bomb pot" : "",
    now ? "now" : "",
  ].filter(Boolean);
  return (
    <>
      <h3>
        Hand <span className="fig">{g.hand}</span> <small>{small.join(" · ")}</small>
      </h3>
      {g.rows.map((r, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a hand's rows only ever grow at the end.
        <div className="street" key={i}>
          <span>{r.label}</span>
          <div>
            {r.items.map((item, j) => (
              <ItemView
                key={item.kind === "event" ? item.entry.seq : `mine-${j}`}
                item={item}
                n={n}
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
          {eventText(entry.event, n)}
        </div>
      ))}
    </>
  );
}

export function LogBody({
  log,
  mine,
  names,
  liveHand,
  youToAct,
}: {
  log: LogEntry[];
  mine: Record<number, PrivateEvent[]>;
  names: Names;
  /** The hand in play, if any: its heading says "now". */
  liveHand: number | null;
  /** It's your turn in the hand in play: "you to act" ends its last row. */
  youToAct: boolean;
}) {
  const groups = logView(log, names.you, mine);
  return (
    <>
      <p className="lead">
        The whole game, newest first. Your own cards show; nobody else’s unless shown.
      </p>
      {groups.map((g, i) => (
        <GroupView
          key={g.kind === "hand" ? `h${g.hand}` : `b${groups.length - i}`}
          g={g}
          n={names}
          live={liveHand}
          youToAct={youToAct}
        />
      ))}
    </>
  );
}
