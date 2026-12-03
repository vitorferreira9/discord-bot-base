import { Client, Collection, type ClientOptions } from "discord.js";
import type { Command } from "@/core/types/command";
import type { Event } from "@/core/types/event";
import type { InstanceConfig } from "@/core/types/instance";

export class CustomClient extends Client {
  public readonly commands = new Collection<string, Command>();
  public readonly events = new Collection<string, Event>();
  private readonly cooldowns = new Map<string, number>();

  constructor(
    options: ClientOptions,
    public readonly config: InstanceConfig,
    public readonly instanceId: string,
  ) {
    super(options);
  }

  /**
   * Registra o uso do comando e retorna 0, ou retorna quantos segundos
   * faltam se o usuário ainda estiver em cooldown.
   */
  public consumeCooldown(userId: string, command: Command): number {
    if (!command.cooldown) return 0;

    const key = `${command.name}:${userId}`;
    const now = Date.now();
    const expiresAt = this.cooldowns.get(key) ?? 0;

    if (expiresAt > now) {
      return Math.ceil((expiresAt - now) / 1000);
    }

    this.cooldowns.set(key, now + command.cooldown * 1000);
    return 0;
  }
}
