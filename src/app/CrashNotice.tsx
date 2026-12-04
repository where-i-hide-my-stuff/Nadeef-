import { useLang } from "@/shared/i18n";
import { Button } from "@/shared/ui/Button";

export function CrashNotice({ onRetry }: { onRetry: () => void }) {
  const { t } = useLang();
  return (
    <div role="alert" className="grid gap-3 rounded-card border-2 border-danger bg-surface p-4">
      <h2 className="text-xl font-bold">{t.crashTitle}</h2>
      <p>{t.crashBody}</p>
      <Button onClick={onRetry}>{t.retry}</Button>
    </div>
  );
}
