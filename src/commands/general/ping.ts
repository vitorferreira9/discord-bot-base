import { MessageFlags } from "discord.js";
import type { Command } from "@/core/types/command";

export default {
  name: "ping",
  description: "Mostra a latência do bot",
  cooldown: 3,
  execute: async (client, interaction) => {
    await interaction.reply({
      content: `🏓 Pong! \`${client.ws.ping}ms\``,
      flags: MessageFlags.Ephemeral,
    });
  },
} satisfies Command;
