import { readdirSync, statSync, existsSync } from "fs";
import { join } from "path";
import { pathToFileURL } from "url";
import {
  ApplicationIntegrationType,
  InteractionContextType,
  type ChatInputApplicationCommandData,
} from "discord.js";
import type { CustomClient } from "@/core/types/client";
import type { Command } from "@/core/types/command";
import type { Event } from "@/core/types/event";
import { logger } from "@/utils/logger";

type Listener = (client: CustomClient, ...args: unknown[]) => unknown;

export class Handler {
  constructor(
    private readonly client: CustomClient,
    private readonly commandsPath: string,
    private readonly eventsPath: string,
  ) {}

  public async loadCommands(): Promise<void> {
    for (const command of await this.importAll<Command>(this.commandsPath, "command")) {
      this.client.commands.set(command.name, command);
    }
  }

  public async loadEvents(): Promise<void> {
    const groups = new Map<string, { name: string; once: boolean; events: Event[] }>();

    for (const event of await this.importAll<Event>(this.eventsPath, "event")) {
      this.client.events.set(event.name, event);
      const once = Boolean(event.once);
      const key = `${once ? "once" : "on"}:${event.name}`;
      const group = groups.get(key) ?? { name: event.name, once, events: [] };
      group.events.push(event);
      groups.set(key, group);
    }

    for (const { name, once, events } of groups.values()) {
      const select = this.routeEvents(events);
      const dispatch = (...args: unknown[]) => {
        for (const event of select(args[0])) {
          Promise.resolve()
            .then(() => (event.execute as Listener)(this.client, ...args))
            .catch((error) => logger.error(`[${this.client.instanceId}] Erro no evento ${name}:`, error));
        }
      };

      if (once) this.client.once(name, dispatch);
      else this.client.on(name, dispatch);
    }
  }

  /** Eventos com `routes` só recebem interações cujo customId comece com uma das rotas. */
  private routeEvents(events: Event[]): (payload: unknown) => Event[] {
    const always = events.filter((event) => !event.execute.routes);
    const routed = new Map<string, Event[]>();

    for (const event of events) {
      for (const route of event.execute.routes ?? []) {
        routed.set(route, [...(routed.get(route) ?? []), event]);
      }
    }
    if (routed.size === 0) return () => events;

    return (payload) => {
      const customId = (payload as { customId?: unknown } | null)?.customId;
      const targets = typeof customId === "string" ? routed.get(customId.split(":")[0]) : undefined;
      return targets ? [...always, ...targets] : always;
    };
  }

  /** Publica os slash commands no Discord, apenas se algo mudou. */
  public async registerCommands(): Promise<void> {
    const manager = this.client.application?.commands;
    if (!manager) return;

    const commands: ChatInputApplicationCommandData[] = this.client.commands.map((command) => ({
      name: command.name,
      description: command.description,
      options: command.options ?? [],
      defaultMemberPermissions: command.defaultMemberPermissions ?? null,
      contexts: [InteractionContextType.Guild],
      integrationTypes: [ApplicationIntegrationType.GuildInstall],
    }));

    try {
      const registered = await manager.fetch();
      const unchanged =
        registered.size === commands.length &&
        commands.every((data) => registered.find((cmd) => cmd.name === data.name)?.equals(data) ?? false);

      if (!unchanged) await manager.set(commands);
    } catch (error) {
      logger.error(`[${this.client.instanceId}] Erro ao registrar comandos:`, error);
    }
  }

  private async importAll<T extends { name: string; execute: unknown }>(
    directory: string,
    kind: "command" | "event",
  ): Promise<T[]> {
    if (!existsSync(directory)) {
      logger.warn(`Diretório não encontrado: ${directory}`);
      return [];
    }

    const modules = await Promise.all(
      collectFiles(directory).map(async (filePath) => {
        try {
          const loaded = await import(pathToFileURL(filePath).href);
          // CommonJS compilado expõe o export default em `default.default`.
          let item = loaded.default ?? loaded;
          if (item?.default) item = item.default;
          return item?.name && typeof item.execute === "function" ? (item as T) : null;
        } catch (error) {
          logger.error(`Falha ao carregar ${kind} de ${filePath}:`, error);
          return null;
        }
      }),
    );

    return modules.filter((item): item is Awaited<T> => item !== null);
  }
}

export function collectFiles(directory: string): string[] {
  const files: string[] = [];

  for (const name of readdirSync(directory)) {
    const fullPath = join(directory, name);

    if (statSync(fullPath).isDirectory()) {
      files.push(...collectFiles(fullPath));
    } else if (/\.(js|ts)$/.test(name) && !name.endsWith(".d.ts")) {
      files.push(fullPath);
    }
  }

  return files;
}
