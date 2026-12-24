/** Draws a Training screen in a test, with the fixture's curriculum and a Worker that only listens. */
import type { TrainingAnswers, TrainingHome, TrainingStep } from "@home-game/protocol";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { ContentProvider } from "./content";
import { content } from "./fixture";
import { GlossaryProvider } from "./glossary";
import { type ProgressApi, ProgressProvider } from "./progress";

export function browser() {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("scrollTo", () => {});
  Element.prototype.scrollIntoView = () => {};
}

export function worker(home: Partial<TrainingHome> = {}) {
  const steps: TrainingStep[] = [];
  const answers: TrainingAnswers["answers"] = [];
  const api: ProgressApi = {
    home: async () => ({ lessons: [], concepts: [], due: 0, days: [], group: [], ...home }),
    step: async (s) => {
      steps.push(s);
      return { lesson: s.lesson, step: s.step, doneAt: null, updatedAt: 0 };
    },
    answers: async (a) => {
      answers.push(...a.answers);
      return { items: [], due: 0 };
    },
  };
  return { api, steps, answers };
}

export function show(ui: ReactNode, w = worker()) {
  const user = userEvent.setup();
  const view = render(
    <MemoryRouter>
      <ContentProvider content={content}>
        <ProgressProvider who="ann" api={w.api}>
          <GlossaryProvider>{ui}</GlossaryProvider>
        </ProgressProvider>
      </ContentProvider>
    </MemoryRouter>,
  );
  return { user, ...w, ...view };
}
