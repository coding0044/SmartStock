"use client";

import { useState, type FormEvent } from "react";
import type { Category, Product, ProductInput } from "@/types";

export function ProductForm({ categories, product, onSubmit, onCancel }: { categories: Category[]; product?: Product; onSubmit: (input: ProductInput) => void; onCancel: () => void }) {
  const [error, setError] = useState("");
  const [form, setForm] = useState<ProductInput>({
    name: product?.name ?? "",
    sku: product?.sku ?? "",
    description: product?.description ?? "",
    categoryId: product?.categoryId ?? categories[0]?.id ?? "",
    purchasePrice: product?.purchasePrice ?? 0,
    sellingPrice: product?.sellingPrice ?? 0,
    quantity: product?.quantity ?? 0,
    minimumStock: product?.minimumStock ?? 5,
  });
  const update = (key: keyof ProductInput, value: string | number) => setForm((current) => ({ ...current, [key]: value }));
  function submit(event: FormEvent) {
    event.preventDefault();
    try { onSubmit(form); } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to save product."); }
  }
  return <form onSubmit={submit} className="space-y-4">
    <div className="grid gap-4 sm:grid-cols-2">
      <label><span className="label">Product name *</span><input autoFocus className="input" placeholder="e.g. Wireless Mouse" value={form.name} onChange={(event) => update("name", event.target.value)} /></label>
      <label><span className="label">SKU *</span><input className="input uppercase" placeholder="e.g. ELE-MOU-001" value={form.sku} onChange={(event) => update("sku", event.target.value)} /></label>
      <label><span className="label">Category *</span><select className="select" value={form.categoryId} onChange={(event) => update("categoryId", event.target.value)}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
      <label><span className="label">Minimum stock level</span><input className="input" type="number" min="0" step="1" value={form.minimumStock} onChange={(event) => update("minimumStock", Number(event.target.value))} /></label>
      <label><span className="label">Purchase price ($)</span><input className="input" type="number" min="0" step="0.01" value={form.purchasePrice} onChange={(event) => update("purchasePrice", Number(event.target.value))} /></label>
      <label><span className="label">Selling price ($)</span><input className="input" type="number" min="0" step="0.01" value={form.sellingPrice} onChange={(event) => update("sellingPrice", Number(event.target.value))} /></label>
      <label><span className="label">Available quantity</span><input className="input" type="number" min="0" step="1" value={form.quantity} onChange={(event) => update("quantity", Number(event.target.value))} /></label>
      <label className="sm:col-span-2"><span className="label">Description</span><textarea className="input min-h-[76px] resize-y" placeholder="A short product description" value={form.description} onChange={(event) => update("description", event.target.value)} /></label>
    </div>
    {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>}
    <div className="flex justify-end gap-2 border-t border-line pt-4"><button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button><button type="submit" className="btn-primary">{product ? "Save changes" : "Add product"}</button></div>
  </form>;
}
