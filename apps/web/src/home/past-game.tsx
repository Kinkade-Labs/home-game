/**
 * A past game over the page (1G's sheet): the hands down the side, "Results and stats" (who won,
 * the results table, the settle-up with my payment actions) or one hand's replay.
 */
import {
  handsOf,
  type LoggedHand,
  rates,
  stackHistory,
  type TableSettings,
} from "@home-game/dealer";
import type { PastGame, PastGameDetail } from "@home-game/protocol";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Av } from "../avatars";
import { dollars, playFor, shortDate, tone } from "../money";
import { StackChart } from "../table/game-stats";
import { ReplayModal } from "../table/replay-modal";
import { AdminDelete } from "./admin-delete";
import { useLoad } from "./data";
import {
  avatarOf,
  duration,
  firstName,
  gameLine,
  gameTitle,
  ordinal,
  type People,
  peopleOf,
  plural,
  tankText,
} from "./format";
import { HandReplay } from "./hand-replay";
import { actionsFor, PaymentActions } from "./payments";
import { buildReplay, handLine } from "./replay";
import { Icon, Signed } from "./ui";

type Detail = PastGameDetail | { id: string; name: string; settings: TableSettings; live: true };

export function PastGameSheet({
  id,
  hand,
  me,
  admin,
  summary,
  people: homePeople,
  onClose,
  onChange,
}: {
  id: string;
  /** The hand on show, or null for the results. */
  hand: number | null;
  me: string;
  /** Home's line for this game, to draw the head while the rest loads. */
  admin: boolean;
  summary: PastGame | undefined;
  people: People;
  onClose: () => void;
  onChange: () => void;
}) {
  const navigate = useNavigate();
  // A hand played back on the table, over this sheet (the hand replayer).
  const [watching, setWatching] = useState<number | null>(null);
  const closeWatching = useCallback(() => setWatching(null), []);
  const { data, error, reload } = useLoad<Detail>(`/api/games/${encodeURIComponent(id)}`);
  const detail = data && !("live" in data) ? data : null;
  const game: PastGame | undefined = detail ?? summary;
  // Its hands were played for dollars, or a sit and go's chips.
  playFor(game?.settings.tournament ? "chips" : "dollars");
  const people = useMemo(
    () => peopleOf(Object.values(homePeople), detail?.people),
    [homePeople, detail],
  );
  const hands = useMemo(
    () => (detail ? handsOf(detail.log.map((e) => e.event)).reverse() : []),
    [detail],
  );
  const name = (u: string) => firstName(people, u);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Escape over a replay closes the replay only.
      if (e.key === "Escape" && watching === null) onClose();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose, watching]);

  // Keep the chosen hand in view in the list (sideways on a phone).
  const nav = useRef<HTMLElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  // A new hand (or the results) starts at the top.
  // biome-ignore lint/correctness/useExhaustiveDependencies: on a change of hand.
  useEffect(() => {
    pane.current?.scrollTo(0, 0);
  }, [hand]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll when the chosen hand changes.
  useEffect(() => {
    const list = nav.current;
    const on = list?.querySelector<HTMLElement>("[aria-current=true]");
    if (!list || !on) return;
    if (list.scrollWidth > list.clientWidth) list.scrollLeft = on.offsetLeft - 16;
    else if (
      on.offsetTop < list.scrollTop ||
      on.offsetTop + on.offsetHeight > list.scrollTop + list.clientHeight
    )
      list.scrollTop = on.offsetTop - list.clientHeight / 2;
  }, [hand, hands.length]);

  const go = (h: number | null) =>
    navigate(h === null ? `/past/${id}` : `/past/${id}/hand/${h}`, { replace: true });
  const changed = () => {
    reload();
    onChange();
  };

  const meta = game
    ? [
        shortDate(game.endedAt ?? game.createdAt),
        gameLine(game.settings),
        plural(game.players, "player"),
        plural(game.hands, "hand"),
        game.endedAt ? duration(game.endedAt - game.createdAt) : null,
        `hosted by ${name(game.host)}`,
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

  const tableGame = game?.settings.game.mode === "fixed" ? game.settings.game.gameType : null;
  const shown = hand === null ? null : (hands.find((h) => h.number === hand) ?? null);

  return (
    <>
      {/* Escape closes too (the keydown listener above); a click on the dimmed page is a shortcut. */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: see above. */}
      <div
        className="scrim"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        role="presentation"
      >
        <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-title">
          <header className="sh-head">
            <div className="t">
              <h2 id="sh-title">
                {game
                  ? gameTitle(game.name, game.settings)
                  : data && "live" in data
                    ? gameTitle(data.name, data.settings)
                    : "A past game"}
              </h2>
              <p id="sh-meta">{meta}</p>
            </div>
            <button type="button" className="btn" aria-label="Close" onClick={onClose}>
              <Icon name="close" />
              <span className="lbl">Close</span>
            </button>
          </header>
          <div className="sh-body">
            <nav className="hands" aria-label="Results and hands" ref={nav}>
              <button
                type="button"
                className="hand-btn"
                aria-current={hand === null}
                onClick={() => go(null)}
              >
                <span className="hw">Results and stats</span>
              </button>
              {hands.length > 0 && <div className="hl">Hands</div>}
              {hands.map((h) => (
                <HandButton
                  key={h.number}
                  hand={h}
                  current={h.number === hand}
                  name={name}
                  go={go}
                  tableGame={tableGame}
                />
              ))}
            </nav>
            <div className="pane" ref={pane}>
              {data && "live" in data ? (
                <div className="nodata">
                  <h3>{gameTitle(data.name, data.settings)} is still going</h3>
                  <p>Its results and hands show here once the host ends it.</p>
                  <button
                    type="button"
                    className="btn primary"
                    onClick={() => navigate(`/g/${id}`)}
                  >
                    Go to the table
                  </button>
                </div>
              ) : !detail ? (
                error ? (
                  <div className="nodata">
                    <h3>That didn't load</h3>
                    <p>{error}</p>
                  </div>
                ) : (
                  <p className="loading">Loading the game…</p>
                )
              ) : hand === null ? (
                <>
                  <Results detail={detail} me={me} people={people} onChange={changed} />
                  {admin && (
                    <div className="p-admin">
                      <AdminDelete
                        kind="games"
                        id={detail.id}
                        name={detail.name}
                        onDeleted={() => {
                          onChange();
                          onClose();
                        }}
                      />
                    </div>
                  )}
                </>
              ) : shown ? (
                <HandReplay
                  key={shown.number}
                  replay={buildReplay(shown, me, name, detail.myCards[shown.number])}
                  shareUrl={`${location.origin}/past/${id}/hand/${shown.number}`}
                  onWatch={() => setWatching(shown.number)}
                />
              ) : (
                <div className="missing">
                  <h3>Hand {hand}</h3>
                  <p>This game has no hand {hand}.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {watching !== null && <ReplayModal gameId={id} hand={watching} onClose={closeWatching} />}
    </>
  );
}

function HandButton({
  hand,
  current,
  name,
  go,
  tableGame,
}: {
  hand: LoggedHand;
  current: boolean;
  name: (u: string) => string;
  go: (h: number) => void;
  tableGame: string | null;
}) {
  const line = handLine(hand, name, tableGame);
  return (
    <button
      type="button"
      className="hand-btn"
      aria-current={current}
      onClick={() => go(hand.number)}
    >
      <span className="hn">{hand.number}</span>
      <span className="hw">
        {line.label && `${line.label} · `}
        {line.who ? (
          <>
            <b>{line.who}</b> {line.text}
          </>
        ) : (
          line.text
        )}
      </span>
    </button>
  );
}

function Results({
  detail,
  me,
  people,
  onChange,
}: {
  detail: PastGameDetail;
  me: string;
  people: People;
  onChange: () => void;
}) {
  const top = detail.results[0];
  const sitAndGo = !!detail.settings.tournament;
  const places = new Map(
    detail.log.flatMap(({ event: e }) =>
      e.type === "finish" ? [[e.player, e.place] as const] : [],
    ),
  );
  const results = sitAndGo
    ? [...detail.results].sort(
        (a, b) => (places.get(a.username) ?? 99) - (places.get(b.username) ?? 99),
      )
    : detail.results;
  const name = (u: string) => firstName(people, u);
  const mine = stackHistory(
    detail.log.map((e) => e.event),
    me,
  );
  return (
    <div className="results">
      <div className="verdict">
        {top && top.net > 0 ? (
          <>
            <Av name={avatarOf(people, top.username)} size="m" />
            <p>
              {name(top.username)} {sitAndGo ? "won the sit & go" : "took the night"},{" "}
              <span className="up">
                <Signed cents={top.net} />
              </span>
            </p>
          </>
        ) : (
          <p>{sitAndGo ? "Called off: every entry went back" : "Nobody came out ahead"}</p>
        )}
      </div>
      <table className="res">
        <thead>
          <tr>
            <th>Player</th>
            <th className="hide-s">In</th>
            <th className="hide-s">Out</th>
            <th>Net</th>
            <th className="hide-s">VPIP</th>
            <th className="hide-s">PFR</th>
            <th className="hide-s">Aggression</th>
            <th className="hide-s">Total bet</th>
            <th className="hide-s">Tank time</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r) => {
            const rate = rates(r.stats);
            const agg = rate.aggression === null ? "—" : rate.aggression.toFixed(1);
            const vpip = r.stats.choiceHands ? `${rate.vpip}%` : "—";
            const pfr = r.stats.choiceHands ? `${rate.pfr}%` : "—";
            const tank = tankText(r.stats);
            const place = places.get(r.username);
            // A sit and go's bets were chips, not money.
            const bet = sitAndGo ? "—" : dollars(r.stats.totalBet);
            return (
              <tr key={r.username}>
                <td>
                  <span className="pl">
                    <Av name={avatarOf(people, r.username)} />
                    <span>
                      <b>
                        {place ? `${ordinal(place)} · ` : ""}
                        {name(r.username)}
                      </b>
                      <span className="sub">
                        In {dollars(r.boughtIn)} · out {dollars(r.cashedOut)} · VPIP {vpip} · PFR{" "}
                        {pfr} · aggression {agg} · total bet {bet} · tank {tank.total},{" "}
                        {tank.average} a decision
                      </span>
                    </span>
                  </span>
                </td>
                <td className="hide-s">{dollars(r.boughtIn)}</td>
                <td className="hide-s">{dollars(r.cashedOut)}</td>
                <td>
                  <span className={`net ${tone(r.net)}`}>
                    <Signed cents={r.net} />
                  </span>
                </td>
                <td className="hide-s">{vpip}</td>
                <td className="hide-s">{pfr}</td>
                <td className="hide-s">{agg}</td>
                <td className="hide-s">{bet}</td>
                <td className="hide-s">
                  {tank.total}
                  <small className="tank-avg">{tank.average} a decision</small>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="key-legend">
        All worked out from the hand log. <b>VPIP</b>: how often they put money in preflop by
        choice. <b>PFR</b>: how often they raised preflop. <b>Aggression</b>: bets and raises per
        call. <b>Total bet</b>: everything they put in the middle. <b>Tank time</b>: how long they
        took to act, in all and per decision.
      </p>

      {mine.length > 1 && (
        <section className="settle my-stack">
          <h3>Your stack</h3>
          <p className="none">At the start of every hand you were dealt. Only you see this.</p>
          <StackChart points={mine} />
        </section>
      )}

      <section className="settle">
        <h3>Settle-up</h3>
        {detail.settleUp.length === 0 && (
          <p className="none">Everyone finished even: nothing to settle.</p>
        )}
        {detail.settleUp.map((p) => {
          const paid = p.paidAt !== null || p.receivedAt !== null;
          const mine = actionsFor(p, me).length > 0;
          return (
            <div key={p.id}>
              <div className={mine ? "pay has-acts" : "pay"}>
                <Av name={avatarOf(people, p.from)} size="s" />
                <span className="what">
                  <b>{p.from === me ? "You" : name(p.from)}</b> {p.from === me ? "pay" : "pays"}{" "}
                  <b>{p.to === me ? "you" : name(p.to)}</b>
                </span>
                <span className="amt num">{dollars(p.amount)}</span>
                {paid ? (
                  <span className="st">
                    <Icon name="check" />
                    <span className="lbl">Paid</span>
                  </span>
                ) : (
                  <span className="st open">
                    <span className="dot" />
                    <span className="lbl">
                      {p.disputedAt ? (
                        "Didn't arrive"
                      ) : (
                        <>
                          <span className="long">Not marked paid</span>
                          <span className="short">Not paid</span>
                        </>
                      )}
                    </span>
                  </span>
                )}
              </div>
              {mine && (
                <div className="pay-acts">
                  <PaymentActions payment={p} me={me} people={people} onChange={onChange} small />
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
