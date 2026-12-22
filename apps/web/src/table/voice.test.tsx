import type { VoicePeer } from "@home-game/protocol";
import { act, render, renderHook, screen } from "@testing-library/react";
import { vi } from "vitest";
import { useVoice, VoiceSeats } from "./voice";
import { VoiceBadge } from "./voice-badge";

afterEach(() => vi.unstubAllGlobals());

const me: VoicePeer = { id: "a", player: "ann", name: "Ann", muted: true };

function setup() {
  const mic = vi
    .fn()
    .mockRejectedValue(Object.assign(new Error("no"), { name: "NotAllowedError" }));
  vi.stubGlobal("navigator", { mediaDevices: { getUserMedia: mic } });
  vi.stubGlobal("RTCPeerConnection", class {});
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
  const tap = () => act(async () => hook.result.current.voice.tap());
  const table = (id: string | null, first = false) =>
    act(() => hook.result.current.onVoice({ t: "voice", me: id, peers: id ? [me] : [] }, first));
  return { mic, send, say, tap, table, status: () => hook.result.current.voice.status };
}

it("joins listening without asking for the microphone, and keeps listening if it's refused", async () => {
  const { mic, send, say, tap, table, status } = setup();
  await tap();
  expect(send).toHaveBeenLastCalledWith({ t: "voice", on: true, muted: true });
  table("a");
  expect(status()).toBe("listening");
  expect(mic).not.toHaveBeenCalled();
  await tap();
  expect(mic).toHaveBeenCalledOnce();
  expect(status()).toBe("listening");
  expect(say).toHaveBeenCalledWith(expect.stringContaining("You can still listen"));
});

it("takes its place again after the socket drops, and gives way to another device", async () => {
  const { send, say, tap, table, status } = setup();
  await tap();
  table("a");
  send.mockClear();
  table(null, true);
  expect(send).toHaveBeenCalledWith({ t: "voice", on: true, muted: true });
  expect(status()).toBe("listening");
  table("a");
  table(null);
  expect(status()).toBe("off");
  expect(say).toHaveBeenCalledWith("You joined voice on another device.");
});

it("badges a talker, a listener, and nobody who isn't in", () => {
  render(
    <VoiceSeats.Provider
      value={
        new Map([
          ["ann", true],
          ["bob", false],
        ])
      }
    >
      {["ann", "bob", "cat"].map((p) => (
        <VoiceBadge key={p} player={p} />
      ))}
    </VoiceSeats.Provider>,
  );
  expect(screen.getAllByRole("img").map((b) => b.getAttribute("aria-label"))).toEqual([
    "In voice",
    "Listening to voice",
  ]);
});
