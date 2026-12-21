import { expect, test } from "bun:test";
import { freshDeck } from "../src/cards";
import { cryptoRandom, randomBelow, shuffle, shuffledDeck } from "../src/shuffle";

test("the secure shuffle deals a full deck, including across buffer refills", () => {
  const random = cryptoRandom();
  const cards = freshDeck().sort();
  for (let i = 0; i < 10; i++) expect(shuffledDeck(random).sort()).toEqual(cards);
});

test("an uneven tail is redrawn before reducing to a deck index", () => {
  const values = [0xffffffff, 0, 51];
  const source = { nextUint32: () => values.shift() as number };
  expect(randomBelow(source, 52)).toBe(0);
  expect(randomBelow(source, 52)).toBe(51);
});

test("every sequence of legal swaps gives a different three-card order", () => {
  const orders = new Set<string>();
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++) {
      const choices = [i, j];
      orders.add(
        shuffle(["a", "b", "c"], { nextUint32: () => choices.shift() as number }).join(""),
      );
    }
  expect(orders.size).toBe(6);
});
