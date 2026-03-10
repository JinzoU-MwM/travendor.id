import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).optional(),
  NEXT_PUBLIC_API_BASE_URL: z.string().url().optional(),
  INTERNAL_API_BASE_URL: z.string().url().optional(),
  APP_BASE_URL: z.string().url().default('http://localhost:3000'),
  NEXT_PUBLIC_SENTRY_DSN: z.string().optional(),
});

const raw = envSchema.parse(process.env);
const apiBaseUrl = raw.INTERNAL_API_BASE_URL ?? raw.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

export const env = {
  nodeEnv: raw.NODE_ENV ?? 'development',
  isProduction: (raw.NODE_ENV ?? 'development') === 'production',
  appBaseUrl: new URL(raw.APP_BASE_URL),
  apiBaseUrl,
  sentryDsn: raw.NEXT_PUBLIC_SENTRY_DSN ?? '',
  sentryEnabled: Boolean(raw.NEXT_PUBLIC_SENTRY_DSN),
  workosEnabled: true,
} as const;
