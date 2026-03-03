/**
 * Simple symmetric encryption for storing the target word in a cookie.
 *
 * SERVER-ONLY — uses Node.js crypto module.
 *
 * We use AES-256-CBC with a secret from the GAME_SECRET env var.
 * The encrypted string is URL-safe base64.
 */

import { createCipheriv, createDecipheriv, randomBytes, createHash } from "crypto";

const ALGORITHM = "aes-256-cbc";

/** Derive a 32-byte key from the secret string */
function getKey(): Buffer {
  const secret = process.env.GAME_SECRET ?? "default-wordle-secret-key-2026";
  return createHash("sha256").update(secret).digest();
}

/** Encrypt a plaintext string. Returns "iv:ciphertext" in hex. */
export function encrypt(text: string): string {
  const key = getKey();
  const iv = randomBytes(16);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return `${iv.toString("hex")}:${encrypted}`;
}

/** Decrypt an "iv:ciphertext" hex string back to plaintext. */
export function decrypt(payload: string): string {
  const key = getKey();
  const [ivHex, encryptedHex] = payload.split(":");
  if (!ivHex || !encryptedHex) {
    throw new Error("Invalid encrypted payload format");
  }
  const iv = Buffer.from(ivHex, "hex");
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  let decrypted = decipher.update(encryptedHex, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}
