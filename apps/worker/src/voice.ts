/**
 * Voice at the table. The players' browsers send their sound straight to each other (WebRTC); the
 * table only says who's in and passes along the messages that set each connection up
 * (table-room.ts). No sound reaches the Worker, and nothing is recorded or stored.
 *
 * Some networks (often phones on mobile data) can't reach each other directly. With the TURN
 * settings filled in, Cloudflare relays those; the sound stays encrypted between the two browsers.
 */
import type { VoicePeer, VoiceSignal } from "@home-game/protocol";
import type { Env } from "./env";

/** Every browser sends to every other, so a phone's upload sets the limit. */
export const VOICE_MAX = 10;
const TTL_SECONDS = 12 * 3600;
const STUN = [{ urls: ["stun:stun.cloudflare.com:3478"] }];

/** How a browser finds the others: Cloudflare's STUN, and its TURN relay when it's set up. */
export async function iceServers(env: Env): Promise<unknown[]> {
  if (!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN) return STUN;
  try {
    const response = await fetch(
      `https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.TURN_KEY_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ttl: TTL_SECONDS }),
      },
    );
    if (response.ok) {
      const { iceServers: servers } = await response.json<{ iceServers?: unknown }>();
      if (Array.isArray(servers) && servers.length) return servers;
    }
    console.error("turn credentials failed", response.status);
  } catch {
    console.error("turn credentials failed");
  }
  return STUN;
}

/** What a socket remembers through hibernation: whose session it is, and its place in voice. */
export interface SocketNote {
  session: string | null;
  voice?: { id: string; muted: boolean; deaf?: boolean };
}

type Socket = Pick<WebSocket, "readyState" | "serializeAttachment" | "deserializeAttachment">;

export function noteOf(ws: Pick<Socket, "deserializeAttachment">): SocketNote {
  const note = ws.deserializeAttachment() as SocketNote | string | null;
  // A socket from before voice kept only its session.
  return typeof note === "string" ? { session: note } : (note ?? { session: null });
}

/** Everyone in voice, from the open sockets. */
export function voicePeers<S extends Socket>(sockets: S[], playerOf: (ws: S) => string) {
  const peers: (Omit<VoicePeer, "name"> & { ws: S })[] = [];
  for (const ws of sockets) {
    const { voice } = noteOf(ws);
    if (voice && ws.readyState === 1) peers.push({ ...voice, player: playerOf(ws), ws });
  }
  return peers;
}

/** Only the two kinds of message a connection needs, and nothing bigger than they get. */
export function cleanSignal(raw: unknown): VoiceSignal | null {
  if (!raw || typeof raw !== "object" || JSON.stringify(raw).length > 32_000) return null;
  const { description, candidate } = raw as Record<string, unknown>;
  if (description && typeof description === "object") {
    const { type, sdp } = description as Record<string, unknown>;
    if ((type === "offer" || type === "answer") && typeof sdp === "string")
      return { description: { type, sdp } };
    return null;
  }
  if (candidate && typeof candidate === "object")
    return { candidate: candidate as Record<string, unknown> };
  return null;
}
