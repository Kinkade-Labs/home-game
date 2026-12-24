/**
 * The curriculum's small Markdown (`Text`): paragraphs, lists, headings, bold and italic, cards
 * drawn in the line ([Ah], [Jd Td]) and glossary words you can tap ({polar|polarized}).
 */
import type { Card } from "@home-game/dealer";
import { createElement, Fragment, type ReactNode } from "react";
import { cardName, rankText, suitOf, suitSymbol } from "../table/cards";
import { useTerm } from "./glossary";

/** A card in a line of words, sized by the text around it. */
export function InlineCard({ card }: { card: Card }) {
  return (
    <span className="tr-card" data-s={suitOf(card)} role="img" aria-label={cardName(card)}>
      {rankText(card)}
      <i>{suitSymbol(card)}</i>
    </span>
  );
}

export function Cards({ cards }: { cards: readonly Card[] }) {
  return (
    <span className="tr-cards">
      {cards.map((c) => (
        <InlineCard key={c} card={c} />
      ))}
    </span>
  );
}

const TOKEN =
  /\*\*([\s\S]+?)\*\*|\*([^*\s](?:[^*]*[^*\s])?)\*|\[((?:[2-9TJQKA][shdc]\s*)+)\]|\{([a-z0-9-]+)(?:\|([^}]+))?\}/g;

/** One line of `Text`, without blocks: for a label, a table's cell, a button. */
export function Inline({ text, plain = false }: { text: string; plain?: boolean }): ReactNode {
  const out: ReactNode[] = [];
  let from = 0;
  // "K-Q" never breaks over a line.
  const words = (t: string) => t.replace(/\b([2-9TJQKA])-(?=[2-9TJQKA]\b)/g, "$1\u2011");
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index;
    if (at > from) out.push(words(text.slice(from, at)));
    from = at + m[0].length;
    const [, bold, italic, cards, term, shown] = m;
    if (bold !== undefined)
      out.push(
        <strong key={at}>
          <Inline text={bold} plain={plain} />
        </strong>,
      );
    else if (italic !== undefined)
      out.push(
        <em key={at}>
          <Inline text={italic} plain={plain} />
        </em>,
      );
    else if (cards !== undefined) {
      const drawn = <Cards key={at} cards={(cards.match(/[2-9TJQKA][shdc]/g) ?? []) as Card[]} />;
      // A full stop after a card stays with it instead of starting the next line.
      const stop = text.slice(from).match(/^[.,;:?!)”’]+/)?.[0];
      if (stop) {
        from += stop.length;
        out.push(
          <span className="tr-nobr" key={at}>
            {drawn}
            {stop}
          </span>,
        );
      } else out.push(drawn);
    } else if (term !== undefined) out.push(<Term key={at} id={term} text={shown} plain={plain} />);
  }
  if (from < text.length) out.push(words(text.slice(from)));
  // Told apart by where they are: text never moves within its line.
  return createElement(Fragment, null, ...out);
}

/** `plain`: inside something already tappable, where a button can't go. */
function Term({ id, text, plain }: { id: string; text?: string; plain: boolean }) {
  const { term, open } = useTerm(id);
  const words = text ?? term ?? id.replaceAll("-", " ");
  if (plain || term === undefined) return <>{words}</>;
  return (
    <button type="button" className="tr-term" onClick={() => open()}>
      {words}
    </button>
  );
}

type Chunk = { t: "p" | "h"; text: string } | { t: "ul" | "ol"; items: string[] };

export function chunksOf(text: string): Chunk[] {
  const out: Chunk[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) out.push({ t: "p", text: para.join(" ") });
    para = [];
  };
  for (const raw of text.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    const list = line.match(/^(-|\d+\.)\s+(.*)$/);
    if (!line) flush();
    else if (line.startsWith("### ")) {
      flush();
      out.push({ t: "h", text: line.slice(4) });
    } else if (list) {
      flush();
      const t = list[1] === "-" ? "ul" : "ol";
      const last = out.at(-1);
      if (last && last.t === t && "items" in last) last.items.push(list[2] as string);
      else out.push({ t, items: [list[2] as string] });
    } else {
      const last = out.at(-1);
      // A list item carried onto the next line of the source.
      if (/^\s/.test(raw) && !para.length && last && "items" in last)
        last.items[last.items.length - 1] += ` ${line}`;
      else para.push(line);
    }
  }
  flush();
  return out;
}

export function Prose({ text, className }: { text: string; className?: string }) {
  return (
    <div className={className ? `tr-prose ${className}` : "tr-prose"}>
      {chunksOf(text).map((c, i) => {
        const key = `${c.t}${i}`;
        if (c.t === "h")
          return (
            <h3 key={key}>
              <Inline text={c.text} />
            </h3>
          );
        if (c.t === "p")
          return (
            <p key={key}>
              <Inline text={c.text} />
            </p>
          );
        const items = "items" in c ? c.items : [];
        const lis = items.map((item, n) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a list in the text never moves.
          <li key={n}>
            <Inline text={item} />
          </li>
        ));
        return c.t === "ol" ? <ol key={key}>{lis}</ol> : <ul key={key}>{lis}</ul>;
      })}
    </div>
  );
}

/** `Text` with the marks taken out, for a label a screen reader or a title gets. */
export function plainText(text: string): string {
  return text
    .replace(/\*\*|\*/g, "")
    .replace(/\{([a-z0-9-]+)\|([^}]+)\}/g, "$2")
    .replace(/\{([a-z0-9-]+)\}/g, (_, id: string) => id.replaceAll("-", " "))
    .replace(/\[([^\]]+)\]/g, (_, cards: string) =>
      (cards.match(/[2-9TJQKA][shdc]/g) ?? [cards])
        .map((c) => (c.length === 2 ? rankText(c as Card) + suitSymbol(c as Card) : c))
        .join(" "),
    );
}
