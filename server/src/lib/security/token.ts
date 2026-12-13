import { createHash, randomBytes } from "node:crypto";

/**
 * Generate a cryptographically secure URL-safe token and its SHA-256 hash.
 * Only the hash should be persisted in the database.
 */
export function generateToken(byteLength = 32): { rawToken: string; tokenHash: string } {
  const rawToken = randomBytes(byteLength).toString("base64url");
  const tokenHash = hashToken(rawToken);
  return { rawToken, tokenHash };
}

/**
 * Hash a raw token using SHA-256 for storage and lookup.
 */
export function hashToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}
