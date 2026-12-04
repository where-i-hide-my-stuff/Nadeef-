import { useLang } from "@/shared/i18n";
import { Button } from "@/shared/ui/Button";
import { OrderCard } from "./OrderCard";
import type { Order } from "./schema";

type Props = { orders: Order[]; busy: boolean; onAdvance: (o: Order) => void; onEdit: (o: Order) => void; onCancel: (o: Order) => void; onNew: () => void };

export function OrderList({ orders, busy, onAdvance, onEdit, onCancel, onNew }: Props) {
  const { t } = useLang();
  if (orders.length === 0) {
    return (
      <div className="grid justify-items-center gap-3 rounded-card border-2 border-dashed bg-surface px-4 py-8 text-center">
        <p>{t.empty}</p>
        <Button onClick={onNew}>{t.add}</Button>
      </div>
    );
  }
  return (
    <ul className="grid gap-3">
      {orders.map(o => <OrderCard key={o.id} order={o} busy={busy} onAdvance={onAdvance} onEdit={onEdit} onCancel={onCancel} />)}
    </ul>
  );
}
