import type { Payment } from "@home-game/protocol";
import { render, screen } from "@testing-library/react";
import { Debt, venmoUrl } from "./payments";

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
