import { parseAsString, useQueryState } from "nuqs";
import { useLang } from "@/shared/i18n";
import { Button } from "@/shared/ui/Button";
import { ErrorBoundary } from "@/shared/ui/ErrorBoundary";
import { TrackPage } from "@/features/tracking";
import { CrashNotice } from "./CrashNotice";
import { Main } from "./Main";
import { StaffArea } from "./StaffArea";

export default function App() {
  const { t, lang, setLang } = useLang();
  const [track] = useQueryState("track", parseAsString); // public customer link: ?track=CODE
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-10 focus:bg-surface focus:p-2">{t.skip}</a>
      <header className="flex items-center justify-between gap-3 bg-brand px-5 py-4 text-brand-ink">
        <div>
          <h1 translate="no" className="text-2xl font-bold">{t.app}</h1>
          <p>{t.tag}</p>
        </div>
        <Button variant="ghost" lang={lang === "en" ? "ar" : "en"} onClick={() => setLang(lang === "en" ? "ar" : "en")}>{t.lang}</Button>
      </header>
      <ErrorBoundary fallback={reset => <Main><CrashNotice onRetry={reset} /></Main>}>
        {track !== null ? <Main title={t.track}><TrackPage initialCode={track} /></Main> : <StaffArea />}
      </ErrorBoundary>
      <footer className="p-6 text-center text-sm text-muted">{t.footer}</footer>
    </div>
  );
}
