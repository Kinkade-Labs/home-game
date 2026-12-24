/**
 * PRACTICE ONLY: a stacked deck, so a demo hand deals the cards it's about. Real games never use
 * this: their tables (apps/worker/src/table-room.ts) shuffle with `cryptoRandom()` and nothing
 * else. The practice table (apps/worker/src/practice-room.ts), training's spots and daily hands
 * (packages/training) and the tests import it.
 */
import { type Card, cards, freshDeck } from "../cards";
import { type Random, seededRandom } from "../shuffle";

/**
 * A Random whose shuffles come out as asked: each argument is one shuffle's cards in the order
 * they're dealt (the rest of the deck follows, in no particular order). It drives Fisher-Yates
 * (shuffle.ts) to put each wanted card in place; after the stacked shuffles it's a seeded random.
 */
export function stackedRandom(...shuffles: Card[][]): Random {
  const queue: number[] = [];
  for (const dealt of shuffles) {
    if (new Set(dealt).size !== dealt.length) throw new Error(`A card twice in ${dealt.join(" ")}`);
    const rest = freshDeck().filter((c) => !dealt.includes(c));
    const wanted = [...rest, ...[...dealt].reverse()];
    const deck = freshDeck();
    for (let i = deck.length - 1; i > 0; i--) {
      const j = deck.indexOf(wanted[i] as Card);
      queue.push(j);
      [deck[i], deck[j]] = [deck[j] as Card, deck[i] as Card];
    }
  }
  const after = seededRandom(99);
  return { nextUint32: () => queue.shift() ?? after.nextUint32() };
}

/**
 * The cards of one hand in the order the dealer deals them: hole cards one at a time round the
 * table from the left of the button (the button last), then the board.
 */
export function dealing(
  seatOrder: string[],
  button: string,
  holes: Record<string, string>,
  board = "",
): Card[] {
  const at = seatOrder.indexOf(button);
  const order = [...seatOrder.slice(at + 1), ...seatOrder.slice(0, at + 1)];
  const hands = order.map((id) => cards(holes[id] ?? ""));
  const size = Math.max(...hands.map((h) => h.length));
  const out: Card[] = [];
  for (let round = 0; round < size; round++) {
    for (const h of hands) {
      const card = h[round];
      if (!card) throw new Error("Give every player the same number of hole cards.");
      out.push(card);
    }
  }
  return [...out, ...cards(board)];
}
