/** Ways to answer: choices, several of a list, a move at the table, a bet size, a number, your own words. */
import type { Question } from "@home-game/training";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDock } from "./dock";
import { Icon } from "./icons";
import { money, type SizeStep, sizeWords } from "./kit/spot";
import { bandOf, type Given } from "./marks";
import { Inline, Prose } from "./text";

type Of<K extends Question["kind"]> = Extract<Question, { kind: K }>;
interface Props<K extends Question["kind"]> {
  question: Of<K>;
  onAnswer: (given: Given) => void;
}

const LETTERS = "ABCDEFGHI";

/** 1 to 9 on a desktop pick an option, and A to I where that's what the options say. */
export function useDigits(count: number, pick: (index: number) => void, letters = false) {
  const run = useRef(pick);
  run.current = pick;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.matches?.("input, textarea")) return;
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
      const n = Number(e.key) || (letters ? LETTERS.indexOf(e.key.toUpperCase()) + 1 : 0);
      if (n >= 1 && n <= count) run.current(n - 1);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [count, letters]);
}

export function AskChoice({ question, onAnswer }: Props<"choice">) {
  const [option, setOption] = useState<string | null>(null);
  useDigits(question.options.length, (i) => setOption(question.options[i]?.id ?? null), true);
  useDock({
    label: option ? "Lock it in" : "Pick one",
    ready: option !== null,
    run: () => option && onAnswer({ kind: "choice", option }),
  });
  return (
    <div className="tr-options" role="radiogroup" aria-label="Answers">
      {question.options.map((o, i) => (
        // biome-ignore lint/a11y/useSemanticElements: a whole-row button that reads as a radio.
        <button
          type="button"
          role="radio"
          key={o.id}
          aria-checked={option === o.id}
          onClick={() => setOption(o.id)}
        >
          <i>{LETTERS[i]}</i>
          <span>
            <Inline text={o.label} plain />
          </span>
        </button>
      ))}
    </div>
  );
}

export function AskPick({ question, onAnswer }: Props<"pick">) {
  const [options, setOptions] = useState<string[]>([]);
  const toggle = (id: string) =>
    setOptions((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  useDigits(question.options.length, (i) => {
    const o = question.options[i];
    if (o) toggle(o.id);
  });
  useDock({
    label: options.length ? `Lock in ${options.length}` : "Pick all that fit",
    ready: options.length > 0,
    run: () => onAnswer({ kind: "pick", options }),
  });
  return (
    <div className="tr-options many">
      {question.options.map((o) => (
        // biome-ignore lint/a11y/useSemanticElements: a whole-row button that reads as a checkbox.
        <button
          type="button"
          role="checkbox"
          key={o.id}
          aria-checked={options.includes(o.id)}
          onClick={() => toggle(o.id)}
        >
          <i>{options.includes(o.id) ? <Icon name="check" /> : null}</i>
          <span>
            <Inline text={o.label} plain />
          </span>
        </button>
      ))}
    </div>
  );
}

/** The bet bar's buttons. One tap acts, as it does at the table. */
export function AskAct({
  question,
  labels,
  onAnswer,
}: Props<"act"> & { labels: Record<string, { label: string; size: string }> }) {
  const act = (option: string) => onAnswer({ kind: "act", option });
  useDock({ label: "Your move. One tap and it's in.", ready: false, quiet: true, run: () => {} });
  useDigits(question.options.length, (i) => {
    const o = question.options[i];
    if (o) act(o.id);
  });
  return (
    <div className="tr-acts" data-n={question.options.length}>
      {question.options.map((o) => {
        const l = labels[o.id];
        const label = l?.label ?? o.act;
        // "All in: $62 plays": what's really at stake goes underneath, like a size.
        const [verb, amount, under] = label.startsWith("All in: ")
          ? ["All in", "", label.slice("All in: ".length)]
          : [...split(label), l?.size];
        return (
          <button type="button" key={o.id} data-act={o.act} onClick={() => act(o.id)}>
            <span>
              {verb} {amount && <b className="fig">{amount}</b>}
            </span>
            {under && <small>{under}</small>}
          </button>
        );
      })}
    </div>
  );
}

const split = (label: string): [string, string] => {
  const at = label.indexOf("$");
  return at < 0 ? [label, ""] : [label.slice(0, at).trim(), label.slice(at)];
};

const MARKS = [0.25, 1 / 3, 0.5, 2 / 3, 0.75, 1, 1.5, 2, 3];

/** Without a table to size against, a slider in shares of the pot. */
function shareSteps({ from, to, bands }: Of<"size">): SizeStep[] {
  const n = Math.max(1, Math.round((to - from) / 0.05));
  return Array.from({ length: n + 1 }, (_, i) => {
    const share = Number((from + ((to - from) * i) / n).toFixed(3));
    return { amount: Number.NaN, share, band: bandOf({ bands } as Of<"size">, share) };
  });
}

/**
 * The slider stops only at bets you could make, a dollar or five apart, and what it says is what's
 * marked: no two places on it are the same bet.
 */
export function AskSize({
  question,
  steps: inDollars,
  onAnswer,
}: Props<"size"> & { steps?: SizeStep[] }) {
  const steps = useMemo(() => inDollars ?? shareSteps(question), [inDollars, question]);
  const [at, setAt] = useState(0);
  const [moved, setMoved] = useState(false);
  const slider = useRef<HTMLInputElement>(null);
  const last = steps.length - 1;
  const step = steps[Math.min(at, last)] as SizeStep;
  const set = (to: number) => {
    setAt(Math.max(0, Math.min(last, to)));
    setMoved(true);
  };
  // The arrows are the slider's while a size is what's asked, wherever you last clicked.
  const slide = useRef(set);
  slide.current = (by) => set(at + by);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!by || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement | null)?.matches?.("input, textarea, select")) return;
      if (document.querySelector("dialog[open]")) return;
      e.preventDefault();
      e.stopPropagation();
      slider.current?.focus({ preventScroll: true });
      slide.current(by);
    };
    addEventListener("keydown", key, true);
    return () => removeEventListener("keydown", key, true);
  }, []);
  const said = inDollars ? money(step.amount) : `${Math.round(step.share * 100)}%`;
  useDock({
    label: moved ? `Bet ${inDollars ? said : sizeWords(step.share)}` : "Slide to a size",
    ready: moved,
    run: () =>
      onAnswer({
        kind: "size",
        share: step.share,
        band: step.band,
        ...(inDollars ? { amount: step.amount } : {}),
      }),
  });
  /** The bet nearest a share. */
  const near = (share: number) =>
    steps.reduce(
      (best, s, i) =>
        Math.abs(s.share - share) < Math.abs((steps[best] as SizeStep).share - share) ? i : best,
      0,
    );
  const marks = MARKS.filter((m) => m >= question.from - 1e-6 && m <= question.to + 1e-6);
  const few =
    marks.length > 5
      ? marks.filter((m) => [1 / 3, 0.5, 0.75, 1, 1.5, 2].includes(m)).slice(0, 5)
      : marks;
  // In a small pot two of them can be the same bet: one button's enough.
  const quick = few
    .map((mark) => ({ mark, to: near(mark) }))
    .filter((q, i, all) => all.findIndex((x) => x.to === q.to) === i);
  useDigits(quick.length, (i) => {
    const q = quick[i];
    if (q) set(q.to);
  });
  return (
    <div className="tr-size" data-idle={!moved || undefined}>
      <p className="out" aria-live="polite">
        <b className="fig">{said}</b>
        <span>{sizeWords(step.share)}</span>
      </p>
      <div className="slide">
        <button type="button" className="tr-ib" aria-label="Less" onClick={() => set(at - 1)}>
          −
        </button>
        <input
          ref={slider}
          type="range"
          min={0}
          max={last}
          step={1}
          value={at}
          aria-label="Bet size"
          aria-valuetext={`${said}, ${sizeWords(step.share)}`}
          style={{ "--pct": `${last ? (at / last) * 100 : 0}%` } as React.CSSProperties}
          onChange={(e) => set(Number(e.target.value))}
        />
        <button type="button" className="tr-ib" aria-label="More" onClick={() => set(at + 1)}>
          +
        </button>
      </div>
      <div className="quick">
        {quick.map(({ mark, to }) => (
          <button
            type="button"
            key={mark}
            aria-pressed={moved && at === to}
            onClick={() => set(to)}
          >
            {SHORT[mark] ?? `${Number(mark.toFixed(2))}×`}
          </button>
        ))}
      </div>
    </div>
  );
}

const SHORT: Record<number, string> = {
  0.25: "¼",
  [1 / 3]: "⅓",
  0.5: "½",
  [2 / 3]: "⅔",
  0.75: "¾",
  1: "Pot",
  1.5: "1½×",
};

const UNITS: Record<Of<"number">["unit"], { before?: string; after?: string }> = {
  "%": { after: "%" },
  $: { before: "$" },
  ":1": { after: "to 1" },
  combos: { after: "combos" },
  outs: { after: "outs" },
  bb: { after: "big blinds" },
  "": {},
};

export function AskNumber({ question, onAnswer }: Props<"number">) {
  const [text, setText] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const value = Number.parseFloat(text);
  const ready = Number.isFinite(value);
  const send = () => {
    if (!ready) return;
    field.current?.blur();
    onAnswer({ kind: "number", value });
  };
  useDock({ label: ready ? "Lock it in" : "Type a number", ready, run: send });
  // Typing a number anywhere types it here.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.matches?.("input, textarea")) return;
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
      if (/^\d$/.test(e.key)) field.current?.focus();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  const unit = UNITS[question.unit];
  return (
    <form
      className="tr-number"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <label>
        {unit.before && <span>{unit.before}</span>}
        <input
          ref={field}
          className="fig"
          inputMode="decimal"
          enterKeyHint="done"
          autoComplete="off"
          aria-label="Your answer"
          placeholder="0"
          size={Math.max(2, text.length)}
          value={text}
          onChange={(e) =>
            setText(
              e.target.value
                .replace(/[^\d.]/g, "")
                .replace(/(\..*)\./g, "$1")
                .slice(0, 7),
            )
          }
        />
        {unit.after && <span>{unit.after}</span>}
      </label>
      {question.within > 0 && <small>Close counts. Do it the way you would at the table.</small>}
    </form>
  );
}

/** Say it first (or only think it), then tick off what you said against the points. */
export function AskSay({ question, onAnswer }: Props<"say">) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [hits, setHits] = useState<number[]>([]);
  useDock(
    open
      ? {
          label: `I had ${hits.length} of ${question.points.length}`,
          ready: true,
          run: () => onAnswer({ kind: "say", text, hits: [...hits].sort() }),
        }
      : {
          label: text.trim() ? "Compare" : "I've got it in my head",
          ready: true,
          run: () => setOpen(true),
        },
  );
  if (!open)
    return (
      <div className="tr-say">
        <textarea
          rows={3}
          aria-label="Your answer"
          placeholder="Write it down, or say it out loud"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>
    );
  return (
    <div className="tr-say">
      {text.trim() && (
        <section className="tr-said">
          <h4>What you said</h4>
          <p>{text}</p>
        </section>
      )}
      <section className="tr-reason">
        <h4>How I'd say it</h4>
        <Prose text={question.model} />
      </section>
      <h4>Tick the ones you had</h4>
      <div className="tr-points">
        {question.points.map((p, i) => (
          // biome-ignore lint/a11y/useSemanticElements: a whole-row button that reads as a checkbox.
          <button
            type="button"
            role="checkbox"
            key={p}
            aria-checked={hits.includes(i)}
            onClick={() => setHits((h) => (h.includes(i) ? h.filter((x) => x !== i) : [...h, i]))}
          >
            <i>{hits.includes(i) ? <Icon name="check" /> : null}</i>
            <span>
              <Inline text={p} plain />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
