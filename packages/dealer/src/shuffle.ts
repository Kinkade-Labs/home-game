/**
 * The shuffle. Every deck is a Fisher-Yates shuffle of a fresh 52 driven by a source of random
 * numbers. At the table that source is `cryptoRandom()`: the Web Crypto API's
 * `crypto.getRandomValues`, a cryptographically secure generator, inside the table's Durable
 * Object. Tests pass `seededRandom(seed)` instead, so a hand can be replayed exactly; nothing at the
 * table ever uses a seed.
 */
import { type Card, freshDeck } from "./cards";

/** A source of uniformly random 32-bit unsigned integers. */
export interface Random {
  nextUint32(): number;
}

/** The table's source: Web Crypto's secure generator, 256 numbers fetched at a time. */
export function cryptoRandom(): Random {
  const buffer = new Uint32Array(256);
  let index = buffer.length;
  return {
    nextUint32() {
      if (index >= buffer.length) {
        crypto.getRandomValues(buffer);
        index = 0;
      }
      return buffer[index++] as number;
    },
  };
}

/** For tests only: a small, fast, seedable generator (sfc32), so a test's deck is the same every run. */
export function seededRandom(seed: number): Random {
  let a = 0x9e3779b9;
  let b = 0x243f6a88;
  let c = 0xb7e15162;
  let d = seed >>> 0;
  const next = () => {
    a >>>= 0;
    b >>>= 0;
    c >>>= 0;
    d >>>= 0;
    let t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    t = (t + d) | 0;
    c = (c + t) | 0;
    return t >>> 0;
  };
  for (let i = 0; i < 15; i++) next();
  return { nextUint32: next };
}

/**
 * A uniformly random integer in [0, n), with no modulo bias: draws that fall in the uneven tail of
 * the 32-bit range are thrown away and drawn again.
 */
export function randomBelow(random: Random, n: number): number {
  if (!Number.isInteger(n) || n <= 0 || n > 0x1_0000_0000) throw new Error(`Bad range: ${n}`);
  const limit = 0x1_0000_0000 - (0x1_0000_0000 % n);
  for (;;) {
    const value = random.nextUint32();
    if (value < limit) return value % n;
  }
}

/** Fisher-Yates: a uniformly random permutation of `items`, as a new array. */
export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomBelow(random, i + 1);
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/** A shuffled 52-card deck. The top of the deck is the end of the array (`deck.pop()` deals). */
export function shuffledDeck(random: Random): Card[] {
  return shuffle(freshDeck(), random);
}
