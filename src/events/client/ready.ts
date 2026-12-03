import { ActivityType, Events } from "discord.js";
import type { Event } from "@/core/types/event";
import { logger } from "@/utils/logger";

export default {
  name: Events.ClientReady,
  once: true,
  execute: (client, readyClient) => {
    const status = client.config.status;
    if (status) {
      readyClient.user.setActivity({ name: status, state: status, type: ActivityType.Custom });
    }

    logger.success(
      `[${client.instanceId}] Online como ${readyClient.user.tag} | Comandos: ${client.commands.size} | Eventos: ${client.events.size}`,
    );
  },
} satisfies Event<Events.ClientReady>;
