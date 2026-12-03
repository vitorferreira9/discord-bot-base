import type { ClientEvents } from "discord.js";
import type { CustomClient } from "@/core/types/client";

export interface Event<K extends keyof ClientEvents = keyof ClientEvents> {
  name: K;
  once?: boolean;
  execute: ((client: CustomClient, ...args: ClientEvents[K]) => unknown) & {
    /** Prefixos de customId tratados; o Handler só despacha interações com esses prefixos. */
    routes?: readonly string[];
  };
}
