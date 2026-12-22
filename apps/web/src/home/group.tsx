/** The group: a card per player, sorted by net (the leaderboard), games or name; all time or this month. */
import { rates } from "@home-game/dealer";
import type { GroupMember, Me } from "@home-game/protocol";
import { useState } from "react";
import { post } from "../api";
import { Av } from "../avatars";
import { tone } from "../money";
import { AdminDelete } from "./admin-delete";
import { AdminMerge } from "./admin-merge";
import { plural, tankText } from "./format";
import { CopyButton, errorText, Icon, Msg, Signed } from "./ui";

type Sort = "net" | "games" | "name";
type Period = "all" | "month";

const SORT_WORDS: Record<Sort, string> = {
  net: "sorted by net, this is the leaderboard",
  games: "sorted by games played",
  name: "sorted by name",
};

export function numbersOf(m: GroupMember, period: Period) {
  const month = period === "month";
  const stats = month ? m.monthStats : m.stats;
  const r = rates(stats);
  const counted = stats.choiceHands > 0;
  return {
    net: month ? m.monthNet : m.net,
    games: month ? m.monthGames : m.games,
    hands: stats.hands,
    vpip: counted ? `${r.vpip}%` : "—",
    pfr: counted ? `${r.pfr}%` : "—",
    aggression: r.aggression === null ? "—" : r.aggression.toFixed(1),
    tank: tankText(stats),
  };
}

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
  const [sort, setSort] = useState<Sort>("net");
  const [period, setPeriod] = useState<Period>("all");
  const [open, setOpen] = useState<string | null>(null);
  const list = [...(group ?? [])]
    .map((m) => ({ m, n: numbersOf(m, period) }))
    .sort((a, b) =>
      sort === "name"
        ? a.m.displayName.localeCompare(b.m.displayName)
        : sort === "games"
          ? b.n.games - a.n.games || b.n.net - a.n.net
          : b.n.net - a.n.net || b.n.games - a.n.games,
    );

  return (
    <>
      <div className="g-head">
        <div>
          <h2>The group</h2>
          <p>
            {group ? plural(group.length, "player") : "…"} · {SORT_WORDS[sort]}
          </p>
        </div>
        <div className="g-tools">
          <span className="sort-label">Sort by</span>
          <div className="sort">
            {(["net", "games", "name"] as const).map((s) => (
              <button type="button" key={s} aria-pressed={sort === s} onClick={() => setSort(s)}>
                {s === "net" ? "Net" : s === "games" ? "Games" : "Name"}
              </button>
            ))}
          </div>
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

      <div className={me.admin ? "players admin" : "players"} data-sort={sort}>
        {list.map(({ m, n }, i) => {
          const you = m.username === me.username;
          const isOpen = me.admin && open === m.username;
          const toggle = () => setOpen(isOpen ? null : m.username);
          return (
            <article
              key={m.username}
              className={you ? "player you" : "player"}
              aria-label={m.name}
              {...(me.admin
                ? {
                    tabIndex: 0,
                    "aria-expanded": isOpen,
                    onClick: toggle,
                    onKeyDown: (e: React.KeyboardEvent) => {
                      if (e.target !== e.currentTarget) return;
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggle();
                      }
                    },
                  }
                : {})}
            >
              <div className="p-top">
                <Av name={m.avatar} size="m" />
                <div className="p-name">
                  <b>
                    {m.displayName}
                    {you && <em>you</em>}
                  </b>
                  <span>
                    {m.name}
                    {m.venmo && ` · ${m.venmo}`}
                  </span>
                </div>
                <span className="rank">{i + 1}</span>
              </div>
              <div className="p-net">
                <span className={`fig num ${tone(n.net)}`}>
                  <Signed cents={n.net} />
                </span>
              </div>
              <div className="p-stats">
                <div>
                  <b>{n.games}</b>
                  {n.games === 1 ? "game" : "games"}
                </div>
                <div>
                  <b>{n.vpip}</b>VPIP
                </div>
                <div>
                  <b>{n.pfr}</b>PFR
                </div>
                <div title={`Tank time: ${n.tank.total} in all`}>
                  <b>{n.tank.average}</b>tank avg
                </div>
              </div>
              {isOpen && (
                <PlayerAdmin
                  username={m.username}
                  name={m.displayName}
                  onDeleted={you ? undefined : onDeleted}
                  merge={
                    <AdminMerge
                      keep={m}
                      others={(group ?? []).filter(
                        (o) => o.username !== m.username && o.username !== me.username,
                      )}
                      onMerged={onDeleted}
                    />
                  }
                />
              )}
            </article>
          );
        })}
      </div>

      {me.admin && (
        <p className="admin-line">
          <Icon name="lock" />
          Open a player’s profile to make a reset link, merge a duplicate or delete an unused
          account.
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
    // biome-ignore lint/a11y/noStaticElementInteractions: stops clicks here closing the card.
    // biome-ignore lint/a11y/useKeyWithClickEvents: as above; nothing to do by keyboard.
    <div className="p-admin" onClick={(e) => e.stopPropagation()}>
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
