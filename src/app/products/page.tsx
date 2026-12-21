"use client";

import { useMemo, useState } from "react";
import { Download, Plus, Search, SlidersHorizontal } from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { Modal } from "@/components/ui/modal";
import { ProductForm } from "@/components/products/product-form";
import { ProductTable } from "@/components/products/product-table";
import { useInventory } from "@/hooks/use-inventory";
import type { Product, ProductInput } from "@/types";

export default function ProductsPage() {
  const { products, categories, ready, addProduct, editProduct, removeProduct } = useInventory();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<Product | undefined>();
  const [open, setOpen] = useState(false);
  const filtered = useMemo(() => products.filter((product) => {
    const text = `${product.name} ${product.sku} ${product.description}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (category === "all" || product.categoryId === category) && (status === "all" || (status === "low" && product.quantity > 0 && product.quantity <= product.minimumStock) || (status === "out" && product.quantity === 0));
  }), [products, query, category, status]);
  function submit(input: ProductInput) {
    if (editing) editProduct(editing.id, input); else addProduct(input);
    setOpen(false); setEditing(undefined);
  }
  function startEdit(product: Product) { setEditing(product); setOpen(true); }
  function remove(product: Product) { if (window.confirm(`Delete "${product.name}"? This also removes its transaction history.`)) removeProduct(product.id); }
  function exportCsv() {
    const header = ["Product", "SKU", "Category", "Quantity", "Minimum Stock", "Purchase Price", "Selling Price"];
    const rows = filtered.map((p) => [p.name, p.sku, categories.find((c) => c.id === p.categoryId)?.name ?? "", p.quantity, p.minimumStock, p.purchasePrice, p.sellingPrice]);
    const csv = [header, ...rows].map((row) => row.map((field) => `"${String(field).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); link.download = "smartstock-products.csv"; link.click(); URL.revokeObjectURL(link.href);
  }
  return <div>
    <PageHeading eyebrow="Catalog" title="Products" description="Manage your catalog, keep an eye on stock levels, and find items quickly." action={<><button onClick={exportCsv} className="btn-secondary"><Download size={15} /> Export</button><button onClick={() => { setEditing(undefined); setOpen(true); }} className="btn-primary"><Plus size={16} /> Add product</button></>} />
    <div className="panel mb-4 flex flex-wrap items-center gap-3 p-3">
      <div className="relative min-w-[210px] flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} /><input className="input border-0 bg-slate-50 pl-9 focus:bg-white" aria-label="Search products" placeholder="Search by name, SKU or description…" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
      <div className="flex items-center gap-2 text-slate-400"><SlidersHorizontal size={15} /><span className="hidden text-[11px] font-semibold sm:inline">Filter</span></div>
      <select aria-label="Filter by category" className="select w-auto min-w-[150px] py-2 text-xs" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
      <select aria-label="Filter by stock status" className="select w-auto min-w-[130px] py-2 text-xs" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All stock</option><option value="low">Low stock</option><option value="out">Out of stock</option></select>
      {(query || category !== "all" || status !== "all") && <button className="px-2 text-[11px] font-semibold text-brand" onClick={() => { setQuery(""); setCategory("all"); setStatus("all"); }}>Clear</button>}
    </div>
    {ready ? <ProductTable products={filtered} categories={categories} onEdit={startEdit} onDelete={remove} /> : <div className="panel p-12 text-center text-muted">Loading products…</div>}
    <Modal open={open} onClose={() => { setOpen(false); setEditing(undefined); }} title={editing ? "Edit product" : "Add a product"}><ProductForm categories={categories} product={editing} onSubmit={submit} onCancel={() => { setOpen(false); setEditing(undefined); }} /></Modal>
  </div>;
}
