import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { PayoutBanner } from "./payout";

it("says who won which game, how much, and what each player paid (capped payments too)", () => {
  render(
    <PayoutBanner
      name={(p) => p}
      players={{}}
      payouts={[
        {
          game: "bounty",
          payments: [
            { from: "Chris", to: "Hunter", amount: 500 },
            { from: "Dev", to: "Hunter", amount: 125 },
          ],
        },
        { game: "seven-deuce", payments: [{ from: "Dev", to: "Ann", amount: 200 }] },
      ]}
    />,
  );
  expect(screen.getByText(/Hunter won the bounty/)).toHaveTextContent("+$6.25");
  expect(screen.getByText(/Ann won the 7-2/)).toHaveTextContent("+$2");
  expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
    "Chris −$5",
    "Dev −$1.25",
    "Dev −$2",
  ]);
});
