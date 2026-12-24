/** Training under Home's header: the path, a module, the glossary, and any extra that isn't full screen. */
import { Suspense } from "react";
import { matchPath, Navigate, useLocation } from "react-router-dom";
import { useMe } from "../me";
import { useFound } from "./content";
import { EXTRAS } from "./extras";
import { GlossaryPage } from "./glossary";
import { ModulePage } from "./module-page";
import { PathPage } from "./path";
import { TrainingShell } from "./shell";

export default function TrainingHome() {
  const { me } = useMe();
  return (
    <div className="tr" data-suits={me?.settings?.fourColour ? "four" : "two"}>
      <TrainingShell>
        <Suspense fallback={<p className="tr-wait">Dealing…</p>}>
          <Here />
        </Suspense>
      </TrainingShell>
    </div>
  );
}

/** By hand, not with nested routes: this renders under several of the app's own (app.tsx). */
function Here() {
  const { pathname } = useLocation();
  const first = pathname.split("/")[2] ?? "";
  const { module } = useFound(matchPath("/training/:module", pathname)?.params.module);
  const extra = EXTRAS.find((x) => x.path === first && !x.full);
  if (!first) return <PathPage />;
  if (first === "glossary") return <GlossaryPage />;
  if (extra?.Page) return <extra.Page />;
  return module ? <ModulePage module={module} /> : <Navigate to="/training" replace />;
}
