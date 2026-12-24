/**
 * The four questions, the spine of everything here: what can they have, what am I trying to do,
 * what happens if I do each thing, so what's my play. Their sign is a tally of four strokes with
 * one lit; it marks every question and runs down the side of every hand thought through out loud.
 */
import type { Block, Think } from "@home-game/training";
import { Prose } from "./text";
import { THINKS } from "./words";

export function Tally({ think }: { think: Think }) {
  const lit = THINKS.findIndex((t) => t.id === think);
  return (
    <svg className="tr-tally" viewBox="0 0 26 20" aria-hidden="true">
      {THINKS.map((t, i) => (
        <path
          key={t.id}
          d={i === lit ? `M${5 + i * 6} 1.5l-1.6 17` : `M${4.6 + i * 6} 5l-1 10.5`}
          data-on={i === lit || undefined}
        />
      ))}
    </svg>
  );
}

/** Over a question: which of the four it is, in words. */
export function ThinkLabel({ think }: { think: Think }) {
  const t = THINKS.find((x) => x.id === think);
  return (
    <p className="tr-think">
      <Tally think={think} />
      {t?.asks}
    </p>
  );
}

export function Thinking({ block }: { block: Extract<Block, { kind: "thinking" }> }) {
  return (
    <section className="tr-thinking" aria-label="Thinking it through">
      {block.lines.map((l) => (
        <div key={l.think} data-think={l.think}>
          <h3>
            <Tally think={l.think} />
            <span>{THINKS.find((t) => t.id === l.think)?.asks}</span>
          </h3>
          <Prose text={l.text} />
        </div>
      ))}
    </section>
  );
}
