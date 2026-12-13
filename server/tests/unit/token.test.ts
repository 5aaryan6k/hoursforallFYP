import { describe, expect, it } from "vitest";
import { generateToken, hashToken } from "../../src/lib/security/token.js";

describe("token utilities", () => {
  it("generates unique raw tokens and deterministic SHA-256 hashes", () => {
    const t1 = generateToken();
    const t2 = generateToken();

    expect(t1.rawToken).not.toBe(t2.rawToken);
    expect(t1.tokenHash).toBe(hashToken(t1.rawToken));
    expect(t1.tokenHash).toHaveLength(64);
  });
});
