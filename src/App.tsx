import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { z } from "zod";
import { T, type Dict, type Lang } from "./i18n";
import {
  api, DEFAULT_PRICES, FLOW, OPEN, SERVICES, supabase,
  type NewOrder, type Order, type Prices, type Role, type Service, type StaffMember, type Status,
} from "./store";

const ICON: Record<Status, string> = { received: "📥", cleaning: "🧺", ready: "✅", picked: "🏁", cancelled: "✖" };
const today = () => new Date().toISOString().slice(0, 10);
const localDay = (iso: string) => new Date(iso).toLocaleDateString("en-CA"); // YYYY-MM-DD in the user's timezone
const shareHref = (t: Dict, id: string, s: Status) =>
  `https://wa.me/?text=${encodeURIComponent(`${t.app} ${id}: ${t[s]}\n${location.origin}${location.pathname}?track=${id}`)}`;

export default function App() {
  const [lang, setLang] = useState<Lang>("en");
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
  return <Board t={t} userId={session?.user.id} />;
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

type View = "board" | "new" | "track" | "admin";

function Board({ t, userId }: { t: Dict; userId?: string }) {
  const [view, setView] = useState<View>("board");
  const [orders, setOrders] = useState<Order[]>([]);
  const [prices, setPrices] = useState<Prices>(DEFAULT_PRICES);
  const [role, setRole] = useState<Role>("staff");
  const [editing, setEditing] = useState<Order | null>(null);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [o, p] = await Promise.all([api.list(), api.prices()]);
      setOrders(o); setPrices(p); setFailed(false);
    } catch { setFailed(true); }
  }, []);
  useEffect(() => {
    void refresh();
    void api.role().then(setRole).catch(() => setRole("staff"));
  }, [refresh]);

  const run = async (fn: () => Promise<void>) => {
    try { await fn(); await refresh(); return true; } catch { setFailed(true); return false; }
  };
  const advance = (o: Order) => run(() => api.setStatus(o.id, FLOW[FLOW.indexOf(o.status) + 1]));
  const cancel = (o: Order) => { if (window.confirm(t.confirmCancel)) void run(() => api.setStatus(o.id, "cancelled")); };
  const saveForm = async (o: NewOrder) => {
    const total = prices[o.service] * o.qty;
    const ok = await run(() => (editing ? api.update(editing.id, o, total) : api.add(o, total)));
    if (ok) { setEditing(null); setView("board"); }
  };

  const open = orders.filter(o => OPEN.includes(o.status));
  const overdue = open.filter(o => o.due < today());
  const revenue = orders.filter(o => o.status === "picked").reduce((s, o) => s + o.total, 0);
  const tabs: [View, string][] = [["board", t.board], ["new", t.add], ["track", t.track]];
  if (role === "owner") tabs.push(["admin", t.admin]);

  return (
    <>
      <nav className="tabs" aria-label="Main">
        {tabs.map(([v, label]) => (
          <button key={v} aria-current={view === v ? "page" : undefined} onClick={() => { setEditing(null); setView(v); }}>{label}</button>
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
              {orders.map(o => {
                const isOpen = OPEN.includes(o.status);
                return (
                  <li key={o.id} className="card">
                    <div className="row"><strong><bdi>{o.id}</bdi></strong><span className="badge">{ICON[o.status]} {t[o.status]}</span></div>
                    <p>{o.name} · <bdi>{o.phone}</bdi></p>
                    <p>{t[o.service]} × {o.qty} · <bdi>{t.cur}{o.total}</bdi> · {t.due2}: <bdi>{o.due}</bdi>{isOpen && o.due < today() ? ` ⚠ ${t.overdue}` : ""}</p>
                    {o.note && <p className="muted">{o.note}</p>}
                    <div className="actions">
                      {isOpen && <button onClick={() => void advance(o)}>{t.next}</button>}
                      {isOpen && <button className="alt" onClick={() => { setEditing(o); setView("new"); }}>{t.edit}</button>}
                      {isOpen && <button className="danger" onClick={() => cancel(o)}>{t.cancelOrder}</button>}
                      {o.status !== "cancelled" && <a className="btn alt" href={shareHref(t, o.id, o.status)} target="_blank" rel="noreferrer">{t.wa}</a>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
        {view === "new" && (
          <OrderForm
            key={editing?.id ?? "new"} t={t} prices={prices} onSave={saveForm}
            initial={editing ? { name: editing.name, phone: editing.phone, service: editing.service, qty: editing.qty, note: editing.note, due: editing.due } : undefined}
          />
        )}
        {view === "track" && <Track t={t} />}
        {view === "admin" && role === "owner" && <Admin t={t} orders={orders} prices={prices} userId={userId} onChange={refresh} />}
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

function OrderForm({ t, prices, initial, onSave }: { t: Dict; prices: Prices; initial?: NewOrder; onSave: (o: NewOrder) => Promise<void> }) {
  const [f, setF] = useState<NewOrder>(initial ?? { name: "", phone: "", service: "wash", qty: 1, note: "", due: "" });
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
          {SERVICES.map(s => <option key={s} value={s}>{t[s]} ({t.cur}{prices[s]})</option>)}
        </select>
      </label>
      <label>{t.qty}<input type="number" min={1} value={f.qty} onChange={e => setF({ ...f, qty: Math.max(1, Number(e.target.value) || 1) })} /></label>
      <label>{t.note}<textarea rows={2} value={f.note} onChange={e => setF({ ...f, note: e.target.value })} /></label>
      <label>{t.due}<input type="date" value={f.due} onChange={e => setF({ ...f, due: e.target.value })} /></label>
      <p className="total">{t.total}: <bdi>{t.cur}{prices[f.service] * f.qty}</bdi></p>
      <button type="submit">{initial ? t.update : t.save}</button>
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
          {res.status === "cancelled" ? <p className="error">{ICON.cancelled} {t.cancelledMsg}</p> : (
            <ol className="steps">
              {FLOW.map((s, i) => {
                const done = i <= FLOW.indexOf(res.status);
                return <li key={s} className={done ? "done" : ""}>{done ? "✓" : "○"} {ICON[s]} {t[s]}</li>;
              })}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}

function Admin({ t, orders, prices, userId, onChange }: { t: Dict; orders: Order[]; prices: Prices; userId?: string; onChange: () => Promise<void> }) {
  const [draft, setDraft] = useState<Prices>(prices);
  const [saved, setSaved] = useState(false);
  const [bad, setBad] = useState(false);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  useEffect(() => { if (supabase) void api.staff().then(setStaff).catch(() => setBad(true)); }, []);

  const savePrices = async () => {
    try { for (const s of SERVICES) await api.setPrice(s, draft[s]); await onChange(); setSaved(true); setBad(false); } catch { setBad(true); }
  };
  const changeRole = async (id: string, r: Role) => {
    try { await api.setRole(id, r); setStaff(await api.staff()); setBad(false); } catch { setBad(true); }
  };

  return (
    <>
      {bad && <p role="alert" className="error">⚠ {t.loadFail}</p>}
      <section className="section" aria-labelledby="h-prices">
        <h2 id="h-prices">{t.prices}</h2>
        {SERVICES.map(s => (
          <label key={s} className="rowline">{t[s]} · {t.perItem}
            <input type="number" min={0} step={0.25} value={draft[s]}
              onChange={e => { setSaved(false); setDraft({ ...draft, [s]: Math.max(0, Number(e.target.value) || 0) }); }} />
          </label>
        ))}
        <button onClick={() => void savePrices()}>{t.savePrices}</button>
        {saved && <p role="status" className="muted">✓ {t.saved}</p>}
      </section>
      {supabase && (
        <section className="section" aria-labelledby="h-staff">
          <h2 id="h-staff">{t.staff}</h2>
          <p className="muted">{t.staffHint}</p>
          {staff.map(m => (
            <div key={m.id} className="rowline">
              <bdi>{m.email}</bdi>
              <select aria-label={`${t.role}: ${m.email}`} value={m.role} disabled={m.id === userId}
                onChange={e => void changeRole(m.id, e.target.value as Role)}>
                <option value="owner">{t.owner}</option>
                <option value="staff">{t.staffRole}</option>
              </select>
            </div>
          ))}
        </section>
      )}
      <Reports t={t} orders={orders} />
    </>
  );
}

const csvCell = (v: string | number) => {
  let s = String(v);
  // Stop spreadsheet formula injection from customer-typed text, but leave plain phone numbers alone.
  if (/^[=@\t\r]/.test(s) || (/^[+-]/.test(s) && !/^\+?[\d\s-]+$/.test(s))) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};
function exportCsv(orders: Order[]) {
  const head = ["code", "name", "phone", "service", "qty", "status", "due", "total", "note"];
  const rows = orders.map(o => [o.id, o.name, o.phone, o.service, o.qty, o.status, o.due, o.total, o.note].map(csvCell).join(","));
  const blob = new Blob(["\uFEFF" + [head.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "nadeef-orders.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}

function Reports({ t, orders }: { t: Dict; orders: Order[] }) {
  const live = orders.filter(o => o.status !== "cancelled");
  const done = live.filter(o => o.status === "picked");
  const revenue = done.reduce((s, o) => s + o.total, 0);
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return d.toLocaleDateString("en-CA"); });
  const byDay = days.map(d => ({ d, v: done.filter(o => o.pickedAt && localDay(o.pickedAt) === d).reduce((s, o) => s + o.total, 0) }));
  const max = Math.max(1, ...byDay.map(x => x.v));
  return (
    <section className="section" aria-labelledby="h-reports">
      <h2 id="h-reports">{t.reports}</h2>
      <div className="stats">
        <div><b>{live.length}</b><span>{t.ordersCount}</span></div>
        <div><b><bdi>{t.cur}{revenue}</bdi></b><span>{t.revenue}</span></div>
        <div><b><bdi>{t.cur}{done.length ? Math.round((revenue / done.length) * 100) / 100 : 0}</bdi></b><span>{t.avgOrder}</span></div>
      </div>
      <h3>{t.last14}</h3>
      {done.length === 0 ? <p className="muted">{t.noRevenue}</p> : (
        <ul className="bars">
          {byDay.map(x => (
            <li key={x.d} className="barrow">
              <bdi>{x.d.slice(5)}</bdi>
              <span className="track"><span className="fill" style={{ inlineSize: `${(x.v / max) * 100}%` }} /></span>
              <bdi>{t.cur}{x.v}</bdi>
            </li>
          ))}
        </ul>
      )}
      <h3>{t.byService}</h3>
      <ul className="plain">
        {SERVICES.map(s => <li key={s}>{t[s]}: <bdi>{live.filter(o => o.service === s).length}</bdi></li>)}
      </ul>
      <button className="alt" onClick={() => exportCsv(orders)}>{t.exportCsv}</button>
    </section>
  );
}
