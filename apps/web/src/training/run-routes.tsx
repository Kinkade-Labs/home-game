/** Training full screen: a lesson, its drills, a module's checkpoint, and any extra that asks for it. */
import { drillKey } from "@home-game/training/content";
import { Suspense, useEffect, useMemo } from "react";
import { matchPath, Navigate, useLocation } from "react-router-dom";
import { lessonAfter, lessonPath, useContent, useFound, useModule } from "./content";
import { DrillPlayer, type DrillRun } from "./drills";
import { EXTRAS } from "./extras";
import { LessonPlayer } from "./lesson";
import { useProgress } from "./progress";
import { routePath, sayRoute, useRoute } from "./route";
import { TrainingShell } from "./shell";

export default function TrainingRun() {
  return (
    <TrainingShell full>
      <Suspense fallback={<p className="tr tr-wait">Dealing…</p>}>
        <Here />
      </Suspense>
    </TrainingShell>
  );
}

/** By hand, not with nested routes: this renders under several of the app's own (app.tsx). */
function Here() {
  const { pathname } = useLocation();
  const extra = EXTRAS.find((x) => x.full && x.path === pathname.split("/")[2]);
  if (extra?.Page) return <extra.Page />;
  const at = (path: string) => matchPath(path, pathname)?.params;
  const check = at("/training/:module/checkpoint");
  if (check) return <Checkpoint m={check.module} />;
  const drills = at("/training/:module/:lesson/drills");
  if (drills) return <Drills m={drills.module} l={drills.lesson} />;
  const lesson = at("/training/:module/:lesson");
  return <LessonRoute m={lesson?.module} l={lesson?.lesson} />;
}

function useTitle(title?: string) {
  useEffect(() => {
    if (title) document.title = `${title} · Home Game`;
  }, [title]);
}

interface At {
  m?: string;
  l?: string;
}

function LessonRoute({ m, l }: At) {
  const { module, lesson } = useFound(m, l);
  const { ready } = useProgress();
  useTitle(lesson?.title);
  if (!module || !lesson)
    return <Navigate to={module ? `/training/${module.id}` : "/training"} replace />;
  // Where you got to on another device decides where it opens.
  if (!ready) return <p className="tr tr-wait">Dealing…</p>;
  return <WholeLesson m={module.id} l={lesson.id} />;
}

function WholeLesson({ m, l }: { m: string; l: string }) {
  const module = useModule(m);
  const lesson = module.lessons.find((x) => x.id === l);
  if (!lesson) return <Navigate to={`/training/${m}`} replace />;
  return <LessonPlayer key={l} module={module} lesson={lesson} />;
}

/** A lesson's or a checkpoint's drills, under the ids their answers are kept by. */
function Reps({ m, l, ...run }: { m: string; l?: string } & Omit<DrillRun, "items" | "keep">) {
  const module = useModule(m);
  const items = useMemo(() => {
    const list = l ? module.lessons.find((x) => x.id === l)?.drills : module.checkpoint;
    return (list ?? []).map((d) => ({ ...d, id: drillKey(l ?? m, d.id) }));
  }, [module, m, l]);
  const keep = useMemo(() => ({ as: l ?? m }), [l, m]);
  return <DrillPlayer {...run} items={items} keep={keep} />;
}

function Drills({ m, l }: At) {
  const { module, lesson } = useFound(m, l);
  const { modules } = useContent();
  const on = useRoute(lesson?.id);
  useTitle(lesson ? `${lesson.title} drills` : undefined);
  if (!module || !lesson)
    return <Navigate to={module ? `/training/${module.id}` : "/training"} replace />;
  const after = lessonAfter(modules, lesson.id);
  return (
    <Reps
      key={lesson.id}
      m={module.id}
      l={lesson.id}
      title={lesson.title}
      exit={on ? "/training" : `/training/${module.id}`}
      note={on ? sayRoute(on) : undefined}
      then={
        on
          ? on.next
            ? { label: "Next lesson", to: routePath(on.route, on.next) }
            : { label: "Back to the path", to: "/training" }
          : after?.module === module
            ? { label: "Next lesson", to: lessonPath(module.id, after.lesson.id) }
            : module.checkpoint
              ? { label: "Checkpoint", to: `/training/${module.id}/checkpoint` }
              : undefined
      }
    />
  );
}

function Checkpoint({ m }: At) {
  const { module } = useFound(m);
  const { modules } = useContent();
  const { reach } = useProgress();
  useTitle(module ? `${module.title} checkpoint` : undefined);
  if (!module) return <Navigate to="/training" replace />;
  const next = modules[modules.indexOf(module) + 1];
  return (
    <Reps
      key={module.id}
      m={module.id}
      title={`${module.title}: checkpoint`}
      exit={`/training/${module.id}`}
      then={next && { label: `On to ${next.title}`, to: `/training/${next.id}` }}
      onReach={(item, done) => reach(module.id, item, done)}
    />
  );
}
