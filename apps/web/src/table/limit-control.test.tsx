import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LimitControl, type LimitOptions, type LimitRound, limitFace } from "./limit-control";

const facing: LimitOptions = {
  kind: "bet",
  player: "hunter",
  canCheck: false,
  toCall: 400,
  canRaise: true,
  minTo: 800,
  maxTo: 800,
  opening: false,
  allInTo: 26_200,
};
const big: LimitRound = { size: 400, bets: 1, cap: 4, bet: "big" };

describe("the limit control's buttons (3A, 4A)", () => {
  it("facing a bet: Fold, Call the difference, Raise to one more bet; the raises left", () => {
    const f = limitFace(facing, big);
    expect(f.fold?.action).toEqual({ type: "fold" });
    expect([f.call.verb, f.call.amount]).toEqual(["Call", "$4"]);
    expect(f.call.action).toEqual({ type: "call" });
    expect([f.raise.verb, f.raise.amount]).toEqual(["Raise to", "$8"]);
    expect(f.raise.action).toEqual({ type: "raise", to: 800 });
    expect(f.size).toBe("Big bet $4 · 3 raises left");
  });

  it("checked to you: no Fold, Check / Bet the round's size", () => {
    const f = limitFace(
      { ...facing, canCheck: true, toCall: 0, minTo: 200, maxTo: 200, opening: true },
      { size: 200, bets: 0, cap: 4, bet: "small" },
    );
    expect(f.fold).toBeNull();
    expect(f.call.verb).toBe("Check");
    expect([f.raise.verb, f.raise.amount]).toEqual(["Bet", "$2"]);
    expect(f.raise.action).toEqual({ type: "bet", to: 200 });
    expect(f.size).toBe("Small bet $2 · nothing bet yet");
  });

  it("at the cap the raise reads Capped and does nothing", () => {
    const f = limitFace({ ...facing, canRaise: false }, { ...big, bets: 4 });
    expect(f.raise).toEqual({ verb: "Capped", amount: "", action: null });
    expect(f.size).toBe("Big bet $4 · capped");
  });

  it("facing only stud's bring-in, the raise completes it", () => {
    const f = limitFace(
      { ...facing, toCall: 100, minTo: 200, maxTo: 200, opening: true },
      { size: 200, bets: 0, cap: 4, bet: "small" },
    );
    expect([f.raise.verb, f.raise.amount]).toEqual(["Complete to", "$2"]);
    expect(f.raise.action).toEqual({ type: "bet", to: 200 });
  });

  it("the low card: Bring in $1 or Complete to $2, nothing to fold", () => {
    const f = limitFace(
      { kind: "bring-in", player: "hunter", amount: 100, completeTo: 200, canComplete: true },
      null,
    );
    expect(f.fold).toBeNull();
    expect([f.call.verb, f.call.amount, f.call.action]).toEqual([
      "Bring in",
      "$1",
      { type: "bring-in" },
    ]);
    expect([f.raise.verb, f.raise.amount, f.raise.action]).toEqual([
      "Complete to",
      "$2",
      { type: "bet", to: 200 },
    ]);
  });
});

describe("the limit control", () => {
  it("sends what you tap, once", () => {
    const onAct = vi.fn();
    render(
      <LimitControl options={facing} round={big} what="Marcus bets $4" active onAct={onAct} />,
    );
    expect(screen.getByText("Marcus bets $4")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Raise to/ }));
    fireEvent.click(screen.getByRole("button", { name: /Call/ }));
    expect(onAct).toHaveBeenCalledTimes(1);
    expect(onAct).toHaveBeenCalledWith({ type: "raise", to: 800 });
  });

  it("checked to you shows two buttons; between turns it's slid away and does nothing", () => {
    const onAct = vi.fn();
    const { container } = render(
      <LimitControl
        options={{ ...facing, canCheck: true, toCall: 0, minTo: 400, opening: true }}
        round={{ ...big, bets: 0 }}
        what="Checked to you"
        primary="call"
        active={false}
        onAct={onAct}
      />,
    );
    expect(container.querySelector(".acts3.two")).toBeTruthy();
    expect(container.querySelector("#fold")).toBeNull();
    // The draw game's amber button is the call (4A).
    expect(container.querySelector("#call")?.className).toContain("primary");
    fireEvent.click(container.querySelector("#call") as HTMLButtonElement);
    expect(onAct).not.toHaveBeenCalled();
  });
});
