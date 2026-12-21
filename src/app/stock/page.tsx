"use client";

import { useState, type FormEvent } from "react";
import { ArrowDownToLine, ArrowUpFromLine, Boxes, TriangleAlert } from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { useInventory } from "@/hooks/use-inventory";
import { getInventoryMetrics } from "@/lib/inventory";
import { cn } from "@/lib/utils";
import type { TransactionType } from "@/types";

export default function StockPage() {
  const { products, categories, changeStock } = useInventory();
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [type, setType] = useState<TransactionType>("Stock In");
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const selected = products.find((product) => product.id === productId) ?? products[0];
  const metrics = getInventoryMetrics(products);
  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!selected) { setError("Add a product before recording stock."); return; }
    try { changeStock({ productId: selected.id, type, quantity, notes }); setQuantity(1); setNotes(""); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to update stock."); }
  }
  return <div>
    <PageHeading eyebrow="Inventory operations" title="Stock control" description="Record incoming deliveries and outgoing stock with a complete audit trail." />
    <div className="mb-5 grid gap-4 sm:grid-cols-3">
      <div className="panel flex items-center gap-3 p-4"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-soft text-brand"><Boxes size={17} /></span><div><div className="text-[10px] text-muted">Total units</div><div className="mt-0.5 font-bold">{metrics.totalUnits.toLocaleString()}</div></div></div>
      <div className="panel flex items-center gap-3 p-4"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700"><TriangleAlert size={17} /></span><div><div className="text-[10px] text-muted">Low stock</div><div className="mt-0.5 font-bold">{metrics.lowStock.length}</div></div></div>
      <div className="panel flex items-center gap-3 p-4"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-rose-600"><TriangleAlert size={17} /></span><div><div className="text-[10px] text-muted">Out of stock</div><div className="mt-0.5 font-bold">{metrics.outOfStock.length}</div></div></div>
    </div>
    <div className="grid items-start gap-5 xl:grid-cols-[.9fr_1.1fr]">
      <section className="panel p-5 md:p-6">
        <h2 className="text-sm font-bold">Record a stock movement</h2><p className="mt-1 text-[11px] text-muted">Quantities are updated immediately and added to activity history.</p>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => setType("Stock In")} className={cn("flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-xs font-semibold transition", type === "Stock In" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-line text-slate-500 hover:bg-slate-50")}><ArrowDownToLine size={15} /> Stock in</button><button type="button" onClick={() => setType("Stock Out")} className={cn("flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-xs font-semibold transition", type === "Stock Out" ? "border-blue-200 bg-blue-50 text-blue-700" : "border-line text-slate-500 hover:bg-slate-50")}><ArrowUpFromLine size={15} /> Stock out</button></div>
          <label><span className="label">Product</span><select className="select" required value={selected?.id ?? ""} onChange={(event) => setProductId(event.target.value)}>{products.map((product) => <option key={product.id} value={product.id}>{product.name} · {product.quantity} available</option>)}</select></label>
          {selected && <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-3 text-xs"><span className="text-slate-500">Current available stock</span><span className="font-bold">{selected.quantity} units</span></div>}
          <label><span className="label">Quantity</span><input className="input" type="number" min="1" step="1" required value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} /></label>
          <label><span className="label">Notes <span className="font-normal text-muted">(optional)</span></span><textarea className="input min-h-[76px] resize-y" placeholder={type === "Stock In" ? "e.g. Supplier delivery #1042" : "e.g. Order #SO-287"} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
          {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
          <button type="submit" disabled={!products.length} className={cn("w-full", type === "Stock In" ? "btn-primary bg-emerald-600 hover:bg-emerald-700" : "btn-primary")}>{type === "Stock In" ? <ArrowDownToLine size={15} /> : <ArrowUpFromLine size={15} />} Record {type.toLowerCase()}</button>
        </form>
      </section>
      <section className="panel overflow-hidden">
        <div className="border-b border-line px-5 py-4"><h2 className="text-sm font-bold">Reorder attention</h2><p className="mt-1 text-[11px] text-muted">Items below or at minimum quantity</p></div>
        {metrics.lowStock.length + metrics.outOfStock.length ? <div className="divide-y divide-line">{[...metrics.outOfStock, ...metrics.lowStock].map((product) => <div key={product.id} className="flex items-center justify-between gap-4 px-5 py-4"><div className="flex min-w-0 items-center gap-3"><span className={`h-2 w-2 shrink-0 rounded-full ${product.quantity === 0 ? "bg-rose-500" : "bg-amber-400"}`} /><div className="min-w-0"><div className="truncate text-xs font-semibold">{product.name}</div><div className="mt-1 text-[10px] text-muted">{categories.find((c) => c.id === product.categoryId)?.name ?? "Uncategorized"} · {product.sku}</div></div></div><div className="shrink-0 text-right"><div className={`text-xs font-bold ${product.quantity === 0 ? "text-rose-600" : "text-amber-700"}`}>{product.quantity} available</div><div className="mt-1 text-[10px] text-muted">Minimum {product.minimumStock}</div></div><button onClick={() => { setProductId(product.id); setType("Stock In"); }} className="rounded-lg border border-line px-2.5 py-2 text-[10px] font-semibold text-brand hover:bg-brand-soft">Restock</button></div>)}</div> : <div className="p-12 text-center"><span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><Boxes size={18} /></span><p className="mt-3 text-xs font-semibold">All products look healthy</p><p className="mt-1 text-[10px] text-muted">No items need immediate attention.</p></div>}
      </section>
    </div>
  </div>;
}
