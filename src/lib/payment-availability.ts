// Payments are paused without deleting historical records or premium flags.
export const PAYMENTS_ENABLED: boolean = false;

export function assertPaymentsEnabled(): void {
  if (!PAYMENTS_ENABLED) throw new Error("Payments are currently unavailable.");
}
