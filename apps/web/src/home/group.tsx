/**
 * The group: a table of how everyone plays, all time or this month. Tap a heading to sort by it, or
 * a player for the rest of their numbers (and an admin's tools). What someone's up or down overall
 * is theirs alone: the Worker sends only yours, and it sits above the table.
 */
import { rates } from "@home-game/dealer";
import type { GroupMember, Me } from "@home-game/protocol";
import { Fragment, useState } from "react";
import { post } from "../api";
import { Av } from "../avatars";
import { tone } from "../money";
import { AdminDelete } from "./admin-delete";
import { AdminMerge } from "./admin-merge";
import { plural, tankText } from "./format";
import { CopyButton, errorText, Icon, Msg, Signed } from "./ui";

type Period = "all" | "month";

export function numbersOf(m: GroupMember, period: Period) {
  const month = period === "month";
  const stats = month ? m.monthStats : m.stats;
  const r = rates(stats);
  const counted = stats.choiceHands > 0;
  const won = stats.hands ? Math.round((100 * stats.handsWon) / stats.hands) : null;
  const games = month ? m.monthGames : m.games;
  return {
    net: month ? m.monthNet : m.net,
    games,
    hands: stats.hands,
    vpip: counted ? `${r.vpip}%` : "—",
    pfr: counted ? `${r.pfr}%` : "—",
    aggression: r.aggression === null ? "—" : r.aggression.toFixed(1),
    won: won === null ? "—" : `${won}%`,
    tank: tankText(stats),
    /** What each column sorts by; null (nothing to go on) goes last either way. */
    by: {
      games,
      hands: stats.hands,
      vpip: counted ? r.vpip : null,
      pfr: counted ? r.pfr : null,
      aggression: r.aggression,
      won,
      tank: r.tankAverageMs,
    },
  };
}

type Numbers = ReturnType<typeof numbersOf>;
type Column = keyof Numbers["by"];
const COLUMNS: {
  id: Column;
  label: string;
  what: string;
  show: (n: Numbers) => string;
  /** Left for the opened row on a phone. */
  wide?: true;
}[] = [
  { id: "games", label: "Games", what: "Games played", show: (n) => count(n.games) },
  { id: "hands", label: "Hands", what: "Hands dealt", show: (n) => count(n.hands) },
  { id: "vpip", label: "VPIP", what: "Put money in preflop by choice", show: (n) => n.vpip },
  { id: "pfr", label: "PFR", what: "Raised preflop", show: (n) => n.pfr },
  {
    id: "aggression",
    label: "Aggr.",
    what: "Aggression: bets and raises per call",
    show: (n) => n.aggression,
    wide: true,
  },
  { id: "won", label: "Won", what: "Hands won", show: (n) => n.won, wide: true },
  { id: "tank", label: "Tank", what: "Average time per decision", show: (n) => n.tank.average },
];
const count = (n: number) => n.toLocaleString("en-US");

export function GroupView({
  group,
  error,
  me,
  onDeleted,
}: {
  /** An account was deleted or merged. */
  onDeleted: () => void;
  group: GroupMember[] | null;
  error: string | null;
  me: Me;
}) {
  const [sort, setSort] = useState<{ by: Column | "name"; down: boolean }>({
    by: "hands",
    down: true,
  });
  const [period, setPeriod] = useState<Period>("all");
  const [open, setOpen] = useState<string | null>(null);
  const name = (m: GroupMember) => m.displayName || m.username;
  const list = (group ?? [])
    .map((m) => ({ m, n: numbersOf(m, period) }))
    .sort((a, b) => {
      const way = sort.down ? -1 : 1;
      const named = name(a.m).localeCompare(name(b.m));
      if (sort.by === "name") return way * named;
      const [x, y] = [a.n.by[sort.by], b.n.by[sort.by]];
      if (x === null || y === null) return x === y ? named : x === null ? 1 : -1;
      return way * (x - y) || named;
    });
  const mine = list.find(({ m }) => m.username === me.username)?.n;

  // Names start from A, numbers from the most; the same heading again turns it round.
  const sortBy = (by: Column | "name") =>
    setSort((s) => (s.by === by ? { by, down: !s.down } : { by, down: by !== "name" }));
  const heading = (by: Column | "name", label: string, what?: string) => (
    <button type="button" title={what} onClick={() => sortBy(by)}>
      {label}
      <i aria-hidden="true">{sort.by === by ? (sort.down ? "↓" : "↑") : ""}</i>
    </button>
  );
  const sorted = (by: Column | "name") =>
    sort.by === by ? (sort.down ? "descending" : "ascending") : undefined;

  return (
    <>
      <div className="g-head">
        <div>
          <h2>The group</h2>
          <p>{group ? plural(group.length, "player") : "…"}</p>
        </div>
        <div className="g-tools">
          <div className="sort">
            <button type="button" aria-pressed={period === "all"} onClick={() => setPeriod("all")}>
              All time
            </button>
            <button
              type="button"
              aria-pressed={period === "month"}
              onClick={() => setPeriod("month")}
            >
              This month
            </button>
          </div>
        </div>
      </div>

      {error && !group && <Msg error={error} />}
      {!group && !error && <p className="loading">Loading the group…</p>}

      {mine?.net !== undefined && (
        <p className="g-mine">
          <span>
            Your net{period === "month" ? " this month" : ""}
            <small>Only you see this</small>
          </span>
          <b className={`num ${tone(mine.net)}`}>
            <Signed cents={mine.net} />
          </b>
        </p>
      )}

      {group && (
        <table className="g-table">
          <thead>
            <tr>
              <th aria-sort={sorted("name")}>{heading("name", "Player")}</th>
              {COLUMNS.map((c) => (
                <th key={c.id} className={c.wide && "wide"} aria-sort={sorted(c.id)}>
                  {heading(c.id, c.label, c.what)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map(({ m, n }) => {
              const you = m.username === me.username;
              const isOpen = open === m.username;
              const toggle = () => setOpen(isOpen ? null : m.username);
              return (
                <Fragment key={m.username}>
                  {/* The name is the button; the rest of the row is a shortcut to it. */}
                  <tr className={you ? "row-link you" : "row-link"} onClick={toggle}>
                    <td>
                      <button
                        type="button"
                        className="g-who"
                        aria-expanded={isOpen}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggle();
                        }}
                      >
                        <Av name={m.avatar} size="s" />
                        <span>{name(m)}</span>
                        {you && <em>you</em>}
                      </button>
                    </td>
                    {COLUMNS.map((c) => (
                      <td key={c.id} className={c.wide && "wide"}>
                        {c.show(n)}
                      </td>
                    ))}
                  </tr>
                  {isOpen && (
                    <tr className="g-more">
                      <td colSpan={COLUMNS.filter((c) => !c.wide).length + 1}>
                        <p>
                          {m.name}
                          {m.venmo && ` · Venmo ${m.venmo}`}
                        </p>
                        <p>
                          Won {n.won} of hands · aggression {n.aggression} · tank time{" "}
                          {n.tank.total} in all
                        </p>
                        {me.admin && (
                          <PlayerAdmin
                            username={m.username}
                            name={m.displayName}
                            onDeleted={you ? undefined : onDeleted}
                            merge={
                              <AdminMerge
                                keep={m}
                                others={group.filter(
                                  (o) => o.username !== m.username && o.username !== me.username,
                                )}
                                onMerged={onDeleted}
                              />
                            }
                          />
                        )}
                      </td>
                      {/* The columns a phone doesn't have: spanning them there would add them. */}
                      <td className="wide" colSpan={COLUMNS.filter((c) => c.wide).length} />
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      )}
      {group && (
        <p className="key-legend">
          <b>VPIP</b>: how often they put money in preflop by choice. <b>PFR</b>: how often they
          raised preflop. <b>Tank</b>: average time per decision.
        </p>
      )}

      {me.admin && (
        <p className="admin-line">
          <Icon name="lock" />
          Open a player to make a reset link, merge a duplicate or delete an unused account.
        </p>
      )}
    </>
  );
}

/** An admin makes a one-time password reset link for a player and passes it on themselves. */
function PlayerAdmin({
  username,
  name,
  onDeleted,
  merge,
}: {
  username: string;
  name: string;
  onDeleted: (() => void) | undefined;
  merge: React.ReactNode;
}) {
  const [link, setLink] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const make = async () => {
    setBusy(true);
    setError(null);
    try {
      const { path } = await post<{ path: string }>("/api/admin/reset-links", { username });
      setLink(`${location.origin}${path}`);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="p-admin">
      <p>
        Signs in as <b>{username}</b>
      </p>
      {link ? (
        <>
          <p>Send this to {name.split(/\s+/)[0]}. It works once, to set a new password.</p>
          <div className="reset-link">
            <code>{link}</code>
            <CopyButton text={link} label="Copy" className="btn sm copy" />
          </div>
        </>
      ) : (
        <>
          <button type="button" className="btn sm" disabled={busy} onClick={make}>
            Make a password reset link
          </button>
          <p>For when {name.split(/\s+/)[0]} forgets theirs. There's no email: you pass it on.</p>
        </>
      )}
      <Msg error={error} />
      {merge}
      {onDeleted && <AdminDelete kind="players" id={username} name={name} onDeleted={onDeleted} />}
    </div>
  );
}
