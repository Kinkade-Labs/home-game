/**
 * Back closes what's open before it leaves the page. While a pop-up is open the browser's history
 * has one more entry at the same address: back (a phone's gesture or button, or the browser's own)
 * lands on the page and shuts the pop-up. Shut any other way, the entry goes too. Opening a page
 * from a pop-up takes the pop-up's entry, so nothing in the history is ever a pop-up that isn't there.
 */
import { useEffect, useRef } from "react";

interface Popup {
  close: () => void;
  /** Escape shuts it too. */
  esc: boolean;
}
/** What's open, the last one on top. */
const open: Popup[] = [];

const push = history.pushState.bind(history);
const replace = history.replaceState.bind(history);
type Navigate = typeof push;

/** How many pop-ups the entry we're on has over its page. */
const depth = () => (history.state as { popups?: number } | null)?.popups ?? 0;
const entry = () => (history.state as { key?: string } | null)?.key ?? "";

/** On our own way back over the entries of pop-ups that have shut, and what to do once there. */
let going = false;
let then: (() => void) | null = null;
/** Where a page was scrolled to when it was left from a pop-up. */
const scrolled = new Map<string, number>();

function goBack(entries: number) {
  going = true;
  history.go(-entries);
}

/** Makes the history match what's open. */
function settle() {
  if (going) return;
  const over = depth() - open.length;
  if (over > 0) goBack(over);
  // The page may be scrolled under some of them, and shutting one mustn't jump back.
  if (over < 0) history.scrollRestoration = "manual";
  for (let i = over; i < 0; i++) push({ ...history.state, popups: depth() + 1 }, "");
}
let soon: ReturnType<typeof setTimeout> | undefined;
/** After whatever else this tap does: one shutting as another opens is no move at all. */
function settleSoon() {
  clearTimeout(soon);
  soon = setTimeout(settle);
}

const navigating =
  (go: Navigate): Navigate =>
  (state, unused, url) => {
    if (going) {
      then = () => go(state, unused, url);
      return;
    }
    const over = depth();
    if (!over) return go(state, unused, url);
    if (go === push) scrolled.set(entry(), scrollY);
    replace(state, unused, url);
    history.scrollRestoration = "auto";
    // A page that takes the place of the one under the pop-up goes where that one was.
    if (go === replace) {
      then = () => go(state, unused, url);
      goBack(over);
    }
  };
history.pushState = navigating(push);
history.replaceState = navigating(replace);

/** A page comes back a piece at a time, so it's asked for until it's long enough. */
function scrollBack(y: number, tries = 30) {
  scrollTo(0, y);
  if (Math.abs(scrollY - y) > 1 && tries) requestAnimationFrame(() => scrollBack(y, tries - 1));
}

// Capturing, so it's here before the router hears of it.
window.addEventListener(
  "popstate",
  (e) => {
    const ours = going;
    going = false;
    if (depth() === 0) {
      const y = scrolled.get(entry());
      scrolled.delete(entry());
      if (y !== undefined) requestAnimationFrame(() => scrollBack(y));
      history.scrollRestoration = "auto";
    }
    if (then) {
      e.stopImmediatePropagation();
      then();
      then = null;
      settleSoon();
      return;
    }
    if (!ours) while (open.length > depth()) open.pop()?.close();
    // Forward, onto a pop-up that's shut: back again.
    settle();
  },
  { capture: true },
);

window.addEventListener(
  "keydown",
  (e) => {
    const top = open.at(-1);
    if (e.key !== "Escape" || !top?.esc || document.querySelector("dialog[open]")) return;
    e.stopPropagation();
    top.close();
  },
  { capture: true },
);

// Reloaded with one open: it isn't any more.
settleSoon();

/** While `on`, back calls `close`; so does Escape, unless something else sees to it. */
export function usePopup(on: boolean, close: () => void, { esc = true } = {}) {
  const latest = useRef(close);
  latest.current = close;
  useEffect(() => {
    if (!on) return;
    const popup: Popup = { close: () => latest.current(), esc };
    open.push(popup);
    settleSoon();
    return () => {
      const at = open.indexOf(popup);
      if (at < 0) return;
      open.splice(at, 1);
      settleSoon();
    };
  }, [on, esc]);
}
