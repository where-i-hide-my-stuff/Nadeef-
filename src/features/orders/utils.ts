import type { Status } from "@/shared/domain";
import type { Dict } from "@/shared/i18n";
import { today } from "@/shared/lib/format";

export const isOverdue = (due: string) => due < today();

/** WhatsApp message with the customer's tracking link (no phone number is set; staff pick the chat). */
export const shareHref = (t: Dict, id: string, status: Status) =>
  `https://wa.me/?text=${encodeURIComponent(`${t.app} ${id}: ${t[status]}\n${location.origin}${location.pathname}?track=${id}`)}`;
