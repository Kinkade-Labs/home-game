/**
 * A side game paying out, over the middle of the table for a couple of seconds: who won which game
 * and how much, then everyone who paid and what they put in, while the chips fly (director.ts).
 * The same banner announces a nit round starting and a bounty that's one win away.
 */
import {
  type BountyConfig,
  type LogEvent,
  type NitConfig,
  SIDE_GAMES,
  type TableView,
  type Transfer,
} from "@home-game/dealer";
import type { PublicPlayer } from "@home-game/protocol";
import { Av } from "../avatars";
import { tableAmount } from "../money";
import { bountyAlert } from "./bounty";

/** Something about a side game to tell everyone: a round starting, or a bounty one win away. */
export interface Notice {
  icon: string;
  title: string;
  text: string;
}

export function NoticeBanner({ notice }: { notice: Notice }) {
  return (
    <div className="payout notice" role="status">
      <strong>
        {notice.icon} {notice.title}
      </strong>
      <span>{notice.text}</span>
    </div>
  );
}

/** What the entries that just happened are worth announcing for (`name`: how to say a player). */
export function noticeFor(
  events: LogEvent[],
  view: TableView,
  name: (id: string) => string,
): Notice | null {
  for (const e of events) {
    if (e.type === "side-game" && e.game === "nit" && e.kind === "start") {
      const { total } = countButtons(e.text);
      const config = (view.handSideGames ?? view.settings.sideGames).find((g) => g.id === "nit")
        ?.config as NitConfig | undefined;
      return {
        icon: "🪡",
        title: "Nit round started",
        text: `${total ? `${total} buttons` : "Buttons"}${config ? `, ${tableAmount(config.amount)} each` : ""}.`,
      };
    }
  }
  if (!events.some((e) => e.type === "hand-start")) return null;
  const alert = bountyAlert(view, name);
  if (!alert) return null;
  const config = (view.handSideGames ?? view.settings.sideGames).find((g) => g.id === "bounty")
    ?.config as BountyConfig | undefined;
  return {
    icon: "🎯",
    title: alert.on
      ? `On the bounty: ${alert.names}`
      : `${alert.count}-button alert: ${alert.names}`,
    text: alert.on
      ? `${alert.count} in a row. Every win takes ${tableAmount(config?.amount ?? 0)} from everyone`
      : `One more takes ${tableAmount(config?.amount ?? 0)} from everyone`,
  };
}

/** "Nit game on: 5 buttons, $2 each": how many. */
const countButtons = (text: string) => ({ total: Number(/(\d+) buttons/.exec(text)?.[1] ?? 0) });

export interface Payout {
  game: string;
  payments: Transfer[];
}

/** Said in a sentence; the rest go by their own names ("the 7-2", "the SB bounty"). */
const CALLED: Record<string, string> = { bounty: "bounty", nit: "nit round" };

const total = (payments: Transfer[]) => payments.reduce((sum, t) => sum + t.amount, 0);

export function PayoutBanner({
  payouts,
  players,
  name,
}: {
  /** Usually one; more when a hand settles two side games at once. */
  payouts: Payout[];
  players: Record<string, PublicPlayer>;
  name: (id: string) => string;
}) {
  return (
    <div className="payout" role="status">
      {payouts.map(({ game, payments }) => {
        const g = SIDE_GAMES[game];
        const title = CALLED[game] ?? g?.name ?? game;
        const icon = g && g.icon !== g.name ? `${g.icon} ` : "";
        const winners = [...new Set(payments.flatMap((t) => (t.to ? [t.to] : [])))];
        const payers = [...new Set(payments.flatMap((t) => (t.from ? [t.from] : [])))];
        return (
          <section key={game}>
            {winners.map((w) => (
              <strong key={w}>
                {icon}
                {name(w)} won the {title}{" "}
                <b className="fig">+{tableAmount(total(payments.filter((t) => t.to === w)))}</b>
              </strong>
            ))}
            {payers.length ? (
              <ul>
                {payers.map((p, i) => (
                  <li key={p} style={{ animationDelay: `${120 + i * 70}ms` }}>
                    <Av name={players[p]?.avatar ?? "shark"} />
                    {name(p)}{" "}
                    <b className="fig">
                      −{tableAmount(total(payments.filter((t) => t.from === p)))}
                    </b>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
