import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).optional(),
  DATABASE_URL: z.string().optional(),
  DATABASE_DIRECT_URL: z.string().optional(),
  APP_BASE_URL: z.string().url().default("http://localhost:3000"),
  WORKOS_API_KEY: z.string().optional(),
  WORKOS_CLIENT_ID: z.string().optional(),
  WORKOS_COOKIE_PASSWORD: z.string().optional(),
  NEXT_PUBLIC_WORKOS_REDIRECT_URI: z.string().url().optional(),
  SENTRY_DSN: z.string().optional(),
  SENTRY_ORG: z.string().optional(),
  SENTRY_PROJECT: z.string().optional(),
  SENTRY_AUTH_TOKEN: z.string().optional(),
  PG_BOSS_SCHEMA: z.string().default("pgboss"),
  PG_BOSS_ENABLE_WORKERS: z.string().default("false"),
  SEED_ADMIN_EMAIL: z.string().email().default("admin@travendor.local"),
  SEED_BUYER_EMAIL: z.string().email().default("buyer@travendor.local"),
});

const parsed = envSchema.safeParse(process.env);
const raw = parsed.success ? parsed.data : envSchema.parse({ APP_BASE_URL: "http://localhost:3000" });

export const env = {
  nodeEnv: raw.NODE_ENV ?? "development",
  isProduction: (raw.NODE_ENV ?? "development") === "production",
  appBaseUrl: new URL(raw.APP_BASE_URL),
  databaseUrl: raw.DATABASE_URL ?? "",
  databaseDirectUrl: raw.DATABASE_DIRECT_URL ?? raw.DATABASE_URL ?? "",
  databaseEnabled: Boolean(raw.DATABASE_URL),
  workosClientId: raw.WORKOS_CLIENT_ID ?? "",
  workosApiKey: raw.WORKOS_API_KEY ?? "",
  workosCookiePassword: raw.WORKOS_COOKIE_PASSWORD ?? "",
  workosRedirectUri: raw.NEXT_PUBLIC_WORKOS_REDIRECT_URI ?? "",
  workosEnabled:
    Boolean(raw.WORKOS_API_KEY) &&
    Boolean(raw.WORKOS_CLIENT_ID) &&
    Boolean(raw.WORKOS_COOKIE_PASSWORD?.length && raw.WORKOS_COOKIE_PASSWORD.length >= 32) &&
    Boolean(raw.NEXT_PUBLIC_WORKOS_REDIRECT_URI),
  sentryDsn: raw.SENTRY_DSN ?? "",
  sentryOrg: raw.SENTRY_ORG ?? "",
  sentryProject: raw.SENTRY_PROJECT ?? "",
  sentryAuthToken: raw.SENTRY_AUTH_TOKEN ?? "",
  sentryEnabled: Boolean(raw.SENTRY_DSN),
  pgBossSchema: raw.PG_BOSS_SCHEMA,
  pgBossEnableWorkers: raw.PG_BOSS_ENABLE_WORKERS === "true",
  seedAdminEmail: raw.SEED_ADMIN_EMAIL,
  seedBuyerEmail: raw.SEED_BUYER_EMAIL,
} as const;
