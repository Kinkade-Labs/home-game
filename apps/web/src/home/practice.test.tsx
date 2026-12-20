import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { PracticeView } from "./practice";

vi.mock("../api", () => ({ post: vi.fn() }));

describe("practice", () => {
  it("lists stud and triple draw tables with a line each, and the ¡Destino! demo", () => {
    render(
      <MemoryRouter>
        <PracticeView />
      </MemoryRouter>,
    );
    for (const seats of [9, 10]) {
      expect(screen.getByRole("article", { name: `${seats}-handed Hold'em` })).toHaveTextContent(
        "Sit down",
      );
    }
    expect(screen.getByRole("article", { name: "Seven-card stud" })).toHaveTextContent(
      "Seven-card stud, $2/$4 limit",
    );
    expect(screen.getByRole("article", { name: "2-7 triple draw" })).toHaveTextContent(
      "three draws",
    );
    expect(screen.getByRole("heading", { name: "¡Destino!" })).toBeInTheDocument();
  });
});
