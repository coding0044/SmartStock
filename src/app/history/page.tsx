"use client";

import { useMemo, useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, Search } from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { useInventory } from "@/hooks/use-inventory";
import { formatDateTime } from "@/lib/utils";

export default function HistoryPage() {
  const { transactions } = useInventory();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const filtered = useMemo(() => transactions.filter((item) => `${item.productName} ${item.notes} ${item.id}`.toLowerCase().includes(query.toLowerCase()) && (type === "all" || item.type === type)), [transactions, query, type]);
  return <div>
    <PageHeading eyebrow="Audit trail" title="Activity history" description="A clear record of every stock adjustment made in this browser." />
    <div className="panel mb-4 flex flex-wrap items-center gap-3 p-3"><div className="relative min-w-[220px] flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} /><input className="input border-0 bg-slate-50 pl-9" placeholder="Search product, note or reference…" value={query} onChange={(event) => setQuery(event.target.value)} /></div><select aria-label="Filter transaction type" className="select w-auto min-w-[145px] py-2 text-xs" value={type} onChange={(event) => setType(event.target.value)}><option value="all">All movements</option><option value="Stock In">Stock in</option><option value="Stock Out">Stock out</option></select></div>
    <section className="panel overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[750px] text-left text-xs"><thead className="border-b border-line bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3.5">Product</th><th className="px-4 py-3.5">Movement</th><th className="px-4 py-3.5">Quantity</th><th className="px-4 py-3.5">Stock change</th><th className="px-4 py-3.5">Date & time</th><th className="px-4 py-3.5">Notes</th></tr></thead><tbody className="divide-y divide-line">{filtered.map((item) => <tr key={item.id} className="hover:bg-slate-50/60"><td className="px-5 py-4 font-semibold">{item.productName}</td><td className="px-4 py-4"><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${item.type === "Stock In" ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700"}`}>{item.type === "Stock In" ? <ArrowDownToLine size={12} /> : <ArrowUpFromLine size={12} />}{item.type}</span></td><td className="px-4 py-4 font-bold">{item.quantity}</td><td className="px-4 py-4 text-slate-600">{item.previousStock} <span className="px-1 text-slate-300">→</span> <strong className="text-ink">{item.newStock}</strong></td><td className="px-4 py-4 text-slate-500">{formatDateTime(item.createdAt)}</td><td className="max-w-[200px] truncate px-4 py-4 text-slate-500">{item.notes || "—"}</td></tr>)}{filtered.length === 0 && <tr><td colSpan={6} className="p-12 text-center text-xs text-muted">{transactions.length ? "No transactions match your filters." : "No stock activity has been recorded yet."}</td></tr>}</tbody></table></div><div className="border-t border-line px-5 py-3 text-[11px] text-muted">Showing <strong className="text-ink">{filtered.length}</strong> {filtered.length === 1 ? "movement" : "movements"}</div></section>
  </div>;
}
