/** Training full screen: a lesson, its drills, a module's checkpoint, and any extra that asks for it. */
import { Suspense, useEffect } from "react";
import { matchPath, Navigate, useLocation } from "react-router-dom";
import { lessonAfter, lessonPath, useContent, useFound } from "./content";
import { DrillPlayer } from "./drills";
import { EXTRAS } from "./extras";
import { LessonPlayer } from "./lesson";
import { useProgress } from "./progress";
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
  return <LessonPlayer key={lesson.id} module={module} lesson={lesson} />;
}

function Drills({ m, l }: At) {
  const { module, lesson } = useFound(m, l);
  const { modules } = useContent();
  useTitle(lesson ? `${lesson.title} drills` : undefined);
  if (!module || !lesson)
    return <Navigate to={module ? `/training/${module.id}` : "/training"} replace />;
  const after = lessonAfter(modules, lesson.id);
  return (
    <DrillPlayer
      key={lesson.id}
      title={lesson.title}
      items={lesson.drills}
      exit={`/training/${module.id}`}
      then={
        after?.module === module
          ? { label: "Next lesson", to: lessonPath(module.id, after.lesson.id) }
          : module.checkpoint.length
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
    <DrillPlayer
      key={module.id}
      title={`${module.title}: checkpoint`}
      items={module.checkpoint}
      exit={`/training/${module.id}`}
      then={next && { label: `On to ${next.title}`, to: `/training/${next.id}` }}
      onReach={(item, done) => reach(module.id, item, done)}
    />
  );
}
