import { drizzle } from "drizzle-orm/d1";
import type { Context } from "hono";
import { deleteCookie, getCookie, getSignedCookie, setCookie, setSignedCookie } from "hono/cookie";
import {
  AccountError,
  type GoogleIdentity,
  googleUser,
  linkGoogle,
  SESSION_COOKIE,
  SESSION_DAYS,
  sessionUserByHash,
  startSession,
} from "./accounts";
import type { AppEnv, Env } from "./env";
import { newToken, sha256 } from "./passwords";

type Ctx = Context<AppEnv>;
const FLOW = "hg_google_flow";
const PENDING = "hg_google_pending";
const TTL = 600;
type Flow = { state: string; verifier: string; session: string | null; passcodeProof?: string };
type Temporary = {
  hg_google_flow: Flow;
  hg_google_pending: GoogleIdentity & { passcodeProof?: string };
};

function options(c: Ctx) {
  return {
    httpOnly: true,
    sameSite: "Lax" as const,
    secure: new URL(c.req.url).protocol === "https:",
    path: "/",
  };
}

export function startCookie(c: Ctx, token: string) {
  setCookie(c, SESSION_COOKIE, token, { ...options(c), maxAge: SESSION_DAYS * 86400 });
}

function configured(
  env: Env,
): env is Env & { GOOGLE_CLIENT_ID: string; GOOGLE_CLIENT_SECRET: string } {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

async function save<K extends keyof Temporary>(c: Ctx, key: K, value: Temporary[K]) {
  await setSignedCookie(
    c,
    key,
    JSON.stringify({ value, expires: Date.now() + TTL * 1000 }),
    `${key}:${c.env.GOOGLE_CLIENT_SECRET}`,
    { ...options(c), maxAge: TTL },
  );
}

async function read<K extends keyof Temporary>(c: Ctx, key: K): Promise<Temporary[K] | undefined> {
  if (!configured(c.env)) return;
  const raw = await getSignedCookie(c, `${key}:${c.env.GOOGLE_CLIENT_SECRET}`, key);
  if (!raw) return;
  const { value, expires } = JSON.parse(raw);
  if (expires > Date.now()) return value;
}

export function clearPending(c: Ctx) {
  if (getCookie(c, PENDING)) deleteCookie(c, PENDING, { path: "/" });
}

export async function pendingGoogle(c: Ctx) {
  const identity = await read(c, PENDING);
  if (!identity) throw new AccountError("Google sign-in expired. Continue with Google again.", 401);
  return identity;
}

export async function authOptions(c: Ctx) {
  c.header("Cache-Control", "no-store");
  const anyone = await c.env.DB.prepare("SELECT 1 FROM players LIMIT 1").first();
  const pending = await read(c, PENDING);
  return c.json({
    firstAccount: !anyone,
    signupClosed: !c.env.GROUP_PASSCODE?.trim(),
    google: configured(c.env) && !!anyone,
    pendingName: pending?.name,
    pendingVerified: pending?.passcodeProof !== undefined,
  });
}

async function session(c: Ctx) {
  const token = getCookie(c, SESSION_COOKIE);
  if (!token) return null;
  const hash = await sha256(token);
  const username = await sessionUserByHash(drizzle(c.env.DB), hash, Date.now());
  return username ? { hash, username } : null;
}

function callback(c: Ctx) {
  return new URL("/auth/google/callback", c.req.url).href;
}

export async function googleStart(c: Ctx, passcodeProof?: string) {
  if (!configured(c.env)) return c.notFound();
  c.header("Cache-Control", "no-store");
  const current = await session(c);
  const connect = passcodeProof === undefined && c.req.query("connect") === "1";
  if (connect && !current) return c.redirect("/sign-in");
  if (!connect && current)
    return passcodeProof === undefined ? c.redirect("/") : c.json({ url: "/" });
  const verifier = newToken();
  const state = newToken();
  clearPending(c);
  await save(c, FLOW, { state, verifier, session: current?.hash ?? null, passcodeProof });
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  const challenge = btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
  const params = new URLSearchParams({
    client_id: c.env.GOOGLE_CLIENT_ID,
    redirect_uri: callback(c),
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  const url = `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
  return passcodeProof === undefined ? c.redirect(url) : c.json({ url });
}

async function exchange(c: Ctx, code: string, verifier: string): Promise<GoogleIdentity | null> {
  if (!configured(c.env)) return null;
  const tokens = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      code,
      code_verifier: verifier,
      client_id: c.env.GOOGLE_CLIENT_ID,
      client_secret: c.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: callback(c),
      grant_type: "authorization_code",
    }),
  });
  if (!tokens.ok) return null;
  const { access_token } = await tokens.json<{ access_token?: string }>();
  if (!access_token) return null;
  const info = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  if (!info.ok) return null;
  const { sub, email, email_verified, name } = await info.json<Record<string, unknown>>();
  if (
    email_verified !== true ||
    typeof sub !== "string" ||
    !sub ||
    typeof email !== "string" ||
    !email
  )
    return null;
  return {
    sub,
    email,
    name: typeof name === "string" && !name.includes("@") ? name.trim().slice(0, 60) : "",
  };
}

export async function googleCallback(c: Ctx) {
  c.header("Cache-Control", "no-store");
  const flow = await read(c, FLOW);
  deleteCookie(c, FLOW, { path: "/" });
  const current = await session(c);
  const failure = current ? "/me?google=failed" : "/sign-in?google=failed";
  const code = c.req.query("code");
  if (
    !flow ||
    !code ||
    flow.state !== c.req.query("state") ||
    flow.session !== (current?.hash ?? null)
  )
    return c.redirect(failure);
  const identity = await exchange(c, code, flow.verifier).catch(() => null);
  if (!identity) return c.redirect(failure);
  const db = drizzle(c.env.DB);
  if (current) {
    try {
      await linkGoogle(db, current.username, identity);
    } catch (error) {
      if (error instanceof AccountError) return c.redirect("/me?google=conflict");
      throw error;
    }
    return c.redirect("/me");
  }
  const username = await googleUser(db, identity.sub);
  if (!username) {
    await save(c, PENDING, { ...identity, passcodeProof: flow.passcodeProof });
    return c.redirect("/join?google=pending");
  }
  startCookie(c, await startSession(db, username, Date.now()));
  return c.redirect("/");
}
