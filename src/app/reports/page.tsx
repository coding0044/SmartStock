"use client";

import { Download, FileSpreadsheet, TriangleAlert } from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { useInventory } from "@/hooks/use-inventory";
import { exportProductsCsv, getInventoryMetrics } from "@/lib/inventory";
import { formatCurrency } from "@/lib/utils";

export default function ReportsPage() {
  const { products, categories } = useInventory();
  const metrics = getInventoryMetrics(products);
  const summary = categories.map((category) => {
    const items = products.filter((product) => product.categoryId === category.id);
    return { ...category, products: items.length, units: items.reduce((sum, product) => sum + product.quantity, 0), value: items.reduce((sum, product) => sum + product.purchasePrice * product.quantity, 0) };
  });
  function download() {
    const url = URL.createObjectURL(new Blob([exportProductsCsv(products, categories)], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = `smartstock-inventory-${new Date().toISOString().slice(0, 10)}.csv`; anchor.click(); URL.revokeObjectURL(url);
  }
  return <div>
    <PageHeading eyebrow="Insights & exports" title="Inventory reports" description="A snapshot of stock value, category performance and items that need attention." action={<button onClick={download} className="btn-primary"><Download size={15} /> Export CSV</button>} />
    <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[["Products", metrics.productCount.toLocaleString()], ["Units in stock", metrics.totalUnits.toLocaleString()], ["Stock valuation", formatCurrency(metrics.inventoryValue)], ["Need attention", `${metrics.lowStock.length + metrics.outOfStock.length} items`]].map(([label, value]) => <div className="panel p-5" key={label}><div className="text-[11px] text-muted">{label}</div><div className="mt-2 text-2xl font-bold tracking-tight">{value}</div><div className="mt-2 h-1 w-10 rounded-full bg-brand/70" /></div>)}
    </div>
    <div className="grid gap-5 xl:grid-cols-[1.2fr_.8fr]">
      <section className="panel overflow-hidden"><div className="border-b border-line px-5 py-4"><h2 className="text-sm font-bold">Category-wise inventory</h2><p className="mt-1 text-[11px] text-muted">Stock value is calculated using purchase prices.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[500px] text-left text-xs"><thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-muted"><tr><th className="px-5 py-3">Category</th><th className="px-4 py-3">Products</th><th className="px-4 py-3">Stock units</th><th className="px-4 py-3">Inventory value</th></tr></thead><tbody className="divide-y divide-line">{summary.map((item) => <tr key={item.id}><td className="px-5 py-4"><span className="flex items-center gap-2 font-semibold"><i className="h-2 w-2 rounded-full" style={{ background: item.color }} />{item.name}</span></td><td className="px-4 py-4">{item.products}</td><td className="px-4 py-4">{item.units.toLocaleString()}</td><td className="px-4 py-4 font-semibold">{formatCurrency(item.value)}</td></tr>)}<tr className="bg-slate-50/70 font-bold"><td className="px-5 py-4">Total</td><td className="px-4 py-4">{metrics.productCount}</td><td className="px-4 py-4">{metrics.totalUnits.toLocaleString()}</td><td className="px-4 py-4">{formatCurrency(metrics.inventoryValue)}</td></tr></tbody></table></div></section>
      <section className="panel overflow-hidden"><div className="flex items-center gap-3 border-b border-line px-5 py-4"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700"><TriangleAlert size={17} /></span><div><h2 className="text-sm font-bold">Low-stock report</h2><p className="mt-1 text-[11px] text-muted">Replenishment suggested</p></div></div>{metrics.lowStock.length + metrics.outOfStock.length ? <div className="divide-y divide-line">{[...metrics.outOfStock, ...metrics.lowStock].map((product) => <div key={product.id} className="flex items-center justify-between gap-3 px-5 py-3.5"><div className="min-w-0"><div className="truncate text-xs font-semibold">{product.name}</div><div className="mt-1 text-[10px] text-muted">{product.sku}</div></div><div className="shrink-0 text-right"><div className={`text-xs font-bold ${product.quantity ? "text-amber-700" : "text-rose-600"}`}>{product.quantity} on hand</div><div className="mt-1 text-[10px] text-muted">Minimum {product.minimumStock}</div></div></div>)}</div> : <div className="p-10 text-center text-xs text-muted">No products currently need restocking.</div>}</section>
    </div>
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand/15 bg-brand-soft/60 p-4"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-brand"><FileSpreadsheet size={17} /></span><div><div className="text-xs font-bold">Download your inventory data</div><div className="mt-1 text-[10px] text-muted">CSV opens in Excel, Google Sheets, or any spreadsheet app.</div></div></div><button onClick={download} className="btn-secondary bg-white"><Download size={14} /> Download CSV</button></div>
  </div>;
}
