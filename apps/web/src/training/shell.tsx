/** What every Training page needs round it: the curriculum, your progress, glossary taps, and its styles. */
import { type ReactNode, Suspense, useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { useMe } from "../me";
import { Trouble } from "../trouble";
import { LoadedContent } from "./content";
import { GlossaryProvider } from "./glossary";
import { ProgressProvider } from "./progress";
import "../styles/training.css";
import "../styles/training-stage.css";
import "../styles/training-home.css";

export function TrainingShell({ children, full = false }: { children: ReactNode; full?: boolean }) {
  const { me } = useMe();
  const { pathname } = useLocation();
  const way = useNavigationType();
  // A new page starts at its top. Going back, the browser puts you where you were.
  useLayoutEffect(() => {
    void pathname;
    if (way !== "POP" && !navigator.userAgent.includes("jsdom")) scrollTo(0, 0);
  }, [pathname, way]);
  const wait = <p className={full ? "tr tr-wait" : "tr-wait"}>Dealing…</p>;
  return (
    <Trouble className={full ? "tr tr-wait" : "tr-wait"} button="tr-btn" back={full} at={pathname}>
      <Suspense fallback={wait}>
        <LoadedContent>
          <ProgressProvider who={me?.username ?? ""}>
            <GlossaryProvider>{children}</GlossaryProvider>
          </ProgressProvider>
        </LoadedContent>
      </Suspense>
    </Trouble>
  );
}
