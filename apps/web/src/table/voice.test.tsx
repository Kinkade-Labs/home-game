import type { VoicePeer } from "@home-game/protocol";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { useState } from "react";
import { vi } from "vitest";
import { keyTaken, useVoice, VoiceCall, type VoiceSeat, VoiceSeats } from "./voice";
import { VoiceBadge } from "./voice-badge";
import { VoiceControl, VoicePanel } from "./voice-panel";

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

const me: VoicePeer = { id: "a", player: "ann", name: "Ann", muted: true };
const refused = () => Promise.reject(Object.assign(new Error("no"), { name: "NotAllowedError" }));

/** A microphone that opens when it's told to. */
function microphone() {
  const track = { enabled: true, stop: vi.fn(), onended: null };
  let open = () => {};
  const ask = vi.fn(
    () =>
      new Promise((resolve) => {
        open = () => resolve({ getAudioTracks: () => [track] });
      }),
  );
  return { track, ask, open: () => act(async () => open()) };
}

function setup(ask: () => Promise<unknown> = refused) {
  const mic = vi.fn(ask);
  vi.stubGlobal("navigator", { mediaDevices: { getUserMedia: mic } });
  vi.stubGlobal("RTCPeerConnection", class {});
  vi.stubGlobal(
    "AudioContext",
    class {
      resume = () => Promise.resolve();
      close = () => Promise.resolve();
      createAnalyser = () => ({ fftSize: 0, getFloatTimeDomainData() {} });
      createMediaStreamSource = () => ({ connect() {} });
    },
  );
  vi.stubGlobal(
    "Audio",
    class {
      play = () => Promise.resolve();
    },
  );
  vi.stubGlobal("fetch", () => Promise.resolve(Response.json({ iceServers: [] })));
  const send = vi.fn().mockReturnValue(true);
  const say = vi.fn();
  const hook = renderHook(() => useVoice(send, say, { current: null }));
  const voice = () => hook.result.current.voice;
  const table = (id: string | null, first = false) =>
    act(() => hook.result.current.onVoice({ t: "voice", me: id, peers: id ? [me] : [] }, first));
  const join = async () => {
    await act(async () => voice().join());
    table("a");
    send.mockClear();
  };
  return { mic, send, say, table, join, voice, hook };
}
const told = (muted: boolean, deaf = false) => ({ t: "voice", on: true, muted, deaf });

it("joins listening without asking for the microphone, and keeps listening if it's refused", async () => {
  const { mic, say, join, voice } = setup();
  await join();
  expect(voice()).toMatchObject({ status: "in", mic: "off", sound: true, mode: "push" });
  expect(mic).not.toHaveBeenCalled();
  await act(async () => voice().press());
  expect(mic).toHaveBeenCalledOnce();
  expect(voice()).toMatchObject({ status: "in", mic: "off" });
  expect(say).toHaveBeenCalledWith(expect.stringContaining("You can still listen"));
});

it("push to talk is heard only while it's held, and keeps the microphone ready between", async () => {
  const m = microphone();
  const { send, say, join, voice } = setup(m.ask);
  await join();
  // Let go before the browser has opened it: ready, and never heard.
  await act(async () => voice().press());
  expect(voice().mic).toBe("opening");
  act(() => voice().release());
  await m.open();
  expect(m.track.enabled).toBe(false);
  expect(send).not.toHaveBeenCalled();
  expect(say).toHaveBeenCalledWith(expect.stringContaining("Hold to talk"));
  act(() => voice().press());
  expect(m.track.enabled).toBe(true);
  expect(send).toHaveBeenLastCalledWith(told(false));
  act(() => voice().release());
  expect(m.track.enabled).toBe(false);
  expect(send).toHaveBeenLastCalledWith(told(true));
  expect(m.track.stop).not.toHaveBeenCalled();
  expect(m.ask).toHaveBeenCalledOnce();
});

it("your key talks while it's down, but never while you type or once you've left the window", async () => {
  const m = microphone();
  const { join, voice } = setup(m.ask);
  await join();
  fireEvent.keyDown(document.body, { code: "KeyV" });
  await m.open();
  expect(voice().mic).toBe("on");
  fireEvent.keyUp(document.body, { code: "KeyV" });
  expect(voice().mic).toBe("off");
  const { container } = render(<input />);
  fireEvent.keyDown(container.querySelector("input") as HTMLElement, { code: "KeyV" });
  expect(voice().mic).toBe("off");
  fireEvent.keyDown(document.body, { code: "KeyV" });
  expect(voice().mic).toBe("on");
  fireEvent.blur(window);
  expect(m.track.enabled).toBe(false);
  act(() => voice().setTalkKey({ code: "Backquote", label: "`" }));
  fireEvent.keyDown(document.body, { code: "KeyV" });
  expect(voice().mic).toBe("off");
  fireEvent.keyDown(document.body, { code: "Backquote" });
  expect(voice().mic).toBe("on");
});

it("turning the sound off turns the microphone off, and it stays off when the sound's back", async () => {
  const m = microphone();
  const { send, join, voice } = setup(m.ask);
  await join();
  await act(async () => voice().setMode("always"));
  await m.open();
  expect(voice().mic).toBe("on");
  act(() => voice().toggleSound());
  expect(m.track.enabled).toBe(false);
  expect(m.track.stop).toHaveBeenCalled();
  expect(voice()).toMatchObject({ mic: "off", sound: false });
  expect(send).toHaveBeenLastCalledWith(told(true, true));
  // Nothing opens it while you can't hear.
  await act(async () => voice().toggleMic());
  expect(m.ask).toHaveBeenCalledOnce();
  act(() => voice().toggleSound());
  expect(voice()).toMatchObject({ mic: "off", sound: true });
  expect(send).toHaveBeenLastCalledWith(told(true));
});

it("takes its place again after the socket drops, and gives way to another device", async () => {
  const { send, say, join, table, voice } = setup();
  await join();
  table(null, true);
  expect(send).toHaveBeenCalledWith(told(true));
  expect(voice().status).toBe("in");
  table("a");
  table(null);
  expect(voice().status).toBe("off");
  expect(say).toHaveBeenCalledWith("You joined voice on another device.");
});

it("shows who's in before you join, then says how you are, with the rest in the panel", async () => {
  const { voice, join, hook } = setup();
  act(() =>
    hook.result.current.onVoice(
      {
        t: "voice",
        me: null,
        peers: [
          { ...me, id: "b", player: "bob", name: "Bob", muted: false },
          { ...me, id: "c", player: "cat", name: "Cat", deaf: true },
        ],
      },
      false,
    ),
  );
  function Page() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <VoiceControl voice={voice()} phone open={open} onOpen={() => setOpen(true)} />
        {open && <VoicePanel voice={voice()} you="ann" phone onClose={() => setOpen(false)} />}
      </>
    );
  }
  const page = render(<Page />);
  // On without you: the button glows, and says so.
  const button = screen.getByRole("button", { name: "Voice chat is on, 2 in. Join in" });
  expect(button.closest(".voice-dock")).toHaveAttribute("data-live");
  fireEvent.click(button);
  expect(screen.getByRole("list", { name: "In voice" })).toHaveTextContent("BobMic onCatSound off");
  expect(screen.getByRole("button", { name: "Join voice" })).toBeInTheDocument();
  await join();
  page.rerender(<Page />);
  expect(screen.getByRole("button", { name: "Hold to talk" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Voice: Mic off, 1 in" })).toBeInTheDocument();
  expect(document.querySelector("[data-live]")).toBeNull();
  expect(screen.getByRole("switch", { name: "Sound" })).toBeChecked();
});

it("won't take a key the table uses", () => {
  for (const code of ["KeyF", "KeyC", "KeyR", "Space", "Enter", "ArrowUp", "Slash", "MetaLeft"])
    expect(keyTaken(code)).toBe(true);
  expect(keyTaken("KeyV")).toBe(false);
});

it("badges a talker, a listener, someone with the sound off, and nobody who isn't in", () => {
  render(
    <VoiceSeats.Provider
      value={
        new Map<string, VoiceSeat>([
          ["ann", "talking"],
          ["bob", "listening"],
          ["dev", "deaf"],
        ])
      }
    >
      {["ann", "bob", "dev", "cat"].map((p) => (
        <VoiceBadge key={p} player={p} />
      ))}
    </VoiceSeats.Provider>,
  );
  expect(screen.getAllByRole("img").map((b) => b.getAttribute("aria-label"))).toEqual([
    "In voice, mic on",
    "Listening to voice",
    "In voice, sound off",
  ]);
});

describe("a connection that isn't through", () => {
  /** A browser connection that says what it's told to. */
  class Pc {
    static all: Pc[] = [];
    connectionState = "new";
    localDescription: { type: string; sdp: string } | null = null;
    onconnectionstatechange: (() => void) | null = null;
    onnegotiationneeded: (() => void) | null = null;
    constructor() {
      Pc.all.push(this);
    }
    addTransceiver() {
      queueMicrotask(() => this.onnegotiationneeded?.());
    }
    getTransceivers() {
      return [];
    }
    createOffer(o?: { iceRestart?: boolean }) {
      return Promise.resolve({ type: "offer", sdp: o?.iceRestart ? "again" : "first" });
    }
    setLocalDescription(d = { type: "offer", sdp: "first" }) {
      this.localDescription = d;
      return Promise.resolve();
    }
    close() {}
    becomes(state: string) {
      this.connectionState = state;
      this.onconnectionstatechange?.();
    }
  }
  const bob: VoicePeer = { id: "b", player: "bob", name: "Bob", muted: true };
  /** Ann ("a" calls) or, as "c", the one who's called. */
  function line(id = "a") {
    vi.useFakeTimers();
    Pc.all = [];
    vi.stubGlobal("RTCPeerConnection", Pc);
    vi.stubGlobal(
      "Audio",
      class {
        pause() {}
        play = () => Promise.resolve();
      },
    );
    const offers: string[] = [];
    let lost: string[] = [];
    const call = new VoiceCall(
      [],
      [],
      (_, s) => {
        if ("description" in s) offers.push(s.description.sdp);
      },
      new Set(),
      (players) => {
        lost = [...players];
      },
    );
    call.sync(id, [{ ...me, id }, bob]);
    return { call, offers, lost: () => lost, pc: () => Pc.all.at(-1) as Pc };
  }
  const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
  afterEach(() => vi.useRealTimers());

  it("calls again when nothing came of the first call, says who, and stops once it's through", async () => {
    const { offers, lost, pc } = line();
    await wait(100);
    expect(offers).toEqual(["first"]);
    expect(lost()).toEqual([]);
    await wait(6_000);
    expect(offers).toEqual(["first", "again"]);
    expect(lost()).toEqual(["bob"]);
    await wait(10_000);
    expect(offers).toHaveLength(3);
    pc().becomes("connected");
    expect(lost()).toEqual([]);
    await wait(120_000);
    expect(offers).toHaveLength(3);
  });

  it("a line that drops is picked up: at once if it failed, after a moment if it went quiet", async () => {
    const { offers, pc } = line();
    pc().becomes("connected");
    await wait(60_000);
    const before = offers.length;
    pc().becomes("disconnected");
    await wait(1_000);
    // Often back by itself.
    expect(offers).toHaveLength(before);
    pc().becomes("connected");
    pc().becomes("failed");
    await wait(10);
    expect(offers).toHaveLength(before + 1);
  });

  it("only the caller calls again, but both know they can't hear each other", async () => {
    const { offers, lost, call } = line("c");
    await wait(30_000);
    expect(offers).toEqual([]);
    expect(lost()).toEqual(["bob"]);
    call.hangUp();
    expect(lost()).toEqual([]);
    await wait(60_000);
    expect(offers).toEqual([]);
  });
});
