const utf8 = new TextEncoder();
const subtle = crypto.subtle;
export const encode = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
export const decode = (s: string) =>
  Uint8Array.from(atob(s.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
const json = (value: unknown) => encode(utf8.encode(JSON.stringify(value)));
const curve = { name: "ECDH", namedCurve: "P-256" };

export function receiver(key: string) {
  return subtle.importKey("raw", decode(key), curve, false, []);
}

async function derive(
  input: ArrayBuffer,
  salt: Uint8Array<ArrayBuffer>,
  info: Uint8Array<ArrayBuffer>,
  bits: number,
) {
  const key = await subtle.importKey("raw", input, "HKDF", false, ["deriveBits"]);
  return subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, bits);
}

// RFC 8291, sections 3–4. A beacon fits in one final aes128gcm record.
export async function encrypt(
  p256dh: string,
  auth: string,
  message: string,
  sender = subtle.generateKey(curve, true, ["deriveBits"]) as Promise<CryptoKeyPair>,
  salt = crypto.getRandomValues(new Uint8Array(16)),
) {
  const pair = await sender;
  const pub = new Uint8Array(await subtle.exportKey("raw", pair.publicKey));
  const secret = await subtle.deriveBits(
    { name: "ECDH", public: await receiver(p256dh) },
    pair.privateKey,
    256,
  );
  const info = new Uint8Array([...utf8.encode("WebPush: info\0"), ...decode(p256dh), ...pub]);
  const ikm = await derive(secret, decode(auth), info, 256);
  const cek = await derive(ikm, salt, utf8.encode("Content-Encoding: aes128gcm\0"), 128);
  const iv = await derive(ikm, salt, utf8.encode("Content-Encoding: nonce\0"), 96);
  const aes = await subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const encrypted = await subtle.encrypt(
    { name: "AES-GCM", iv },
    aes,
    new Uint8Array([...utf8.encode(message), 2]),
  );
  return new Uint8Array([...salt, 0, 0, 16, 0, pub.length, ...pub, ...new Uint8Array(encrypted)]);
}

export type Vapid = { publicKey: string; privateKey: string; subject: string };
export async function authorization(config: Vapid, endpoint: string) {
  const { publicKey, privateKey, subject } = config;
  const pub = decode(publicKey);
  const key = await subtle.importKey(
    "jwk",
    {
      kty: "EC",
      crv: "P-256",
      x: encode(pub.slice(1, 33)),
      y: encode(pub.slice(33)),
      d: privateKey,
    },
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );
  const claims = {
    aud: new URL(endpoint).origin,
    exp: Math.floor(Date.now() / 1000) + 3600,
    sub: subject,
  };
  const input = `${json({ typ: "JWT", alg: "ES256" })}.${json(claims)}`;
  const signature = await subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, utf8.encode(input));
  return `vapid t=${input}.${encode(new Uint8Array(signature))}, k=${publicKey}`;
}
