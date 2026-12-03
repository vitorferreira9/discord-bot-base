import type {
  ApplicationCommandOptionData,
  ChatInputCommandInteraction,
  PermissionResolvable,
} from "discord.js";
import type { CustomClient } from "@/core/types/client";

export interface Command {
  name: string;
  description: string;
  options?: ApplicationCommandOptionData[];
  /** Permissões que o membro precisa ter para ver e usar o comando. */
  defaultMemberPermissions?: PermissionResolvable;
  /** Tempo de espera entre usos, em segundos. */
  cooldown?: number;
  execute: (client: CustomClient, interaction: ChatInputCommandInteraction<"cached">) => Promise<void>;
}
