/** Every kind of block that isn't a question: words, callouts, the spectrum, tables, arithmetic, tools. */
import type { Block } from "@home-game/training";
import { type ComponentType, useEffect, useRef, useState } from "react";
import { useDock } from "./dock";
import { Icon, type IconName } from "./icons";
import { unitText } from "./marks";
import { Inline, Prose, plainText } from "./text";
import { EMBEDDED } from "./tools/embed";

type Of<K extends Block["kind"]> = Extract<Block, { kind: K }>;

const TONES: Record<Of<"callout">["tone"], { icon: IconName; says: string }> = {
  key: { icon: "lamp", says: "Keep this" },
  trap: { icon: "trap", says: "The trap" },
  table: { icon: "chip", says: "At the table" },
};

export function Callout({ block }: { block: Of<"callout"> }) {
  const { icon, says } = TONES[block.tone];
  return (
    <aside className="tr-callout" data-tone={block.tone}>
      <h3>
        <Icon name={icon} />
        <span>
          {plainText(block.title).toLowerCase() !== says.toLowerCase() && <small>{says}</small>}
          <Inline text={block.title} />
        </span>
      </h3>
      <Prose text={block.text} />
    </aside>
  );
}

/**
 * A range laid end to end, strongest on the left, cut where it changes what it does. Rows share a
 * scale, so two people's ranges can be read against each other; a hatched part isn't there.
 */
export function Spectrum({ block }: { block: Of<"spectrum"> }) {
  return (
    <figure className="tr-figure tr-spectrum">
      <figcaption>
        <b>
          <Inline text={block.title} />
        </b>
      </figcaption>
      <div className="ends" aria-hidden="true">
        <span>Strongest</span>
        <span>Weakest</span>
      </div>
      {block.rows.map((row) => (
        <div className="row" key={row.label}>
          {(block.rows.length > 1 || plainText(row.label) !== plainText(block.title)) && (
            <h4>
              <Inline text={row.label} />
            </h4>
          )}
          <div className="strip" aria-hidden="true">
            {row.parts.map((p, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: parts are in order and never move.
              <span key={`${p.label}${i}`} data-tone={p.tone} style={{ flexGrow: p.share }}>
                {p.share >= 6 && <b>{i + 1}</b>}
              </span>
            ))}
          </div>
          <ol>
            {row.parts.map((p, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: parts are in order and never move.
              <li key={`${p.label}${i}`}>
                <i data-tone={p.tone}>{i + 1}</i>
                <span>
                  <b>
                    <Inline text={p.label} />
                  </b>
                  {p.does && (
                    <em>
                      <Inline text={p.does} />
                    </em>
                  )}
                </span>
                <small className="fig">{Math.round(p.share)}%</small>
              </li>
            ))}
          </ol>
        </div>
      ))}
      {block.note && (
        <p className="tr-note">
          <Inline text={block.note} />
        </p>
      )}
    </figure>
  );
}

/** Cards and glossary words are drawn shorter than they're written. */
const drawn = (text: string) => plainText(text).length;
const longestWord = (text: string) =>
  Math.max(
    ...plainText(text)
      .split(/\s+/)
      .map((w) => w.length),
  );
/** Characters across a phone, less the gaps between columns. */
const PHONE_LINE = 44;

/** Whether a table is still a table on a phone: columns may wrap, but not to a word a line. */
function fitsPhone(head: string[], rows: string[][]): boolean {
  const widths = head.map((h, i) => {
    const cells = rows.map((r) => r[i] ?? "");
    const wrapped = Math.min(i ? 14 : 12, Math.max(...cells.map(drawn)));
    return Math.max(longestWord(h), ...cells.map(longestWord), wrapped) + 2;
  });
  const lines = Math.max(...rows.flatMap((r) => r.map((c, i) => drawn(c) / (widths[i] ?? 1))));
  return widths.reduce((a, b) => a + b, 0) <= PHONE_LINE && lines <= (head.length > 3 ? 2 : 3);
}

/** Side by side on a wide screen; on a phone, one that doesn't fit is a card for each row. */
export function Compare({ block }: { block: Of<"compare"> }) {
  const [first, ...rest] = block.head;
  const wide = block.head.length > 2 && !fitsPhone(block.head, block.rows);
  return (
    <figure
      className="tr-figure tr-compare"
      data-wide={wide || undefined}
      data-cols={block.head.length}
    >
      <table>
        <thead>
          <tr>
            <th scope="col">
              <Inline text={first ?? ""} />
            </th>
            {rest.map((h, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: its columns never move, and may say the same thing twice.
              <th scope="col" key={i}>
                <Inline text={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: its rows never move, and may say the same thing twice.
            <tr key={i}>
              <th scope="row">
                <Inline text={row[0] ?? ""} />
              </th>
              {row.slice(1).map((cell, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: its columns never move, and may say the same thing twice.
                <td key={i} data-head={plainText(rest[i] ?? "")}>
                  {/* One box, or on a phone each bold word becomes a cell of its own. */}
                  <span>
                    <Inline text={cell} />
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {block.note && (
        <p className="tr-note">
          <Inline text={block.note} />
        </p>
      )}
    </figure>
  );
}

const signs: Record<string, string> = { "*": "×", "/": "÷", "-": "−" };
const sumText = (sum: string) =>
  sum.replace(/\s*([*/-])\s*/g, (_, s: string) => ` ${signs[s] ?? s} `).replace(/\s+/g, " ");

/** The sum a line at a time: say the next number to yourself, then see it. */
export function MathBlock({
  block,
  seen,
  onSeen,
}: {
  block: Of<"math">;
  /** Been through already: all of it, at once. */
  seen: boolean;
  onSeen: () => void;
}) {
  const [shown, setShown] = useState(1);
  const figure = useRef<HTMLElement>(null);
  const all = seen || shown >= block.lines.length;
  const lines = all ? block.lines : block.lines.slice(0, shown);
  useDock(
    all
      ? null
      : {
          label: "Next line",
          ready: true,
          run: () => {
            setShown(shown + 1);
            if (shown + 1 >= block.lines.length) onSeen();
          },
        },
  );
  // Keep the newest line above the dock.
  useEffect(() => {
    if (shown > 1) figure.current?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
  }, [shown]);
  return (
    <figure className="tr-figure tr-math" data-dock={all ? undefined : ""} ref={figure}>
      <figcaption>
        <b>
          <Inline text={block.title} />
        </b>
      </figcaption>
      <ol>
        {lines.map((l, i) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: its lines never move, and may say the same thing twice.
            key={i}
            data-last={i === block.lines.length - 1 || undefined}
            data-long={sumText(l.sum ?? "").length > 18 || undefined}
          >
            <span className="say">
              <Inline text={l.say} />
            </span>
            {(l.sum || l.is !== undefined) && (
              <span className="sum fig">
                {l.sum && <span>{sumText(l.sum)}</span>}
                {l.is !== undefined && <b>{unitText(l.is, l.unit ?? "")}</b>}
              </span>
            )}
          </li>
        ))}
      </ol>
      {!all && (
        <p className="more" aria-hidden="true">
          {block.lines.length - shown} more
        </p>
      )}
    </figure>
  );
}

/**
 * The poker tools go in here (odds, equity, outs, stack-to-pot, combos): each takes the preset it
 * opens with. One that isn't registered shows its numbers instead.
 */
export type ToolProps = { title: string; preset: Record<string, string | number> };
export const TOOLS: Partial<Record<Of<"tool">["tool"], ComponentType<ToolProps>>> = EMBEDDED;

export function ToolBlock({ block }: { block: Of<"tool"> }) {
  const Tool = TOOLS[block.tool];
  if (Tool) return <Tool title={block.title} preset={block.preset} />;
  return (
    <figure className="tr-figure tr-tool">
      <figcaption>
        <b>
          <Inline text={block.title} />
        </b>
      </figcaption>
      <dl>
        {Object.entries(block.preset).map(([k, v]) => (
          <div key={k}>
            <dt>{k.replace(/([A-Z])/g, " $1").toLowerCase()}</dt>
            <dd className="fig">
              <Inline text={/^([2-9TJQKA][shdc]\s*)+$/.test(String(v)) ? `[${v}]` : String(v)} />
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
