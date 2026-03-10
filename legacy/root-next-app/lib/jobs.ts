import { PgBoss } from "pg-boss";
import { env } from "./env";
import { logger } from "./logger";

const globalForBoss = globalThis as typeof globalThis & {
  pgBossPromise?: Promise<PgBoss | null>;
  pgBossWorkersStarted?: boolean;
};

export const JOB_NAMES = {
  inquiryNotification: "inquiry.notification",
  whatsappHandoff: "inquiry.handoff.whatsapp",
} as const;

async function createBoss() {
  if (!env.databaseEnabled) {
    return null;
  }

  const boss = new PgBoss({
    connectionString: env.databaseUrl,
    schema: env.pgBossSchema,
  });

  await boss.start();
  return boss;
}

export async function getJobBoss() {
  if (!env.databaseEnabled) {
    return null;
  }

  if (!globalForBoss.pgBossPromise) {
    globalForBoss.pgBossPromise = createBoss();
  }

  return globalForBoss.pgBossPromise;
}

export async function publishJob(name: string, data: Record<string, unknown>) {
  const boss = await getJobBoss();
  if (!boss) {
    logger.info("job_skipped", { name, reason: "database-disabled" });
    return null;
  }

  return boss.send(name, data);
}

export async function startQueueWorkers() {
  if (!env.pgBossEnableWorkers || globalForBoss.pgBossWorkersStarted) {
    return;
  }

  const boss = await getJobBoss();
  if (!boss) {
    return;
  }

  globalForBoss.pgBossWorkersStarted = true;

  await boss.work(JOB_NAMES.inquiryNotification, async ([job]) => {
    logger.info("job_processed", { name: JOB_NAMES.inquiryNotification, id: job?.id ?? null });
  });

  await boss.work(JOB_NAMES.whatsappHandoff, async ([job]) => {
    logger.info("job_processed", { name: JOB_NAMES.whatsappHandoff, id: job?.id ?? null });
  });
}
