/**
 * One hand's replay, as 1G draws it: the pot, the board, my cards, then street by street with
 * step buttons that dim the streets still to come and turn their board cards face down. A game
 * without a board shows each seat's face-up cards instead (stud's up cards growing street by
 * street, ¡Destino!'s turned cards with who led), stepped the same way.
 */
import { useEffect, useState } from "react";
import { signedAmount, tableAmount } from "../money";
import { typeShort } from "./format";
import type { Replay } from "./replay";
import { CardBack, CopyButton, Icon, PlayingCard } from "./ui";

export function HandReplay({
  replay,
  shareUrl,
  onWatch,
}: {
  replay: Replay;
  shareUrl: string;
  /** Play the hand back on the table (the hand replayer). */
  onWatch?: () => void;
}) {
  const last = Math.max(0, replay.rows.length - 1);
  const [step, setStep] = useState(last);
  // A different hand starts at its end, as 1G does.
  useEffect(() => setStep(last), [last]);
  const at = Math.min(step, last);
  const row = replay.rows[at];
  const meta = [
    typeShort(replay.game),
    replay.bomb && (replay.boards > 1 ? "bomb pot, two boards" : "bomb pot"),
    replay.twice && "ran twice",
    replay.button && `${replay.button} on the button`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="hand">
      <div className="hv-head">
        <div>
          <h3>Hand {replay.number}</h3>
          <div className="meta">{meta}</div>
          {onWatch ? (
            <button type="button" className="btn sm watch" onClick={onWatch}>
              ▶ Watch it on the table
            </button>
          ) : null}
        </div>
        <div className="pot">
          <small>Pot</small>
          <span className="fig num">{tableAmount(replay.pot)}</span>
        </div>
      </div>

      <div className="felt">
        {replay.board.map((cards, b) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: boards are numbered.
          <div key={b}>
            <div className="lbl">
              {replay.twice ? `Run ${b + 1}` : replay.board.length > 1 ? `Board ${b + 1}` : "Board"}
            </div>
            <div className="cards">
              {cards.length ? (
                cards.map((c) =>
                  c.at > at ? (
                    <CardBack key={c.card} />
                  ) : (
                    <PlayingCard key={c.card} card={c.card} />
                  ),
                )
              ) : (
                <span className="muted">No board: it ended before the flop.</span>
              )}
            </div>
          </div>
        ))}
        {replay.up.map((seat) => (
          <div key={seat.username} className="up-seat">
            <div className="lbl">
              {seat.player}
              {seat.note ? ` · ${seat.note}` : replay.special ? "" : " · up cards"}
            </div>
            <div className="cards">
              {seat.cards.map((c) =>
                c.at > at ? <CardBack key={c.card} /> : <PlayingCard key={c.card} card={c.card} />,
              )}
            </div>
          </div>
        ))}
        {replay.special ? null : (
          <div>
            <div className="lbl">Your cards</div>
            <div className="cards">
              {replay.mine ? (
                replay.mine.map((c) => <PlayingCard key={c} card={c} />)
              ) : (
                <span className="muted">
                  {replay.dealtIn ? "Not in your record." : "You weren't dealt in."}
                </span>
              )}
            </div>
          </div>
        )}
        {replay.after && (
          <div>
            <div className="lbl">{replay.draws > 1 ? "After the draws" : "After the draw"}</div>
            <div className="cards">
              {replay.after.map((c) => (
                <PlayingCard key={c} card={c} />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="steps">
        <span className="where">
          {row?.name ?? ""} · {at + 1} of {replay.rows.length}
        </span>
        <button
          type="button"
          className="btn sm"
          aria-label="Step back"
          disabled={at === 0}
          onClick={() => setStep((s) => Math.max(0, Math.min(s, last) - 1))}
        >
          <Icon name="back" />
        </button>
        <button
          type="button"
          className="btn sm"
          aria-label="Step forward"
          disabled={at === last}
          onClick={() => setStep((s) => Math.min(last, s + 1))}
        >
          <Icon name="chevron" />
        </button>
        <CopyButton
          text={shareUrl}
          label="Share in chat"
          className="btn sm share"
          icon="chat"
          done="Link copied"
        />
      </div>

      <ol className="log">
        {replay.rows.map((r, i) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: rows are the hand's streets, in order.
            key={i}
            className={i > at ? "st-row later" : "st-row"}
            data-i={i}
          >
            <div className="sn">{r.name}</div>
            <div>
              {r.boards.length > 0 && (
                <div className="st-boards">
                  {r.boards.map((b) => (
                    <div className="st-cards" key={b.board}>
                      {b.cards.map((c) => (
                        <PlayingCard key={c} card={c} small />
                      ))}
                    </div>
                  ))}
                </div>
              )}
              {r.lines.map((line, j) => (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: lines in order.
                  key={j}
                  className="acts-line"
                  style={j > 0 ? { marginTop: 6 } : undefined}
                >
                  {line.map((a, k) => (
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: actions in order.
                      key={k}
                      className={["a", a.fold && "fold", a.you && "you"].filter(Boolean).join(" ")}
                    >
                      <b>{a.player}</b> {a.text}
                      {a.cards && <InlineCards cards={a.cards} />}
                      {a.text2 && ` ${a.text2}`}
                      {a.cards2 && <InlineCards cards={a.cards2} />}
                    </span>
                  ))}
                </div>
              ))}
              {r.shows.map((s, j) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: shows in order.
                <div className="show" key={j}>
                  <span className="who">
                    <b>{s.player}</b>{" "}
                    {s.cards ? (s.you ? "show" : "shows") : s.you ? "muck" : "mucks"}
                  </span>
                  <span className="st-cards" style={{ margin: 0 }}>
                    {s.cards
                      ? s.cards.map((c) => <PlayingCard key={c} card={c} small />)
                      : Array.from({ length: s.hidden }, (_, n) => (
                          // biome-ignore lint/suspicious/noArrayIndexKey: identical backs.
                          <CardBack key={n} small />
                        ))}
                  </span>
                  {s.cards ? (
                    <span className="soft">{s.name}</span>
                  ) : (
                    <span className="muted">never shown</span>
                  )}
                </div>
              ))}
              {r.wins.map((w) => (
                <div className="win" key={w.key}>
                  {w.you ? "You win" : `${w.player} wins`}{" "}
                  <span className="up">{tableAmount(w.amount)}</span>
                  {w.label && `, ${w.label}`}{" "}
                  {w.net !== null && <span className="won">{signedAmount(w.net)} on the hand</span>}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <p className="hv-foot">
        You see your own cards and anything that was shown. Mucked cards stay face down for
        everyone.
      </p>
    </div>
  );
}

function InlineCards({ cards }: { cards: string[] }) {
  return (
    <>
      {" "}
      <span className="st-cards inl">
        {cards.map((c) => (
          <PlayingCard key={c} card={c} small />
        ))}
      </span>
    </>
  );
}
