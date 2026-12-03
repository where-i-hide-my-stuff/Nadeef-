import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { z } from "zod";
import { T, type Dict, type Lang } from "./i18n";
import { api, FLOW, PRICE, supabase, type NewOrder, type Order, type Service, type Status } from "./store";

const ICON: Record<Status, string> = { received: "📥", cleaning: "🧺", ready: "✅", picked: "🏁" };
const today = () => new Date().toISOString().slice(0, 10);
const shareHref = (t: Dict, id: string, s: Status) =>
  `https://wa.me/?text=${encodeURIComponent(`${t.app} ${id}: ${t[s]}\n${location.origin}${location.pathname}?track=${id}`)}`;

export default function App() {
  const [lang, setLang] = useState<Lang>("ar");
  const t = T[lang];
  const pub = new URLSearchParams(location.search).get("track"); // public customer link: ?track=CODE
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; }, [lang]);
  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <header className="bar">
        <div><h1>{t.app}</h1><p>{t.tag}</p></div>
        <button className="ghost" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>{t.lang}</button>
      </header>
      {pub !== null ? <main id="main"><Track t={t} initial={pub} /></main> : <Staff t={t} />}
      <footer className="foot">{t.footer}</footer>
    </>
  );
}

function Staff({ t }: { t: Dict }) {
  const [session, setSession] = useState<Session | null | undefined>(supabase ? undefined : null);
  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  if (supabase && session === undefined) return <main id="main"><p>{t.loading}</p></main>;
  if (supabase && !session) return <main id="main"><Login t={t} /></main>;
  return <Board t={t} />;
}

function Login({ t }: { t: Dict }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [bad, setBad] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
    setBad(!!error);
  };
  return (
    <form className="form" onSubmit={e => void submit(e)}>
      <h2>{t.signIn}</h2>
      {bad && <p role="alert" className="error">⚠ {t.loginFail}</p>}
      <label>{t.email}<input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required /></label>
      <label>{t.password}<input type="password" autoComplete="current-password" value={pw} onChange={e => setPw(e.target.value)} required /></label>
      <button type="submit">{t.signIn}</button>
    </form>
  );
}

function Board({ t }: { t: Dict }) {
  const [view, setView] = useState<"board" | "new" | "track">("board");
  const [orders, setOrders] = useState<Order[]>([]);
  const [failed, setFailed] = useState(false);
  const refresh = useCallback(async () => {
    try { setOrders(await api.list()); setFailed(false); } catch { setFailed(true); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  const run = async (fn: () => Promise<void>) => {
    try { await fn(); await refresh(); return true; } catch { setFailed(true); return false; }
  };
  const advance = (o: Order) => run(() => api.setStatus(o.id, FLOW[FLOW.indexOf(o.status) + 1]));
  const addOrder = async (o: NewOrder) => { if (await run(() => api.add(o))) setView("board"); };

  const open = orders.filter(o => o.status !== "picked");
  const overdue = open.filter(o => o.due < today());
  const revenue = orders.filter(o => o.status === "picked").reduce((s, o) => s + o.total, 0);
  const tabs = [["board", t.board], ["new", t.add], ["track", t.track]] as const;

  return (
    <>
      <nav className="tabs" aria-label="Main">
        {tabs.map(([v, label]) => (
          <button key={v} aria-current={view === v ? "page" : undefined} onClick={() => setView(v)}>{label}</button>
        ))}
        {supabase && <button className="out" onClick={() => void supabase?.auth.signOut()}>{t.signOut}</button>}
      </nav>
      <main id="main">
        {failed && <p role="alert" className="error">⚠ {t.loadFail}</p>}
        {view === "board" && (
          <>
            <section className="stats">
              <div><b>{open.length}</b><span>{t.open}</span></div>
              <div><b>{overdue.length}</b><span>{t.overdue}</span></div>
              <div><b><bdi>{t.cur}{revenue}</bdi></b><span>{t.revenue}</span></div>
            </section>
            {orders.length === 0 && !failed && (
              <div className="empty"><p>{t.empty}</p><button onClick={() => setView("new")}>{t.add}</button></div>
            )}
            <ul className="cards">
              {orders.map(o => (
                <li key={o.id} className="card">
                  <div className="row"><strong><bdi>{o.id}</bdi></strong><span className="badge">{ICON[o.status]} {t[o.status]}</span></div>
                  <p>{o.name} · <bdi>{o.phone}</bdi></p>
                  <p>{t[o.service]} × {o.qty} · <bdi>{t.cur}{o.total}</bdi> · {t.due2}: <bdi>{o.due}</bdi>{o.status !== "picked" && o.due < today() ? ` ⚠ ${t.overdue}` : ""}</p>
                  {o.note && <p className="muted">{o.note}</p>}
                  <div className="actions">
                    {o.status !== "picked" && <button onClick={() => void advance(o)}>{t.next}</button>}
                    <a className="btn alt" href={shareHref(t, o.id, o.status)} target="_blank" rel="noreferrer">{t.wa}</a>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
        {view === "new" && <NewOrderForm t={t} onSave={addOrder} />}
        {view === "track" && <Track t={t} />}
      </main>
    </>
  );
}

const schema = z.object({
  name: z.string().trim().min(1),
  phone: z.string().trim().regex(/^\+?[\d\s-]{6,}$/),
  service: z.enum(["wash", "iron", "dry"]),
  qty: z.number().int().min(1),
  note: z.string().trim(),
  due: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

function NewOrderForm({ t, onSave }: { t: Dict; onSave: (o: NewOrder) => Promise<void> }) {
  const [f, setF] = useState({ name: "", phone: "", service: "wash" as Service, qty: 1, note: "", due: "" });
  const [err, setErr] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) { setErr(true); return; }
    setErr(false);
    void onSave(r.data);
  };
  return (
    <form className="form" onSubmit={submit} noValidate>
      {err && <p role="alert" className="error">⚠ {t.required}</p>}
      <label>{t.name}<input value={f.name} autoComplete="name" onChange={e => setF({ ...f, name: e.target.value })} /></label>
      <label>{t.phone}<input type="tel" autoComplete="tel" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} /></label>
      <label>{t.service}
        <select value={f.service} onChange={e => setF({ ...f, service: e.target.value as Service })}>
          {(["wash", "iron", "dry"] as const).map(s => <option key={s} value={s}>{t[s]} ({t.cur}{PRICE[s]})</option>)}
        </select>
      </label>
      <label>{t.qty}<input type="number" min={1} value={f.qty} onChange={e => setF({ ...f, qty: Math.max(1, Number(e.target.value) || 1) })} /></label>
      <label>{t.note}<textarea rows={2} value={f.note} onChange={e => setF({ ...f, note: e.target.value })} /></label>
      <label>{t.due}<input type="date" value={f.due} onChange={e => setF({ ...f, due: e.target.value })} /></label>
      <p className="total">{t.total}: <bdi>{t.cur}{PRICE[f.service] * f.qty}</bdi></p>
      <button type="submit">{t.save}</button>
    </form>
  );
}

function Track({ t, initial = "" }: { t: Dict; initial?: string }) {
  const [q, setQ] = useState(initial);
  const [res, setRes] = useState<{ id: string; status: Status } | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  const find = useCallback(async (code: string) => {
    try {
      const s = await api.track(code);
      setRes(s ? { id: code.trim().toUpperCase(), status: s } : null);
      setFailed(false);
    } catch { setFailed(true); }
  }, []);
  useEffect(() => { if (initial) void find(initial); }, [initial, find]);
  return (
    <div className="form">
      <form className="form" onSubmit={e => { e.preventDefault(); void find(q); }}>
        <label>{t.orderNo}<input value={q} placeholder="N-XXXXXX" dir="ltr" onChange={e => setQ(e.target.value)} /></label>
        <button type="submit">{t.find}</button>
      </form>
      {failed && <p role="alert" className="error">⚠ {t.loadFail}</p>}
      {res === null && <p role="alert" className="error">⚠ {t.notFound}</p>}
      {res && (
        <div className="card">
          <strong><bdi>{res.id}</bdi></strong>
          <ol className="steps">
            {FLOW.map((s, i) => {
              const done = i <= FLOW.indexOf(res.status);
              return <li key={s} className={done ? "done" : ""}>{done ? "✓" : "○"} {ICON[s]} {t[s]}</li>;
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
