/** /training: where you are, one way to carry on, and the modules in the order they build. */
import type { Card } from "@home-game/training";
import type { ModuleOutline } from "@home-game/training/outline";
import { DOORS, FRIDAY, PARTS } from "@home-game/training/routes";
import { type ReactNode, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { Av } from "../avatars";
import { useMe } from "../me";
import { Trouble } from "../trouble";
import { allLessons, type Found, lessonPath, useContent } from "./content";
import { EXTRAS } from "./extras";
import { Icon } from "./icons";
import { type Progress, useProgress } from "./progress";
import { carryOn, type OnRoute, onRoute, routeOf, routePath, slug } from "./route";
import { Inline, InlineCard } from "./text";
import { plural } from "./words";

const isDone = (p: Progress, id: string) => !!p.lessons[id]?.doneAt;

/** What "carry on" opens: the lesson you were last in, or the first you haven't finished. */
export function nextUp(modules: ModuleOutline[], p: Progress): Found | null {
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
  const { me } = useMe();
  const along = carryOn(me?.username ?? "", modules, p.lessons);
  const next = along?.next ?? nextUp(modules, p);
  const started = allLessons(modules).some(({ lesson }) => p.lessons[lesson.id]);
  const days = p.home?.days.length ?? 0;
  const here = started ? next?.module.id : undefined;

  return (
    <div className="tr-path">
      {!p.ready && !p.home ? (
        // The first time on this phone: it doesn't know yet if you've started.
        <section className="tr-lit" aria-busy="true" />
      ) : next ? (
        <CarryOn next={next} on={along} progress={p} started={started} />
      ) : (
        <AllDone any={modules.length > 0} />
      )}
      <div className="cols">
        <aside>
          <AnyTime />
          <WaysIn modules={modules} progress={p} />
          {days > 0 && (
            <p className="tr-foot-note">
              You've practised on {plural(days, "day")} of the last 28.
            </p>
          )}
          <Around modules={modules} progress={p} />
        </aside>
        <section className="tr-road" aria-labelledby="tr-path-h">
          <h2 id="tr-path-h">The path</h2>
          {partsOf(modules).map((part) => (
            <section key={part.title} aria-label={part.title}>
              <h3>{part.title}</h3>
              <ol className="tr-modules">
                {part.modules.map((m) => (
                  <ModuleRow
                    key={m.id}
                    module={m}
                    n={modules.indexOf(m) + 1}
                    here={m.id === here}
                    progress={p}
                  />
                ))}
              </ol>
            </section>
          ))}
        </section>
      </div>
    </div>
  );
}

/** The modules under the headings they fall into (`PARTS`), nothing left out. */
export function partsOf(modules: ModuleOutline[]) {
  const starts = PARTS.map((part) => ({
    title: part.title,
    at: Math.min(
      ...part.from.map((id) => modules.findIndex((m) => m.id === id)).filter((i) => i >= 0),
    ),
  })).filter((s) => Number.isFinite(s.at));
  if (starts[0]) starts[0].at = 0;
  else return modules.length ? [{ title: "Lessons", modules }] : [];
  return starts.map(({ title, at }, i) => ({
    title,
    modules: modules.slice(at, starts[i + 1]?.at),
  }));
}

/** What's worth doing whatever lesson you're on: the daily, the drills, a table, the tools. */
function AnyTime() {
  return (
    <section className="tr-anytime" aria-labelledby="tr-any-h">
      <h2 id="tr-any-h">Any time</h2>
      <ul className="tr-extras">
        {EXTRAS.filter((x) => x.Page).map((x) => (
          <li key={x.path}>
            <Link to={`/training/${x.path}`}>
              <b>{x.title}</b>
              <span>
                {x.Line ? (
                  <Trouble instead={x.about}>
                    <Suspense fallback={x.about}>
                      <x.Line />
                    </Suspense>
                  </Trouble>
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
    </section>
  );
}

/** Left open, it's open when you come back from the lesson: it's the only sign of the route you're on. */
function Ways({ name, children }: { name: string; children: ReactNode }) {
  const key = `training:ways:${name}`;
  const [open] = useState(() => {
    try {
      return sessionStorage.getItem(key) === "open";
    } catch {
      return false;
    }
  });
  return (
    <details
      open={open}
      onToggle={(e) => {
        try {
          sessionStorage.setItem(key, e.currentTarget.open ? "open" : "");
        } catch {
          // It just starts closed next time.
        }
      }}
    >
      {children}
    </details>
  );
}

/** Not from the top: an hour's worth for tonight, and doors for people who already play. */
function WaysIn({ modules, progress }: { modules: ModuleOutline[]; progress: Progress }) {
  const friday = routeOf(modules, slug(FRIDAY.title));
  const doors = DOORS.flatMap((d) => routeOf(modules, slug(d.you)) ?? []);
  if (!friday && !doors.length) return null;
  return (
    <section className="tr-ways" aria-label="Other ways in">
      {friday && (
        <Ways name="friday">
          <summary>
            <span>
              Short on time? <b>{FRIDAY.title}</b>
            </span>
            <Icon name="down" />
          </summary>
          <p>{FRIDAY.about}</p>
          <ol>
            {friday.lessons.map((l) => (
              <li key={l.lesson.id} data-done={isDone(progress, l.lesson.id) || undefined}>
                <Link to={routePath(friday, l)}>
                  <i>{isDone(progress, l.lesson.id) && <Icon name="check" />}</i>
                  {l.lesson.title}
                </Link>
              </li>
            ))}
          </ol>
        </Ways>
      )}
      {doors.length > 0 && (
        <Ways name="jump">
          <summary>
            <span>
              Already play? <b>Jump in</b>
            </span>
            <Icon name="down" />
          </summary>
          <dl>
            {doors.map((d) => (
              <div key={d.id}>
                <dt>{d.title}</dt>
                <dd>
                  {d.lessons.map((l) => (
                    <Link key={l.lesson.id} to={routePath(d, l)}>
                      {l.lesson.title}
                    </Link>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Ways>
      )}
    </section>
  );
}

function CarryOn({
  next: { module, lesson },
  on,
  progress,
  started,
}: {
  next: Found;
  /** The route it's on, when that's what you were doing. */
  on: OnRoute | null;
  progress: Progress;
  started: boolean;
}) {
  const at = progress.lessons[lesson.id]?.step ?? 0;
  return (
    <section className="tr-lit" aria-label={started ? "Carry on" : "Start here"}>
      {/* The hand it opens on, face up and waiting. */}
      {lesson.hand && (
        <div className="hand" aria-hidden="true">
          {(lesson.hand.match(/[2-9TJQKA][shdc]/g) ?? []).map((c) => (
            <InlineCard key={c} card={c as Card} />
          ))}
        </div>
      )}
      <p className="tr-kicker">
        {module.title}
        <span> · {lesson.title}</span>
      </p>
      {on && <p className="tr-foot-note">{on.says}</p>}
      <h1>“{lesson.asks}”</h1>
      <div className="go">
        <Link
          className="tr-btn primary"
          to={onRoute(lessonPath(module.id, lesson.id), on?.route ?? null)}
        >
          {at > 0 ? "Carry on" : started ? "Next lesson" : "Start here"}
        </Link>
        {at > 0 && (
          <span className="tr-steps" role="img" aria-label={`Step ${at} of ${lesson.steps}`}>
            {Array.from({ length: lesson.steps }, (_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: dashes, always the same ones.
              <i key={i} data-on={i < at || undefined} data-now={i === at - 1 || undefined} />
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
  progress,
}: {
  module: ModuleOutline;
  n: number;
  here: boolean;
  progress: Progress;
}) {
  const done = m.lessons.filter((l) => isDone(progress, l.id)).length;
  const all = m.lessons.length > 0 && done === m.lessons.length;
  const begun = m.lessons.some((l) => progress.lessons[l.id]);
  return (
    <li data-here={here || undefined} data-done={all || undefined}>
      <Link to={`/training/${m.id}`}>
        <i className="n fig">{all ? <Icon name="check" /> : n}</i>
        <span className="w">
          <b>{m.title}</b>
          <span>
            <Inline text={m.promise} plain />
          </span>
        </span>
        <span className="p">
          {begun && !all ? (
            <>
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
                {done} of {m.lessons.length}
              </small>
            </>
          ) : (
            <small className="fig">{all ? "Done" : plural(m.lessons.length, "lesson")}</small>
          )}
        </span>
      </Link>
    </li>
  );
}

export const list = (names: string[]) =>
  names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

/** Who's finished what lately. */
function Around({ modules, progress }: { modules: ModuleOutline[]; progress: Progress }) {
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
