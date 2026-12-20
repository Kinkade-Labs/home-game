import { expect, spyOn, test } from "bun:test";
import { authorization, decode, encode, encrypt } from "../src/web-push";
import { testApp } from "./support";

// RFC 8291 Appendix A test keys, for the example message only.
const publicKey =
  "BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8";
const privateKey = "yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw";
const keys = {
  p256dh: "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4",
  auth: "BTBZMqHH6r4Tts7J_aSIgg",
};
const subject = "https://example.com/contact";
const endpoint = "https://fcm.googleapis.com/fcm/send/test";
const path = "/api/games/friday/beacon";

test("RFC 8291 example, including the single-record header and final delimiter", async () => {
  const pub = decode(publicKey);
  const algorithm = { name: "ECDH", namedCurve: "P-256" };
  const pair = {
    publicKey: await crypto.subtle.importKey("raw", pub, algorithm, true, []),
    privateKey: await crypto.subtle.importKey(
      "jwk",
      {
        kty: "EC",
        crv: "P-256",
        x: encode(pub.slice(1, 33)),
        y: encode(pub.slice(33)),
        d: privateKey,
      },
      algorithm,
      false,
      ["deriveBits"],
    ),
  };
  const result = await encrypt(
    keys.p256dh,
    keys.auth,
    "When I grow up, I want to be a watermelon",
    Promise.resolve(pair),
    decode("DGv6ra1nlYgDCS1FRnbzlw"),
  );
  expect(encode(result.slice(0, 86))).toBe(
    "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8",
  );
  expect(encode(result.slice(86))).toBe(
    "8pfeW0KbunFT06SuDKoJH9Ql87S1QUrdirN6GcG7sFz1y1sqLgVi1VhjVkHsUoEsbI_0LpXMuGvnzQ",
  );
});

test("VAPID signs the push service origin, subject and expiry with ES256", async () => {
  const header = await authorization({ publicKey, privateKey, subject }, endpoint);
  expect(header).toEndWith(`, k=${publicKey}`);
  const [alg = "", claims = "", sig = ""] = header.slice(8).split(",")[0]?.split(".") ?? [];
  const parse = (v: string) => JSON.parse(new TextDecoder().decode(decode(v)));
  expect(parse(alg).alg).toBe("ES256");
  expect(parse(claims)).toMatchObject({ aud: "https://fcm.googleapis.com", sub: subject });
  expect(parse(claims).exp).toBeGreaterThan(Date.now() / 1000);
  const key = await crypto.subtle.importKey(
    "raw",
    decode(publicKey),
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["verify"],
  );
  expect(
    await crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      key,
      decode(sig),
      new TextEncoder().encode(`${alg}.${claims}`),
    ),
  ).toBe(true);
});

async function setup() {
  const t = testApp();
  t.table.status = "open";
  const signup = (username: string) =>
    t.call("POST", "/api/auth/sign-up", { username, password: "correct horse", key: "initial" });
  await signup("hunter");
  const cookies = new Map(t.cookies);
  t.d1.db.exec(
    "INSERT INTO games(id,name,host,status,settings,created_at) VALUES ('friday','Friday','hunter','live','{}',0)",
  );
  const configure = () =>
    Object.assign(t.env, {
      VAPID_PUBLIC_KEY: publicKey,
      VAPID_PRIVATE_KEY: privateKey,
      VAPID_SUBJECT: subject,
    });
  return {
    ...t,
    configure,
    signup,
    host: () => {
      for (const [k, v] of cookies) t.cookies.set(k, v);
    },
  };
}

test("disabled without keys, private subscriptions upsert, unsubscribe and cascade", async () => {
  const t = await setup();
  expect((await t.call("GET", "/api/push")).status).toBe(404);
  expect((await t.call("POST", path, {})).status).toBe(404);
  t.configure();
  expect((await t.call("GET", "/api/push")).data).toEqual({ publicKey });
  await t.signup("marcus");
  const rows = () => t.d1.db.query("select id from push_subscriptions").all();
  const subscribe = () => t.call("POST", "/api/push", { endpoint, keys });
  expect(
    (await t.call("POST", "/api/push", { endpoint: "https://example.com/", keys })).status,
  ).toBe(400);
  await subscribe();
  await subscribe();
  expect(rows()).toHaveLength(1);
  await t.call("DELETE", "/api/push", { endpoint });
  expect(rows()).toHaveLength(0);
  await subscribe();
  t.host();
  await t.call("DELETE", "/api/push", { endpoint });
  expect(rows()).toHaveLength(1);
  t.d1.db.exec("DELETE FROM players WHERE username='marcus'");
  expect(rows()).toHaveLength(0);
});

test("only an open game's host can send, once per window, counting people and pruning expired devices", async () => {
  const t = await setup();
  t.configure();
  await t.call("POST", "/api/push", { endpoint, keys });
  await t.signup("marcus");
  for (const suffix of ["1", "2", "gone"])
    await t.call("POST", "/api/push", { endpoint: endpoint + suffix, keys });
  expect((await t.call("POST", path, {})).status).toBe(403);
  t.host();
  expect((await t.call("POST", path, { line: "a".repeat(81) })).status).toBe(400);
  t.table.status = "ending";
  expect((await t.call("POST", path, {})).status).toBe(409);
  t.table.status = "open";
  const push = spyOn(globalThis, "fetch").mockImplementation(
    (async (url: unknown) =>
      new Response(null, { status: String(url).endsWith("gone") ? 410 : 201 })) as typeof fetch,
  );
  try {
    const results = await Promise.all([
      t.call("POST", path, { line: " Friday! " }),
      t.call("POST", path, {}),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 429]);
    expect(results.find((r) => r.status === 200)?.data.count).toBe(1);
    expect(results[0]?.data.nextAt).toEqual(results[1]?.data.nextAt);
    expect(push).toHaveBeenCalledTimes(3);
    expect(t.d1.db.query("select id from push_subscriptions").all()).toHaveLength(3);
    t.d1.db.exec("UPDATE games SET last_beacon_at=0");
    expect((await t.call("POST", path, {})).status).toBe(200);
    t.d1.db.exec("UPDATE games SET status='ended'");
    expect((await t.call("POST", path, {})).status).toBe(409);
  } finally {
    push.mockRestore();
  }
});
