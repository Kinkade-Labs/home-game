import type { Action } from "@home-game/dealer";
import type { StackHome, StackMoved, StackReview, StackRunView } from "@home-game/protocol";
import {
  coachFor,
  dealSetup,
  diceKey,
  HANDS,
  playDeal,
  runDeal,
  type StackSetup,
} from "@home-game/training/stack";
import { setupById } from "@home-game/training/stack/pool";
import { configure, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { ContentProvider } from "../content";
import { content } from "../fixture";
import { GlossaryProvider } from "../glossary";
import { browser } from "../testing";
import Daily from ".";
import { didText } from "./result";

// The whole engine runs in here, so a busy machine needs longer.
vi.setConfig({ testTimeout: 60_000 });
configure({ asyncUtilTimeout: 20_000 });

const DATE = "2026-12-24";
const worker = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
}));
vi.mock("../../api", async (original) => ({
  ...(await original<typeof import("../../api")>()),
  ...worker,
}));

/** The day's first hand is the station; the rest have been played already. */
const setup = setupById("station-ace-queen") as StackSetup;
const deal = dealSetup(setup, 1000);
const dice = diceKey(DATE, 4);
const run = { date: DATE, hand: 4, stack: 1000, staked: 0, score: null };
const now = (actions: Action[]) => ({
  hand: 4,
  staked: 0,
  moves: actions.length,
  played: playDeal({ deal, dice, actions }),
});

function open(path: string) {
  browser();
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <ContentProvider content={content}>
        <GlossaryProvider>
          <Daily />
        </GlossaryProvider>
      </ContentProvider>
    </MemoryRouter>,
  );
  return user;
}

beforeEach(() => {
  localStorage.clear();
  worker.get.mockReset();
  worker.post.mockReset();
});

test("today says who's played, and nothing about how", async () => {
  const home: StackHome = {
    date: DATE,
    run: null,
    open: null,
    finished: [{ username: "dev", displayName: "Dev", avatar: "fish" }],
    week: [],
    days: [{ date: "2026-12-22", score: 1450 }],
  };
  worker.get.mockResolvedValue(home);
  open("/training/daily");
  expect(await screen.findByRole("link", { name: "Sit down" })).toHaveAttribute(
    "href",
    "/training/daily/play",
  );
  expect(screen.getByText("Dev has played. You'll see how once you have.")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /December 22: \$1,450/ })).toBeInTheDocument();
  expect(screen.queryByText("The last seven days")).not.toBeInTheDocument();
});

test("a hand is played on the real table, and their cards turn up when it's over", async () => {
  const actions: Action[] = [];
  worker.post.mockImplementation(async (path: string, body: { action: Action; moves: number }) => {
    if (path.endsWith("/start")) return { run, done: [], now: now([]) } satisfies StackRunView;
    expect(body.moves).toBe(actions.length);
    actions.push(body.action);
    const { played, decisions } = runDeal({ deal, dice, actions });
    const line = decisions.map((d) => d.text);
    const end = played.over?.stack ?? 0;
    return {
      run: played.over ? { ...run, hand: HANDS, stack: end, score: end } : run,
      now: now(actions),
      over: played.over && {
        done: { hand: 4, start: 1000, staked: 0, end, line },
        holds: deal.holds,
      },
    } satisfies StackMoved;
  });
  const user = open("/training/daily/play");
  expect(await screen.findByText("Hand 5 of 5")).toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: /BB Station/ }).length).toBeGreaterThan(0);
  expect(document.body.textContent).not.toContain("BB had");
  // The most the slider offers is what the other stack can cover.
  expect(await screen.findByRole("slider", { name: "Bet size" })).toHaveAttribute("max", "95000");
  for (let i = 0; i < 4 && !screen.queryByText(/BB had/); i++) {
    const check = screen.queryByRole("button", { name: "Check" });
    await user.click(check ?? screen.getByRole("button", { name: /^Call/ }));
    await waitFor(() => expect(actions).toHaveLength(i + 1));
    await waitFor(() =>
      expect(
        screen.queryByText(/BB had/) ??
          screen.queryByRole("button", { name: "Check" }) ??
          screen.queryByRole("button", { name: /^Call/ }),
      ).toBeInTheDocument(),
    );
  }
  expect(await screen.findByText(/BB had/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "See how it went" })).toBeInTheDocument();
});

test("a move that never got there says so, and can be made again", async () => {
  let online = false;
  worker.post.mockImplementation(async (path: string, body: { action: Action }) => {
    if (path.endsWith("/start")) return { run, done: [], now: now([]) } satisfies StackRunView;
    if (!online) throw new TypeError("Failed to fetch");
    return { run, now: now([body.action]), over: null } satisfies StackMoved;
  });
  const user = open("/training/daily/play");
  await user.click(await screen.findByRole("button", { name: "Check" }));
  expect(await screen.findByText(/That didn't go through/)).toBeInTheDocument();
  await waitFor(() => expect(screen.getByRole("button", { name: "Check" })).toBeEnabled());
  online = true;
  await user.click(screen.getByRole("button", { name: "Check" }));
  await waitFor(() => expect(screen.queryByText(/That didn't go through/)).not.toBeInTheDocument());
  expect(worker.post).toHaveBeenCalledTimes(3);
});

test("a hand gone over says what they could have had and what else there was to do", async () => {
  const ended: Action[] = [{ type: "bet", to: 95_000 }];
  const { played, decisions } = runDeal({ deal, dice, actions: ended });
  const line = decisions.map((d) => d.text);
  const end = played.over?.stack ?? 0;
  const review: StackReview = {
    // No score, so nothing's graded here: that's the package's to test, and it takes a while.
    run: { ...run, hand: HANDS, stack: end },
    done: Array.from({ length: HANDS }, (_, hand) => ({ hand, start: 1000, staked: 0, end, line })),
    hands: Array.from({ length: HANDS }, (_, hand) => ({
      hand,
      title: setup.title,
      tests: setup.tests,
      deal,
      coach: coachFor(setup, deal),
      dice,
      actions: ended,
    })),
    board: [
      {
        username: "dev",
        displayName: "Dev",
        avatar: "fish",
        score: 2400,
        staked: 200,
        stacks: [900, 0, 400, 1300, 2600],
        lines: Array.from({ length: HANDS }, () => ["You bet $75 (71% pot)", "You call $90"]),
      },
    ],
  };
  worker.get.mockResolvedValue(review);
  worker.post.mockResolvedValue({});
  const user = open(`/training/daily/${DATE}/5`);
  expect(await screen.findByRole("heading", { name: setup.title })).toBeInTheDocument();
  expect(screen.getAllByText("What can they have?").length).toBeGreaterThan(0);
  expect(screen.getAllByText("The others").length).toBeGreaterThan(0);
  await user.click(screen.getAllByRole("button", { name: "See the hands" })[0] as HTMLElement);
  expect(screen.getAllByRole("grid").length).toBeGreaterThan(0);
  expect(screen.getByRole("link", { name: "Play it again" })).toHaveAttribute(
    "href",
    `/training/daily/${DATE}/5/again`,
  );
});

test("what somebody did, in a line", () => {
  expect(didText(["You bet $75 (71% pot)", "You call $90", "You're all in for $400"])).toBe(
    "Bet $75, call $90, all in for $400",
  );
});
