/** The Games tab: Live now (the main game as 1G's lit table), Your money and Past games. */
import type { Home, LiveGame, Me, PastGame } from "@home-game/protocol";
import { useNavigate } from "react-router-dom";
import { ArcadeEntry } from "../arcade/arcade";
import { Av } from "../avatars";
import { chipText, dollars, shortDate, signed, tone } from "../money";
import {
  avatarOf,
  bombText,
  buyInText,
  clockTime,
  firstName,
  gameLine,
  gameLong,
  gameTitle,
  type People,
  playedTitle,
  plural,
  stakesText,
  typeShort,
} from "./format";
import { Debt } from "./payments";
import { PracticeEntry } from "./practice";
import { CopyButton, Icon, Signed } from "./ui";

export function GamesView({
  home,
  me,
  people,
  reload,
}: {
  home: Home;
  me: Me;
  people: People;
  reload: () => void;
}) {
  const live = home.live;
  const main = mainGame(live, me.username);
  const others = live.filter((g) => g !== main);
  const navigate = useNavigate();
  return (
    <div className="games">
      <section className="a-live" aria-labelledby="h-live">
        <div className="sec-head">
          <h2 id="h-live">Live now</h2>
          <span className="count">{live.length ? plural(live.length, "game") : "Nobody"}</span>
          {main && (
            <div className="starts">
              <button
                type="button"
                className="btn outline"
                onClick={() => navigate("/new/sit-and-go")}
              >
                Sit &amp; go
              </button>
              <button type="button" className="btn outline" onClick={() => navigate("/new")}>
                <Icon name="plus" />
                Start a game
              </button>
            </div>
          )}
        </div>
        {main ? (
          <>
            <LiveTable game={main} me={me.username} people={people} />
            {others.map((g) => (
              <OtherGame key={g.id} game={g} me={me.username} people={people} />
            ))}
          </>
        ) : (
          <EmptyRoom last={home.past[0]} people={people} />
        )}
        <PracticeEntry />
        <ArcadeEntry />
        <div className="feedback-entry">
          <button type="button" className="btn ghost" onClick={() => navigate("/feedback")}>
            <Icon name="chat" /> Feedback
          </button>
        </div>
      </section>

      <aside className="a-money" aria-labelledby="h-money">
        <div className="sec-head">
          <h2 id="h-money">Your money</h2>
        </div>
        <div className="money">
          <div className="net-all">
            <div>
              <small>All time</small>
              <span className={`big num ${tone(home.money.allTime)}`}>
                <Signed cents={home.money.allTime} />
              </span>
            </div>
            <div className="net-month">
              <small>This month</small>
              <span className={`fig num ${tone(home.money.thisMonth)}`}>
                <Signed cents={home.money.thisMonth} />
              </span>
            </div>
          </div>
          {home.money.open.length ? (
            home.money.open.map((p) => (
              <Debt key={p.id} payment={p} me={me.username} people={people} onChange={reload} />
            ))
          ) : (
            <div className="debt">
              <div className="say">You're all square</div>
              <div className="sub">Nobody owes you and you don't owe anybody.</div>
            </div>
          )}
        </div>
      </aside>

      <section className="a-past" aria-labelledby="h-past">
        <div className="sec-head">
          <h2 id="h-past">Past games</h2>
        </div>
        {home.past.length ? (
          <PastTable past={home.past} people={people} />
        ) : (
          <p className="loading">No finished games yet.</p>
        )}
      </section>
    </div>
  );
}

/** The game I'm seated at, then one I host, else the fullest. */
export function mainGame(live: LiveGame[], me: string): LiveGame | undefined {
  const seated = (g: LiveGame) => g.seats.filter(Boolean).length;
  return (
    live.find((g) => g.seats.some((s) => s?.player === me)) ??
    live.find((g) => g.host === me) ??
    [...live].sort((a, b) => seated(b) - seated(a))[0]
  );
}

function liveGameType(game: LiveGame): string {
  if (game.settings.game.mode === "dealers-choice")
    return game.game
      ? `${gameLong(game.settings)}; now ${typeShort(game.game)}`
      : gameLong(game.settings);
  return gameLong(game.settings);
}

/**
 * A live game's line under its title. An unnamed game's title already says what it plays and at
 * what stakes, so the line leaves those out (dealer's choice still lists its menu).
 */
function liveMeta(game: LiveGame, people: People): { strong: string[]; rest: string[] } {
  const named = Boolean(game.name.trim());
  if (game.settings.tournament)
    return {
      strong: named ? [playedTitle(game.settings)] : [],
      rest: [buyInText(game.settings), `hosted by ${firstName(people, game.host)}`],
    };
  const strong = named || game.settings.game.mode === "dealers-choice" ? [liveGameType(game)] : [];
  if (named) strong.push(stakesText(game.settings));
  const bomb = bombText(game.settings);
  const rest = [
    ...(bomb ? [bomb] : []),
    buyInText(game.settings),
    ...(game.createdAt ? [`started ${clockTime(game.createdAt)}`] : []),
    `hosted by ${firstName(people, game.host)}`,
  ];
  return { strong, rest };
}

function LiveTable({ game, me, people }: { game: LiveGame; me: string; people: People }) {
  const navigate = useNavigate();
  const taken = game.seats.filter(Boolean).length;
  const onTable = game.seats.reduce((sum, s) => sum + (s?.stack ?? 0), 0);
  const seated = game.seats.some((s) => s?.player === me);
  const entry = game.settings.tournament?.entry;
  // Entries close when a sit and go starts.
  const closed = !!entry && game.handNumber > 0;
  const title = gameTitle(game.name, game.settings);
  const meta = liveMeta(game, people);
  const link = `${location.host}/g/${game.id}`;
  const n = game.seats.length;
  return (
    <article className="table" aria-label={title}>
      <div className="t-head">
        <div className="t-title">
          <div className="live-line">
            <span className="dot" />
            {game.status === "ending" ? "Ending" : "Live"} ·{" "}
            {game.handNumber ? `hand ${game.handNumber}` : "no hands yet"}
          </div>
          <h3>{title}</h3>
          <div className="t-meta">
            {meta.strong.map((s) => (
              <span key={s}>
                <b>{s}</b> ·{" "}
              </span>
            ))}
            {meta.rest.join(" · ")}
          </div>
        </div>
        <div className="t-sum">
          <span className="fig num">{dollars(entry ? entry * taken : onTable)}</span>
          <span>{entry ? "prize pool" : "on the table"}</span>
        </div>
      </div>

      <ol
        className={n > 7 ? "seats many" : "seats"}
        aria-label={`Seats, ${taken} of ${n} taken`}
        style={
          {
            "--seat-cols": n,
            "--seat-cols-phone": Math.ceil(n / 2),
          } as React.CSSProperties
        }
      >
        {game.seats.map((s, i) =>
          s ? (
            <li key={s.player} className={s.player === me ? "seat you" : "seat"}>
              <Av name={avatarOf(people, s.player)} size="l" />
              <span className="who">
                {firstName(people, s.player)}
                {s.player === me && <em> · you</em>}
              </span>
              <span className="stack num">{entry ? chipText(s.stack) : dollars(s.stack)}</span>
            </li>
          ) : (
            // biome-ignore lint/suspicious/noArrayIndexKey: an open seat is its number.
            <li key={`open-${i}`} className="seat open">
              <span className="empty" />
              <span className="who">Open</span>
              <span className="stack">seat {i + 1}</span>
            </li>
          ),
        )}
      </ol>

      <div className="t-actions">
        <button type="button" className="btn primary lg" onClick={() => navigate(`/g/${game.id}`)}>
          {seated
            ? "Back to your seat"
            : game.host === me
              ? "Back to table"
              : closed
                ? "Watch"
                : "Sit down"}
        </button>
        <button type="button" className="btn lg" onClick={() => navigate(`/g/${game.id}`)}>
          <Icon name="eye" />
          Watch
        </button>
        <div className="link">
          <code>{link}</code>
          <CopyButton text={() => `${location.origin}/g/${game.id}`} label="Copy link" />
        </div>
      </div>
    </article>
  );
}

function OtherGame({ game, me, people }: { game: LiveGame; me: string; people: People }) {
  const navigate = useNavigate();
  const players = game.seats.flatMap((s) => (s ? [s.player] : []));
  const seated = players.includes(me);
  const title = gameTitle(game.name, game.settings);
  const named = Boolean(game.name.trim());
  const meta = [
    ...(named || game.settings.game.mode === "dealers-choice" ? [liveGameType(game)] : []),
    ...(named && !game.settings.tournament ? [stakesText(game.settings)] : []),
    ...(game.settings.tournament ? [buyInText(game.settings)] : []),
    game.handNumber ? `hand ${game.handNumber}` : "no hands yet",
    ...(game.createdAt ? [`started ${clockTime(game.createdAt)}`] : []),
    `hosted by ${firstName(people, game.host)}`,
    `${players.length} of ${game.seats.length} seats`,
  ];
  return (
    <article className="other" aria-label={title}>
      <div className="pile">
        {players.slice(0, 4).map((p) => (
          <Av key={p} name={avatarOf(people, p)} size="m" />
        ))}
      </div>
      <div className="info">
        <h4>
          <span className="dot" />
          {title}
        </h4>
        <p>{meta.join(" · ")}</p>
      </div>
      <button type="button" className="btn" onClick={() => navigate(`/g/${game.id}`)}>
        {seated
          ? "Back to your seat"
          : game.host === me
            ? "Back to table"
            : game.settings.tournament && game.handNumber
              ? "Watch"
              : "Sit down"}
      </button>
    </article>
  );
}

function EmptyRoom({ last, people }: { last: PastGame | undefined; people: People }) {
  const navigate = useNavigate();
  return (
    <article className="empty-room">
      <div className="chairs" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <h3>Nobody's playing</h3>
      <p>Start a game and the group gets its link.</p>
      <div className="starts">
        <button type="button" className="btn primary lg" onClick={() => navigate("/new")}>
          <Icon name="plus" />
          Start a game
        </button>
        <button type="button" className="btn lg" onClick={() => navigate("/new/sit-and-go")}>
          Start a sit &amp; go
        </button>
      </div>
      {last && (
        <div className="last">
          Last game:{" "}
          <a
            href={`/past/${last.id}`}
            onClick={(e) => {
              e.preventDefault();
              navigate(`/past/${last.id}`);
            }}
          >
            {gameTitle(last.name, last.settings)}, {shortDate(last.endedAt ?? last.createdAt)}
          </a>
          {last.winner &&
            ` · ${firstName(people, last.winner.username)} ${signed(last.winner.net)}`}
        </div>
      )}
    </article>
  );
}

export function pastGameMeta(g: PastGame): string {
  return `${gameLine(g.settings)} · ${plural(g.players, "player")}`;
}

export function settleStatus(g: PastGame) {
  const { total, settled } = g.payments;
  if (settled >= total)
    return (
      <span className="status done">
        <Icon name="check" />
        Settled
      </span>
    );
  return (
    <span className="status">
      <span className="dot" />
      {settled} of {total} paid
    </span>
  );
}

function PastTable({ past, people }: { past: PastGame[]; people: People }) {
  const navigate = useNavigate();
  const open = (id: string) => navigate(`/past/${id}`);
  return (
    <table className="past">
      <thead>
        <tr>
          <th>Game</th>
          <th>Date</th>
          <th>Biggest winner</th>
          <th className="n">Hands</th>
          <th>Settle-up</th>
          <th>
            <span className="sr">Open</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {past.map((g) => {
          const date = shortDate(g.endedAt ?? g.createdAt);
          const w = g.winner;
          return (
            <tr
              key={g.id}
              className="row-link"
              tabIndex={0}
              aria-label={`${gameTitle(g.name, g.settings)}, ${date}`}
              onClick={() => open(g.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  open(g.id);
                }
              }}
            >
              <td>
                <div className="g">{gameTitle(g.name, g.settings)}</div>
                <div className="gm">
                  {pastGameMeta(g)}
                  <span className="phone-only inl"> · {date}</span>
                </div>
                <div className="pm phone-only">
                  {w ? (
                    <span className="w">
                      <Av name={avatarOf(people, w.username)} size="s" />
                      {firstName(people, w.username)} <span className="up">{signed(w.net)}</span>
                    </span>
                  ) : (
                    <span className="muted">Nobody up</span>
                  )}
                  <span className="muted">· {plural(g.hands, "hand")}</span>
                </div>
              </td>
              <td className="desk">{date}</td>
              <td className="desk">
                {w ? (
                  <span className="w">
                    <Av name={avatarOf(people, w.username)} size="s" />
                    <b>{firstName(people, w.username)}</b>{" "}
                    <span className="up num">{signed(w.net)}</span>
                  </span>
                ) : (
                  <span className="muted">Nobody up</span>
                )}
              </td>
              <td className="n desk">{g.hands.toLocaleString("en-US")}</td>
              <td>{settleStatus(g)}</td>
              <td className="go desk">
                <Icon name="chevron" />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
