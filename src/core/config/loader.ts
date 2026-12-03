import { existsSync, readdirSync } from "fs";
import { join } from "path";
import { pathToFileURL } from "url";
import type { InstanceConfig } from "@/core/types/instance";
import { logger } from "@/utils/logger";

const DEFAULT_INSTANCES_DIR = join(__dirname, "..", "..", "instances");

/**
 * Carrega as instâncias a iniciar.
 *
 * - Com `DISCORD_TOKEN` no .env: uma única instância, a pasta de instâncias é ignorada.
 * - Sem ela: um bot por arquivo em `src/instances` (ou `INSTANCES_PATH`).
 *   Arquivos que começam com `_` são ignorados.
 */
export async function loadInstanceConfigs(): Promise<Map<string, InstanceConfig>> {
  const token = process.env.DISCORD_TOKEN?.trim();
  if (token) {
    return new Map([["bot", { token, status: process.env.BOT_STATUS }]]);
  }

  return loadFromDirectory(process.env.INSTANCES_PATH || DEFAULT_INSTANCES_DIR);
}

async function loadFromDirectory(directory: string): Promise<Map<string, InstanceConfig>> {
  const configs = new Map<string, InstanceConfig>();

  if (!existsSync(directory)) {
    return configs;
  }

  const files = readdirSync(directory).filter(
    (file) => /\.(js|ts)$/.test(file) && !file.endsWith(".d.ts") && !file.startsWith("_"),
  );

  for (const file of files) {
    const id = file.replace(/\.(js|ts)$/, "");

    try {
      const loaded = await import(pathToFileURL(join(directory, file)).href);
      let config = loaded.default ?? loaded;
      if (config?.default) config = config.default;

      if (!isInstanceConfig(config)) {
        logger.error(`[${id}] Configuração inválida: "token" ausente.`);
        continue;
      }
      if (config.disabled) {
        logger.info(`[${id}] Instância desativada, pulando.`);
        continue;
      }

      configs.set(id, config);
    } catch (error) {
      logger.error(`[${id}] Erro ao carregar configuração:`, error);
    }
  }

  return configs;
}

function isInstanceConfig(value: unknown): value is InstanceConfig {
  const token = (value as { token?: unknown } | null)?.token;
  return typeof token === "string" && token.length > 0;
}
