/** The Games tab: Live now (the main game as 1G's lit table), Your money and Past games. */
import type { Home, LiveGame, Me, PastGame } from "@home-game/protocol";
import { useNavigate } from "react-router-dom";
import { Av } from "../avatars";
import { dollars, shortDate, signed, tone } from "../money";
import {
  avatarOf,
  bombText,
  buyInText,
  firstName,
  gameLine,
  gameLong,
  type People,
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
            <button type="button" className="btn outline" onClick={() => navigate("/new")}>
              <Icon name="plus" />
              Start a game
            </button>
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

function LiveTable({ game, me, people }: { game: LiveGame; me: string; people: People }) {
  const navigate = useNavigate();
  const taken = game.seats.filter(Boolean).length;
  const onTable = game.seats.reduce((sum, s) => sum + (s?.stack ?? 0), 0);
  const seated = game.seats.some((s) => s?.player === me);
  const bomb = bombText(game.settings);
  const link = `${location.host}/g/${game.id}`;
  const n = game.seats.length;
  return (
    <article className="table" aria-label={game.name}>
      <div className="t-head">
        <div className="t-title">
          <div className="live-line">
            <span className="dot" />
            {game.status === "ending" ? "Ending" : "Live"} ·{" "}
            {game.handNumber ? `hand ${game.handNumber}` : "no hands yet"}
          </div>
          <h3>{game.name}</h3>
          <div className="t-meta">
            <b>{liveGameType(game)}</b>
            {bomb && ` · ${bomb}`} · <b>{stakesText(game.settings)}</b> · {buyInText(game.settings)}{" "}
            · hosted by {firstName(people, game.host)}
          </div>
        </div>
        <div className="t-sum">
          <span className="fig num">{dollars(onTable)}</span>
          <span>on the table</span>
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
              <span className="stack num">{dollars(s.stack)}</span>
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
          {seated ? "Back to your seat" : game.host === me ? "Back to table" : "Sit down"}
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
  const meta = [
    liveGameType(game),
    stakesText(game.settings),
    game.handNumber ? `hand ${game.handNumber}` : "no hands yet",
    `hosted by ${firstName(people, game.host)}`,
    `${players.length} of ${game.seats.length} seats`,
  ];
  return (
    <article className="other" aria-label={game.name}>
      <div className="pile">
        {players.slice(0, 4).map((p) => (
          <Av key={p} name={avatarOf(people, p)} size="m" />
        ))}
      </div>
      <div className="info">
        <h4>
          <span className="dot" />
          {game.name}
        </h4>
        <p>{meta.join(" · ")}</p>
      </div>
      <button type="button" className="btn" onClick={() => navigate(`/g/${game.id}`)}>
        {seated ? "Back to your seat" : game.host === me ? "Back to table" : "Sit down"}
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
      <button type="button" className="btn primary lg" onClick={() => navigate("/new")}>
        <Icon name="plus" />
        Start a game
      </button>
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
            {last.name}, {shortDate(last.endedAt ?? last.createdAt)}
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
              aria-label={`${g.name}, ${date}`}
              onClick={() => open(g.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  open(g.id);
                }
              }}
            >
              <td>
                <div className="g">{g.name}</div>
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
