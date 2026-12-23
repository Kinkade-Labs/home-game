import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { AmountDialog } from "./menus";

it("starts on an ordinary rebuy, offers the biggest stack in a tap, and sends it once", () => {
  const onSubmit = vi.fn();
  render(
    <AmountDialog
      title="Rebuy"
      verb="Rebuy"
      min={4_000}
      max={35_000}
      start={20_000}
      most="Match the biggest stack"
      onSubmit={onSubmit}
      onClose={vi.fn()}
    />,
  );
  expect(screen.getByRole("textbox", { name: "Amount" })).toHaveValue("200");
  fireEvent.click(screen.getByRole("button", { name: "Match the biggest stack $350" }));
  const send = screen.getByRole("button", { name: "Rebuy $350" });
  fireEvent.click(send);
  fireEvent.click(send);
  expect(onSubmit.mock.calls).toEqual([[35_000]]);
});
