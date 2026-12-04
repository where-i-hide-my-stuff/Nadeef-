import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId } from "react";
import { useForm, useWatch, type Control } from "react-hook-form";
import { SERVICES, type Prices } from "@/shared/domain";
import { errText, useLang } from "@/shared/i18n";
import { money } from "@/shared/lib/format";
import { Button } from "@/shared/ui/Button";
import { controlProps, Field, inputClass } from "@/shared/ui/Field";
import { OrderFormSchema, type NewOrder, type OrderFormInput } from "./schema";

type FormControl = Control<OrderFormInput, unknown, NewOrder>;

/** Isolated subscription so typing in other fields doesn't re-render the whole form. */
function TotalLine({ control, prices }: { control: FormControl; prices: Prices }) {
  const { t, lang } = useLang();
  const [service, qty] = useWatch({ control, name: ["service", "qty"] });
  const items = Math.max(0, Math.floor(Number(qty) || 0));
  return <p className="text-xl font-bold tabular-nums">{t.total}: <bdi>{money(lang, prices[service] * items)}</bdi></p>;
}

type Props = { prices: Prices; initial?: NewOrder | undefined; onSubmit: (order: NewOrder) => Promise<void> };

export function OrderForm({ prices, initial, onSubmit }: Props) {
  const { t, lang } = useLang();
  const uid = useId();
  const { register, handleSubmit, control, formState: { errors, isSubmitting, isDirty } } = useForm<OrderFormInput, unknown, NewOrder>({
    resolver: zodResolver(OrderFormSchema),
    mode: "onTouched",
    defaultValues: initial ?? { name: "", phone: "", service: "wash", qty: 1, note: "", due: "" },
  });

  // Warn before leaving the page with unsaved changes.
  useEffect(() => {
    if (!isDirty || isSubmitting) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty, isSubmitting]);

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
      <Field id={`${uid}-name`} label={t.name} error={errText(t, errors.name?.message)}>
        <input className={inputClass} autoComplete="off" {...controlProps(`${uid}-name`, !!errors.name)} {...register("name")} />
      </Field>
      <Field id={`${uid}-phone`} label={t.phone} error={errText(t, errors.phone?.message)}>
        <input className={inputClass} type="tel" inputMode="tel" dir="auto" autoComplete="off" placeholder={t.phonePh}
          {...controlProps(`${uid}-phone`, !!errors.phone)} {...register("phone")} />
      </Field>
      <Field id={`${uid}-service`} label={t.service}>
        <select className={inputClass} id={`${uid}-service`} {...register("service")}>
          {SERVICES.map(s => <option key={s} value={s}>{t[s]} ({money(lang, prices[s])})</option>)}
        </select>
      </Field>
      <Field id={`${uid}-qty`} label={t.qty} error={errText(t, errors.qty?.message)}>
        <input className={inputClass} type="number" inputMode="numeric" min={1} {...controlProps(`${uid}-qty`, !!errors.qty)} {...register("qty")} />
      </Field>
      <Field id={`${uid}-note`} label={t.note}>
        <textarea className={inputClass} rows={2} id={`${uid}-note`} {...register("note")} />
      </Field>
      <Field id={`${uid}-due`} label={t.due} error={errText(t, errors.due?.message)}>
        <input className={inputClass} type="date" {...controlProps(`${uid}-due`, !!errors.due)} {...register("due")} />
      </Field>
      <TotalLine control={control} prices={prices} />
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? t.saving : initial ? t.update : t.save}</Button>
    </form>
  );
}
