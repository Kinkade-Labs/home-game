/** Back with something open shuts it and stays; the history never keeps a pop-up that's gone. */
import { act, cleanup, render, screen } from "@testing-library/react";
import { useState } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { usePopup } from "./popups";

const settled = () => act(() => new Promise<void>((r) => setTimeout(r, 60)));
const back = async () => {
  history.back();
  await settled();
};
const click = async (name: string) => {
  await act(async () => screen.getByText(name).click());
  await settled();
};
const popups = () => history.state?.popups ?? 0;

function Popup({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  usePopup(open, () => setOpen(false));
  return (
    <>
      <button type="button" onClick={() => setOpen(!open)}>
        {name}
      </button>
      {open && <p>{name} is open</p>}
    </>
  );
}
const Page = () => (
  <>
    <Popup name="word" />
    <Popup name="cell" />
    <Link to="/lesson">on</Link>
    <Link to="/tool" replace>
      instead
    </Link>
  </>
);

beforeEach(async () => {
  render(
    <BrowserRouter>
      <Link to="/">home</Link>
      <Link to="/page">page</Link>
      <Routes>
        <Route path="/page" element={<Page />} />
        <Route path="*" element={<Popup name="other" />} />
      </Routes>
    </BrowserRouter>,
  );
  await click("home");
  await click("page");
});
afterEach(cleanup);

it("back shuts one at a time, then leaves", async () => {
  await click("word");
  await click("cell");
  expect(popups()).toBe(2);
  await back();
  expect(screen.queryByText("cell is open")).toBeNull();
  expect(screen.getByText("word is open")).toBeInTheDocument();
  await back();
  expect(screen.queryByText("word is open")).toBeNull();
  expect(location.pathname).toBe("/page");
  await back();
  expect(location.pathname).toBe("/");
});

it("shut by hand or with Escape, it leaves nothing behind", async () => {
  await click("word");
  await click("word");
  expect(popups()).toBe(0);
  await click("cell");
  document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await settled();
  expect(screen.queryByText("cell is open")).toBeNull();
  // Forward doesn't land on it either.
  history.forward();
  await settled();
  expect(popups()).toBe(0);
  await back();
  expect(location.pathname).toBe("/");
});

it("a page opened from one takes its place", async () => {
  await click("word");
  await click("on");
  expect(location.pathname).toBe("/lesson");
  await back();
  expect([location.pathname, popups()]).toEqual(["/page", 0]);
  await back();
  expect(location.pathname).toBe("/");
});

it("a page that replaces this one leaves no copy of it", async () => {
  await click("word");
  await click("instead");
  expect([location.pathname, popups()]).toEqual(["/tool", 0]);
  await back();
  expect(location.pathname).toBe("/");
});
