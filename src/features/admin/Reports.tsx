import { SERVICES } from "@/shared/domain";
import { useLang } from "@/shared/i18n";
import { localDay, money, shortDay } from "@/shared/lib/format";
import { Button } from "@/shared/ui/Button";
import { Section } from "@/shared/ui/Section";
import { downloadOrdersCsv } from "./csv";
import type { ReportOrder } from "./types";

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col rounded-card border bg-bg p-3">
      <b className="text-2xl tabular-nums"><bdi>{value}</bdi></b>
      <span className="text-sm text-muted">{label}</span>
    </div>
  );
}

export function Reports({ orders }: { orders: ReportOrder[] }) {
  const { t, lang } = useLang();
  const live = orders.filter(o => o.status !== "cancelled");
  const done = live.filter(o => o.status === "picked");
  const revenue = done.reduce((sum, o) => sum + o.total, 0);
  const average = done.length ? Math.round((revenue / done.length) * 100) / 100 : 0;
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return d.toLocaleDateString("en-CA"); });
  const byDay = days.map(day => ({ day, value: done.filter(o => o.pickedAt && localDay(o.pickedAt) === day).reduce((s, o) => s + o.total, 0) }));
  const max = Math.max(1, ...byDay.map(d => d.value));

  return (
    <Section title={t.reports}>
      <div className="grid grid-cols-3 gap-2.5">
        <Stat value={String(live.length)} label={t.ordersCount} />
        <Stat value={money(lang, revenue)} label={t.revenue} />
        <Stat value={money(lang, average)} label={t.avgOrder} />
      </div>
      <h3 className="mt-2 font-bold">{t.last14}</h3>
      {done.length === 0 ? <p className="text-muted">{t.noRevenue}</p> : (
        <ul className="grid gap-1.5 text-sm tabular-nums">
          {byDay.map(d => (
            <li key={d.day} className="grid grid-cols-[3.5rem_1fr_3.5rem] items-center gap-2">
              <bdi>{shortDay(lang, d.day)}</bdi>
              <span className="block h-3 overflow-hidden rounded-full bg-bg">
                <span className="block h-full min-w-0.5 rounded-full bg-brand" style={{ inlineSize: `${(d.value / max) * 100}%` }} />
              </span>
              <bdi>{money(lang, d.value)}</bdi>
            </li>
          ))}
        </ul>
      )}
      <h3 className="mt-2 font-bold">{t.byService}</h3>
      <ul className="grid gap-1">
        {SERVICES.map(s => <li key={s}>{t[s]}: <bdi className="tabular-nums">{live.filter(o => o.service === s).length}</bdi></li>)}
      </ul>
      <Button variant="alt" onClick={() => downloadOrdersCsv(orders)}>{t.exportCsv}</Button>
    </Section>
  );
}
