import { DEFAULT_PLAYER_SETTINGS } from "@home-game/protocol";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { quickSizes, spotFrom } from "./bet";
import { BetControl } from "./bet-control";
import { SettingsSheet } from "./sheets";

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

function setup(active = true, situation = spot) {
  const onSettings = vi.fn();
  const onAct = vi.fn();
  const onNote = vi.fn();
  render(
    <BetControl
      spot={situation}
      sizes={sizes}
      step={1000}
      active={active}
      onNote={onNote}
      onSettings={onSettings}
      onAct={onAct}
    />,
  );
  const go = () => document.querySelector("#go") as HTMLButtonElement;
  const field = () => screen.getByLabelText("Amount") as HTMLInputElement;
  return { onSettings, onAct, onNote, go, field };
}

describe("the bet bar", () => {
  it("keeps one-tap Check even with an all-in selected", () => {
    const { go, onAct } = setup(true, { ...spot, call: 0, toCall: 0, opening: true, min: 200 });
    const check = screen.getByRole("button", { name: "Check" });
    expect(go()).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Bet size"), { target: { value: "26200" } });
    expect(go()).toHaveTextContent("All in");
    expect(go()).toBeEnabled();
    fireEvent.click(check);
    expect(onAct.mock.calls).toEqual([[{ type: "check" }]]);
  });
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

  it("does nothing while it isn't your turn", () => {
    const { onAct, go } = setup(false);
    fireEvent.click(go());
    expect(onAct).not.toHaveBeenCalled();
  });
});

describe("the amount field", () => {
  it("is always there, holding the amount; the slider, − / + and quick sizes write to it", () => {
    const { field } = setup();
    expect(screen.queryByRole("button", { name: "Type an amount" })).toBeNull();
    expect(field().value).toBe("45");
    fireEvent.click(screen.getByLabelText("More (up arrow)"));
    expect(field().value).toBe("90");
    fireEvent.click(screen.getByRole("button", { name: /⅔ pot/ }));
    expect(field().value).toBe(String(sizes[2]?.amount ? sizes[2].amount / 100 : ""));
    fireEvent.change(screen.getByLabelText("Bet size"), { target: { value: "15000" } });
    expect(field().value).toBe("150");
  });

  it("clears when tapped, keeping the old amount as the placeholder, and gets it back if left empty", () => {
    const { field, go } = setup();
    fireEvent.click(screen.getByLabelText("More (up arrow)"));
    fireEvent.focus(field());
    expect(field().value).toBe("");
    expect(field().placeholder).toBe("90");
    expect(go().textContent).toContain("Raise to$90");
    fireEvent.blur(field());
    expect(field().value).toBe("90");
  });

  it("moves the button with every keystroke, and notes what's off in the turn row", () => {
    const { field, go, onNote } = setup();
    fireEvent.focus(field());
    fireEvent.change(field(), { target: { value: "6" } });
    expect(go().textContent).toContain("Call$45");
    fireEvent.change(field(), { target: { value: "60" } });
    expect(go().textContent).toContain("Raise to$90");
    expect(onNote).toHaveBeenLastCalledWith({ text: "min raise $90", err: true });
    fireEvent.change(field(), { target: { value: "600" } });
    expect(go().textContent).toContain("All in$262");
    expect(onNote).toHaveBeenLastCalledWith({ text: "that’s all in, $262", err: false });
    fireEvent.change(field(), { target: { value: "12a0" } });
    expect(field().value).toBe("120");
    expect(go().textContent).toContain("Raise to$120");
    expect((screen.getByLabelText("Bet size") as HTMLInputElement).value).toBe("12000");
  });

  it("sends what's typed, straight from the field", () => {
    const { field, go, onAct } = setup();
    fireEvent.focus(field());
    fireEvent.change(field(), { target: { value: "120" } });
    fireEvent.click(go());
    expect(onAct).toHaveBeenCalledWith({ type: "raise", to: 12_000 });
  });

  it("settles on Enter as the slider would", () => {
    const { field, go } = setup();
    fireEvent.focus(field());
    fireEvent.change(field(), { target: { value: "80" } });
    fireEvent.keyDown(field(), { key: "Enter" });
    fireEvent.blur(field());
    expect(field().value).toBe("90");
    expect(go().textContent).toContain("Raise to$90");
  });
});

it("opens the size settings without betting", () => {
  const { onAct, onSettings } = setup();
  fireEvent.click(screen.getByRole("button", { name: "Bet sizes and step" }));
  expect(onSettings).toHaveBeenCalledOnce();
  expect(onAct).not.toHaveBeenCalled();
});

it("the compact gear sheet changes profile sizes and step without unrelated settings", () => {
  const onChange = vi.fn();
  render(
    <SettingsSheet
      sizesOnly
      settings={DEFAULT_PLAYER_SETTINGS}
      bigBlind={200}
      onChange={onChange}
      onClose={vi.fn()}
    />,
  );
  expect(screen.queryByText("Sound")).toBeNull();
  fireEvent.change(screen.getByLabelText("Before the flop, size 1"), { target: { value: "5x" } });
  expect(onChange).toHaveBeenCalledWith({
    preflopSizes: ["5x", ...DEFAULT_PLAYER_SETTINGS.preflopSizes.slice(1)],
  });
  fireEvent.change(screen.getByLabelText("− / + step"), { target: { value: "5" } });
  expect(onChange).toHaveBeenCalledWith({ stepBigBlinds: 5 });
});
