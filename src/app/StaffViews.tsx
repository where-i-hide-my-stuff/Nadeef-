import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { lazy, Suspense } from "react";
import { DEFAULT_PRICES, isOpen, nextStatus } from "@/shared/domain";
import { useLang } from "@/shared/i18n";
import { hasBackend } from "@/shared/lib/supabase";
import { Button } from "@/shared/ui/Button";
import { cn } from "@/shared/ui/cn";
import { signOut, useRole } from "@/features/auth";
import { OrderForm, OrderList, StatsBar, useOrders, useSaveOrder, useSetOrderStatus, type NewOrder, type Order } from "@/features/orders";
import { usePrices } from "@/features/pricing";
import { TrackPage } from "@/features/tracking";
import { Main } from "./Main";

const AdminScreen = lazy(() => import("./AdminScreen"));

const VIEWS = ["board", "new", "track", "admin"] as const;
type View = (typeof VIEWS)[number];

/** Composes the features into the staff screens. The tab and the order being edited live in the URL. */
export function StaffViews({ userId }: { userId?: string | undefined }) {
  const { t } = useLang();
  const [query, setQuery] = useQueryStates({ view: parseAsStringLiteral(VIEWS).withDefault("board"), edit: parseAsString });
  const orders = useOrders();
  const pricesQuery = usePrices();
  const role = useRole(userId);
  const saveOrder = useSaveOrder();
  const move = useSetOrderStatus();

  const prices = pricesQuery.data ?? DEFAULT_PRICES;
  const isOwner = role.data === "owner";
  const view: View = query.view === "admin" && !isOwner ? "board" : query.view;
  const list = orders.data ?? [];
  const editing = query.edit ? list.find(o => o.id === query.edit) : undefined;
  const failed = orders.isError || saveOrder.isError || move.isError;

  const go = (v: View) => void setQuery({ view: v, edit: null });
  const advance = (o: Order) => { if (isOpen(o.status)) move.mutate({ id: o.id, status: nextStatus(o.status) }); };
  const cancel = (o: Order) => { if (window.confirm(t.confirmCancel)) move.mutate({ id: o.id, status: "cancelled" }); };
  const submit = async (order: NewOrder) => {
    try {
      await saveOrder.mutateAsync({ id: editing?.id, order, total: prices[order.service] * order.qty });
      go("board");
    } catch { /* the error banner reads saveOrder.isError */ }
  };

  const tabs: [View, string][] = [["board", t.board], ["new", t.add], ["track", t.track]];
  if (isOwner) tabs.push(["admin", t.admin]);
  const title = view === "new" ? (editing ? t.update : t.add) : view === "board" ? t.board : view === "track" ? t.track : undefined;

  return (
    <>
      <nav aria-label={t.nav} className="flex gap-2 overflow-x-auto border-b bg-surface px-5 py-3">
        {tabs.map(([v, label]) => (
          <button key={v} type="button" aria-current={view === v ? "page" : undefined} onClick={() => go(v)}
            className={cn("min-h-11 shrink-0 rounded-card border px-4", view === v ? "border-transparent bg-accent font-bold text-accent-ink" : "bg-bg hover:bg-surface")}>
            {label}
          </button>
        ))}
        {hasBackend ? <Button variant="alt" className="ms-auto shrink-0" onClick={() => void signOut()}>{t.signOut}</Button> : null}
      </nav>
      <Main title={title}>
        {failed ? <p role="alert" className="mb-3 font-semibold text-danger"><span aria-hidden="true">⚠ </span>{t.loadFail}</p> : null}
        {view === "board" ? (
          <>
            <StatsBar orders={list} />
            {orders.isPending ? <p>{t.loading}</p> : (
              <OrderList orders={list} busy={move.isPending} onAdvance={advance} onCancel={cancel} onNew={() => go("new")}
                onEdit={o => void setQuery({ view: "new", edit: o.id })} />
            )}
          </>
        ) : null}
        {view === "new" ? (
          query.edit && orders.isPending ? <p>{t.loading}</p> : (
            <OrderForm key={editing?.id ?? "new"} prices={prices} onSubmit={submit}
              initial={editing ? { name: editing.name, phone: editing.phone, service: editing.service, qty: editing.qty, note: editing.note, due: editing.due } : undefined} />
          )
        ) : null}
        {view === "track" ? <TrackPage /> : null}
        {view === "admin" ? (
          <Suspense fallback={<p>{t.loading}</p>}>
            <AdminScreen orders={list} prices={prices} userId={userId} />
          </Suspense>
        ) : null}
      </Main>
    </>
  );
}
