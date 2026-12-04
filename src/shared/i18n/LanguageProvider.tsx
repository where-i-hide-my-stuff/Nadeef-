import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { z } from "zod";
import { readJson, writeJson } from "@/shared/lib/storage";
import { T, type Dict, type Lang } from "./dictionary";

type LangContext = { lang: Lang; t: Dict; setLang: (l: Lang) => void };
const Ctx = createContext<LangContext | null>(null);
const KEY = "nadeef.lang.v1";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => readJson(KEY, z.enum(["en", "ar"]), "en"));
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    writeJson(KEY, lang);
  }, [lang]);
  return <Ctx value={{ lang, t: T[lang], setLang }}>{children}</Ctx>;
}

export function useLang(): LangContext {
  const ctx = use(Ctx);
  if (!ctx) throw new Error("useLang must be used inside LanguageProvider");
  return ctx;
}
