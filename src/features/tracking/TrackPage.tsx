import { useId, useState } from "react";
import { FLOW } from "@/shared/domain";
import { useLang } from "@/shared/i18n";
import { Button } from "@/shared/ui/Button";
import { cn } from "@/shared/ui/cn";
import { controlProps, Field, inputClass } from "@/shared/ui/Field";
import { STATUS_ICON } from "@/shared/ui/status";
import { useTrackedStatus } from "./queries";

/** Order lookup. Used for the public customer link (?track=CODE) and the staff Track tab. */
export function TrackPage({ initialCode = "" }: { initialCode?: string }) {
  const { t } = useLang();
  const uid = useId();
  const [draft, setDraft] = useState(initialCode);
  const [code, setCode] = useState(initialCode.trim());
  const query = useTrackedStatus(code);
  const status = query.data;
  const notFound = query.isSuccess && status === null;

  return (
    <div className="grid gap-4">
      <form className="grid gap-3" onSubmit={e => { e.preventDefault(); setCode(draft.trim()); }}>
        <Field id={`${uid}-code`} label={t.orderNo} error={notFound ? t.notFound : undefined}>
          <input className={inputClass} name="code" dir="ltr" autoComplete="off" spellCheck={false} placeholder={t.orderPh}
            value={draft} onChange={e => setDraft(e.target.value)} {...controlProps(`${uid}-code`, notFound)} />
        </Field>
        <Button type="submit" disabled={query.isFetching}>{t.find}</Button>
      </form>
      {query.isError ? <p role="alert" className="font-semibold text-danger"><span aria-hidden="true">⚠ </span>{t.loadFail}</p> : null}
      {status ? (
        <div className="rounded-card border bg-surface p-4">
          <strong translate="no"><bdi>{code.toUpperCase()}</bdi></strong>
          {status === "cancelled" ? (
            <p className="mt-2 font-semibold text-danger"><span aria-hidden="true">{STATUS_ICON.cancelled} </span>{t.cancelledMsg}</p>
          ) : (
            <ol aria-label={t.progress} className="mt-3 grid gap-2">
              {FLOW.map((s, i) => {
                const done = i <= FLOW.indexOf(status);
                return (
                  <li key={s} aria-current={s === status ? "step" : undefined} className={cn("rounded-card px-3 py-2", done ? "bg-done font-semibold" : "bg-bg text-muted")}>
                    <span aria-hidden="true">{done ? "✓" : "○"} {STATUS_ICON[s]} </span>{t[s]}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      ) : null}
    </div>
  );
}
