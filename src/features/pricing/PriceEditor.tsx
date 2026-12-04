import { useId, useState } from "react";
import { SERVICES, type Prices } from "@/shared/domain";
import { useLang } from "@/shared/i18n";
import { Button } from "@/shared/ui/Button";
import { cn } from "@/shared/ui/cn";
import { inputClass } from "@/shared/ui/Field";
import { Section } from "@/shared/ui/Section";

type Props = { prices: Prices; saving: boolean; saved: boolean; onEdit: () => void; onSave: (prices: Prices) => void };

/** Remount with a new `key` when server prices change so the draft restarts from them. */
export function PriceEditor({ prices, saving, saved, onEdit, onSave }: Props) {
  const { t } = useLang();
  const uid = useId();
  const [draft, setDraft] = useState<Prices>(prices);
  return (
    <Section title={t.prices}>
      {SERVICES.map(s => (
        <div key={s} className="flex items-center justify-between gap-2 border-b py-1.5">
          <label htmlFor={`${uid}-${s}`} className="font-semibold">{t[s]} · {t.perItem}</label>
          <input id={`${uid}-${s}`} type="number" inputMode="decimal" min={0} step={0.25} value={draft[s]}
            className={cn(inputClass, "max-w-28 tabular-nums")}
            onChange={e => { onEdit(); setDraft({ ...draft, [s]: Math.max(0, Number(e.target.value) || 0) }); }} />
        </div>
      ))}
      <Button disabled={saving} onClick={() => onSave(draft)}>{saving ? t.saving : t.savePrices}</Button>
      {saved ? <p role="status" className="text-muted">✓ {t.saved}</p> : null}
    </Section>
  );
}
