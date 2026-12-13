import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "../../src/lib/security/password.js";

describe("password security", () => {
  it("hashes and verifies a valid password", async () => {
    const hash = await hashPassword("StrongPass123!");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("StrongPass123!", hash)).toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const hash = await hashPassword("StrongPass123!");
    expect(await verifyPassword("WrongPass123!", hash)).toBe(false);
  });

  it("uses unique salts per hash", async () => {
    const hash1 = await hashPassword("SamePass123!");
    const hash2 = await hashPassword("SamePass123!");
    expect(hash1).not.toBe(hash2);
  });

  it("rejects malformed stored hashes", async () => {
    expect(await verifyPassword("anything", "invalid-format")).toBe(false);
  });
});
