/** A lesson from its opening to its takeaways, the what-if in it, and its drills. */
import type { DrillItem, Spot, WhatIf } from "@home-game/training";
import { act, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, vi } from "vitest";
import { DrillPlayer } from "./drills";
import { ASKS, content, lesson, topPair } from "./fixture";
import { LessonPlayer } from "./lesson";
import { browser, show, worker } from "./testing";

vi.mock("../me", () => ({ useMe: () => ({ me: { username: "ann", avatar: "fox" } }) }));
vi.setConfig({ testTimeout: 20_000 });
beforeEach(() => {
  browser();
  localStorage.clear();
});
const module = content.modules[0] as (typeof content.modules)[number];
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const player = (w = worker()) => show(<LessonPlayer module={module} lesson={lesson} />, w);

it("holds back what follows a question, keeps each step, and finishes on the takeaways", async () => {
  const { user, steps, answers } = player();
  expect(screen.getByRole("heading", { name: /Which worse hands call/ })).toBeVisible();
  await user.click(button("Start"));

  // The table's there, dealt, at the decision.
  expect(screen.getByRole("button", { name: /BB Station, \$190/ })).toBeVisible();
  expect(screen.queryByText("Said after the question.")).toBeNull();
  await user.click(screen.getByRole("radio", { name: /Worse hands call/ }));
  await user.click(button("Lock it in"));
  expect(screen.getByText("Said after the question.")).toBeVisible();
  await user.click(button("Next"));

  // The sum, a line at a time.
  expect(screen.queryByText("33%")).toBeNull();
  await user.click(button("Next line"));
  expect(screen.getByText("33%")).toBeVisible();
  expect(screen.getByText("Said after the sum.")).toBeVisible();

  // Back and forward again keeps the answer.
  await user.click(button("Back"));
  expect(screen.getByText("Because they do.")).toBeVisible();
  expect(answers).toEqual([
    { item: "value.who-pays.choice", kind: "lesson", concepts: ["value"], score: 1 },
  ]);
  await user.click(button("Next"));
  await user.click(button("Next"));
  expect(steps.at(-1)).toMatchObject({ lesson: "value.who-pays", step: 3 });
  expect(steps.at(-1)?.done).toBeUndefined();
});

it("comes back where you left it", async () => {
  const first = player();
  await first.user.click(button("Start"));
  await first.user.click(screen.getByRole("radio", { name: /Worse hands call/ }));
  await first.user.click(button("Lock it in"));
  first.unmount();
  player();
  expect(screen.getByRole("heading", { name: "Top pair" })).toBeVisible();
  expect(screen.getByText("Because they do.")).toBeVisible();
});

it("what if: one thing changes, your last answer stays in sight, and the run adds up at the end", async () => {
  localStorage.setItem("training:run:ann:value.who-pays", JSON.stringify({ step: 3, answers: {} }));
  const { user, steps } = player();
  expect(screen.queryByText("Now it's a nit.")).toBeNull();
  await user.click(button(/Bet \$20/));
  expect(screen.queryByText("What moved")).toBeNull();
  await user.click(button("Now change one thing"));

  expect(screen.getByText("Now it's a nit.")).toBeVisible();
  expect(screen.getByText("Only the player")).toBeVisible();
  expect(screen.getByText("BB: Nit")).toBeVisible();
  expect(screen.getByText(/At first you said/)).toHaveTextContent("Bet $20, pot");
  // The table has the nit in the same seat, lit.
  expect(screen.getByRole("button", { name: /BB Nit, \$190/ })).toHaveAttribute("data-changed");
  expect(screen.queryByText("Fewer hands pay.")).toBeNull();
  await user.click(button("Check"));
  expect(screen.getByText("Fewer hands pay.")).toBeVisible();

  await user.click(button("Change something else"));
  expect(screen.getByText(/Last time you said/)).toHaveTextContent("Check");
  expect(screen.getByRole("img", { name: "Your cards: 7 spades, 6 spades" })).toBeVisible();
  await user.click(button("Check"));
  await user.click(button("See the whole run"));

  expect(screen.getByText("2 changes, one idea")).toBeVisible();
  expect(screen.getByText("The price follows the person.")).toBeVisible();
  expect(screen.getByText("You had it")).toBeVisible();
  await user.click(button("Finish"));
  expect(screen.getByRole("heading", { name: "Take this to the table" })).toBeVisible();
  expect(button("Drill it: 2 spots")).toBeEnabled();
  expect(steps.at(-1)).toMatchObject({ step: 3, done: true });
});

it("drills: one after another, a score by idea, and the missed ones again", async () => {
  const { user, answers } = show(<DrillPlayer title="Reps" items={lesson.drills} exit="/" />);
  await user.click(button("Check"));
  expect(screen.getByText("He won't bet for you.")).toBeVisible();
  await user.click(button("Next hand"));

  await user.click(screen.getByRole("radio", { name: /Worse hands call/ }));
  await user.click(button("Lock it in"));
  await user.click(button("Next question"));
  expect(screen.getByText(/You said/)).toHaveTextContent("Worse hands call");
  await user.type(screen.getByLabelText("Your answer"), "33{Enter}");
  await user.click(button("How did I do?"));

  expect(screen.getByRole("heading", { name: "1 of 2" })).toBeVisible();
  expect(answers).toEqual([
    { item: "d1", kind: "drill", concepts: ["value"], score: 0 },
    { item: "d2", kind: "drill", concepts: ["value"], score: 1 },
  ]);
  await user.click(button("Redo the one you missed"));
  await user.click(button(/Bet \$20/));
  await user.click(button("How did I do?"));
  expect(screen.getByRole("heading", { name: "1 of 1" })).toBeVisible();
  expect(button("Done")).toBeEnabled();
});

it("drills left halfway: back at the same hand, with what's been said and how it's going", async () => {
  localStorage.clear();
  const reps = <DrillPlayer title="Reps" items={lesson.drills} exit="/" keep={{ as: "t.reps" }} />;
  const first = show(reps);
  await first.user.click(button("Check"));
  await first.user.click(button("Next hand"));
  await first.user.click(screen.getByRole("radio", { name: /Worse hands call/ }));
  await first.user.click(button("Lock it in"));
  first.unmount();

  const { user, unmount, answers } = show(reps);
  expect(screen.getByRole("progressbar", { name: "How far along" })).toHaveAttribute(
    "aria-valuenow",
    "2",
  );
  await user.click(button("Next question"));
  await user.type(screen.getByLabelText("Your answer"), "33{Enter}");
  await user.click(button("How did I do?"));
  expect(screen.getByRole("heading", { name: "1 of 2" })).toBeVisible();
  expect(answers).toEqual([{ item: "d2", kind: "drill", concepts: ["value"], score: 1 }]);
  unmount();

  // Finished: next time starts from the top.
  show(reps);
  expect(button("Check")).toBeVisible();
});

const toTheTurn: Spot = {
  ...topPair,
  id: "t.to-the-turn",
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Kh 9h 4c", acts: "BB check, HJ bet 10, BB call" },
    turn: { card: "2d", acts: "BB check" },
  },
};
const onFlop = { street: "flop", acts: 1 } as const;

it("one hand asked about street by street: the table stops at each, and waits to go on", async () => {
  const flop = { ...ASKS.act, id: "flop", at: onFlop };
  const turn = { ...ASKS.act, id: "turn", prompt: "And the turn?" };
  const hand = { id: "h", table: { spot: toTheTurn }, questions: [flop, turn], tags: { level: 1 } };
  const { user } = show(<DrillPlayer title="Reps" items={[hand as DrillItem]} exit="/" />);
  const card = () => screen.queryByRole("img", { name: /2 of diamonds|diamonds/ });
  expect(card()).toBeNull();
  await user.click(button(/Bet \$11/));
  await user.click(button("See the turn"));
  expect(screen.getByText(/On the flop you said/)).toHaveTextContent("Bet $11");
  // Now the pot's $41, so the same button is another bet.
  await user.click(button(/Bet \$20/));
});

it("two questions at one point in the hand are just the next question", async () => {
  const at = (id: string) => ({ ...ASKS.act, id, at: { ...onFlop } });
  const hand = {
    id: "h",
    table: { spot: toTheTurn },
    questions: [at("a"), at("b")],
    tags: { level: 1 },
  };
  const { user } = show(<DrillPlayer title="Reps" items={[hand as DrillItem]} exit="/" />);
  await user.click(button("Check"));
  expect(button("Next question")).toBeEnabled();
});

it("a lesson's step does the same, holding the next street until you ask for it", async () => {
  const flop = { ...ASKS.act, id: "flop", at: onFlop };
  const turn = { ...ASKS.act, id: "turn", prompt: "And the turn?" };
  const step = {
    id: "both",
    table: { spot: toTheTurn },
    blocks: [flop, turn].map((question) => ({ kind: "question" as const, question })),
  };
  const { user } = show(
    <LessonPlayer module={module} lesson={{ ...lesson, id: "value.both", steps: [step] }} />,
  );
  await user.click(button("Start"));
  await user.click(button("Check"));
  expect(screen.queryByText("And the turn?")).toBeNull();
  await user.click(button("See the turn"));
  expect(screen.getByText("And the turn?")).toBeVisible();
});

it("a next street isn't a change: it says so, and the run reads as a hand", async () => {
  const whatIf: WhatIf = {
    id: "on",
    title: "K-Q, played out",
    start: { table: { spot: toTheTurn, at: onFlop }, question: { ...ASKS.act, id: "a" } },
    twists: [
      {
        id: "t",
        changes: "action",
        next: true,
        from: "last",
        say: "They call. The turn's a deuce.",
        table: { spot: toTheTurn },
        question: { ...ASKS.act, id: "b" },
        shift: "Nothing.",
      },
    ],
    lesson: "Keep going.",
  };
  const { user } = show(
    <DrillPlayer
      title="R"
      items={[{ id: "w", questions: [], whatIf, tags: { level: 1 } }]}
      exit="/"
    />,
  );
  await user.click(button("Check"));
  await user.click(button("Next street"));
  expect(screen.queryByText(/^Only/)).toBeNull();
  expect(screen.getByText(/On the flop you said/)).toBeVisible();
  await user.click(button("Check"));
  await user.click(button("Look back over the hand"));
  expect(screen.getByText("The whole hand")).toBeVisible();
  expect(screen.queryByText("The first one")).toBeNull();
});

it("a glossary word opens what it means", async () => {
  const { user } = player();
  await user.click(button("Start"));
  await user.click(button("value bet"));
  expect(screen.getByText("A bet that worse hands call.")).toBeVisible();
});

it("what can't be sent waits in this browser and goes once it can", async () => {
  const w = worker();
  const online = w.api.answers;
  w.api.answers = async () => {
    throw new Error("offline");
  };
  const { user, answers } = player(w);
  await user.click(button("Start"));
  await user.click(screen.getByRole("radio", { name: /Worse hands call/ }));
  await user.click(button("Lock it in"));
  expect(answers).toEqual([]);
  expect(localStorage.getItem("training:waiting:ann")).toContain("value.who-pays.choice");
  w.api.answers = online;
  act(() => {
    dispatchEvent(new Event("online"));
  });
  await waitFor(() => expect(answers).toHaveLength(1));
  expect(localStorage.getItem("training:waiting:ann")).toBe("[]");
});

it("what you've noticed about somebody is on show, and opens the rest of the read", async () => {
  const { user } = player();
  await user.click(button("Start"));
  const reads = screen.getByRole("list", { name: "What you've noticed" });
  expect(reads).toHaveTextContent("BB Station Never folds.");
  await user.click(within(reads).getByRole("button"));
  expect(screen.getByRole("heading", { name: "What you've noticed" })).toBeVisible();
});
