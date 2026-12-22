import { afterEach, expect, test } from "bun:test";
import type { Env } from "../src/env";
import { cleanSignal, iceServers } from "../src/voice";
import { testApp } from "./support";

const original = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = original;
});

test("passes on only offers, answers and ways in, and nothing huge", () => {
  const offer = { description: { type: "offer", sdp: "v=0" } };
  expect(cleanSignal({ ...offer, cards: ["As"] })).toEqual(offer as never);
  expect(cleanSignal({ candidate: { candidate: "x" } })).toEqual({ candidate: { candidate: "x" } });
  expect(cleanSignal({ description: { type: "rollback", sdp: "" } })).toBeNull();
  expect(cleanSignal({ description: { type: "offer", sdp: "x".repeat(40_000) } })).toBeNull();
  expect(cleanSignal("offer")).toBeNull();
  expect(cleanSignal(null)).toBeNull();
});

test("offers the relay when it's set up, and STUN alone when it isn't or it fails", async () => {
  const relay = [{ urls: ["turn:relay"], username: "u", credential: "c" }];
  let status = 201;
  globalThis.fetch = (async () =>
    Response.json({ iceServers: relay }, { status })) as unknown as typeof fetch;
  const stun = await iceServers({} as Env);
  expect(JSON.stringify(stun)).toContain("stun:");
  const env = { TURN_KEY_ID: "k", TURN_KEY_API_TOKEN: "t" } as Env;
  expect(await iceServers(env)).toEqual(relay);
  status = 500;
  expect(await iceServers(env)).toEqual(stun);
});

test("only signed-in players get connection details", async () => {
  expect((await testApp().call("GET", "/api/voice/ice")).status).toBe(401);
});
