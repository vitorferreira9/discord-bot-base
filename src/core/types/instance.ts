export interface InstanceConfig {
  /** Token do bot no Discord Developer Portal. */
  token: string;
  /** Texto exibido como status do bot. */
  status?: string;
  /** Quando `true`, a instância não é iniciada. */
  disabled?: boolean;
}
