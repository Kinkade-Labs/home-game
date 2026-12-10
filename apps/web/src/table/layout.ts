/**
 * Where the seats go round the table, for 2 to 10 places, with your own seat at the bottom.
 * 2G lays out eight (you and seven others); its positions are slots A–G here, kept exactly, and the
 * other counts use those slots and a few more in between. Positions are % of the table (`.room`):
 * the seat's centre, the bet in front of it, and where the dealer button sits when it's theirs.
 */

type Pt = readonly [number, number];
interface Slot {
  seat: Pt;
  bet: Pt;
}

// Desktop: 1C's `#s-…` and `#b-…` positions (2G's, the top seats a little lower), clockwise from your left.
const DESK: Record<string, Slot> = {
  bottom: { seat: [50, 89], bet: [50, 61] },
  A: { seat: [21, 74], bet: [31, 66] }, // Chris
  B1: { seat: [5, 58], bet: [16, 56] },
  B: { seat: [6, 44], bet: [17, 47] }, // Sam
  B2: { seat: [9, 27], bet: [20, 36] },
  C: { seat: [24, 15], bet: [32, 30] }, // Alex
  C9: { seat: [28, 11], bet: [34, 26] },
  Cp: { seat: [37, 9], bet: [41, 24] },
  D: { seat: [50, 11], bet: [50, 27] }, // Marcus
  Ep: { seat: [63, 9], bet: [59, 24] },
  E9: { seat: [72, 11], bet: [66, 26] },
  E: { seat: [76, 15], bet: [68, 30] }, // Dev
  F2: { seat: [91, 27], bet: [80, 36] },
  F: { seat: [94, 44], bet: [83, 47] }, // Tyler
  F1: { seat: [95, 58], bet: [84, 56] },
  G: { seat: [79, 74], bet: [69, 66] }, // Nate
};

// Phone: 1C's phone positions (2G's); the side seats' bets sit below the board.
const PHONE: Record<string, Slot> = {
  bottom: { seat: [50, 90], bet: [50, 64] },
  A: { seat: [16, 67], bet: [31, 61] },
  B1: { seat: [9, 55], bet: [22, 60] },
  B: { seat: [10, 43], bet: [24, 51] },
  B2: { seat: [10, 31], bet: [22, 27] },
  C: { seat: [19, 19], bet: [31, 27] },
  C9: { seat: [24, 15], bet: [34, 24] },
  Cp: { seat: [37, 8], bet: [40, 20] },
  D: { seat: [50, 7], bet: [50, 20] },
  Ep: { seat: [63, 8], bet: [60, 20] },
  E9: { seat: [76, 15], bet: [66, 24] },
  E: { seat: [81, 19], bet: [69, 27] },
  F2: { seat: [90, 31], bet: [78, 27] },
  F: { seat: [90, 43], bet: [76, 51] },
  F1: { seat: [91, 55], bet: [78, 60] },
  G: { seat: [84, 67], bet: [69, 61] },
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
  bet: Pt;
  dealer: Pt;
}

/** The dealer button: a little way from the seat towards the middle, and to its side (2G's D). */
function dealerFor(seat: Pt, phone: boolean, bottom: boolean): Pt {
  if (bottom) return phone ? [68, 70] : [64, 70];
  const [w, h] = phone ? [390, 560] : [1000, 540];
  const centre: Pt = phone ? [50, 40] : [50, 46];
  const dx = ((centre[0] - seat[0]) / 100) * w;
  const dy = ((centre[1] - seat[1]) / 100) * h;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const [along, side] = phone ? [50, 50] : [54, 70];
  // To the clockwise side of the line to the middle (2G: Marcus's D sits to his right).
  const px = uy;
  const py = -ux;
  const x = seat[0] + ((ux * along + px * side) / w) * 100;
  const y = seat[1] + ((uy * along + py * side) / h) * 100;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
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
    places.push({ seat: slot.seat, bet: slot.bet, dealer: dealerFor(slot.seat, phone, k === 0) });
  }
  return places;
}

// ---------------------------------------------------------------------------------------------
// Stud (3A): no board, so the felt is a tall stadium between two columns of seats, three a side,
// you at the foot, each seat's cards in a row on the felt in front of it (towards the middle).
// ---------------------------------------------------------------------------------------------

/** A stud place: the seat, its bet, and which way its row of cards runs ("b": below it). */
export interface StudPlace extends Place {
  side: "l" | "r" | "b";
}

interface StudSlot {
  seat: Pt;
  bet: Pt;
  side: "l" | "r" | "b";
}

// 3A's positions: the left column (L1 top … L3), the right (R1 top … R3), a seat at the top in
// the middle (T) and two low corners (L4, R4) for the rare table of more than seven.
const STUD_PHONE: Record<string, StudSlot> = {
  bottom: { seat: [50, 90], bet: [50, 65], side: "r" },
  L1: { seat: [12, 9], bet: [33, 16], side: "r" },
  L2: { seat: [10, 33], bet: [31, 40], side: "r" },
  L3: { seat: [12, 57], bet: [33, 64], side: "r" },
  L4: { seat: [10, 76], bet: [31, 72], side: "r" },
  R1: { seat: [88, 9], bet: [67, 16], side: "l" },
  R2: { seat: [90, 33], bet: [69, 40], side: "l" },
  R3: { seat: [88, 57], bet: [67, 64], side: "l" },
  R4: { seat: [90, 76], bet: [69, 72], side: "l" },
  T: { seat: [50, 5], bet: [50, 26], side: "b" },
};

const STUD_DESK: Record<string, StudSlot> = {
  bottom: { seat: [50, 89], bet: [50, 62], side: "r" },
  L1: { seat: [13, 12], bet: [29, 22], side: "r" },
  L2: { seat: [9, 39], bet: [26, 49], side: "r" },
  L3: { seat: [13, 66], bet: [29, 76], side: "r" },
  L4: { seat: [9, 86], bet: [26, 84], side: "r" },
  R1: { seat: [87, 12], bet: [71, 22], side: "l" },
  R2: { seat: [91, 39], bet: [74, 49], side: "l" },
  R3: { seat: [87, 66], bet: [71, 76], side: "l" },
  R4: { seat: [91, 86], bet: [74, 84], side: "l" },
  T: { seat: [50, 8], bet: [50, 30], side: "b" },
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
      bet: slot.bet,
      dealer: slot.seat,
      side: slot.side,
    };
  });
  return places;
}
