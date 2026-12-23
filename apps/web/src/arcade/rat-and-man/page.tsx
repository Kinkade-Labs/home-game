/** /arcade/rat-and-man: the lobby, the battles up the ladder, and how the run went. */
import { ratAndMan as g } from "@home-game/arcade";
import type { ArcadeRun, RatAndManLobby } from "@home-game/protocol";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { get, post } from "../../api";
import { errorText } from "../../home/ui";
import { useMe } from "../../me";
import "../../styles/rat-and-man.css";
import { Battle } from "./battle";
import { Boards } from "./boards";
import { Lobby } from "./lobby";
import { Nav } from "./nav";
import { Portrait } from "./portrait";
import { wakeSound } from "./sfx";
import { useChoice } from "./use-choice";

/** A run so far: the level being played, the points, and the tip from the last one. */
const START = { level: 1, points: 0, tip: 0, seconds: 0, kills: 0, taken: 0 };

export function RatAndManPage() {
  const { me } = useMe();
  const navigate = useNavigate();
  const [lobby, setLobby] = useState<RatAndManLobby | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const choice = useChoice(lobby);
  const { kingdom, pack, names, off } = choice;
  const [phase, setPhase] = useState<"lobby" | "battle" | "war" | "won" | "over" | "peace">(
    "lobby",
  );
  const [run, setRun] = useState<ArcadeRun | null>(null);
  const [saved, setSaved] = useState(false);
  const [round, setRound] = useState(0);
  const [climb, setClimb] = useState(START);
  const [victor, setVictor] = useState<g.Kingdom | null>(null);
  const [last, setLast] = useState<g.Points | null>(null);

  useEffect(() => {
    document.title = "A Song of Rat and Man · Home Game";
    get<RatAndManLobby>("/api/arcade/rat-and-man").then(setLobby, (e) => setProblem(errorText(e)));
  }, []);

  const save = useCallback(async (finished: ArcadeRun) => {
    setProblem(null);
    try {
      setLobby(await post<RatAndManLobby>("/api/arcade/rat-and-man/runs", finished));
      setSaved(true);
    } catch (e) {
      setProblem(errorText(e));
    }
  }, []);

  if (!me) return null;
  const play = (from: typeof START) => {
    wakeSound();
    setProblem(null);
    setClimb(from);
    setRound((n) => n + 1);
    setPhase("battle");
    scrollTo(0, 0);
  };
  const startWar = () => {
    wakeSound();
    setRound((n) => n + 1);
    setPhase("war");
    scrollTo(0, 0);
  };
  /** The run as the board has it: the level is the last one beaten. */
  const runOf = (c: typeof START): ArcadeRun => ({
    kingdom,
    level: c.level - 1,
    points: c.points,
    seconds: c.seconds,
    kills: c.kills,
    taken: c.taken,
  });
  const finish = (c: typeof START) => {
    const finished = runOf(c);
    setRun(finished);
    setSaved(false);
    setPhase("over");
    save(finished);
  };
  /** The run with this battle added on. */
  const tallied = (w: g.World): typeof START => {
    const won = w.winner === 0;
    const { gold, tally } = g.sideOf(w, 0);
    return {
      level: climb.level + (won ? 1 : 0),
      points: climb.points + g.pointsFor(w).total,
      tip: won ? g.tipFrom(gold) : 0,
      seconds: climb.seconds + Math.floor(w.t),
      kills: climb.kills + tally.kills,
      taken: climb.taken + Math.round(tally.taken),
    };
  };
  const ended = (w: g.World) => {
    const next = tallied(w);
    setLast(g.pointsFor(w));
    setClimb(next);
    if (w.winner === 0) setPhase("won");
    else finish(next);
  };
  const bring = () => ({
    kingdom,
    pack,
    off,
    seed: crypto.getRandomValues(new Uint32Array(1))[0] as number,
  });
  const isWar = (level: number) => enemies(level).length > 1;
  const called = (level: number) =>
    enemies(level).map((e) => (isWar(level) ? g.KINGDOMS[e.kingdom].short : g.enemyName(e, names)));
  const enemies = (level: number) => g.levelAt(kingdom, level, off).enemies;
  const name = (level: number) =>
    enemies(level)
      .map((e) => g.enemyName(e, names))
      .join(" and ");
  const best = lobby?.best.find((b) => b.username === me.username);

  return (
    <div className="rm">
      {(phase === "won" || phase === "over" || phase === "peace") && <Nav />}
      {phase === "lobby" && (
        <>
          <Lobby
            me={me}
            lobby={lobby}
            choice={choice}
            onLobby={setLobby}
            onPlay={() => play(START)}
            onWar={startWar}
          />
          {problem && (
            <p className="rm-error" role="alert">
              {problem}
            </p>
          )}
        </>
      )}
      {phase === "battle" && (
        <Battle
          key={round}
          open={() => g.levelWorld({ ...bring(), level: climb.level, tip: climb.tip })}
          names={names}
          labels={["You", ...called(climb.level)]}
          title={
            isWar(climb.level)
              ? { title: `Level ${climb.level}: Ground war!`, small: "Last one with gold wins." }
              : {
                  title: `Level ${climb.level}: ${name(climb.level)}`,
                  small: "Bust them: take all their gold before they take yours.",
                }
          }
          badge={`Level ${climb.level}`}
          quit="Surrender (your points still count)"
          onOver={ended}
          onLeave={async (to, w) => {
            // Going anywhere ends the run, and what it earned still counts.
            await save(runOf(tallied(w)));
            navigate(to);
          }}
        />
      )}
      {phase === "war" && (
        <Battle
          key={round}
          open={() => g.warWorld(bring())}
          names={names}
          labels={["You", ...g.others(kingdom).map((k) => g.KINGDOMS[k].short)]}
          title={{ title: "Ground war!", small: "Three kingdoms. Last one with gold wins." }}
          badge="For fun"
          quit="Leave the field"
          onOver={(w) => {
            setVictor(w.winner === null ? null : g.sideOf(w, w.winner).kingdom);
            setPhase("peace");
          }}
          onLeave={(to) => navigate(to)}
        />
      )}
      {phase === "peace" && (
        <div className="rm-over">
          <Portrait id={victor ? { men: "hunter", rats: "sam", wild: "nolan" }[victor] : "rat"} />
          <h1 className="words">
            {victor === kingdom
              ? "You won the war!"
              : victor
                ? `${g.KINGDOMS[victor].name} wins`
                : "You left the field"}
          </h1>
          <p>Ground wars from here are just for fun, so nothing goes on the board.</p>
          <button type="button" className="rm-big" onClick={startWar}>
            Another war
          </button>
          <button type="button" className="rm-plain" onClick={() => setPhase("lobby")}>
            Change who you bring
          </button>
        </div>
      )}
      {phase === "won" && last && (
        <div className="rm-over">
          <Portrait id={enemies(climb.level - 1)[0]?.captain ?? "rat"} />
          <h1 className="words">
            {name(climb.level - 1)} {enemies(climb.level - 1).length > 1 ? "are" : "is"} bust!
          </h1>
          <Tally points={last} total={climb.points} />
          <p>
            Next up: {enemies(climb.level).length > 1 ? "a ground war with " : ""}
            <strong>{name(climb.level)}</strong>. Fresh pile
            {climb.tip ? `, plus ${climb.tip} gold you kept` : ""}.
          </p>
          <button type="button" className="rm-big" onClick={() => play(climb)}>
            On to level {climb.level}
          </button>
          <p>
            <button type="button" className="rm-plain" onClick={() => finish(climb)}>
              Cash out here
            </button>
          </p>
        </div>
      )}
      {phase === "over" && run && (
        <div className="rm-over">
          <Portrait id={enemies(run.level + 1)[0]?.captain ?? "rat"} />
          <h1>{run.points.toLocaleString()}</h1>
          <p>
            points, and {run.level ? `level ${run.level} beaten` : "no levels beaten"}.
            {saved && best?.points === run.points && best.level === run.level
              ? " Your best yet."
              : ""}
          </p>
          <p>
            {name(run.level + 1)}: “{TAUNTS[(run.points + run.kills) % TAUNTS.length]}”
          </p>
          <button type="button" className="rm-big" onClick={() => play(START)}>
            Run it back
          </button>
          <button type="button" className="rm-plain" onClick={() => setPhase("lobby")}>
            Change who you bring
          </button>
          {problem && (
            <p className="rm-error" role="alert">
              That run isn't on the board yet: {problem}{" "}
              <button type="button" className="rm-plain" onClick={() => save(run)}>
                Try again
              </button>
            </p>
          )}
          {lobby && <Boards lobby={lobby} me={me.username} />}
        </div>
      )}
    </div>
  );
}

/** Whoever busted you has a word. */
const TAUNTS = [
  "You folded like a lawn chair.",
  "Rebuy?",
  "Thanks for the donation.",
  "I had it the whole way.",
  "Lovely castle. I'll put the bins there.",
];

function Tally({ points, total }: { points: g.Points; total: number }) {
  const rows = [
    ["Guys flattened", points.flattened],
    ["Gold taken", points.taken],
  ] as const;
  return (
    <dl className="rm-tally">
      {rows.map(([label, n]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{n}</dd>
        </div>
      ))}
      <div className="all">
        <dt>Total so far</dt>
        <dd>{total.toLocaleString()}</dd>
      </div>
    </dl>
  );
}
