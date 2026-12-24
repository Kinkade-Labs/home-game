/** Every way to answer: nothing's given away first, then the verdict, the reasons and the rest. */
import type { Question } from "@home-game/training";
import { cleanup, screen, within } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, vi } from "vitest";
import { ASKS, topPair } from "./fixture";
import type { Given, Mark } from "./marks";
import { QuestionCard } from "./question";
import { played, Stage } from "./stage";
import { browser, show } from "./testing";

vi.mock("../me", () => ({ useMe: () => ({ me: { username: "ann", avatar: "fox" } }) }));
vi.setConfig({ testTimeout: 20_000 });
beforeEach(browser);

const spot = { spot: topPair };
let got: { given: Given; mark: Mark } | null = null;
function One({ question }: { question: Question }) {
  const [given, setGiven] = useState<Given | null>();
  return (
    <Stage
      exit="/"
      title="T"
      steps={1}
      at={1}
      table={null}
      page="p"
      next={{ label: "Next", run: () => {} }}
    >
      <QuestionCard
        question={question}
        played={played(spot)}
        given={given}
        onAnswer={(g, mark) => {
          got = { given: g, mark };
          setGiven(g);
        }}
        onSkip={() => setGiven(null)}
      />
    </Stage>
  );
}
const ask = (question: Question) => {
  got = null;
  return show(<One question={question} />).user;
};
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const verdict = () => screen.getByRole("status");

it("choice: pick, lock it in, then the verdict, your why, the reasoning and the others", async () => {
  const user = ask(ASKS.choice);
  expect(button("Pick one")).toBeDisabled();
  await user.click(screen.getByRole("radio", { name: /Better hands fold/ }));
  expect(screen.queryByText("The full reasoning.")).toBeNull();
  expect(screen.queryByText("They don't.")).toBeNull();
  await user.click(button("Lock it in"));
  expect(verdict()).toHaveTextContent("Not here");
  expect(verdict()).toHaveTextContent("They don't.");
  expect(screen.getByText("The full reasoning.")).toBeVisible();
  // The best one's reason is already open; the other's is a tap away.
  expect(screen.getByText("Because they do.")).toBeVisible();
  expect(screen.getByText("Fine, but say why.")).not.toBeVisible();
  expect(got?.mark.score).toBe(0);
});

it("a hint waits to be asked for, and passing shows the best without a verdict", async () => {
  const user = ask(ASKS.choice);
  expect(screen.queryByText("Who calls?")).toBeNull();
  await user.click(button("Give me a hint"));
  expect(screen.getByText("Who calls?")).toBeVisible();
  await user.click(button("Show me instead"));
  expect(verdict()).toHaveTextContent("Best: Worse hands call");
  expect(got).toBeNull();
});

it("choice by keyboard: a number picks, Enter locks it in", async () => {
  const user = ask(ASKS.choice);
  const at = screen.getAllByRole("radio").findIndex((r) => r.textContent?.includes("Worse hands"));
  await user.keyboard(String(at + 1));
  await user.keyboard("{Enter}");
  expect(verdict()).toHaveTextContent("Best");
});

it("pick: several, with each one's answer after", async () => {
  const user = ask(ASKS.pick);
  await user.click(screen.getByRole("checkbox", { name: "King-jack" }));
  await user.click(screen.getByRole("checkbox", { name: "Ace-jack" }));
  await user.click(screen.getByRole("checkbox", { name: "Ace-jack" }));
  await user.click(button("Lock in 1"));
  expect(verdict()).toHaveTextContent("Partly");
  expect(screen.getByText("Yes, you left it out")).toBeVisible();
});

it("act: the bet bar's words with the table's own amounts, one tap", async () => {
  const user = ask(ASKS.act);
  expect(button("Check")).toBeVisible();
  await user.click(button(/Bet \$11.*half pot/));
  expect(got?.given).toEqual({ kind: "act", option: "half" });
  expect(verdict()).toHaveTextContent("Fine, but…");
  expect(verdict()).toHaveTextContent("Bet $11, half pot");
  expect(screen.getByText("He calls anyway.")).toBeVisible();
});

it("size: nothing to lock in until it's moved; dollars and share together", async () => {
  const user = ask(ASKS.size);
  expect(button("Slide to a size")).toBeDisabled();
  await user.click(button("Pot"));
  expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "$20, 95% pot");
  await user.click(button("Bet $20"));
  expect(verdict()).toHaveTextContent("Best");
  expect(verdict()).toHaveTextContent("The most he pays.");
});

it("size: every stop is another bet, and what it says is what's marked", async () => {
  const user = ask(ASKS.size);
  const slider = screen.getByRole("slider") as HTMLInputElement;
  const said = new Set<string>();
  for (let i = 0; i < 60 && Number(slider.value) < Number(slider.max); i++) {
    await user.click(button("More"));
    const now = slider.getAttribute("aria-valuetext")?.split(",")[0] ?? "";
    expect(said.has(now)).toBe(false);
    said.add(now);
  }
  expect(said.size).toBe(Number(slider.max));
  await user.click(button("Less"));
  const bet = slider.getAttribute("aria-valuetext")?.split(",")[0];
  await user.click(button(`Bet ${bet}`));
  expect(verdict()).toHaveTextContent(`You: ${bet}`);
  expect(screen.getByText("Not here, yours")).toBeVisible();
});

it("number: typed on the pad, with room for being close", async () => {
  const user = ask(ASKS.number);
  const field = screen.getByLabelText("Your answer");
  expect(field).toHaveAttribute("inputmode", "decimal");
  await user.type(field, "3x7{Enter}");
  expect(verdict()).toHaveTextContent("Close");
  expect(verdict()).toHaveTextContent("it's 33%");
});

it("sort: the next hand is always in hand, buckets count live combos, placed ones move", async () => {
  const user = ask(ASKS.sort);
  const bucket = (name: RegExp) => screen.getByRole("button", { name });
  expect(button("3 to place")).toBeDisabled();
  const take = async (name: string) => {
    const chip = screen.getByRole("button", { name });
    if (chip.getAttribute("aria-pressed") !== "true") await user.click(chip);
  };
  await take("King-jack");
  await user.click(bucket(/Put kj in Pays/));
  // Two kings and four jacks are left with a king in your hand and one on the board.
  expect(screen.getByText("8 combos")).toBeVisible();
  await take("Queen-jack");
  await user.click(bucket(/Put qj in Pays/));
  await user.click(bucket(/Put nines in Pays/));
  await user.click(screen.getByRole("button", { name: "Queen-jack" }));
  await user.click(bucket(/Put qj in Folds/));
  await user.click(button("Lock it in"));
  expect(verdict()).toHaveTextContent("All of it");
  expect(got?.given).toEqual({ kind: "sort", at: { kj: "pays", qj: "folds", nines: "pays" } });
});

it("range: paint cells and families, then see it over the answer", async () => {
  const user = ask(ASKS.range);
  const cell = (name: string) => within(screen.getByRole("grid")).getByText(name);
  await user.click(cell("AA"));
  await user.click(cell("22"));
  expect(button("Lock in 12 combos")).toBeEnabled();
  await user.click(button("Big pairs"));
  await user.click(button("Lock in 36 combos"));
  expect(got?.given).toMatchObject({ kind: "range" });
  expect(screen.getByText("You had these")).toBeVisible();
  expect(screen.getByText("These shouldn't be in")).toBeVisible();
  expect(screen.getByRole("button", { name: "22, shouldn't be in" })).toBeVisible();
});

it("say: your words first, then the model answer to tick yourself off against", async () => {
  const user = ask(ASKS.say);
  expect(screen.queryByText("Bet, bet, check a heart.")).toBeNull();
  await user.type(screen.getByLabelText("Your answer"), "Bet big");
  await user.click(button("Compare"));
  expect(screen.getByText("Bet, bet, check a heart.")).toBeVisible();
  await user.click(screen.getByRole("checkbox", { name: "You named a size" }));
  await user.click(button("I had 1 of 2"));
  expect(got?.given).toEqual({ kind: "say", text: "Bet big", hits: [0] });
  expect(verdict()).toHaveTextContent("Most of the way");
});

it("answers from the keyboard, wherever you last clicked", async () => {
  let user = ask(ASKS.choice);
  // The letters on the options work as well as their numbers.
  await user.keyboard("b");
  expect(screen.getAllByRole("radio")[1]).toBeChecked();
  // Enter on the one you've clicked is an answer, not another click.
  await user.click(screen.getByRole("radio", { name: /Better hands fold/ }));
  await user.keyboard("{Enter}");
  expect(got?.given).toEqual({ kind: "choice", option: expect.any(String) });
  cleanup();

  user = ask(ASKS.size);
  await user.keyboard("{ArrowRight}{ArrowRight}{Enter}");
  expect(got?.given).toMatchObject({ kind: "size" });
  cleanup();

  user = ask(ASKS.number);
  await user.keyboard("31{Enter}");
  expect(got?.given).toEqual({ kind: "number", value: 31 });
  cleanup();

  user = ask(ASKS.sort);
  const { items } = ASKS.sort as Extract<Question, { kind: "sort" }>;
  await user.keyboard(`${"1".repeat(items.length)}{Enter}`);
  expect(got?.given).toMatchObject({ kind: "sort" });
});
