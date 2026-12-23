import type { TableView } from "@home-game/dealer";
import { render } from "@testing-library/react";
import { BountyAlert, bountyAlert } from "./bounty";
import { noticeFor } from "./payout";

const view = (counts: Record<string, number>) =>
  ({
    settings: { sideGames: [{ id: "bounty", config: { streak: 3, amount: 500 } }] },
    sideCounts: { bounty: counts },
  }) as unknown as TableView;
const alert = (counts: Record<string, number>) => bountyAlert(view(counts), (p) => p);
const label = (counts: Record<string, number>) => {
  const a = alert(counts);
  if (!a) return null;
  const { container } = render(<BountyAlert alert={a} />);
  return container.firstElementChild?.getAttribute("aria-label");
};

it("says who's one win away, and who's on it and gets paid for every win", () => {
  expect(label({ sam: 1, dev: 0 })).toBeNull();
  expect(label({ sam: 2, dev: 1 })).toBe("2-button alert · sam · One win from the bounty");
  expect(label({ sam: 4, dev: 0 })).toBe("On the bounty · sam · 4 in a row, every win pays");
});

it("the start of the hand says it in the middle of the table", () => {
  const events = [{ type: "hand-start" }] as unknown as Parameters<typeof noticeFor>[0];
  expect(noticeFor(events, view({ sam: 3 }), (p) => p)).toMatchObject({
    title: "On the bounty: sam",
    text: "3 in a row. Every win takes $5 from everyone",
  });
});
