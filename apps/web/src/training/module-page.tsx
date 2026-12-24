/** /training/:module: what it's for, what it leans on, its lessons and its checkpoint. */
import type { ModuleOutline } from "@home-game/training/outline";
import { Link } from "react-router-dom";
import { lessonPath, useContent, usePreload } from "./content";
import { Icon } from "./icons";
import { useProgress } from "./progress";
import { Inline, Prose } from "./text";
import { plural } from "./words";

export function ModulePage({ module: m }: { module: ModuleOutline }) {
  const { modules } = useContent();
  const p = useProgress();
  // Its lessons start coming while you read the list.
  usePreload(m.id);
  const n = modules.indexOf(m) + 1;
  const needs = m.needs.flatMap((id) => modules.find((x) => x.id === id) ?? []);
  const next = m.lessons.find((l) => !p.lessons[l.id]?.doneAt);
  const checked = p.lessons[m.id];
  return (
    <div className="tr-module">
      <Link className="tr-crumb" to="/training">
        <Icon name="back" />
        The path
      </Link>
      <header>
        <i className="n fig">{n}</i>
        <div>
          <h1>{m.title}</h1>
          <p className="tr-lead">
            <Inline text={m.promise} />
          </p>
        </div>
      </header>
      <div className="cols">
        <div className="intro">
          {m.intro && <Prose text={m.intro} />}
          {needs.length > 0 && (
            <p className="needs">
              Builds on{" "}
              {needs.map((x, i) => (
                <span key={x.id}>
                  {i > 0 && (i === needs.length - 1 ? " and " : ", ")}
                  <Link to={`/training/${x.id}`}>{x.title}</Link>
                </span>
              ))}
            </p>
          )}
        </div>
        <ol className="tr-lessons">
          {m.lessons.map((l) => {
            const at = p.lessons[l.id];
            const state = at?.doneAt ? "done" : at ? "half" : "new";
            return (
              <li key={l.id} data-s={state} data-next={l === next || undefined}>
                <Link to={lessonPath(m.id, l.id)}>
                  <i className="s">{state === "done" ? <Icon name="check" /> : null}</i>
                  <span>
                    <b>{l.title}</b>
                    <q>{l.asks}</q>
                    <span>
                      <Inline text={l.summary} plain />
                    </span>
                    {state === "half" && (
                      <small>
                        Step {Math.min(at?.step ?? 0, l.steps)} of {l.steps}
                      </small>
                    )}
                  </span>
                </Link>
                {l.drills > 0 && (
                  <Link
                    className="drill"
                    to={`${lessonPath(m.id, l.id)}/drills`}
                    aria-label={`Drill ${l.title}`}
                  >
                    {plural(l.drills, "drill")}
                  </Link>
                )}
              </li>
            );
          })}
          {m.checkpoint > 0 && (
            <li className="check" data-s={checked?.doneAt ? "done" : checked ? "half" : "new"}>
              <Link to={`/training/${m.id}/checkpoint`}>
                <i className="s">{checked?.doneAt ? <Icon name="check" /> : null}</i>
                <span>
                  <b>Checkpoint</b>
                  <span>
                    {plural(m.checkpoint, "hand")}, mixed up, nothing saying which idea it is.
                  </span>
                </span>
              </Link>
            </li>
          )}
        </ol>
      </div>
    </div>
  );
}
