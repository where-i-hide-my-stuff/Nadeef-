import { isOpen } from "@/shared/domain";
import { useLang } from "@/shared/i18n";
import { money } from "@/shared/lib/format";
import type { Order } from "./schema";
import { isOverdue } from "./utils";

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col rounded-card border bg-surface p-3">
      <b className="text-2xl tabular-nums"><bdi>{value}</bdi></b>
      <span className="text-sm text-muted">{label}</span>
    </div>
  );
}

export function StatsBar({ orders }: { orders: Order[] }) {
  const { t, lang } = useLang();
  const open = orders.filter(o => isOpen(o.status));
  const overdue = open.filter(o => isOverdue(o.due)).length;
  const revenue = orders.reduce((sum, o) => (o.status === "picked" ? sum + o.total : sum), 0);
  return (
    <div className="my-4 grid grid-cols-3 gap-2.5">
      <Stat value={String(open.length)} label={t.open} />
      <Stat value={String(overdue)} label={t.overdue} />
      <Stat value={money(lang, revenue)} label={t.revenue} />
    </div>
  );
}
