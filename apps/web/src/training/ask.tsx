/** Ways to answer: choices, several of a list, a move at the table, a bet size, a number, your own words. */
import type { Question } from "@home-game/training";
import { useEffect, useRef, useState } from "react";
import { useDock } from "./dock";
import { Icon } from "./icons";
import { money, sizeWords } from "./kit/spot";
import type { Given } from "./marks";
import { Inline, Prose } from "./text";

type Of<K extends Question["kind"]> = Extract<Question, { kind: K }>;
interface Props<K extends Question["kind"]> {
  question: Of<K>;
  onAnswer: (given: Given) => void;
}

/** 1 to 9 on a desktop pick an option. */
function useDigits(count: number, pick: (index: number) => void) {
  const run = useRef(pick);
  run.current = pick;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.matches?.("input, textarea")) return;
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= count) run.current(n - 1);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [count]);
}

const LETTERS = "ABCDEFGHI";

export function AskChoice({ question, onAnswer }: Props<"choice">) {
  const [option, setOption] = useState<string | null>(null);
  useDigits(question.options.length, (i) => setOption(question.options[i]?.id ?? null));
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
        const [verb, amount] = split(l?.label ?? o.act);
        return (
          <button type="button" key={o.id} data-act={o.act} onClick={() => act(o.id)}>
            <span>
              {verb} {amount && <b className="fig">{amount}</b>}
            </span>
            {l?.size && <small>{l.size}</small>}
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

export function AskSize({
  question,
  dollars,
  onAnswer,
}: Props<"size"> & { dollars?: (share: number) => number }) {
  const { from, to } = question;
  const span = to - from;
  const [share, setShare] = useState(() => from);
  const [moved, setMoved] = useState(false);
  const set = (v: number) => {
    setShare(Math.max(from, Math.min(to, Number(v.toFixed(3)))));
    setMoved(true);
  };
  const said = dollars ? money(dollars(share)) : `${Math.round(share * 100)}%`;
  useDock({
    label: moved ? `Bet ${dollars ? said : sizeWords(share)}` : "Slide to a size",
    ready: moved,
    run: () => onAnswer({ kind: "size", share }),
  });
  const marks = MARKS.filter((m) => m >= from - 1e-6 && m <= to + 1e-6);
  const quick =
    marks.length > 5
      ? marks.filter((m) => [1 / 3, 0.5, 0.75, 1, 1.5, 2].includes(m)).slice(0, 5)
      : marks;
  const step = span / 100;
  return (
    <div className="tr-size" data-idle={!moved || undefined}>
      <p className="out" aria-live="polite">
        <b className="fig">{said}</b>
        <span>{sizeWords(share)}</span>
      </p>
      <div className="slide">
        <button
          type="button"
          className="tr-ib"
          aria-label="Less"
          onClick={() => set(share - step * 5)}
        >
          −
        </button>
        <input
          type="range"
          min={from}
          max={to}
          step={step}
          value={share}
          aria-label="Bet size"
          aria-valuetext={`${said}, ${sizeWords(share)}`}
          style={{ "--pct": `${((share - from) / span) * 100}%` } as React.CSSProperties}
          onChange={(e) => set(Number(e.target.value))}
        />
        <button
          type="button"
          className="tr-ib"
          aria-label="More"
          onClick={() => set(share + step * 5)}
        >
          +
        </button>
      </div>
      <div className="quick">
        {quick.map((m) => (
          <button
            type="button"
            key={m}
            aria-pressed={moved && Math.abs(share - m) < 0.006}
            onClick={() => set(m)}
          >
            {SHORT[m] ?? `${Number(m.toFixed(2))}×`}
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
