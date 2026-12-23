/** The leaderboards: playing solo, records against friends, and the latest battles. */
import type { ArcadeBest, RatAndManLobby, RecentBattle, VersusRecord } from "@home-game/protocol";
import { useState } from "react";
import { Av } from "../../avatars";

const KINGDOM = { men: "Men", rats: "Rats", wild: "The Wild" };

export function Boards({ lobby, me }: { lobby: RatAndManLobby; me: string }) {
  const [show, setShow] = useState<"solo" | "versus" | "recent">("solo");
  return (
    <>
      <div className="rm-tabs" role="tablist" aria-label="Leaderboards">
        {(
          [
            ["solo", "Solo"],
            ["versus", "Against friends"],
            ["recent", "Latest battles"],
          ] as const
        ).map(([k, label]) => (
          <button
            type="button"
            role="tab"
            key={k}
            aria-selected={show === k}
            onClick={() => setShow(k)}
          >
            {label}
          </button>
        ))}
      </div>
      <Yours lobby={lobby} me={me} />
      {show === "solo" &&
        (lobby.best.length ? (
          <Best best={lobby.best} me={me} />
        ) : (
          <p className="rm-quiet">Nobody's busted anyone yet. Be first.</p>
        ))}
      {show === "versus" &&
        (lobby.versus.length ? (
          <Versus records={lobby.versus} me={me} />
        ) : (
          <p className="rm-quiet">No battles between friends yet. Start a game.</p>
        ))}
      {show === "recent" &&
        (lobby.recent.length ? (
          <Recent battles={lobby.recent} />
        ) : (
          <p className="rm-quiet">No battles between friends yet. Start a game.</p>
        ))}
    </>
  );
}

/** Where you stand, in a line. */
function Yours({ lobby, me }: { lobby: RatAndManLobby; me: string }) {
  const solo = lobby.best.findIndex((b) => b.username === me);
  const best = lobby.best[solo];
  const versus = lobby.versus.find((v) => v.username === me);
  if (!best && !versus) return null;
  return (
    <p className="rm-yours">
      You:{" "}
      {best && `level ${best.level}, ${best.points.toLocaleString()} points (number ${solo + 1})`}
      {best && versus && " · "}
      {versus && `${versus.wins} won of ${versus.battles} against friends`}
    </p>
  );
}

export function Best({ best, me }: { best: ArcadeBest[]; me: string }) {
  return (
    <ol className="rm-best">
      {best.map((b, i) => (
        <li key={b.username} data-me={b.username === me}>
          <span className="rm-place">{i + 1}</span>
          <Av name={b.avatar} />
          <span className="rm-name">
            <strong>{b.displayName}</strong>
            <small>
              {{ men: "Men", rats: "Rats", wild: "The Wild" }[b.kingdom]} · {b.kills} flattened ·{" "}
              {b.taken} tokens taken
            </small>
          </span>
          <span className="rm-score">
            <strong>Level {b.level}</strong>
            <small>{b.points.toLocaleString()} points</small>
          </span>
        </li>
      ))}
    </ol>
  );
}

function Versus({ records, me }: { records: VersusRecord[]; me: string }) {
  return (
    <ol className="rm-best">
      {records.map((r, i) => (
        <li key={r.username} data-me={r.username === me}>
          <span className="rm-place">{i + 1}</span>
          <Av name={r.avatar} />
          <span className="rm-name">
            <strong>{r.displayName}</strong>
            <small>
              {r.battles} {r.battles === 1 ? "battle" : "battles"} ·{" "}
              {Math.round((r.wins / r.battles) * 100)}% won
            </small>
          </span>
          <span className="rm-score">
            <strong>
              {r.wins} {r.wins === 1 ? "win" : "wins"}
            </strong>
          </span>
        </li>
      ))}
    </ol>
  );
}

function Recent({ battles }: { battles: RecentBattle[] }) {
  return (
    <ol className="rm-best">
      {battles.map((b) => (
        <li key={b.id}>
          <span className="rm-name">
            <strong>{b.people[0]?.displayName} won</strong>
            <small>
              {b.people
                .map((p) => `${p.displayName} (${KINGDOM[p.kingdom]}, ${p.points})`)
                .join(" · ")}
            </small>
          </span>
          <span className="rm-score">
            <small>
              {new Date(b.endedAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              })}
            </small>
          </span>
        </li>
      ))}
    </ol>
  );
}
