"use client";

import { useMemo, useState } from "react";
import { Boxes, Download, Package, Plus, Search, SlidersHorizontal, TriangleAlert } from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { Modal } from "@/components/ui/modal";
import { ProductForm } from "@/components/products/product-form";
import { ProductTable } from "@/components/products/product-table";
import { useInventory } from "@/hooks/use-inventory";
import { getInventoryMetrics } from "@/lib/inventory";
import { formatCurrency } from "@/lib/utils";
import type { Product, ProductInput } from "@/types";

const PAGE_SIZE = 8;

export default function ProductsPage() {
  const { products, categories, ready, addProduct, editProduct, removeProduct } = useInventory();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<Product | undefined>();
  const [deleting, setDeleting] = useState<Product | undefined>();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const metrics = getInventoryMetrics(products);

  const filtered = useMemo(() => products.filter((product) => {
    const text = `${product.name} ${product.sku} ${product.description}`.toLowerCase();
    const matchesStatus = status === "all"
      || (status === "healthy" && product.quantity > product.minimumStock)
      || (status === "low" && product.quantity > 0 && product.quantity <= product.minimumStock)
      || (status === "out" && product.quantity === 0);
    return text.includes(query.trim().toLowerCase())
      && (category === "all" || product.categoryId === category)
      && matchesStatus;
  }), [products, query, category, status]);

  function submit(input: ProductInput) {
    if (editing) editProduct(editing.id, input);
    else addProduct(input);
    setOpen(false);
    setEditing(undefined);
    setPage(1);
  }

  function startEdit(product: Product) {
    setEditing(product);
    setOpen(true);
  }

  function confirmDelete() {
    if (!deleting) return;
    removeProduct(deleting.id);
    setDeleting(undefined);
    setPage(1);
  }

  function exportCsv() {
    const header = ["Product", "SKU", "Category", "Quantity", "Minimum Stock", "Purchase Price", "Selling Price"];
    const rows = filtered.map((product) => [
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
    <PageHeading eyebrow="Catalog" title="Products" description="Manage your catalog, keep an eye on stock levels, and find items quickly." action={<><button onClick={exportCsv} className="btn-secondary"><Download size={15} /> Export</button><button onClick={() => { setEditing(undefined); setOpen(true); }} className="btn-primary"><Plus size={16} /> Add product</button></>} />
    <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Metric icon={<Package size={17} />} label="Total products" value={products.length.toLocaleString()} tone="brand" />
      <Metric icon={<Boxes size={17} />} label="Total units" value={metrics.totalUnits.toLocaleString()} tone="green" />
      <Metric icon={<Download size={17} />} label="Inventory value" value={formatCurrency(metrics.inventoryValue)} tone="blue" />
      <Metric icon={<TriangleAlert size={17} />} label="Needs attention" value={(metrics.lowStock.length + metrics.outOfStock.length).toLocaleString()} tone="amber" />
    </div>
    <div className="panel mb-4 flex flex-wrap items-center gap-3 p-3">
      <div className="relative min-w-[210px] flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} /><input className="input border-0 bg-slate-50 pl-9 focus:bg-white" aria-label="Search products" placeholder="Search by name, SKU or description…" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} /></div>
      <div className="flex items-center gap-2 text-slate-400"><SlidersHorizontal size={15} /><span className="hidden text-[11px] font-semibold sm:inline">Filter</span></div>
      <select aria-label="Filter by category" className="select w-auto min-w-[150px] py-2 text-xs" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}><option value="all">All categories</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
      <select aria-label="Filter by stock status" className="select w-auto min-w-[150px] py-2 text-xs" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="all">All stock statuses</option><option value="healthy">In stock</option><option value="low">Low stock</option><option value="out">Out of stock</option></select>
      {(query || category !== "all" || status !== "all") && <button className="px-2 text-[11px] font-semibold text-brand" onClick={clearFilters}>Clear</button>}
    </div>
    {!ready
      ? <div className="panel p-12 text-center text-muted">Loading products…</div>
      : products.length === 0
        ? <div className="panel p-12 text-center"><Package className="mx-auto mb-3 text-slate-300" size={28} /><h2 className="font-semibold text-ink">Your catalog is empty</h2><p className="mt-1 text-xs text-muted">Add your first product to start managing inventory.</p><button className="btn-primary mt-4" onClick={() => { setEditing(undefined); setOpen(true); }}><Plus size={15} /> Add product</button></div>
        : <ProductTable products={filtered} categories={categories} onEdit={startEdit} onDelete={setDeleting} page={page} pageSize={PAGE_SIZE} onPageChange={setPage} />}
    <Modal open={open} onClose={() => { setOpen(false); setEditing(undefined); }} title={editing ? "Edit product" : "Add a product"}><ProductForm categories={categories} product={editing} onSubmit={submit} onCancel={() => { setOpen(false); setEditing(undefined); }} /></Modal>
    <Modal open={Boolean(deleting)} onClose={() => setDeleting(undefined)} title="Delete product" size="max-w-md">
      <p className="text-sm leading-relaxed text-slate-600">Delete <strong className="text-ink">{deleting?.name}</strong>? This also removes its transaction history and cannot be undone.</p>
      <div className="mt-6 flex justify-end gap-2"><button className="btn-secondary" onClick={() => setDeleting(undefined)}>Cancel</button><button className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700" onClick={confirmDelete}>Delete product</button></div>
    </Modal>
  </div>;
}

function Metric({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: "brand" | "green" | "blue" | "amber" }) {
  const tones = {
    brand: "bg-brand-soft text-brand",
    green: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
  };
  return <div className="panel flex min-w-0 items-center gap-3 p-4"><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}>{icon}</span><div className="min-w-0"><div className="text-[10px] text-muted">{label}</div><div className="mt-1 truncate text-base font-bold text-ink">{value}</div></div></div>;
}
