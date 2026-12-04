import type { Prices } from "@/shared/domain";
import { useLang } from "@/shared/i18n";
import { hasBackend } from "@/shared/lib/supabase";
import { Reports, StaffList } from "@/features/admin";
import type { Order } from "@/features/orders";
import { PriceEditor, useSavePrices } from "@/features/pricing";

/** Loaded on demand (React.lazy): only owners ever open it, so it stays out of the first download. */
export default function AdminScreen({ orders, prices, userId }: { orders: Order[]; prices: Prices; userId?: string | undefined }) {
  const { t } = useLang();
  const savePrices = useSavePrices();
  return (
    <>
      {savePrices.isError ? <p role="alert" className="mb-3 font-semibold text-danger"><span aria-hidden="true">⚠ </span>{t.loadFail}</p> : null}
      <PriceEditor key={JSON.stringify(prices)} prices={prices} saving={savePrices.isPending} saved={savePrices.isSuccess}
        onEdit={() => savePrices.reset()} onSave={p => savePrices.mutate(p)} />
      {hasBackend ? <StaffList userId={userId} /> : null}
      <Reports orders={orders} />
    </>
  );
}
