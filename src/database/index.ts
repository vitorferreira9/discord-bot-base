import mongoose from "mongoose";
import { runMigrations } from "@/database/migrations";
import { logger } from "@/utils/logger";

/** O banco é usado apenas quando `MONGODB_URI` está definido no .env. */
export const isDatabaseEnabled = (): boolean => Boolean(process.env.MONGODB_URI?.trim());

export async function connectDatabase(): Promise<void> {
  if (!isDatabaseEnabled()) {
    // Sem banco, qualquer uso de model falha na hora em vez de ficar esperando conexão.
    mongoose.set("bufferCommands", false);
    logger.info("Banco de dados desativado (MONGODB_URI não definido).");
    return;
  }

  await mongoose.connect(process.env.MONGODB_URI!, {
    dbName: process.env.MONGODB_DB_NAME || "discord-bot",
  });
  logger.success("Banco de dados conectado.");

  await runMigrations();
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export { models } from "@/database/models";
