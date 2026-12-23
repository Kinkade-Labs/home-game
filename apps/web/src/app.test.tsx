/** The table outliving its address: only while you're in voice. */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { Link, MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { App } from "./app";

let left: string[] = [];
let voice: (on: boolean) => void = () => {};
vi.mock("./me", () => ({ useMe: () => ({ me: { username: "ann" } }) }));
vi.mock("./home/home-app", () => ({
  HomeApp: ({ voiceIn }: { voiceIn: string | null }) => <p>Home, voice in {voiceIn ?? "none"}</p>,
}));
vi.mock("./table/table-page", () => ({
  TablePage: ({
    gameId,
    away,
    onVoiceOn,
  }: {
    gameId: string;
    away: boolean;
    onVoiceOn: (id: string, on: boolean) => void;
  }) => {
    voice = (on) => onVoiceOn(gameId, on);
    useEffect(
      () => () => {
        left.push(gameId);
        onVoiceOn(gameId, false);
      },
      [gameId, onVoiceOn],
    );
    return <p>{`Table ${gameId}${away ? ", away" : ""}`}</p>;
  },
}));

function start() {
  left = [];
  render(
    <MemoryRouter initialEntries={["/g/one"]}>
      <Link to="/group">group</Link>
      <Link to="/g/one">one</Link>
      <Link to="/g/two">two</Link>
      <App />
    </MemoryRouter>,
  );
}
const go = (to: string) => fireEvent.click(screen.getByText(to));

it("goes when you leave it, out of voice", () => {
  start();
  go("group");
  expect(left).toEqual(["one"]);
  expect(screen.getByText("Home, voice in none")).toBeInTheDocument();
});

it("stays, out of sight, while you're in voice, until you leave voice", () => {
  start();
  act(() => voice(true));
  go("group");
  expect(left).toEqual([]);
  expect(screen.getByText("Table one, away")).not.toBeVisible();
  expect(screen.getByText("Home, voice in one")).toBeInTheDocument();
  go("one");
  expect(screen.getByText("Table one")).toBeVisible();
  go("group");
  act(() => voice(false));
  expect(left).toEqual(["one"]);
  expect(screen.queryByText(/^Table/)).toBeNull();
});

it("another table takes its place", () => {
  start();
  act(() => voice(true));
  go("two");
  expect(left).toEqual(["one"]);
  go("group");
  expect(left).toEqual(["one", "two"]);
  expect(screen.getByText("Home, voice in none")).toBeInTheDocument();
});
