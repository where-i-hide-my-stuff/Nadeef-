import type { Service, Status } from "@/shared/domain";

/** What reports and exports need from an order. Structurally matches the orders feature's Order. */
export type ReportOrder = {
  id: string; name: string; phone: string; service: Service; qty: number; note: string;
  status: Status; due: string; total: number; pickedAt?: string | undefined;
};
