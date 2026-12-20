import { DEFAULT_PLAYER_SETTINGS, ROOMS } from "@home-game/protocol";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { SettingsSheet } from "./sheets";

it("previews each background and changes only the player's room", () => {
  const onChange = vi.fn();
  render(
    <SettingsSheet
      settings={{ ...DEFAULT_PLAYER_SETTINGS, room: "city-rain" }}
      bigBlind={200}
      onChange={onChange}
      onClose={vi.fn()}
    />,
  );
  const picker = within(screen.getByRole("group", { name: "Background" }));
  expect(picker.getByRole("button", { pressed: true }).textContent).toBe("City rain");
  const choices = picker.getAllByRole("button");
  expect(choices).toHaveLength(ROOMS.length);
  choices.forEach((button, index) => {
    const room = ROOMS[index];
    expect(button.querySelector("[data-room]")?.getAttribute("data-room")).toBe(room);
    fireEvent.click(button);
    expect(onChange).toHaveBeenLastCalledWith({ room });
  });
});
