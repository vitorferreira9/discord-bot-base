import { join } from "path";
import { Events, GatewayIntentBits } from "discord.js";
import { CustomClient } from "@/core/types/client";
import { Handler } from "@/core/classes/Handler";
import type { InstanceConfig } from "@/core/types/instance";
import { logger } from "@/utils/logger";

const SRC_DIR = join(__dirname, "..", "..");

/** Um bot do Discord: client, comandos e eventos. */
export class Instance {
  public readonly client: CustomClient;
  private readonly handler: Handler;

  constructor(
    public readonly id: string,
    config: InstanceConfig,
  ) {
    this.client = new CustomClient({ intents: [GatewayIntentBits.Guilds] }, config, id);
    this.handler = new Handler(this.client, join(SRC_DIR, "commands"), join(SRC_DIR, "events"));
  }

  public async start(): Promise<void> {
    await Promise.all([this.handler.loadCommands(), this.handler.loadEvents()]);

    this.client.once(Events.ClientReady, () => this.handler.registerCommands());
    this.client.on(Events.Error, (error) => logger.error(`[${this.id}] Erro no client:`, error));
    this.client.on(Events.Warn, (warning) => logger.warn(`[${this.id}]`, warning));

    await this.client.login(this.client.config.token);
  }

  public async stop(): Promise<void> {
    await this.client.destroy();
  }
}
