import type { Me } from "@home-game/protocol";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { ApiError, get } from "./api";

interface MeState {
  /** undefined while loading, null when signed out. */
  me: Me | null | undefined;
  setMe: (me: Me | null) => void;
  refresh: () => Promise<void>;
}

const MeContext = createContext<MeState>({
  me: undefined,
  setMe: () => {},
  refresh: async () => {},
});

export function MeProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const refresh = useCallback(async () => {
    try {
      setMe(await get<Me>("/api/me"));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setMe(null);
      else throw error;
    }
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);
  return <MeContext.Provider value={{ me, setMe, refresh }}>{children}</MeContext.Provider>;
}

export const useMe = () => useContext(MeContext);
