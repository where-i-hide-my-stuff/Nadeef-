import type { Status } from "@/shared/domain";

export const STATUS_ICON: Record<Status, string> = { received: "📥", cleaning: "🧺", ready: "✅", picked: "🏁", cancelled: "✖" };
