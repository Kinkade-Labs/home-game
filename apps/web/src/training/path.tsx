/** /training: where you are, one way to carry on, and the modules in the order they build. */
import type { Card, Module } from "@home-game/training";
import { Suspense } from "react";
import { Link } from "react-router-dom";
import { Av } from "../avatars";
import { allLessons, type Found, lessonPath, useContent } from "./content";
import { EXTRAS } from "./extras";
import { Icon } from "./icons";
import { type Progress, useProgress } from "./progress";
import { Inline, InlineCard } from "./text";
import { plural } from "./words";

const isDone = (p: Progress, id: string) => !!p.lessons[id]?.doneAt;

/** What "carry on" opens: the lesson you were last in, or the first you haven't finished. */
export function nextUp(modules: Module[], p: Progress): Found | null {
  const all = allLessons(modules);
  const open = all
    .filter(({ lesson }) => p.lessons[lesson.id] && !isDone(p, lesson.id))
    .sort(
      (a, b) => (p.lessons[b.lesson.id]?.updatedAt ?? 0) - (p.lessons[a.lesson.id]?.updatedAt ?? 0),
    );
  if (open[0]) return open[0];
  // After the last one finished, so a jump ahead carries on from there; then whatever's left.
  const latest = all
    .filter(({ lesson }) => isDone(p, lesson.id))
    .sort(
      (a, b) => (p.lessons[b.lesson.id]?.updatedAt ?? 0) - (p.lessons[a.lesson.id]?.updatedAt ?? 0),
    )[0];
  const from = latest ? all.indexOf(latest) + 1 : 0;
  return (
    all.slice(from).find(({ lesson }) => !isDone(p, lesson.id)) ??
    all.find(({ lesson }) => !isDone(p, lesson.id)) ??
    null
  );
}

export function PathPage() {
  const { modules } = useContent();
  const p = useProgress();
  const next = nextUp(modules, p);
  const started = allLessons(modules).some(({ lesson }) => p.lessons[lesson.id]);
  const extras = EXTRAS.filter((x) => x.Page);
  const days = p.home?.days.length ?? 0;

  return (
    <div className="tr-path">
      {next ? (
        <CarryOn next={next} progress={p} started={started} />
      ) : (
        <AllDone any={modules.length > 0} />
      )}
      <div className="cols">
        <section aria-labelledby="tr-path-h">
          <h2 id="tr-path-h">The path</h2>
          <ol className="tr-modules">
            {modules.map((m, i) => (
              <ModuleRow
                key={m.id}
                module={m}
                n={i + 1}
                here={next?.module.id === m.id && started}
                modules={modules}
                progress={p}
              />
            ))}
          </ol>
        </section>
        <aside>
          <h2>Any time</h2>
          <ul className="tr-extras">
            {extras.map((x) => (
              <li key={x.path}>
                <Link to={`/training/${x.path}`}>
                  <b>{x.title}</b>
                  <span>
                    {x.Line ? (
                      <Suspense fallback={x.about}>
                        <x.Line />
                      </Suspense>
                    ) : (
                      x.about
                    )}
                  </span>
                  <Icon name="next" />
                </Link>
              </li>
            ))}
            <li>
              <Link to="/training/glossary">
                <b>Glossary</b>
                <span>Every word the lessons use</span>
                <Icon name="next" />
              </Link>
            </li>
          </ul>
          {days > 0 && (
            <p className="tr-foot-note">
              You've practised on {plural(days, "day")} of the last 28.
            </p>
          )}
          <Around modules={modules} progress={p} />
        </aside>
      </div>
    </div>
  );
}

function CarryOn({
  next: { module, lesson },
  progress,
  started,
}: {
  next: Found;
  progress: Progress;
  started: boolean;
}) {
  const at = progress.lessons[lesson.id]?.step ?? 0;
  const spot = lesson.steps.find((s) => s.table)?.table?.spot;
  return (
    <section className="tr-lit" aria-label={started ? "Carry on" : "Start here"}>
      {/* The hand it opens on, face up and waiting. */}
      {spot && (
        <div className="hand" aria-hidden="true">
          {(spot.cards.match(/[2-9TJQKA][shdc]/g) ?? []).map((c) => (
            <InlineCard key={c} card={c as Card} />
          ))}
        </div>
      )}
      <p className="tr-kicker">
        {module.title}
        <span> · {lesson.title}</span>
      </p>
      <h1>“{lesson.asks}”</h1>
      <div className="go">
        <Link className="tr-btn primary" to={lessonPath(module.id, lesson.id)}>
          {at > 0 ? "Carry on" : started ? "Next lesson" : "Start here"}
        </Link>
        {at > 0 && (
          <span className="tr-steps" role="img" aria-label={`Step ${at} of ${lesson.steps.length}`}>
            {lesson.steps.map((s, i) => (
              <i key={s.id} data-on={i < at || undefined} data-now={i === at - 1 || undefined} />
            ))}
          </span>
        )}
      </div>
    </section>
  );
}

function AllDone({ any }: { any: boolean }) {
  return (
    <section className="tr-lit">
      <h1>{any ? "That's all of it." : "Nothing here yet."}</h1>
      <p className="tr-lead">
        {any
          ? "Every lesson, done. Drills keep it sharp; the table proves it."
          : "The first lessons are being written."}
      </p>
    </section>
  );
}

function ModuleRow({
  module: m,
  n,
  here,
  modules,
  progress,
}: {
  module: Module;
  n: number;
  here: boolean;
  modules: Module[];
  progress: Progress;
}) {
  const done = m.lessons.filter((l) => isDone(progress, l.id)).length;
  const all = m.lessons.length > 0 && done === m.lessons.length;
  const needs = m.needs.flatMap((id) => modules.find((x) => x.id === id)?.title ?? []);
  return (
    <li data-here={here || undefined} data-done={all || undefined}>
      <Link to={`/training/${m.id}`}>
        <i className="n fig">{all ? <Icon name="check" /> : n}</i>
        <span className="w">
          <b>
            {m.title}
            {here && <em>You're here</em>}
          </b>
          <span>
            <Inline text={m.promise} plain />
          </span>
          {needs.length > 0 && <small>Builds on {list(needs)}</small>}
        </span>
        <span className="p">
          <span className="ticks" aria-hidden="true">
            {m.lessons.map((l) => (
              <i
                key={l.id}
                data-s={
                  isDone(progress, l.id) ? "done" : progress.lessons[l.id] ? "half" : undefined
                }
              />
            ))}
          </span>
          <small className="fig">
            {done}/{m.lessons.length}
          </small>
        </span>
      </Link>
    </li>
  );
}

export const list = (names: string[]) =>
  names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

/** Who's finished what lately. */
function Around({ modules, progress }: { modules: Module[]; progress: Progress }) {
  const news = (progress.home?.group ?? []).flatMap((g) => {
    const m = modules.find((x) => x.id === g.module);
    return m ? [{ ...g, title: m.title }] : [];
  });
  if (!news.length) return null;
  return (
    <section className="tr-around">
      <h2>Around the table</h2>
      <ul>
        {news.slice(0, 5).map((g) => (
          <li key={`${g.username}${g.module}`}>
            <Av name={g.avatar} size="s" />
            <span>
              <b>{g.displayName}</b> finished {g.title}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
