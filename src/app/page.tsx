"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Boxes, CircleDollarSign, Package, TriangleAlert, XCircle } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeading } from "@/components/ui/page-heading";
import { useInventory } from "@/hooks/use-inventory";
import { getInventoryMetrics } from "@/lib/inventory";
import { formatCurrency, formatDateTime } from "@/lib/utils";

const colors = ["#4675f5", "#10a881", "#e7a23b", "#9d70e8", "#e36c86"];

export default function DashboardPage() {
  const { products, categories, transactions, ready } = useInventory();
  const metrics = useMemo(() => getInventoryMetrics(products), [products]);
  const categoryData = useMemo(() => {
    const totals = new Map(categories.map((category) => [category.id, { units: 0, value: 0 }]));
    products.forEach((product) => {
      const total = totals.get(product.categoryId);
      if (total) {
        total.units += product.quantity;
        total.value += product.quantity * product.purchasePrice;
      }
    });
    return categories.map((category) => ({ name: category.name, ...(totals.get(category.id) ?? { units: 0, value: 0 }) }));
  }, [categories, products]);
  const stockData = useMemo(() => [
    { name: "Healthy", value: products.filter((product) => product.quantity > product.minimumStock).length, color: "#15a982" },
    { name: "Low stock", value: metrics.lowStock.length, color: "#e8a23b" },
    { name: "Out of stock", value: metrics.outOfStock.length, color: "#e36c86" },
  ].filter((item) => item.value > 0), [metrics, products]);

  return <div>
    <PageHeading eyebrow="YOUR INVENTORY SNAPSHOT" title="Good morning, welcome back" description="Here’s what’s happening with your inventory today." action={<Link href="/products" className="btn-primary"><Package size={16} /> View products</Link>} />
    {!ready ? <div className="panel animate-pulse p-8 text-sm text-muted">Loading your inventory…</div> : <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard title="Total products" value={metrics.productCount.toLocaleString()} helper="Unique items in catalog" icon={<Package size={18} />} tint="bg-indigo-50 text-indigo-600" trend="Catalog" />
        <MetricCard title="Active products" value={metrics.activeProducts.toLocaleString()} helper="With available stock" icon={<Boxes size={18} />} tint="bg-cyan-50 text-cyan-700" trend="Active" />
        <MetricCard title="Inventory value" value={formatCurrency(metrics.inventoryValue)} helper="At purchase cost" icon={<CircleDollarSign size={18} />} tint="bg-emerald-50 text-emerald-700" trend="Valuation" />
        <MetricCard title="Low-stock products" value={metrics.lowStock.length.toString()} helper="At or below minimum" icon={<TriangleAlert size={18} />} tint="bg-amber-50 text-amber-700" trend="Reorder" />
        <MetricCard title="Out of stock" value={metrics.outOfStock.length.toString()} helper="Currently unavailable" icon={<XCircle size={18} />} tint="bg-rose-50 text-rose-700" trend="Restock" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <section className="panel p-5 md:p-6">
          <div className="mb-5 flex items-start justify-between"><div><h2 className="text-sm font-bold">Stock by category</h2><p className="mt-1 text-[11px] text-muted">Available quantity for each category</p></div><Link href="/reports" className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline">View report <ArrowRight size={13} /></Link></div>
          <div className="h-[260px] w-full">
            {categoryData.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={categoryData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf0f5" /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#8290a4" }} /><YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#8290a4" }} /><Tooltip cursor={{ fill: "#f6f8fc" }} contentStyle={{ borderRadius: 10, borderColor: "#e8edf4", fontSize: 12 }} /><Bar dataKey="units" name="Units in stock" radius={[5, 5, 0, 0]} barSize={32}>{categoryData.map((item, index) => <Cell key={item.name} fill={colors[index % colors.length]} />)}</Bar></BarChart></ResponsiveContainer> : <EmptyChart />}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 sm:grid-cols-4">{categoryData.slice(0, 4).map((item, index) => <div key={item.name} className="flex items-center gap-2"><i className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} /><div className="min-w-0"><div className="truncate text-[10px] text-muted">{item.name}</div><div className="mt-0.5 text-xs font-bold">{item.units} <span className="font-normal text-muted">units</span></div></div></div>)}</div>
        </section>

        <section className="panel p-5 md:p-6">
          <div className="mb-2"><h2 className="text-sm font-bold">Stock health</h2><p className="mt-1 text-[11px] text-muted">Product availability overview</p></div>
          <div className="relative h-[225px]">
            {stockData.length ? <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={stockData} dataKey="value" nameKey="name" innerRadius={66} outerRadius={88} paddingAngle={4} stroke="none">{stockData.map((item) => <Cell key={item.name} fill={item.color} />)}</Pie><Tooltip contentStyle={{ borderRadius: 10, borderColor: "#e8edf4", fontSize: 12 }} /></PieChart></ResponsiveContainer> : <EmptyChart />}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-bold tracking-tight">{products.length}</span><span className="text-[10px] text-muted">products</span></div>
          </div>
          <div className="space-y-3 border-t border-line pt-4">{[{ label: "Healthy stock", value: stockData.find((item) => item.name === "Healthy")?.value ?? 0, color: "bg-emerald-500" }, { label: "Low stock", value: metrics.lowStock.length, color: "bg-amber-400" }, { label: "Out of stock", value: metrics.outOfStock.length, color: "bg-rose-400" }].map((item) => <div key={item.label} className="flex items-center justify-between text-xs"><span className="flex items-center gap-2 text-slate-600"><i className={`h-2 w-2 rounded-full ${item.color}`} />{item.label}</span><span className="font-bold">{item.value}</span></div>)}</div>
        </section>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.25fr_1fr]">
        <section className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4"><div><h2 className="text-sm font-bold">Low-stock alerts</h2><p className="mt-1 text-[11px] text-muted">Products at or below their reorder point</p></div><Link href="/stock" className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline">Manage stock <ArrowRight size={13} /></Link></div>
          {metrics.lowStock.length + metrics.outOfStock.length ? <div className="divide-y divide-line">{[...metrics.outOfStock, ...metrics.lowStock].slice(0, 5).map((product) => <Link href={`/products/${product.id}`} key={product.id} className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50"><div className="flex min-w-0 items-center gap-3"><span className={`flex h-8 w-8 items-center justify-center rounded-lg ${product.quantity === 0 ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-700"}`}>{product.quantity === 0 ? <XCircle size={15} /> : <TriangleAlert size={15} />}</span><span className="min-w-0"><span className="block truncate text-xs font-semibold">{product.name}</span><span className="mt-0.5 block text-[10px] text-muted">SKU {product.sku}</span></span></div><span className="shrink-0 text-right"><span className={`block text-xs font-bold ${product.quantity === 0 ? "text-rose-600" : "text-amber-700"}`}>{product.quantity} left</span><span className="mt-0.5 block text-[10px] text-muted">Min. {product.minimumStock}</span></span></Link>)}</div> : <div className="p-8 text-center text-xs text-muted">Everything is stocked above its minimum level.</div>}
        </section>
        <section className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4"><div><h2 className="text-sm font-bold">Recent activity</h2><p className="mt-1 text-[11px] text-muted">Latest stock adjustments</p></div><Link href="/history" className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline">See history <ArrowRight size={13} /></Link></div>
          {transactions.length ? <div className="divide-y divide-line">{transactions.slice(0, 5).map((transaction) => <div key={transaction.id} className="flex items-center justify-between gap-3 px-5 py-3.5"><div className="flex min-w-0 items-center gap-3"><span className={`flex h-8 w-8 items-center justify-center rounded-lg ${transaction.type === "Stock In" ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700"}`}>{transaction.type === "Stock In" ? <ArrowDownRight size={15} /> : <ArrowUpRight size={15} />}</span><span className="min-w-0"><span className="block truncate text-xs font-semibold">{transaction.productName}</span><span className="mt-0.5 block text-[10px] text-muted">{formatDateTime(transaction.createdAt)}</span></span></div><span className={`shrink-0 text-xs font-bold ${transaction.type === "Stock In" ? "text-emerald-700" : "text-slate-600"}`}>{transaction.type === "Stock In" ? "+" : "−"}{transaction.quantity}</span></div>)}</div> : <div className="p-8 text-center text-xs text-muted">Stock changes will appear here.</div>}
        </section>
      </div>
    </>}
  </div>;
}

function MetricCard({ title, value, helper, icon, tint, trend }: { title: string; value: string; helper: string; icon: React.ReactNode; tint: string; trend: string }) {
  return <section className="panel p-5"><div className="flex items-start justify-between"><span className="text-xs font-medium text-muted">{title}</span><span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tint}`}>{icon}</span></div><div className="mt-3 text-[26px] font-bold tracking-[-.04em]">{value}</div><div className="mt-2 flex items-center justify-between gap-2"><span className="truncate text-[10px] text-muted">{helper}</span><span className="rounded-full bg-slate-50 px-2 py-1 text-[9px] font-semibold text-slate-500">{trend}</span></div></section>;
}
function EmptyChart() { return <div className="flex h-full items-center justify-center text-xs text-muted">Add inventory to see analytics</div>; }
