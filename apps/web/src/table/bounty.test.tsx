import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { BountyPayout } from "./bounty";

it("shows the actual bounty totals including capped payments and split winners", () => {
  render(
    <BountyPayout
      name={(p) => p}
      payments={[
        { from: "Chris", to: "Hunter", amount: 500 },
        { from: "Dev", to: "Hunter", amount: 125 },
        { from: "Hunter", to: "Ann", amount: 500 },
        { from: "Chris", to: "Ann", amount: 500 },
      ]}
    />,
  );
  expect(screen.getByText(/Hunter won the bounty/).parentElement).toHaveTextContent(
    "+$6.25 · 2 payments",
  );
  expect(screen.getByText(/Ann won the bounty/).parentElement).toHaveTextContent("+$10 · 2 × $5");
});
