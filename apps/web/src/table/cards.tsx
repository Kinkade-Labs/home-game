/** Playing cards as 2G draws them: a face (`.pc`), a small one in the log (`.pc.xs`), an empty slot. */
import type { Card } from "@home-game/dealer";

const SUIT: Record<string, string> = { s: "♠", h: "♥", d: "♦", c: "♣" };
const SUIT_NAME: Record<string, string> = { s: "spades", h: "hearts", d: "diamonds", c: "clubs" };

export function rankText(card: Card): string {
  const r = card[0] as string;
  return r === "T" ? "10" : r;
}

export function suitOf(card: Card): string {
  return card[1] as string;
}

export function suitSymbol(card: Card): string {
  return SUIT[suitOf(card)] ?? "";
}

/** "A hearts", for screen readers. */
export function cardName(card: Card): string {
  return `${rankText(card)} ${SUIT_NAME[suitOf(card)] ?? ""}`;
}

/** "A♥ K♥", for plain text. */
export function cardsText(cards: Card[]): string {
  return cards.map((c) => rankText(c) + suitSymbol(c)).join(" ");
}

export function CardFace({ card, className }: { card: Card; className?: string }) {
  const s = suitSymbol(card);
  return (
    <span className={className ? `pc ${className}` : "pc"} data-s={suitOf(card)}>
      {rankText(card)}
      <i>{s}</i>
      <span className="big">{s}</span>
    </span>
  );
}

/** A card in a line of text (the log): 2G's `.pc.xs`. */
export function CardXs({ card }: { card: Card }) {
  return (
    <span className="pc xs" data-s={suitOf(card)}>
      {rankText(card)}
      <i>{suitSymbol(card)}</i>
    </span>
  );
}

export function CardsXs({ cards }: { cards: Card[] }) {
  return (
    <>
      {cards.map((c, i) => (
        <span key={c}>
          {i > 0 ? " " : null}
          <CardXs card={c} />
        </span>
      ))}
    </>
  );
}
