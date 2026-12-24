/** Outs: which cards really put you in front, and the two-and-four shortcut beside the exact answer. */
import type { Card } from "@home-game/dealer";
import {
  equity,
  handScore,
  outsAgainst,
  outsToEquity,
  readHand,
  ruleOfTwoAndFour,
} from "@home-game/training/poker";
import { useMemo, useState } from "react";
import { cardName } from "../../table/cards";
import type { ToolProps } from "../blocks";
import { Inline, InlineCard } from "../text";
import { plural } from "../words";
import { boardIn, CardsIn, cardsIn, Figures, readCards, Say, slots } from "./parts";

export interface OutsRead {
  /** You're the one in front: the outs below are theirs. */
  ahead: boolean;
  mine: string;
  theirs: string | null;
  groups: { makes: string; cards: Card[] }[];
  /** They look like outs and aren't, or might not be. */
  dirty: { why: string; cards: Card[] }[];
  ties: Card[];
  clean: number;
  /** Hit one of them on the next card, and by the river. Exact. */
  next: number;
  river: number | null;
  /** Really winning, everything dealt out; only against two cards you can see. */
  real: number | null;
}

const MAKES: Record<string, string> = {
  "straight-flush": "A straight flush",
  quads: "Quads",
  "full-house": "A full house",
  flush: "A flush",
  straight: "A straight",
  set: "A set",
  trips: "Trips",
  "two-pair": "Two pair",
  pair: "A pair",
};
const order = "AKQJT98765432";
const sorted = (cards: Card[]) =>
  [...cards].sort(
    (a, b) =>
      "shdc".indexOf(a[1] as string) - "shdc".indexOf(b[1] as string) ||
      order.indexOf(a[0] as string) - order.indexOf(b[0] as string),
  );
const over = (card: Card, board: Card[]) =>
  board.every((b) => order.indexOf(card[0] as string) < order.indexOf(b[0] as string));
const article = (label: string) =>
  /^(overpair|under-pair|ace|eight)/.test(label)
    ? `an ${label}`
    : /^(flush|full house|bottom|top set|middle set|[a-z]+-high (straight|flush))/.test(label)
      ? `a ${label}`
      : label;

export function readOuts(hand: Card[], board: Card[], villain: Card[] | null): OutsRead {
  const mine = readHand(hand, board);
  const two = board.length === 3;
  if (!villain) {
    const groups = mine.outGroups.map((g) => ({ makes: g.makes, cards: [...g.cards] }));
    const made = new Set(mine.outs);
    const onBoard = new Set(board.map((c) => c[0]));
    const suits = (c: Card) => board.filter((b) => b[1] === c[1]).length;
    const isDirty = (c: Card, makes: string) =>
      !["full-house", "quads", "straight-flush"].includes(makes) &&
      (onBoard.has(c[0])
        ? "It pairs the board, and that fills up sets and two pair"
        : makes === "straight" && suits(c) >= 2
          ? "It puts three of a suit out there, so a flush may have come in"
          : null);
    const dirty = new Map<string, Card[]>();
    const clean: OutsRead["groups"] = [];
    for (const g of groups) {
      const keep: Card[] = [];
      for (const c of g.cards) {
        if (g.makes === "pair" && !over(c, board)) continue;
        const why = made.has(c)
          ? isDirty(c, g.makes)
          : mine.made.kind === "ace-high" ||
              mine.made.kind === "high-card" ||
              mine.made.category === "pair"
            ? "Good if a bigger pair is enough"
            : null;
        if (why) dirty.set(why, [...(dirty.get(why) ?? []), c]);
        else keep.push(c);
      }
      if (keep.length) clean.push({ makes: MAKES[g.makes] ?? g.makes, cards: sorted(keep) });
    }
    const n = clean.reduce((s, g) => s + g.cards.length, 0);
    return {
      ahead: false,
      mine: mine.summary,
      theirs: null,
      groups: clean,
      dirty: [...dirty].map(([why, cards]) => ({ why, cards: sorted(cards) })),
      ties: [],
      clean: n,
      next: outsToEquity(n, 1, two ? 47 : 46),
      river: two ? outsToEquity(n, 2, 47) : null,
      real: null,
    };
  }
  const them = readHand(villain, board);
  const gap = handScore([...hand, ...board]) - handScore([...villain, ...board]);
  const ahead = gap > 0;
  // Whoever's behind is the one counting.
  const [who, other, read] = ahead ? [villain, hand, them] : [hand, villain, mine];
  const { wins, ties } = outsAgainst(who, other, board) as { wins: Card[]; ties: Card[] };
  const good = new Set(wins);
  const groups: OutsRead["groups"] = [];
  const dirty = new Map<string, Card[]>();
  const used = new Set<Card>();
  for (const g of read.outGroups) {
    const keep = g.cards.filter((c) => good.has(c));
    for (const c of g.cards) {
      used.add(c);
      // One of theirs can't come either.
      if (good.has(c) || ties.includes(c) || other.includes(c)) continue;
      // Nobody counts a small pair as an out; people do count an overcard.
      if (g.makes === "pair" && !over(c, board)) continue;
      const now = readHand(other, [...board, c]).made.label;
      const why = `${ahead ? "You'd" : "They'd"} have ${article(now)}`;
      dirty.set(why, [...(dirty.get(why) ?? []), c]);
    }
    if (keep.length) groups.push({ makes: MAKES[g.makes] ?? g.makes, cards: sorted(keep) });
  }
  const rest = wins.filter((c) => !used.has(c));
  if (rest.length) groups.push({ makes: "The board does it for you", cards: sorted(rest) });
  const unseen = two ? 45 : 44;
  return {
    ahead,
    mine: mine.summary,
    theirs: them.summary,
    groups,
    dirty: [...dirty].map(([why, cards]) => ({ why, cards: sorted(cards) })),
    ties: sorted(ties),
    clean: wins.length,
    next: outsToEquity(wins.length, 1, unseen),
    river: two ? outsToEquity(wins.length, 2, unseen) : null,
    real: equity({ hand: who, range: other.join(""), board }).equity,
  };
}

const pct = (x: number) => `${Math.round(x * 100)}%`;
const tenth = (x: number) => `${Number((x * 100).toFixed(1))}%`;

export default function Outs({ preset }: ToolProps) {
  const [hand, setHand] = useState(() => slots(readCards(preset.hand ?? "9h 8h"), 2));
  const [board, setBoard] = useState(() => slots(readCards(preset.board ?? "Kh 7c 6h"), 4));
  const [theirs, setTheirs] = useState(() =>
    slots(readCards(preset.villain ?? (preset.hand ? "" : "Kc 7d")), 2),
  );
  const mine = useMemo(() => cardsIn(hand), [hand]);
  const out = useMemo(() => boardIn(board), [board]);
  const villain = useMemo(() => cardsIn(theirs), [theirs]);
  const read = useMemo(
    () =>
      mine.length === 2 && out.length >= 3
        ? readOuts(mine, out, villain.length === 2 ? villain : null)
        : null,
    [mine, out, villain],
  );
  const two = out.length === 3;
  const n = read?.clean ?? 0;
  const trimmed = n > 8 && two ? n * 4 - (n - 8) : null;
  const says = !read
    ? mine.length < 2
      ? "Tap your two cards in."
      : "Outs need a flop. Tap it in."
    : read.ahead
      ? n
        ? `You're in front with ${read.mine}. They have **${plural(n, "out")}**: about ${pct(read.river ?? read.next)} to catch you.`
        : "You're in front, and no single card changes that."
      : n
        ? `You have **${plural(n, "out")}**: about **${pct(read.river ?? read.next)}** to get there${two ? " by the river" : ""}.`
        : read.theirs
          ? "No card puts you in front. You'd need two."
          : "Nothing clean to draw to.";
  return (
    <div className="tl">
      <Say text={says} />
      <CardsIn
        groups={[
          { id: "hand", label: "You", slots: hand, onChange: setHand },
          { id: "board", label: "Board", slots: board, onChange: setBoard, board: true },
          {
            id: "them",
            label: "Them",
            note: villain.length ? undefined : "if you know",
            slots: theirs,
            onChange: setTheirs,
          },
        ]}
      />
      {villain.length > 0 && (
        <p className="tl-deal">
          <button type="button" className="tr-quiet" onClick={() => setTheirs([null, null])}>
            I don't know what they have
          </button>
        </p>
      )}
      {read && (
        <>
          <p className="tl-means">
            You have {read.mine}.{read.theirs && ` They have ${read.theirs}.`}
          </p>
          <div className="tl-outs">
            {read.groups.map((g) => (
              <OutGroup key={g.makes} title={g.makes} cards={g.cards} />
            ))}
            {read.dirty.map((g) => (
              <OutGroup
                key={g.why}
                title={g.why}
                cards={g.cards}
                not={read.theirs ? "not an out" : "maybe"}
              />
            ))}
            {read.ties.length > 0 && (
              <OutGroup title="Splits the pot" cards={read.ties} not="half an out" />
            )}
          </div>
          {n > 0 && (
            <>
              <table className="tl-run">
                <thead>
                  <tr>
                    <th scope="col">{plural(n, "out")}</th>
                    <th scope="col">Shortcut</th>
                    <th scope="col">Exactly</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Next card</th>
                    <td className="fig">
                      {n} × 2 = {pct(ruleOfTwoAndFour(n, 1))}
                    </td>
                    <td className="fig">{tenth(read.next)}</td>
                  </tr>
                  {read.river !== null && (
                    <tr>
                      <th scope="row">By the river</th>
                      <td className="fig">
                        {n} × 4 = {pct(ruleOfTwoAndFour(n, 2))}
                      </td>
                      <td className="fig">{tenth(read.river)}</td>
                    </tr>
                  )}
                </tbody>
              </table>
              {trimmed !== null && (
                <p className="tr-note">
                  Four an out runs high past eight outs. Take one off for each extra: {trimmed}%.
                </p>
              )}
              {read.real !== null && (
                <Figures
                  rows={[
                    {
                      label: read.ahead ? "How often they really win" : "How often you really win",
                      value: tenth(read.real),
                      note: two
                        ? "Every turn and river dealt: runner-runner counts, and so does getting caught again."
                        : "Every river dealt.",
                    },
                  ]}
                />
              )}
              <p className="tr-note">
                <Inline
                  text={
                    two
                      ? "Use the river number only when you'll see both cards: you're all in, or nobody's betting the turn. Otherwise it's one card at a time."
                      : "One card to come, so it's twos."
                  }
                />
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}

function OutGroup({ title, cards, not }: { title: string; cards: Card[]; not?: string }) {
  return (
    <section data-not={not} aria-label={`${title}: ${cards.map(cardName).join(", ")}`}>
      <h3>
        {title}
        <b className="fig">{not ?? cards.length}</b>
      </h3>
      <p>
        {cards.map((c) => (
          <InlineCard key={c} card={c} />
        ))}
      </p>
    </section>
  );
}
