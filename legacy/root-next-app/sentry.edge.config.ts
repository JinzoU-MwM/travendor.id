import * as Sentry from "@sentry/nextjs";
import { env } from "./lib/env";

if (env.sentryEnabled) {
  Sentry.init({
    dsn: env.sentryDsn,
    tracesSampleRate: 1,
  });
}
