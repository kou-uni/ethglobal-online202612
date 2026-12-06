// The owner's profile, encrypted at rest with the owner's key (AES-256-GCM).
// Only one topic is ever decrypted per paid request.
import crypto from "node:crypto";
import fs from "node:fs";

const keyFrom = (hex) => {
  const key = Buffer.from(hex || "", "hex");
  if (key.length !== 32) throw new Error("PROFILE_KEY must be 64 hex chars (32 bytes)");
  return key;
};

export function sealProfile(plain, hexKey) {
  const key = keyFrom(hexKey);
  const sealed = {};
  for (const [topic, value] of Object.entries(plain)) {
    const iv = crypto.randomBytes(12);
    const c = crypto.createCipheriv("aes-256-gcm", key, iv);
    c.setAAD(Buffer.from(topic)); // a ciphertext cannot be moved to another topic
    const data = Buffer.concat([c.update(JSON.stringify(value), "utf8"), c.final()]);
    sealed[topic] = { iv: iv.toString("base64"), tag: c.getAuthTag().toString("base64"), data: data.toString("base64") };
  }
  return sealed;
}

export function openTopic(sealed, topic, hexKey) {
  const box = sealed[topic];
  if (!box) return null;
  const d = crypto.createDecipheriv("aes-256-gcm", keyFrom(hexKey), Buffer.from(box.iv, "base64"));
  d.setAAD(Buffer.from(topic));
  d.setAuthTag(Buffer.from(box.tag, "base64"));
  const out = Buffer.concat([d.update(Buffer.from(box.data, "base64")), d.final()]);
  return JSON.parse(out.toString("utf8"));
}

export const loadSealed = (path) => JSON.parse(fs.readFileSync(path, "utf8"));
