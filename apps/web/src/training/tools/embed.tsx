/** The tools inside a lesson: each comes when it's needed, and holds its place while it does. */
import { type ComponentType, lazy, Suspense } from "react";
import type { ToolProps } from "../blocks";
import { Inline } from "../text";
import { InLesson } from "./parts";
import "../../styles/training-tools.css";

type Load = () => Promise<{ default: ComponentType<ToolProps> }>;

const embedded = (load: Load): ComponentType<ToolProps> => {
  const Tool = lazy(load);
  return function EmbeddedTool(props: ToolProps) {
    return (
      <figure className="tr-figure tr-tool tl-embed">
        <figcaption>
          <b>
            <Inline text={props.title} />
          </b>
        </figcaption>
        <Suspense fallback={<p className="tl-wait">Counting…</p>}>
          <InLesson value={true}>
            <Tool {...props} />
          </InLesson>
        </Suspense>
      </figure>
    );
  };
};

export const EMBEDDED = {
  odds: embedded(() => import("./odds")),
  outs: embedded(() => import("./outs")),
  equity: embedded(() => import("./equity")),
  spr: embedded(() => import("./stacks")),
  combos: embedded(() => import("./combos")),
};
