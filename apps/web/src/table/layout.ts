/** Seat centres in percentages of the felt container. The hero stays at the bottom. */
type Pt = readonly [number, number];

// Walk up the left rail, then mirror it on the right. Even counts have one more
// opponent at the head. Keep the lower middle free for a five-card hand.
const PHONE: Record<number, Pt[]> = {
  2: [],
  3: [[24, 13]],
  4: [[12, 46]],
  5: [
    [12, 58],
    [26, 14],
  ],
  6: [
    [13, 65],
    [13, 27],
  ],
  7: [
    [14, 70],
    [12, 40],
    [28, 13],
  ],
  8: [
    [14, 70],
    [12, 42],
    [22, 15],
  ],
  9: [
    [13, 73],
    [12, 51],
    [13, 29],
    [33, 11],
  ],
  10: [
    [13, 73],
    [12, 53],
    [13, 32],
    [23, 12],
  ],
};

// Each left-hand seat has a matching spot inside the betting line. Mirror both
// across the pot. The upper corners bet diagonally, the low corners up the felt.
const DESK: Record<number, { seat: Pt; bet: Pt }[]> = {
  2: [],
  3: [{ seat: [15, 22], bet: [26, 34] }],
  4: [{ seat: [7, 47], bet: [20, 47] }],
  5: [
    { seat: [10, 64], bet: [23, 56] },
    { seat: [28, 13], bet: [35, 28] },
  ],
  6: [
    { seat: [18, 76], bet: [26, 61] },
    { seat: [18, 17], bet: [26, 32] },
  ],
  7: [
    { seat: [21, 77], bet: [28, 62] },
    { seat: [8, 35], bet: [21, 40] },
    { seat: [35, 12], bet: [39, 28] },
  ],
  8: [
    { seat: [24, 79], bet: [30, 63] },
    { seat: [7, 47], bet: [20, 47] },
    { seat: [24, 15], bet: [31, 30] },
  ],
  9: [
    { seat: [26, 80], bet: [32, 64] },
    { seat: [9, 62], bet: [21, 55] },
    { seat: [15, 22], bet: [26, 35] },
    { seat: [38, 11], bet: [41, 27] },
  ],
  10: [
    { seat: [28, 81], bet: [34, 65] },
    { seat: [11, 66], bet: [22, 56] },
    { seat: [11, 27], bet: [22, 37] },
    { seat: [28, 13], bet: [34, 28] },
  ],
};

export interface Place {
  seat: Pt;
  bet?: Pt;
  rail?: "high" | "mid" | "low";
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
export function placesFor(
  count: number,
  bottom: number,
  phone: boolean,
  taken?: number[],
): Place[] {
  // Empty positions remain available to a watcher choosing a seat. Once seated,
  // distribute only occupied seats, retaining their real indexes for actions.
  if (taken && taken.length < count && taken.includes(bottom)) {
    const ring = placesFor(taken.length, taken.indexOf(bottom), phone);
    const places = new Array<Place>(count);
    taken.forEach((seat, i) => {
      places[seat] = ring[i] as Place;
    });
    return places;
  }
  const n = Math.max(2, Math.min(10, count));
  const left: { seat: Pt; bet?: Pt }[] = phone
    ? (PHONE[n] ?? []).map((seat) => ({ seat }))
    : (DESK[n] ?? []);
  const ring: typeof left = [{ seat: [50, 88] }, ...left];
  if (n % 2 === 0) ring.push(phone ? { seat: [50, 10] } : { seat: [50, 11], bet: [50, 27] });
  for (const {
    seat: [x, y],
    bet,
  } of left.toReversed())
    ring.push({ seat: [100 - x, y], bet: bet ? [100 - bet[0], bet[1]] : undefined });
  return ring.map((_, index) => {
    const { seat, bet } = ring[(index - bottom + n) % n] as (typeof ring)[number];
    if (!phone) return { seat, bet, dealer: dealerFor(seat) };
    const y = seat[1];
    const rail = y < 25 || y > 80 ? undefined : y < 35 ? "high" : y > 55 ? "low" : "mid";
    return { seat, dealer: dealerFor(seat), rail };
  });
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
      rail: phone || k === 0 || slot.side === "b" ? undefined : slot.seat[1] > 50 ? "low" : "high",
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

/** Fit the whole playing surface after the action dock and any open panel have taken space.
 * Seat offsets, bets and cards all use the same coordinate system. */
export function fitTable(width: number, height: number, phone: boolean) {
  if (width <= 0 || height <= 0) return { scale: 1, width: 0, height: 0 };
  const baseWidth = phone ? 390 : 1100;
  const baseHeight = phone ? 540 : 610;
  const scale = Math.min(width / baseWidth, height / baseHeight, phone ? 1.2 : 1.4);
  return {
    scale,
    width: Math.min(width / scale, phone ? 440 : 1220),
    height: Math.min(height / scale, phone ? 680 : 710),
  };
}

/** Prefer the gap below the amount. On crowded rails try either side before going above. */
export function actionLabelPosition(
  bet: Box,
  width: number,
  height: number,
  obstacles: Box[],
  viewport: Pt,
): Pt {
  const x = (bet.left + bet.right - width) / 2;
  const y = (bet.top + bet.bottom - height) / 2;
  const below = bet.bottom + 3;
  const left = bet.left - width - 5,
    right = bet.right + 5;
  const candidates: Pt[] = [
    [x, below],
    [left, below],
    [right, below],
    [left, y],
    [right, y],
    [x, bet.top - height - 3],
  ];
  let best = candidates[0] as Pt;
  let least = Infinity;
  for (const [cx, cy] of candidates) {
    if (cx < 2 || cx + width > viewport[0] - 2 || cy < 2 || cy + height > viewport[1] - 2) continue;
    let area = 0;
    for (const b of obstacles) {
      area +=
        Math.max(0, Math.min(cx + width, b.right + 1) - Math.max(cx, b.left - 1)) *
        Math.max(0, Math.min(cy + height, b.bottom + 1) - Math.max(cy, b.top - 1));
    }
    if (area === 0) return [cx, cy];
    if (area < least) {
      least = area;
      best = [cx, cy];
    }
  }
  return best;
}
