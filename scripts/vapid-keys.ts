const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
  "sign",
  "verify",
]);
const raw = await crypto.subtle.exportKey("raw", pair.publicKey);
const { d } = await crypto.subtle.exportKey("jwk", pair.privateKey);
console.log(`VAPID_PUBLIC_KEY=${Buffer.from(raw).toString("base64url")}\nVAPID_PRIVATE_KEY=${d}`);
