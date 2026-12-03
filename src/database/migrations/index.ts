import migrationModel from "@/database/models/migration";
import { logger } from "@/utils/logger";

export interface Migration {
  /** Identificador único e ordenável, ex.: "001_minha_migration". */
  id: string;
  up: () => Promise<void>;
}

/** Adicione as migrations aqui, em ordem. Cada uma roda uma única vez. */
const migrations: Migration[] = [];

export async function runMigrations(): Promise<void> {
  if (migrations.length === 0) return;

  const applied = new Set((await migrationModel.find({}, { _id: 1 }).lean()).map((m) => m._id));

  for (const migration of migrations) {
    if (applied.has(migration.id)) continue;

    logger.info(`[Migrations] Aplicando ${migration.id}...`);
    await migration.up();
    await migrationModel.create({ _id: migration.id, appliedAt: new Date() });
    logger.success(`[Migrations] ${migration.id} aplicada.`);
  }
}
