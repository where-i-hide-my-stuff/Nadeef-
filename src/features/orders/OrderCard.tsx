import { isOpen } from "@/shared/domain";
import { useLang } from "@/shared/i18n";
import { longDay, money } from "@/shared/lib/format";
import { Button, buttonClass } from "@/shared/ui/Button";
import { STATUS_ICON } from "@/shared/ui/status";
import type { Order } from "./schema";
import { isOverdue, shareHref } from "./utils";

type Props = { order: Order; busy: boolean; onAdvance: (o: Order) => void; onEdit: (o: Order) => void; onCancel: (o: Order) => void };

export function OrderCard({ order: o, busy, onAdvance, onEdit, onCancel }: Props) {
  const { t, lang } = useLang();
  const open = isOpen(o.status);
  return (
    <li className="rounded-card border bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <strong translate="no" className="tabular-nums"><bdi>{o.id}</bdi></strong>
        <span className="rounded-full border bg-bg px-2.5">
          <span aria-hidden="true">{STATUS_ICON[o.status]} </span>{t[o.status]}
        </span>
      </div>
      <p className="wrap-anywhere">{o.name} · <bdi>{o.phone}</bdi></p>
      <p className="tabular-nums">
        {t[o.service]} × {o.qty} · <bdi>{money(lang, o.total)}</bdi> · {t.due2}: <bdi>{longDay(lang, o.due)}</bdi>
        {open && isOverdue(o.due) ? <span className="font-semibold"> ⚠ {t.overdue}</span> : null}
      </p>
      {o.note ? <p className="wrap-anywhere text-muted">{o.note}</p> : null}
      <div className="mt-2 flex flex-wrap gap-2">
        {open ? <Button disabled={busy} onClick={() => onAdvance(o)}>{t.next}</Button> : null}
        {open ? <Button variant="alt" onClick={() => onEdit(o)}>{t.edit}</Button> : null}
        {open ? <Button variant="danger" disabled={busy} onClick={() => onCancel(o)}>{t.cancelOrder}</Button> : null}
        {o.status !== "cancelled" ? (
          <a className={buttonClass("alt")} href={shareHref(t, o.id, o.status)} target="_blank" rel="noreferrer">{t.wa}</a>
        ) : null}
      </div>
    </li>
  );
}
