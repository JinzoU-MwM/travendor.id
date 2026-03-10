import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).optional(),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().optional(),
  DATABASE_DIRECT_URL: z.string().optional(),
  APP_BASE_URL: z.string().url().default('http://localhost:3000'),
  INTERNAL_API_BASE_URL: z.string().url().default('http://localhost:4000'),
  SESSION_SECRET: z.string().default('travendor-dev-session-secret-change-me'),
  SESSION_COOKIE_NAME: z.string().default('travendor_session'),
  WORKOS_API_KEY: z.string().optional(),
  WORKOS_CLIENT_ID: z.string().optional(),
  WORKOS_COOKIE_PASSWORD: z.string().optional(),
  WORKOS_REDIRECT_URI: z.string().url().optional(),
  SENTRY_DSN: z.string().optional(),
  PG_BOSS_SCHEMA: z.string().default('pgboss'),
  PG_BOSS_ENABLE_WORKERS: z.string().default('false'),
  SEED_ADMIN_EMAIL: z.string().email().default('admin@travendor.local'),
  SEED_BUYER_EMAIL: z.string().email().default('buyer@travendor.local'),
  SEED_VENDOR_EMAIL: z.string().email().default('vendor@travendor.local')
});

const raw = envSchema.parse(process.env);

export const env = {
  nodeEnv: raw.NODE_ENV ?? 'development',
  isProduction: (raw.NODE_ENV ?? 'development') === 'production',
  port: raw.PORT,
  appBaseUrl: new URL(raw.APP_BASE_URL),
  frontendBaseUrl: raw.APP_BASE_URL,
  internalApiBaseUrl: raw.INTERNAL_API_BASE_URL,
  databaseUrl: raw.DATABASE_URL ?? '',
  databaseDirectUrl: raw.DATABASE_DIRECT_URL ?? raw.DATABASE_URL ?? '',
  databaseEnabled: Boolean(raw.DATABASE_URL),
  workosApiKey: raw.WORKOS_API_KEY ?? '',
  workosClientId: raw.WORKOS_CLIENT_ID ?? '',
  workosCookiePassword: raw.WORKOS_COOKIE_PASSWORD ?? '',
  workosRedirectUri: raw.WORKOS_REDIRECT_URI ?? `${raw.APP_BASE_URL}/api/auth/callback`,
  workosEnabled:
    Boolean(raw.WORKOS_API_KEY) &&
    Boolean(raw.WORKOS_CLIENT_ID) &&
    Boolean(raw.WORKOS_COOKIE_PASSWORD && raw.WORKOS_COOKIE_PASSWORD.length >= 32),
  sentryDsn: raw.SENTRY_DSN ?? '',
  sentryEnabled: Boolean(raw.SENTRY_DSN),
  pgBossSchema: raw.PG_BOSS_SCHEMA,
  pgBossEnableWorkers: raw.PG_BOSS_ENABLE_WORKERS === 'true',
  sessionSecret: raw.SESSION_SECRET,
  sessionCookieName: raw.SESSION_COOKIE_NAME,
  seedAdminEmail: raw.SEED_ADMIN_EMAIL,
  seedBuyerEmail: raw.SEED_BUYER_EMAIL,
  seedVendorEmail: raw.SEED_VENDOR_EMAIL,
} as const;
