import type { Role } from "@/shared/domain";
import { useLang } from "@/shared/i18n";
import { inputClass } from "@/shared/ui/Field";
import { cn } from "@/shared/ui/cn";
import { Section } from "@/shared/ui/Section";
import { useSetRole, useStaff } from "./queries";

export function StaffList({ userId }: { userId?: string | undefined }) {
  const { t } = useLang();
  const staff = useStaff();
  const setRole = useSetRole();
  return (
    <Section title={t.staff}>
      <p className="text-muted">{t.staffHint}</p>
      {staff.isError || setRole.isError ? <p role="alert" className="font-semibold text-danger"><span aria-hidden="true">⚠ </span>{t.loadFail}</p> : null}
      {(staff.data ?? []).map(m => (
        <div key={m.id} className="flex items-center justify-between gap-2 border-b py-1.5 font-semibold">
          <bdi className="wrap-anywhere">{m.email}</bdi>
          <select aria-label={`${t.role}: ${m.email}`} className={cn(inputClass, "max-w-40")} value={m.role}
            disabled={m.id === userId || setRole.isPending} onChange={e => setRole.mutate({ id: m.id, role: e.target.value as Role })}>
            <option value="owner">{t.owner}</option>
            <option value="staff">{t.staffRole}</option>
          </select>
        </div>
      ))}
    </Section>
  );
}
