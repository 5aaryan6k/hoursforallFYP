import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  CLIENT_URL: z.string().url().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1).optional(),
  SESSION_SECRET: z.string().min(32).default("dev-only-session-secret-change-in-production-32chars"),
  SESSION_TTL_HOURS: z.coerce.number().int().min(1).max(720).default(168),
  COOKIE_NAME: z.string().min(1).default("hours_session"),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: Record<string, string | undefined> = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  const data = parsed.data;
  if (data.NODE_ENV !== "test" && !data.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is not set. Copy hours/server/.env.example to hours/server/.env and set your MySQL connection string."
    );
  }
  if (data.NODE_ENV === "production") {
    if (data.SESSION_SECRET.startsWith("dev-only-")) {
      throw new Error("SESSION_SECRET must be set to a strong secret in production.");
    }
  }

  return data;
}

export const env = loadEnv();
