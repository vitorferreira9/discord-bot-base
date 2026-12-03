import "@/core/compileCache";
import { existsSync } from "fs";
import { Instance } from "@/core/classes/Instance";
import { loadInstanceConfigs } from "@/core/config/loader";
import { connectDatabase, disconnectDatabase } from "@/database";
import { logger } from "@/utils/logger";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const instances: Instance[] = [];

async function start(): Promise<void> {
  const configs = await loadInstanceConfigs();

  if (configs.size === 0) {
    logger.error("Nenhuma instância configurada. Defina DISCORD_TOKEN no .env ou crie arquivos em src/instances.");
    process.exit(1);
  }

  await connectDatabase();

  logger.info(`Iniciando ${configs.size} instância(s)...`);

  const results = await Promise.allSettled(
    Array.from(configs, async ([id, config]) => {
      const instance = new Instance(id, config);
      try {
        await instance.start();
        instances.push(instance);
      } catch (error) {
        logger.error(`[${id}] Falha ao iniciar:`, error);
        await instance.stop();
        throw error;
      }
    }),
  );

  if (results.every((result) => result.status === "rejected")) {
    logger.error("Nenhuma instância iniciou.");
    await disconnectDatabase();
    process.exitCode = 1;
  }
}

async function shutdown(): Promise<void> {
  logger.info("Encerrando...");
  await Promise.allSettled(instances.map((instance) => instance.stop()));
  await disconnectDatabase();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
process.on("unhandledRejection", (reason) => logger.error("Unhandled Rejection:", reason));
process.on("uncaughtException", (error) => logger.error("Uncaught Exception:", error));

start().catch((error) => {
  logger.error("Erro ao iniciar:", error);
  process.exit(1);
});
