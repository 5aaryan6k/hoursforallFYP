import { describe, expect, it } from "vitest";
import { createServiceSchema } from "../../src/modules/services/services.schema.js";

describe("services validation schema", () => {
  it("accepts valid effort-based service listing", () => {
    const result = createServiceSchema.safeParse({
      categoryId: "cat_1",
      title: "Python Mentoring Session",
      description: "Detailed 1-on-1 debugging and code review session.",
      creditValue: 3,
      durationMinutes: 90,
    });

    expect(result.success).toBe(true);
  });

  it("rejects zero or negative credit value", () => {
    const result = createServiceSchema.safeParse({
      categoryId: "cat_1",
      title: "Python Mentoring Session",
      description: "Detailed 1-on-1 debugging and code review session.",
      creditValue: 0,
      durationMinutes: 60,
    });

    expect(result.success).toBe(false);
  });
});
