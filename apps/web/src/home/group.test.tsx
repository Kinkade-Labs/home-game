import { emptyStats } from "@home-game/dealer";
import type { GroupMember, Me } from "@home-game/protocol";
import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { GroupView } from "./group";

const player = (username: string, hands: number, vpipHands: number, more = {}): GroupMember => {
  const stats = { ...emptyStats(), hands, choiceHands: hands, vpipHands };
  return {
    username,
    name: username,
    displayName: username,
    venmo: "",
    avatar: "shark",
    games: 1,
    monthGames: 0,
    stats,
    monthStats: emptyStats(),
    ...more,
  } as GroupMember;
};
const names = () =>
  screen.getAllByRole("button", { expanded: false }).map((b) => b.textContent?.replace("you", ""));

it("sorts by any heading, with nobody's net but yours, and no stats always last", () => {
  render(
    <GroupView
      group={[
        player("ann", 10, 5, { net: -4_000, monthNet: 0 }),
        player("bob", 40, 4),
        player("cat", 0, 0),
        player("dan", 20, 16),
      ]}
      error={null}
      me={{ username: "ann", admin: false } as Me}
      onDeleted={vi.fn()}
    />,
  );
  expect(names()).toEqual(["bob", "dan", "ann", "cat"]);
  fireEvent.click(screen.getByRole("button", { name: "VPIP" }));
  expect(names()).toEqual(["dan", "ann", "bob", "cat"]);
  fireEvent.click(screen.getByRole("button", { name: "VPIP" }));
  expect(names()).toEqual(["bob", "ann", "dan", "cat"]);
  expect(screen.getByRole("table")).not.toHaveTextContent("$");
  expect(screen.getByText("Only you see this").closest("p")).toHaveTextContent("−$40");
  fireEvent.click(screen.getByRole("button", { name: "This month" }));
  expect(screen.getByText("Only you see this").closest("p")).toHaveTextContent("$0");
});
