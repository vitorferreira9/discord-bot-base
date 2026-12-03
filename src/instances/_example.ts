import type { InstanceConfig } from "@/core/types/instance";

/**
 * Exemplo de instância. Arquivos que começam com "_" são ignorados.
 *
 * Para rodar vários bots, deixe DISCORD_TOKEN vazio no .env e crie um
 * arquivo por bot nesta pasta (ex.: meu-bot.ts) copiando este modelo.
 * O nome do arquivo vira o id da instância nos logs.
 */
export default {
  token: process.env.MEU_BOT_TOKEN ?? "",
  status: "Online",
  disabled: false,
} satisfies InstanceConfig;
