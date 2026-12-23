/**
 * Two accounts were one person (an admin's merge): the same log event under the username they
 * keep. What happened doesn't change, only whose name is on it. Only the fields that hold players
 * are touched, so a username that's also a word in the log ("fold", "plo") changes nothing else.
 */
import type { LogEvent } from "./table";

/** Fields whose text is a player. */
const PLAYER = new Set([
  "player",
  "host",
  "by",
  "approvedBy",
  "from",
  "to",
  "button",
  "proposedBy",
]);
/** Records keyed by player. */
const BY_PLAYER = new Set(["stacks", "ledger", "paidIn"]);

export function renamePlayer(event: LogEvent, from: string, to: string): LogEvent {
  const walk = (value: unknown, field: string): unknown => {
    if (typeof value === "string") return PLAYER.has(field) && value === from ? to : value;
    if (Array.isArray(value)) {
      return value.map((v) =>
        typeof v === "string" ? (field === "players" && v === from ? to : v) : walk(v, ""),
      );
    }
    if (!value || typeof value !== "object") return value;
    return Object.fromEntries(
      Object.entries(value).map(([key, v]) => [
        BY_PLAYER.has(field) && key === from ? to : key,
        walk(v, BY_PLAYER.has(field) ? "" : key),
      ]),
    );
  };
  return walk(event, "") as LogEvent;
}
