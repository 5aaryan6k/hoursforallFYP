import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "../../src/modules/auth/auth.schema.js";

describe("auth validation schemas", () => {
  it("normalizes email and accepts strong registration input", () => {
    const result = registerSchema.safeParse({
      email: "  Alex@Example.COM ",
      displayName: "Alex Rivera",
      password: "Password123",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("alex@example.com");
    }
  });

  it("rejects weak passwords on registration", () => {
    const result = registerSchema.safeParse({
      email: "alex@example.com",
      displayName: "Alex Rivera",
      password: "weak",
    });

    expect(result.success).toBe(false);
  });

  it("defaults rememberMe to false on login", () => {
    const result = loginSchema.safeParse({
      email: "alex@example.com",
      password: "Password123",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.rememberMe).toBe(false);
    }
  });
});
