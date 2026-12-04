import type { ReportOrder } from "./types";

const cell = (v: string | number) => {
  let s = String(v);
  // Stop spreadsheet formula injection from customer-typed text, but leave plain phone numbers alone.
  if (/^[=@\t\r]/.test(s) || (/^[+-]/.test(s) && !/^\+?[\d\s-]+$/.test(s))) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

export function downloadOrdersCsv(orders: ReportOrder[]): void {
  const head = ["code", "name", "phone", "service", "qty", "status", "due", "total", "note"];
  const rows = orders.map(o => [o.id, o.name, o.phone, o.service, o.qty, o.status, o.due, o.total, o.note].map(cell).join(","));
  const blob = new Blob(["\uFEFF" + [head.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8" }); // BOM so Excel reads Arabic
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "nadeef-orders.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}
