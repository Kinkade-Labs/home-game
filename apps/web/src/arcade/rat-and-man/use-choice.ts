/** What a player brings: remembered on this device, less anyone who's been switched off since. */
import { ratAndMan as g } from "@home-game/arcade";
import type { RatAndManLobby } from "@home-game/protocol";
import { useMemo, useState } from "react";

const PACKS = "rat-and-man:packs";
type Packs = Partial<Record<g.Kingdom, string[]>> & { last?: g.Kingdom };
function savedPacks(): Packs {
  try {
    return (JSON.parse(localStorage.getItem(PACKS) ?? "{}") ?? {}) as Packs;
  } catch {
    return {};
  }
}

export interface Choice {
  kingdom: g.Kingdom;
  pack: string[];
  /** Who's claimed which open spot, by character. */
  names: Record<string, string>;
  /** Characters an admin has switched off. */
  off: ReadonlySet<string>;
  setKingdom: (k: g.Kingdom) => void;
  setPack: (pack: string[]) => void;
}

export function useChoice(lobby: RatAndManLobby | null): Choice {
  const [packs, setPacks] = useState(savedPacks);
  const kingdom = packs.last && packs.last in g.KINGDOMS ? packs.last : "men";
  const off = useMemo(
    () => new Set(lobby?.spots.filter((s) => !s.active).map((s) => s.character)),
    [lobby],
  );
  const names = useMemo(
    () =>
      Object.fromEntries(
        (lobby?.spots ?? []).flatMap((s) =>
          s.claimedBy ? [[s.character, s.claimedBy.displayName]] : [],
        ),
      ),
    [lobby],
  );
  const pack = useMemo(() => {
    const allowed = new Set(g.packable(kingdom, off).map((c) => c.id));
    const kept = Array.isArray(packs[kingdom]) ? packs[kingdom] : g.defaultPack(kingdom, off);
    return kept.filter((id) => allowed.has(id)).slice(0, g.PACK_SIZE);
  }, [packs, kingdom, off]);
  const remember = (next: Packs) => {
    setPacks(next);
    try {
      localStorage.setItem(PACKS, JSON.stringify(next));
    } catch {
      // Not remembered, then.
    }
  };
  return {
    kingdom,
    pack,
    names,
    off,
    setKingdom: (k) => remember({ ...packs, last: k }),
    setPack: (p) => remember({ ...packs, [kingdom]: p }),
  };
}
