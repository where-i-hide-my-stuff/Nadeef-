import { useEffect, useState, type FormEvent } from "react";
import { T, type Lang } from "./i18n";

type Status = "received" | "cleaning" | "ready" | "picked";
type Service = "wash" | "iron" | "dry";
type Order = { id: string; name: string; phone: string; service: Service; qty: number; note: string; status: Status; due: string; total: number };

const FLOW: Status[] = ["received", "cleaning", "ready", "picked"];
const ICON: Record<Status, string> = { received: "📥", cleaning: "🧺", ready: "✅", picked: "🏁" };
const PRICE: Record<Service, number> = { wash: 2, iron: 1, dry: 5 }; // per item, demo prices
const KEY = "nadeef.orders.v1";
const today = () => new Date().toISOString().slice(0, 10);

const DEMO: Order[] = [
  { id: "N-001", name: "Demo Customer A", phone: "00000000", service: "wash", qty: 6, note: "DEMO CONTENT", status: "cleaning", due: today(), total: 12 },
  { id: "N-002", name: "Demo Customer B", phone: "00000001", service: "dry", qty: 2, note: "DEMO CONTENT: wool coat", status: "ready", due: today(), total: 10 },
];

function load(): Order[] {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw) as Order[]; } catch { /* storage unavailable */ }
  return DEMO;
}

export default function App() {
  const [lang, setLang] = useState<Lang>("ar");
  const [view, setView] = useState<"board" | "new" | "track">("board");
  const [orders, setOrders] = useState<Order[]>(load);
  const t = T[lang];

  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; }, [lang]);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(orders)); } catch { /* ignore */ } }, [orders]);

  const advance = (id: string) => setOrders(os => os.map(o => {
    const i = FLOW.indexOf(o.status);
    return o.id === id && i < FLOW.length - 1 ? { ...o, status: FLOW[i + 1] } : o;
  }));
  const addOrder = (o: Omit<Order, "id" | "status" | "total">) => {
    const n = orders.reduce((m, x) => Math.max(m, Number(x.id.slice(2))), 0) + 1;
    setOrders(os => [{ ...o, id: `N-${String(n).padStart(3, "0")}`, status: "received", total: PRICE[o.service] * o.qty }, ...os]);
    setView("board");
  };

  const open = orders.filter(o => o.status !== "picked");
  const overdue = open.filter(o => o.due < today());
  const revenue = orders.filter(o => o.status === "picked").reduce((s, o) => s + o.total, 0);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="bar">
        <div><h1>{t.app}</h1><p>{t.tag}</p></div>
        <button className="ghost" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>{t.lang}</button>
      </header>
      <nav className="tabs" aria-label="Main">
        {(["board", "new", "track"] as const).map(v => (
          <button key={v} aria-current={view === v ? "page" : undefined} onClick={() => setView(v)}>{t[v === "board" ? "board" : v === "new" ? "add" : "track"]}</button>
        ))}
      </nav>
      <main id="main">
        <p className="notice">{t.demo}</p>
        {view === "board" && (
          <>
            <section className="stats">
              <div><b>{open.length}</b><span>{t.open}</span></div>
              <div><b>{overdue.length}</b><span>{t.overdue}</span></div>
              <div><b>{t.cur}{revenue}</b><span>{t.revenue}</span></div>
            </section>
            {orders.length === 0 && <p>{t.empty}</p>}
            <ul className="cards">
              {orders.map(o => (
                <li key={o.id} className="card">
                  <div className="row"><strong>{o.id}</strong><span className="badge">{ICON[o.status]} {t[o.status]}</span></div>
                  <p>{o.name} · <bdi>{o.phone}</bdi></p>
                  <p>{t[o.service]} × {o.qty} · {t.cur}{o.total} · {t.due2}: {o.due}{o.status !== "picked" && o.due < today() ? ` ⚠ ${t.overdue}` : ""}</p>
                  {o.note && <p className="muted">{o.note}</p>}
                  {o.status !== "picked" && <button onClick={() => advance(o.id)}>{t.next}</button>}
                </li>
              ))}
            </ul>
          </>
        )}
        {view === "new" && <NewOrder t={t} onSave={addOrder} />}
        {view === "track" && <Track t={t} orders={orders} />}
      </main>
    </>
  );
}

function NewOrder({ t, onSave }: { t: typeof T.en; onSave: (o: Omit<Order, "id" | "status" | "total">) => void }) {
  const [f, setF] = useState({ name: "", phone: "", service: "wash" as Service, qty: 1, note: "", due: "" });
  const [err, setErr] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || !f.phone.trim() || !f.due) { setErr(t.required); return; }
    onSave({ ...f, name: f.name.trim(), phone: f.phone.trim() });
  };
  return (
    <form className="form" onSubmit={submit} noValidate>
      {err && <p role="alert" className="error">⚠ {err}</p>}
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
      <p className="total">{t.total}: {t.cur}{PRICE[f.service] * f.qty}</p>
      <button type="submit">{t.save}</button>
    </form>
  );
}

function Track({ t, orders }: { t: typeof T.en; orders: Order[] }) {
  const [q, setQ] = useState("");
  const [hit, setHit] = useState<Order | null | undefined>(undefined);
  const find = (e: FormEvent) => { e.preventDefault(); setHit(orders.find(o => o.id.toLowerCase() === q.trim().toLowerCase()) ?? null); };
  const share = hit ? `https://wa.me/?text=${encodeURIComponent(`${t.app} ${hit.id}: ${t[hit.status]}`)}` : "";
  return (
    <div className="form">
      <form onSubmit={find}>
        <label>{t.orderNo}<input value={q} placeholder="N-001" onChange={e => setQ(e.target.value)} /></label>
        <button type="submit">{t.find}</button>
      </form>
      {hit === null && <p role="alert" className="error">⚠ {t.notFound}</p>}
      {hit && (
        <div className="card">
          <strong>{hit.id}</strong>
          <ol className="steps">
            {FLOW.map((s, i) => (
              <li key={s} className={i <= FLOW.indexOf(hit.status) ? "done" : ""}>{i <= FLOW.indexOf(hit.status) ? "✓" : "○"} {ICON[s]} {t[s]}</li>
            ))}
          </ol>
          <a className="btn" href={share} target="_blank" rel="noreferrer">{t.wa}</a>
        </div>
      )}
    </div>
  );
}
