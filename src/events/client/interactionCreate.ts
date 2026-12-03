import { Events, MessageFlags } from "discord.js";
import type { Event } from "@/core/types/event";
import { logger } from "@/utils/logger";

export default {
  name: Events.InteractionCreate,
  execute: async (client, interaction) => {
    if (!interaction.isChatInputCommand() || !interaction.inCachedGuild()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    const remaining = client.consumeCooldown(interaction.user.id, command);
    if (remaining > 0) {
      await interaction.reply({
        content: `⏰ Aguarde ${remaining}s antes de usar este comando novamente.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    try {
      await command.execute(client, interaction);
    } catch (error) {
      logger.error(`[${client.instanceId}] Erro no comando /${command.name}:`, error);

      const reply = { content: "Ocorreu um erro ao executar este comando.", flags: MessageFlags.Ephemeral } as const;
      if (interaction.deferred || interaction.replied) await interaction.followUp(reply).catch(() => {});
      else await interaction.reply(reply).catch(() => {});
    }
  },
} satisfies Event<Events.InteractionCreate>;
