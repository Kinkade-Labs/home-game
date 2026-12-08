import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { quickSizes, spotFrom } from "./bet";
import { BetControl } from "./bet-control";

const spot = spotFrom(
  {
    kind: "bet",
    player: "hunter",
    canCheck: false,
    toCall: 4500,
    canRaise: true,
    minTo: 9000,
    maxTo: 26_200,
    opening: false,
    allInTo: 26_200,
  },
  0,
  100,
);
const sizes = quickSizes(spot, ["1/2", "2/3", "pot"], {
  preflop: false,
  bigBlind: 200,
  potTotal: 16_500,
});

function setup() {
  const onAct = vi.fn();
  render(
    <BetControl
      spot={spot}
      sizes={sizes}
      step={1000}
      typing={false}
      setTyping={() => {}}
      phone
      onAct={onAct}
    />,
  );
  const go = () => document.querySelector("#go") as HTMLButtonElement;
  return { onAct, go };
}

describe("the bet bar", () => {
  it("starts at the call and renames its button as the amount moves", () => {
    const { go } = setup();
    expect(go().textContent).toContain("Call$45");
    fireEvent.click(screen.getByLabelText("More (up arrow)"));
    expect(go().textContent).toContain("Raise to$90");
    fireEvent.click(screen.getByLabelText("More (up arrow)"));
    expect(go().textContent).toContain("Raise to$100");
    fireEvent.click(screen.getByLabelText("Less (down arrow)"));
    fireEvent.click(screen.getByLabelText("Less (down arrow)"));
    expect(go().textContent).toContain("Call$45");
  });

  it("shows the quick sizes with their amounts and sends what the button says", () => {
    const { go, onAct } = setup();
    const pot = screen.getByRole("button", { name: /Pot/ });
    expect(pot.textContent).toBe("Pot $255");
    fireEvent.click(pot);
    expect(pot.getAttribute("aria-pressed")).toBe("true");
    fireEvent.change(screen.getByLabelText("Bet size"), { target: { value: "30000" } });
    expect(go().textContent).toContain("All in$262");
    fireEvent.click(go());
    expect(onAct).toHaveBeenCalledWith({ type: "raise", to: 26_200 });
  });

  it("folds", () => {
    const { onAct } = setup();
    fireEvent.click(screen.getByRole("button", { name: /Fold/ }));
    expect(onAct).toHaveBeenCalledWith({ type: "fold" });
  });
});
