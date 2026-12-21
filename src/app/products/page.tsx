"use client";

import { useCallback, useMemo, useState } from "react";
import { ArrowDownUp, Boxes, CircleDollarSign, Download, LayoutGrid, Package, Plus, Search, SlidersHorizontal, TableProperties, TriangleAlert, XCircle } from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { Modal } from "@/components/ui/modal";
import { ProductForm } from "@/components/products/product-form";
import { ProductTable } from "@/components/products/product-table";
import { useInventory } from "@/hooks/use-inventory";
import { getInventoryMetrics } from "@/lib/inventory";
import { formatCurrency } from "@/lib/utils";
import type { Product, ProductInput } from "@/types";

type SortKey = "name" | "price" | "date" | "stock";
type ViewMode = "table" | "grid";

const SORT_LABELS: Record<SortKey, string> = {
  name: "Name",
  price: "Price",
  date: "Date added",
  stock: "Stock quantity",
};

function isSortKey(value: string): value is SortKey {
  return value === "name" || value === "price" || value === "date" || value === "stock";
}

export default function ProductsPage() {
  const { products, categories, ready, addProduct, editProduct, removeProduct } = useInventory();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [ascending, setAscending] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [editing, setEditing] = useState<Product | undefined>();
  const [deleting, setDeleting] = useState<Product | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const metrics = useMemo(() => getInventoryMetrics(products), [products]);

  const categoryStats = useMemo(() => {
    const counts = new Map(categories.map((item) => [item.id, 0]));
    products.forEach((product) => counts.set(product.categoryId, (counts.get(product.categoryId) ?? 0) + 1));
    return categories.map((item) => ({ ...item, count: counts.get(item.id) ?? 0 }));
  }, [categories, products]);

  const filtered = useMemo(() => {
    const searchText = query.trim().toLocaleLowerCase();
    return products.filter((product) => {
      const matchesText = !searchText || `${product.name} ${product.sku} ${product.description}`.toLocaleLowerCase().includes(searchText);
      const matchesCategory = category === "all" || product.categoryId === category;
      const matchesStatus = status === "all"
        || (status === "active" && product.quantity > 0)
        || (status === "low" && product.quantity > 0 && product.quantity <= product.minimumStock)
        || (status === "out" && product.quantity === 0);
      return matchesText && matchesCategory && matchesStatus;
    });
  }, [products, query, category, status]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    let order = 0;
    if (sortKey === "name") order = a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    else if (sortKey === "price") order = a.sellingPrice - b.sellingPrice;
    else if (sortKey === "date") order = Date.parse(a.createdAt) - Date.parse(b.createdAt);
    else order = a.quantity - b.quantity;
    return order * (ascending ? 1 : -1);
  }), [filtered, sortKey, ascending]);

  function submit(input: ProductInput) {
    if (editing) editProduct(editing.id, input);
    else addProduct(input);
    setFormOpen(false);
    setEditing(undefined);
  }

  const startEdit = useCallback((product: Product) => {
    setEditing(product);
    setFormOpen(true);
  }, []);

  function confirmDelete() {
    if (!deleting) return;
    removeProduct(deleting.id);
    setDeleting(undefined);
    setPage(1);
  }

  function exportCsv() {
    const header = ["Product", "SKU", "Category", "Quantity", "Minimum Stock", "Purchase Price", "Selling Price"];
    const rows = sorted.map((product) => [
      product.name,
      product.sku,
      categories.find((item) => item.id === product.categoryId)?.name ?? "",
      product.quantity,
      product.minimumStock,
      product.purchasePrice,
      product.sellingPrice,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((field) => `"${String(field).replaceAll('"', '""')}"`).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "smartstock-products.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function clearFilters() {
    setQuery("");
    setCategory("all");
    setStatus("all");
    setPage(1);
  }

  return <div>
    <PageHeading eyebrow="Catalog" title="Products" description="Manage your catalog, keep an eye on stock levels, and find items quickly." action={<><button onClick={exportCsv} className="btn-secondary"><Download size={15} /> Export</button><button onClick={() => { setEditing(undefined); setFormOpen(true); }} className="btn-primary"><Plus size={16} /> Add product</button></>} />
    {!ready ? <div className="panel animate-pulse p-8 text-sm text-muted">Loading products…</div> : <>
      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard icon={<Package size={17} />} label="Total products" value={metrics.productCount.toLocaleString()} tint="bg-brand-soft text-brand" />
        <MetricCard icon={<Boxes size={17} />} label="Active products" value={metrics.activeProducts.toLocaleString()} tint="bg-emerald-50 text-emerald-700" />
        <MetricCard icon={<TriangleAlert size={17} />} label="Low stock" value={metrics.lowStock.length.toLocaleString()} tint="bg-amber-50 text-amber-700" />
        <MetricCard icon={<XCircle size={17} />} label="Out of stock" value={metrics.outOfStock.length.toLocaleString()} tint="bg-rose-50 text-rose-700" />
        <MetricCard icon={<CircleDollarSign size={17} />} label="Inventory value" value={formatCurrency(metrics.inventoryValue)} tint="bg-blue-50 text-blue-700" />
      </div>
      <section className="panel mb-4 p-4">
        <div className="mb-3 flex items-center justify-between gap-3"><div><h2 className="text-xs font-bold text-ink">Category overview</h2><p className="mt-1 text-[10px] text-muted">Product count by category</p></div><span className="text-[10px] text-muted">{categories.length} categories</span></div>
        {categoryStats.length ? <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{categoryStats.map((item) => <div key={item.id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2.5"><span className="flex min-w-0 items-center gap-2"><i className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} /><span className="truncate text-[11px] font-medium text-slate-600">{item.name}</span></span><strong className="text-xs text-ink">{item.count}</strong></div>)}</div> : <p className="text-xs text-muted">Create a category to group products.</p>}
      </section>
      <div className="panel mb-4 flex flex-wrap items-center gap-3 p-3">
        <div className="relative min-w-[210px] flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} /><input className="input border-0 bg-slate-50 pl-9 focus:bg-white" aria-label="Search products" placeholder="Search by name, SKU or description…" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} /></div>
        <div className="flex items-center gap-2 text-slate-400"><SlidersHorizontal size={15} /><span className="hidden text-[11px] font-semibold sm:inline">Filter</span></div>
        <select aria-label="Filter by category" className="select w-auto min-w-[145px] py-2 text-xs" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}><option value="all">All categories</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
        <select aria-label="Filter by stock status" className="select w-auto min-w-[145px] py-2 text-xs" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="all">All stock statuses</option><option value="active">In stock</option><option value="low">Low stock</option><option value="out">Out of stock</option></select>
        <label className="flex items-center gap-2 text-[11px] text-muted"><span>Sort</span><select aria-label="Sort products" className="select w-auto min-w-[125px] py-2 text-xs" value={sortKey} onChange={(event) => { const value = event.target.value; if (isSortKey(value)) { setSortKey(value); setPage(1); } }}>{Object.entries(SORT_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
        <button type="button" aria-label={ascending ? "Sort ascending" : "Sort descending"} onClick={() => setAscending((value) => !value)} className="rounded-lg border border-line p-2.5 text-slate-500 hover:bg-slate-50"><ArrowDownUp size={15} /></button>
        <div className="flex rounded-lg border border-line p-0.5" aria-label="Catalog view">
          <button type="button" aria-label="Table view" aria-pressed={viewMode === "table"} onClick={() => setViewMode("table")} className={`rounded-md p-2 ${viewMode === "table" ? "bg-brand-soft text-brand" : "text-slate-500 hover:bg-slate-50"}`}><TableProperties size={15} /></button>
          <button type="button" aria-label="Grid view" aria-pressed={viewMode === "grid"} onClick={() => setViewMode("grid")} className={`rounded-md p-2 ${viewMode === "grid" ? "bg-brand-soft text-brand" : "text-slate-500 hover:bg-slate-50"}`}><LayoutGrid size={15} /></button>
        </div>
        {(query || category !== "all" || status !== "all") && <button className="px-2 text-[11px] font-semibold text-brand" onClick={clearFilters}>Clear</button>}
      </div>
      {products.length === 0
        ? <div className="panel p-12 text-center"><Package className="mx-auto mb-3 text-slate-300" size={28} /><h2 className="font-semibold text-ink">Your catalog is empty</h2><p className="mt-1 text-xs text-muted">Add your first product to start managing inventory.</p><button className="btn-primary mt-4" onClick={() => { setEditing(undefined); setFormOpen(true); }}><Plus size={15} /> Add product</button></div>
        : <ProductTable products={sorted} categories={categories} onEdit={startEdit} onDelete={setDeleting} page={page} pageSize={pageSize} onPageChange={setPage} viewMode={viewMode} />}
      {products.length > 0 && <div className="mt-3 flex justify-end"><label className="flex items-center gap-2 text-[11px] text-muted">Rows per page<select aria-label="Rows per page" className="select w-auto py-1.5 text-xs" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}><option value={8}>8</option><option value={16}>16</option><option value={32}>32</option></select></label></div>}
    </>}
    <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditing(undefined); }} title={editing ? "Edit product" : "Add a product"}><ProductForm categories={categories} product={editing} onSubmit={submit} onCancel={() => { setFormOpen(false); setEditing(undefined); }} /></Modal>
    <Modal open={Boolean(deleting)} onClose={() => setDeleting(undefined)} title="Delete product" size="max-w-md">
      <p className="text-sm leading-relaxed text-slate-600">Delete <strong className="text-ink">{deleting?.name}</strong>? This also removes its transaction history and cannot be undone.</p>
      <div className="mt-6 flex justify-end gap-2"><button className="btn-secondary" onClick={() => setDeleting(undefined)}>Cancel</button><button className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700" onClick={confirmDelete}>Delete product</button></div>
    </Modal>
  </div>;
}

function MetricCard({ icon, label, value, tint }: { icon: React.ReactNode; label: string; value: string; tint: string }) {
  return <div className="panel flex min-w-0 items-center gap-3 p-4"><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tint}`}>{icon}</span><div className="min-w-0"><div className="text-[10px] text-muted">{label}</div><div className="mt-1 truncate text-base font-bold text-ink">{value}</div></div></div>;
}
