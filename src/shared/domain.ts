import { z } from "zod";

export const StatusSchema = z.enum(["received", "cleaning", "ready", "picked", "cancelled"]);
export type Status = z.infer<typeof StatusSchema>;

export const ServiceSchema = z.enum(["wash", "iron", "dry"]);
export type Service = z.infer<typeof ServiceSchema>;
export const SERVICES = ServiceSchema.options;

export type Role = "owner" | "staff";
export type Prices = Record<Service, number>;
export const DEFAULT_PRICES: Prices = { wash: 2, iron: 1, dry: 5 };

/** The four stages a live order moves through, in order. */
export const FLOW = ["received", "cleaning", "ready", "picked"] as const satisfies readonly Status[];
export const OPEN = ["received", "cleaning", "ready"] as const satisfies readonly Status[];
export type OpenStatus = (typeof OPEN)[number];
export const isOpen = (s: Status): s is OpenStatus => (OPEN as readonly Status[]).includes(s);

export function assertNever(value: never): never {
  throw new Error(`Unhandled value: ${String(value)}`);
}
export function nextStatus(s: OpenStatus): Status {
  switch (s) {
    case "received": return "cleaning";
    case "cleaning": return "ready";
    case "ready": return "picked";
    default: return assertNever(s);
  }
}
