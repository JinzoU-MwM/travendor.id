import * as Sentry from "@sentry/nextjs";
import { env } from "./lib/env";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
    if (env.pgBossEnableWorkers) {
      const { startQueueWorkers } = await import("./lib/jobs");
      await startQueueWorkers();
    }
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}

export const onRequestError = Sentry.captureRequestError;
