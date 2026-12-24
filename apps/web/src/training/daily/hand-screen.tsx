/** One hand, full screen: how far along you are and what you have, who's there, the table, and what happened. */
import type { Action } from "@home-game/dealer";
import { PLAYERS } from "@home-game/training/players";
import type { Holds, StackPlayed } from "@home-game/training/stack";
import { type ReactNode, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMe } from "../../me";
import { Count } from "../../table/count";
import { Icon } from "../icons";
import { money } from "../kit/spot";
import { PlayerSheet } from "../player-sheet";
import { Cards, Inline } from "../text";
import { TypeBadge, TypeSprite } from "../type-badge";
import { toneOf, upDown } from "./data";
import { LiveTable } from "./live-table";

export interface AfterHand {
  /** What they turned out to have. */
  holds: Holds;
  /** A line under it: what comes next, or what a stake is. */
  note?: ReactNode;
  action: ReactNode;
}

export function HandScreen({
  title,
  at,
  of,
  exit,
  stack,
  played,
  from,
  before,
  error,
  tries,
  onAct,
  after,
}: {
  title: string;
  /** Hands along: the ticks at the top. Left out when there's just the one. */
  at?: number;
  of?: number;
  exit: string;
  /** What you have now, once the hand is over. */
  stack: number;
  played: StackPlayed;
  from?: number;
  /** Said before the hand's first move: a stake, new blinds. */
  before?: ReactNode;
  error?: string | null;
  /** Goes up when a move didn't get there, so it can be made again. */
  tries?: number;
  onAct: (action: Action) => void;
  after: AfterHand | null;
}) {
  const { me } = useMe();
  const [settled, setSettled] = useState(false);
  const shown = after !== null && settled;
  return (
    <div className="tr tr-play sb-play" data-suits={me?.settings?.fourColour ? "four" : "two"}>
      <TypeSprite />
      <header className="tr-top">
        <Link className="tr-ib" to={exit} aria-label="Leave. You can carry on later">
          <Icon name="close" />
        </Link>
        <div className="mid">
          <b>{title}</b>
          {of !== undefined && at !== undefined && (
            <div className="tr-steps" aria-hidden="true">
              {Array.from({ length: of }, (_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: dashes, always the same ones.
                <i key={i} data-on={i < at || undefined} data-now={i === at || undefined} />
              ))}
            </div>
          )}
        </div>
        <p className="sb-stack">
          <small>Your stack</small>
          <b className="fig" data-tone={shown ? toneOf(played.over?.net ?? 0) : undefined}>
            <Count
              id="sb-stack"
              value={Math.round((shown ? stack : (played.spot.stack ?? 0)) * 100)}
              format={(cents) => money(cents / 100)}
            />
          </b>
        </p>
      </header>
      <Company played={played} />
      <LiveTable
        played={played}
        from={from}
        error={error}
        tries={tries}
        onAct={onAct}
        onSettled={() => setSettled(true)}
        holds={shown ? after.holds : null}
      >
        {shown && after && played.over ? (
          <section className="sb-over" aria-live="polite">
            <div className="sum">
              <h2 className="fig" data-tone={toneOf(played.over.net)}>
                {upDown(played.over.net)}
              </h2>
              <p>
                {played.over.text}
                {Object.entries(after.holds).map(([seat, cards]) => (
                  <span key={seat}>
                    {seat} had <Cards cards={(cards ?? "").split(" ")} />
                  </span>
                ))}
              </p>
            </div>
            {after.note && <p className="note">{after.note}</p>}
            {after.action}
          </section>
        ) : (
          <p className="sb-wait" data-said={!!(error ?? before) || undefined}>
            {error ?? before ?? <Picture played={played} />}
          </p>
        )}
      </LiveTable>
    </div>
  );
}

/** While it's dealt: the person you've got a note on, in a line. */
function Picture({ played }: { played: StackPlayed }) {
  const people = Object.values(played.players).filter((p) => !p.hero && p.type !== "unknown");
  const who = people.find((p) => p.notes) ?? people[0];
  return who ? <Inline text={PLAYERS[who.type].picture} plain /> : null;
}

/** Who you're up against, and the one thing you've noticed. A tap says more. */
function Company({ played }: { played: StackPlayed }) {
  const [who, setWho] = useState<string | null>(null);
  const [small, big] = played.spot.blinds ?? [1, 2];
  const there = useMemo(
    () =>
      Object.entries(played.players)
        .filter(([, p]) => !p.hero && (p.type !== "unknown" || p.notes))
        .sort(([, a], [, b]) => Number(!!b.notes) - Number(!!a.notes)),
    [played.players],
  );
  const note = there.find(([, p]) => p.notes)?.[1];
  return (
    <div className="sb-company">
      <div className="who">
        {there.map(([id, p]) => (
          <button type="button" key={id} onClick={() => setWho(id)}>
            <TypeBadge type={p.type} size="s" />
            <b>
              {p.type === "unknown"
                ? `${p.position}, someone new`
                : `${p.position} ${PLAYERS[p.type].name}`}
            </b>
          </button>
        ))}
        <span className="fig">
          {money(small)}/{money(big)}
        </span>
      </div>
      {note?.notes && (
        <p>
          <Inline text={note.notes} plain />
        </p>
      )}
      {who && <PlayerSheet played={played} id={who} onClose={() => setWho(null)} />}
    </div>
  );
}
