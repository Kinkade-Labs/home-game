/**
 * /training/drills: what's worth another look, a session of hands (mixed, or on whatever you pick), quick math
 * that never runs out, and the what-ifs on their own. Full screen, since that's how it's played.
 *
 *   /training/drills            the hub
 *   /training/drills/run?…      a session, by its filters, size and seed; ?due=1 is what's worth another look
 *   /training/drills/math?…     the math reps
 *   /training/drills/what-if?w= one what-if
 */
import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { type Everything, useEverything } from "../content";
import { catalogOf } from "./catalog";
import { Hub } from "./hub";
import { MathRun } from "./math-run";
import { DrillSession, WhatIfSession } from "./session";
import "../../styles/training-tools.css";

export default function DrillsPage() {
  const { pathname } = useLocation();
  const what = pathname.split("/")[3] ?? "";
  useEffect(() => {
    document.title = "Drills · Home Game";
  }, []);
  // The math is made up as it goes: it needs none of the lessons.
  return what === "math" ? <MathRun /> : <Hands what={what} />;
}

/** The pages that deal hands from anywhere in the curriculum, once it's all here. */
function Hands({ what }: { what: string }) {
  const all = useEverything();
  const { modules, bank } = all;
  const catalog = useMemo(() => (modules ? catalogOf(modules, bank) : null), [modules, bank]);
  if (what !== "run" && what !== "what-if") return <Hub catalog={catalog} coming={all} />;
  if (!catalog)
    return (
      <div className="tr tr-wait">
        <Coming all={all} />
      </div>
    );
  return what === "run" ? <DrillSession catalog={catalog} /> : <WhatIfSession catalog={catalog} />;
}

/** How much of the curriculum has arrived. */
export function Coming({ all }: { all: Everything }) {
  if (all.failed)
    return (
      <div className="dh-coming">
        <p>The hands didn't all load.</p>
        <button type="button" className="tr-btn" onClick={() => location.reload()}>
          Try again
        </button>
      </div>
    );
  return (
    <div className="dh-coming" role="status">
      <p>Getting the hands out…</p>
      <progress max={Math.max(1, all.of)} value={all.arrived} aria-label="Hands loaded" />
    </div>
  );
}
