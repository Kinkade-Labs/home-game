/**
 * Where the seats go round the table, for 2 to 10 places, with your own seat at the bottom.
 * 2G lays out eight (you and seven others); its positions are slots A–G here, and the
 * other counts use those slots and a few more in between. Positions are % of the table (`.room`):
 * the seat's centre. Bets and the dealer button travel with the seat.
 */

type Pt = readonly [number, number];
interface Slot {
  seat: Pt;
}

// Desktop: 1C's seat positions (2G's, the top seats a little lower), clockwise from your left.
const DESK: Record<string, Slot> = {
  bottom: { seat: [50, 89] },
  A: { seat: [21, 74] }, // Chris
  B1: { seat: [7, 60] },
  B: { seat: [6, 44] }, // Sam
  B2: { seat: [9, 25] },
  C: { seat: [24, 15] }, // Alex
  C9: { seat: [28, 11] },
  Cp: { seat: [37, 9] },
  D: { seat: [50, 11] }, // Marcus
  Ep: { seat: [63, 9] },
  E9: { seat: [72, 11] },
  E: { seat: [76, 15] }, // Dev
  F2: { seat: [91, 25] },
  F: { seat: [94, 44] }, // Tyler
  F1: { seat: [93, 60] },
  G: { seat: [79, 74] }, // Nate
};

// Three top seats and up to three on each rail. Leave the lower middle for the viewer.
const PHONE: Record<string, Slot> = {
  bottom: { seat: [50, 88] },
  A: { seat: [12, 70] },
  B1: { seat: [12, 50] },
  B: { seat: [12, 40] },
  B2: { seat: [12, 29] },
  C: { seat: [15, 10] },
  C9: { seat: [15, 9] },
  Cp: { seat: [38, 10] },
  D: { seat: [50, 10] },
  Ep: { seat: [62, 10] },
  E9: { seat: [85, 9] },
  E: { seat: [85, 10] },
  F2: { seat: [88, 29] },
  F: { seat: [88, 40] },
  F1: { seat: [88, 50] },
  G: { seat: [88, 70] },
};

/** The slots for the other seats, clockwise from your left, by how many others there are. */
const OTHERS: Record<number, string[]> = {
  1: ["D"],
  2: ["C", "E"],
  3: ["B", "D", "F"],
  4: ["B", "C", "E", "F"],
  5: ["B", "C", "D", "E", "F"],
  6: ["A", "B", "C", "E", "F", "G"],
  7: ["A", "B", "C", "D", "E", "F", "G"],
  8: ["A", "B", "C", "Cp", "Ep", "E", "F", "G"],
  9: ["A", "B1", "B2", "C9", "D", "E9", "F2", "F1", "G"],
};

export interface Place {
  seat: Pt;
  dealer: "left" | "right" | "above" | "below";
}

/** The disc is attached to the seat. Its resting position follows the measured seat and card edges. */
function dealerFor([x, y]: Pt): Place["dealer"] {
  if (x === 50) return y > 50 ? "above" : "below";
  return x > 50 ? "left" : "right";
}

/**
 * The places for a table of `count` seats, as seen from seat `bottom` (yours, or seat 0 when you
 * aren't seated): index i is seat i's place.
 */
export function placesFor(count: number, bottom: number, phone: boolean): Place[] {
  const n = Math.max(2, Math.min(10, count));
  const slots = phone ? PHONE : DESK;
  const names = ["bottom", ...(OTHERS[n - 1] ?? [])];
  const places: Place[] = [];
  for (let seat = 0; seat < n; seat++) {
    const k = (((seat - bottom) % n) + n) % n;
    const slot = slots[names[k] as string] as Slot;
    places.push({ seat: slot.seat, dealer: dealerFor(slot.seat) });
  }
  return places;
}

// ---------------------------------------------------------------------------------------------
// Stud (3A): no board, so the felt is a tall stadium between two columns of seats, three a side,
// you at the foot, each seat's cards in a row on the felt in front of it (towards the middle).
// ---------------------------------------------------------------------------------------------

/** A stud place: the seat, and which way its row of cards runs ("b": below it). */
export interface StudPlace extends Place {
  side: "l" | "r" | "b";
}

interface StudSlot {
  seat: Pt;
  side: "l" | "r" | "b";
}

// 3A's positions: the left column (L1 top … L3), the right (R1 top … R3), a seat at the top in
// the middle (T) and two low corners (L4, R4) for the rare table of more than seven.
const STUD_PHONE: Record<string, StudSlot> = {
  bottom: { seat: [50, 90], side: "r" },
  L1: { seat: [12, 11], side: "r" },
  L2: { seat: [10, 33], side: "r" },
  L3: { seat: [12, 57], side: "r" },
  L4: { seat: [10, 76], side: "r" },
  R1: { seat: [88, 11], side: "l" },
  R2: { seat: [90, 33], side: "l" },
  R3: { seat: [88, 57], side: "l" },
  R4: { seat: [90, 76], side: "l" },
  T: { seat: [50, 5], side: "b" },
};

const STUD_DESK: Record<string, StudSlot> = {
  bottom: { seat: [50, 89], side: "r" },
  L1: { seat: [13, 12], side: "r" },
  L2: { seat: [9, 39], side: "r" },
  L3: { seat: [13, 66], side: "r" },
  L4: { seat: [9, 86], side: "r" },
  R1: { seat: [87, 12], side: "l" },
  R2: { seat: [91, 39], side: "l" },
  R3: { seat: [87, 66], side: "l" },
  R4: { seat: [91, 86], side: "l" },
  T: { seat: [50, 8], side: "b" },
};

/** The stud slots for the other seats, clockwise from your left, by how many others there are. */
const STUD_OTHERS: Record<number, string[]> = {
  1: ["L1"],
  2: ["L2", "R2"],
  3: ["L2", "L1", "R2"],
  4: ["L2", "L1", "R1", "R2"],
  5: ["L3", "L2", "L1", "R1", "R2"],
  6: ["L3", "L2", "L1", "R1", "R2", "R3"],
  7: ["L3", "L2", "L1", "T", "R1", "R2", "R3"],
  8: ["L4", "L3", "L2", "L1", "R1", "R2", "R3", "R4"],
  9: ["L4", "L3", "L2", "L1", "T", "R1", "R2", "R3", "R4"],
};

/**
 * Stud's places for the seats taken (`taken`: seat indexes, in seat order), seen from seat
 * `bottom` (yours): index i is seat i's place, or undefined for an empty seat (stud lays out only
 * the players; a watcher sees the usual oval, with its empty seats).
 */
export function studPlacesFor(
  seatCount: number,
  taken: number[],
  bottom: number,
  phone: boolean,
): (StudPlace | undefined)[] {
  const slots = phone ? STUD_PHONE : STUD_DESK;
  const n = Math.max(1, taken.length);
  const others = STUD_OTHERS[Math.min(9, n - 1)] ?? [];
  // Clockwise from your seat.
  const order = [...taken].sort(
    (a, b) =>
      ((((a - bottom) % seatCount) + seatCount) % seatCount) -
      ((((b - bottom) % seatCount) + seatCount) % seatCount),
  );
  const places: (StudPlace | undefined)[] = Array.from({ length: seatCount }, () => undefined);
  order.forEach((seat, k) => {
    const slot = slots[k === 0 ? "bottom" : (others[k - 1] ?? "T")] as StudSlot;
    places[seat] = {
      seat: slot.seat,
      dealer: dealerFor(slot.seat),
      side: slot.side,
    };
  });
  return places;
}

type Box = Pick<DOMRect, "left" | "top" | "right" | "bottom">;

/** Nearest clear position on the inward side of the seat, including the disc outline. */
export function discCenter(seat: Box, room: Box, obstacles: Box[], diameter: number): Pt {
  const x = (seat.left + seat.right) / 2;
  const y = (seat.top + seat.bottom) / 2;
  const dx = (room.left + room.right) / 2 - x;
  const dy = (room.top + room.bottom) / 2 - y;
  const pad = diameter / 2 + 5;
  const boxes = [seat, ...obstacles].map((b) => ({
    left: b.left - pad,
    right: b.right + pad,
    top: b.top - pad,
    bottom: b.bottom + pad,
  }));
  const xs = [x, room.left + pad, room.right - pad, ...boxes.flatMap((b) => [b.left, b.right])];
  const ys = [y, room.top + pad, room.bottom - pad, ...boxes.flatMap((b) => [b.top, b.bottom])];
  let best: Pt = [x, y];
  let score = Infinity;
  for (const cx of xs) {
    if (cx < room.left + pad || cx > room.right - pad) continue;
    for (const cy of ys) {
      if (cy < room.top + pad || cy > room.bottom - pad) continue;
      const toward = ((cx - x) * dx + (cy - y) * dy) / Math.max(1, Math.hypot(dx, dy));
      const cost = Math.hypot(cx - x, cy - y) - 0.65 * toward;
      if (
        cost >= score ||
        boxes.some((b) => cx > b.left && cx < b.right && cy > b.top && cy < b.bottom)
      )
        continue;
      score = cost;
      best = [cx, cy];
    }
  }
  return best;
}
