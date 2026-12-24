import type { Payment } from "@home-game/protocol";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Debt, Debts, venmoUrl } from "./payments";

const people = {
  hunter: {
    username: "hunter",
    name: "Hunter Hopkins",
    displayName: "Hunter",
    venmo: "@hunter-h",
    avatar: "shark" as const,
  },
  marcus: {
    username: "marcus",
    name: "Marcus Bell",
    displayName: "Marcus",
    venmo: "@marcus-bell",
    avatar: "cowboy" as const,
  },
  nate: {
    username: "nate",
    name: "Nate Park",
    displayName: "Nate",
    venmo: "@nate-park",
    avatar: "fox" as const,
  },
};
const DAY = 86_400_000;
const now = Date.UTC(2026, 11, 7, 20);

function payment(over: Partial<Payment>): Payment {
  return {
    id: "p1",
    gameId: "g",
    gameName: "Bomb pot night",
    gameSettings: null,
    gameDate: now - 7 * DAY,
    from: "hunter",
    to: "marcus",
    amount: 4000,
    paidAt: null,
    disputedAt: null,
    receivedAt: null,
    nudgedAt: null,
    combinedId: null,
    ...over,
  };
}

const say = () => document.querySelector(".say")?.textContent;

describe("money sentences", () => {
  it("you owe: the amount in dollars, Pay on Venmo filled in, and I've paid", () => {
    render(
      <Debt payment={payment({})} me="hunter" people={people} onChange={() => {}} now={now} />,
    );
    expect(say()).toBe("You owe Marcus $40");
    const pay = screen.getByRole("link", { name: "Pay on Venmo" });
    expect(pay).toHaveAttribute(
      "href",
      "https://venmo.com/marcus-bell?txn=pay&amount=40.00&note=Bomb%20pot%20night",
    );
    expect(pay).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("button", { name: "I've paid" })).toBeInTheDocument();
    expect(screen.getByText(/@marcus-bell/)).toBeInTheDocument();
  });

  it("owed to you: Nudge and Got it, and how long it's been unpaid", () => {
    render(
      <Debt
        payment={payment({
          from: "nate",
          to: "hunter",
          amount: 6500,
          gameName: "Thursday PLO",
          gameDate: now - 3 * DAY,
        })}
        me="hunter"
        people={people}
        onChange={() => {}}
        now={now}
      />,
    );
    expect(say()).toBe("Nate owes you $65");
    expect(screen.getByText(/3 days unpaid/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nudge" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Got it" })).toBeInTheDocument();
  });

  it("they say they've paid: Got it or It didn't arrive", () => {
    render(
      <Debt
        payment={payment({ from: "nate", to: "hunter", amount: 6550, paidAt: now - DAY })}
        me="hunter"
        people={people}
        onChange={() => {}}
        now={now}
      />,
    );
    expect(say()).toBe("Nate says they've paid you $65.50");
    expect(screen.getByRole("button", { name: "Got it" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "It didn't arrive" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Nudge" })).not.toBeInTheDocument();
  });

  it("writes cents as dollars for Venmo, with the @ dropped", () => {
    expect(venmoUrl("@dev-s", 350, "Late one")).toBe(
      "https://venmo.com/dev-s?txn=pay&amount=3.50&note=Late%20one",
    );
  });
});

describe("several payments with one person", () => {
  const owesMe = payment({ id: "a", from: "marcus", to: "hunter", amount: 5000 });
  const iOwe = payment({ id: "b", amount: 1000, gameName: "Late one" });
  const show = (open: Payment[], me = "hunter") =>
    render(<Debts open={open} me={me} people={people} onChange={() => {}} now={now} />);
  const said = () => [...document.querySelectorAll(".say")].map((e) => e.textContent);

  it("are one amount, with each game underneath to mark by itself", async () => {
    const fetched = vi.fn(async (_path: string, _init?: RequestInit) =>
      Response.json({ ok: true }),
    );
    vi.stubGlobal("fetch", fetched);
    show([owesMe, iOwe]);
    expect(said()).toEqual(["Marcus owes you $40"]);
    const parts = [...document.querySelectorAll(".parts li")].map((e) => e.textContent);
    expect(parts[0]).toContain("Marcus owes you $50");
    expect(parts[0]).toContain("Got it");
    expect(parts[1]).toContain("You owe Marcus $10");
    expect(parts[1]).toContain("I've paid");
    fireEvent.click(screen.getAllByRole("button", { name: "Got it" })[0] as HTMLElement);
    await waitFor(() => expect(fetched).toHaveBeenCalled());
    expect(fetched.mock.calls[0]?.[0]).toBe("/api/payments/combined/received");
    expect(JSON.parse(String(fetched.mock.calls[0]?.[1]?.body))).toEqual({ ids: ["a", "b"] });
    vi.unstubAllGlobals();
  });

  it("the one who owes the net pays the net on Venmo", () => {
    show([owesMe, iOwe], "marcus");
    expect(said()).toEqual(["You owe Hunter $40"]);
    expect(screen.getByRole("link", { name: "Pay on Venmo" })).toHaveAttribute(
      "href",
      expect.stringContaining("amount=40.00"),
    );
  });

  it("a payment they say they sent leaves the net", () => {
    show([{ ...owesMe, paidAt: now }, iOwe]);
    expect(said()).toEqual(["Marcus says they've paid you $50", "You owe Marcus $10"]);
  });

  it("a combined payment is answered as one", () => {
    show([owesMe, iOwe].map((p) => ({ ...p, paidAt: now, combinedId: "c" })));
    expect(said()).toEqual(["Marcus says they've paid you $40"]);
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual([
      "Got it",
      "It didn't arrive",
    ]);
  });

  it("that cancel out are called even; other people stay apart", () => {
    show([owesMe, { ...iOwe, amount: 5000 }, payment({ id: "n", to: "nate" })]);
    expect(said()).toEqual(["You and Marcus are even", "You owe Nate $40"]);
    expect(screen.getByRole("button", { name: "Call it even" })).toBeInTheDocument();
  });
});
