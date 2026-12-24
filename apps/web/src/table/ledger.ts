/** Someone's money at a cash game right now, from the table's ledger and their seat. */
import type { TableView } from "@home-game/dealer";

/** Chips in the pot and a rebuy on its way are still theirs, so `net` counts both. */
export function standing(view: TableView, player: string) {
  const { boughtIn, cashedOut } = view.ledger[player] ?? { boughtIn: 0, cashedOut: 0 };
  const seat = view.seats.find((s) => s?.player === player);
  const stack = seat?.stack ?? 0;
  const committed = seat?.inPot ?? 0;
  const queued = seat?.queuedRebuy ?? 0;
  const net = stack + committed + queued + cashedOut - boughtIn;
  return { seat, boughtIn, cashedOut, stack, committed, queued, net };
}
