/**
 * Practice (/practice): tables of bots at each game, and scripted demos of each rule, so anyone
 * can check how a nuance plays without gathering the group. A practice table is yours alone and
 * nothing at it counts: no stats, no money, no settle-up.
 */
import { practice } from "@home-game/dealer";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { post } from "../api";
import { errorText, Msg } from "./ui";

/** One line on what each free-play table is. */
const FREE_PLAY_LINES: Record<string, string> = {
  nlhe: "Five bots, blinds $1/$2. The bots rebuy when they go broke.",
  "nlhe-9": "Eight bots, blinds $1/$2.",
  "nlhe-10": "Nine bots, blinds $1/$2.",
  "nlhe-plo-bombs": "Hold'em, and every sixth hand a double-board PLO bomb pot.",
  plo: "Four cards, pot-limit. Use exactly two of them.",
  celestial: "Five cards, antes, a draw where one card comes back face up.",
  stud: "Seven-card stud, $2/$4 limit: antes, the low card brings it in, read the up cards.",
  "27td": "2-7 triple draw, $2/$4 limit: five cards, three draws, the lowest hand wins.",
};

/** The Games tab's way in: quiet, under the live games. */
export function PracticeEntry() {
  const navigate = useNavigate();
  return (
    <article className="other practice-entry" aria-label="Practice">
      <div className="info">
        <h4>Practice</h4>
        <p>Play against bots, or walk through a demo of each rule</p>
      </div>
      <button type="button" className="btn" onClick={() => navigate("/practice")}>
        Practice
      </button>
    </article>
  );
}

export function PracticeView() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const start = async (scenario: string) => {
    setBusy(scenario);
    setError(null);
    try {
      const { id } = await post<{ id: string }>("/api/practice", { scenario });
      navigate(`/practice/${id}`);
    } catch (e) {
      setError(errorText(e));
      setBusy(null);
    }
  };

  return (
    <div className="practice">
      <div className="g-head">
        <div>
          <h2>Practice</h2>
          <p>
            A table of your own: bots, or a demo of one rule. Nothing here counts towards stats,
            money or the settle-up.
          </p>
        </div>
      </div>
      <Msg error={error} />

      <article className="other pr-arena" aria-label="The arena">
        <div className="info">
          <h4>The arena</h4>
          <p>
            Hold'em against the types you pick: nits, stations, maniacs. Then see what each of them
            could have had.
          </p>
        </div>
        <Link className="btn primary" to="/training/arena">
          Set up a table
        </Link>
      </article>

      <div className="practice-grid">
        <section className="pr-bots" aria-labelledby="h-bots">
          <div className="sec-head">
            <h2 id="h-bots">Play against bots</h2>
          </div>
          {Object.entries(practice.FREE_PLAY_GAMES).map(([key, game]) => (
            <article className="other" key={key} aria-label={game.title}>
              <div className="info">
                <h4>{game.title}</h4>
                {FREE_PLAY_LINES[key] && <p>{FREE_PLAY_LINES[key]}</p>}
              </div>
              <button
                type="button"
                className="btn"
                disabled={busy !== null}
                onClick={() => start(`free-${key}`)}
              >
                Sit down
              </button>
            </article>
          ))}
        </section>

        <section className="pr-demos" aria-labelledby="h-demos">
          <div className="sec-head">
            <h2 id="h-demos">Demos</h2>
            <span className="count">{practice.SCENARIOS.length} rules, dealt so you see them</span>
          </div>
          <ol className="demos">
            {practice.SCENARIOS.map((s) => {
              const expanded = open === s.id;
              return (
                <li className="demo" key={s.id}>
                  <div className="demo-top">
                    <div className="info">
                      <h4>{s.title}</h4>
                      <p>{s.about}</p>
                    </div>
                    <div className="demo-acts">
                      <button
                        type="button"
                        className="btn ghost sm"
                        aria-expanded={expanded}
                        aria-controls={`demo-${s.id}`}
                        onClick={() => setOpen(expanded ? null : s.id)}
                      >
                        {expanded ? "Hide steps" : "Steps"}
                      </button>
                      <button
                        type="button"
                        className="btn outline sm"
                        disabled={busy !== null}
                        onClick={() => start(s.id)}
                      >
                        Try it
                      </button>
                    </div>
                  </div>
                  {expanded && (
                    <div className="demo-steps" id={`demo-${s.id}`}>
                      <ol>
                        {s.steps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                      {s.expect && (
                        <p>
                          <b>You should see: </b>
                          {s.expect}
                        </p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
