import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DrawBar } from "./draw-bar";

const base = { kind: "draw" as const, player: "hunter", maxDiscard: 5, pendingFaceUp: null };

describe("the draw bar", () => {
  it("names itself from the marked cards and sends the draw", () => {
    const onAct = vi.fn();
    render(
      <DrawBar
        options={base}
        marked={["Kd", "2h"]}
        faceUpSingle
        afterReject="face-down"
        onClear={() => {}}
        onAct={onAct}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Draw 2" }));
    expect(onAct).toHaveBeenCalledWith({ type: "draw", discard: ["Kd", "2h"] });
  });
  it("shows a face-up replacement big, with Keep and Reject", () => {
    const onAct = vi.fn();
    const { container } = render(
      <DrawBar
        options={{ ...base, pendingFaceUp: "Ks" }}
        marked={[]}
        faceUpSingle
        afterReject="face-down"
        onClear={() => {}}
        onAct={onAct}
      />,
    );
    expect(container.querySelector(".dcard")?.textContent).toContain("K");
    expect(screen.getByRole("button", { name: /Reject/ }).textContent).toBe(
      "Rejectnext card comes face down",
    );
    fireEvent.click(screen.getByRole("button", { name: "Keep" }));
    expect(onAct).toHaveBeenCalledWith({ type: "keep" });
  });
});
