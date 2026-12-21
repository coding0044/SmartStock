"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import type { Category, Product, ProductInput } from "@/types";

const initialForm = (categories: Category[], product?: Product): ProductInput => ({
  name: product?.name ?? "",
  sku: product?.sku ?? "",
  description: product?.description ?? "",
  imageUrl: product?.imageUrl ?? "",
  categoryId: product?.categoryId ?? categories[0]?.id ?? "",
  purchasePrice: product?.purchasePrice ?? 0,
  sellingPrice: product?.sellingPrice ?? 0,
  quantity: product?.quantity ?? 0,
  minimumStock: product?.minimumStock ?? 5,
});

export function ProductForm({ categories, product, onSubmit, onCancel }: { categories: Category[]; product?: Product; onSubmit: (input: ProductInput) => void; onCancel: () => void }) {
  const [error, setError] = useState("");
  const [form, setForm] = useState<ProductInput>(() => initialForm(categories, product));

  function update(key: keyof ProductInput, value: string | number) {
    setError("");
    setForm((current) => ({ ...current, [key]: value }));
  }

  function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
      setError("Choose a PNG, JPEG, WebP, or GIF image.");
      return;
    }
    if (file.size > 1024 * 1024) {
      setError("Image files must be 1 MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") update("imageUrl", reader.result);
      else setError("Unable to read this image file.");
    };
    reader.onerror = () => setError("Unable to read this image file.");
    reader.readAsDataURL(file);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      onSubmit(form);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to save product.");
    }
  }

  return <form onSubmit={submit} className="space-y-4">
    <div className="grid gap-4 sm:grid-cols-2">
      <label><span className="label">Product name *</span><input autoFocus required maxLength={100} className="input" placeholder="e.g. Wireless Mouse" value={form.name} onChange={(event) => update("name", event.target.value)} /></label>
      <label><span className="label">SKU *</span><input required maxLength={40} className="input uppercase" placeholder="e.g. ELE-MOU-001" value={form.sku} onChange={(event) => update("sku", event.target.value)} /></label>
      <label><span className="label">Category *</span><select required className="select" value={form.categoryId} onChange={(event) => update("categoryId", event.target.value)}><option value="" disabled>Select a category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
      <label><span className="label">Minimum stock level</span><input required className="input" type="number" min="0" step="1" value={Number.isNaN(form.minimumStock) ? "" : form.minimumStock} onChange={(event) => update("minimumStock", event.target.value === "" ? Number.NaN : Number(event.target.value))} /></label>
      <label><span className="label">Purchase price ($)</span><input required className="input" type="number" min="0" step="0.01" value={Number.isNaN(form.purchasePrice) ? "" : form.purchasePrice} onChange={(event) => update("purchasePrice", event.target.value === "" ? Number.NaN : Number(event.target.value))} /></label>
      <label><span className="label">Selling price ($)</span><input required className="input" type="number" min="0" step="0.01" value={Number.isNaN(form.sellingPrice) ? "" : form.sellingPrice} onChange={(event) => update("sellingPrice", event.target.value === "" ? Number.NaN : Number(event.target.value))} /></label>
      <label><span className="label">Available quantity</span><input required className="input" type="number" min="0" step="1" value={Number.isNaN(form.quantity) ? "" : form.quantity} onChange={(event) => update("quantity", event.target.value === "" ? Number.NaN : Number(event.target.value))} /></label>
      <div className="sm:col-span-2">
        <label><span className="label">Image URL</span><input className="input" type="text" inputMode="url" placeholder="https://example.com/product-image.jpg" value={form.imageUrl?.startsWith("data:image/") ? "" : form.imageUrl ?? ""} onChange={(event) => update("imageUrl", event.target.value)} /></label>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <label className="cursor-pointer text-xs font-semibold text-brand hover:underline">Upload image<input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={uploadImage} /></label>
          <span className="text-[10px] text-muted">PNG, JPEG, WebP, GIF · up to 1 MB</span>
        </div>
        {form.imageUrl && <div className="mt-3 flex items-center gap-3 rounded-lg border border-line bg-slate-50 p-2.5">
          <Image unoptimized width={56} height={56} src={form.imageUrl} alt="Product preview" className="h-14 w-14 rounded-md object-cover" onError={() => setError("This image could not be loaded. Check the URL or choose another image.")} />
          <div className="min-w-0 flex-1"><p className="text-xs font-semibold">Image preview</p><p className="mt-1 truncate text-[10px] text-muted">{form.imageUrl.startsWith("data:image/") ? "Uploaded image" : form.imageUrl}</p></div>
          <button type="button" className="text-xs font-semibold text-rose-600 hover:underline" onClick={() => update("imageUrl", "")}>Remove</button>
        </div>}
      </div>
      <label className="sm:col-span-2"><span className="label">Description</span><textarea className="input min-h-[76px] resize-y" placeholder="A short product description" value={form.description} onChange={(event) => update("description", event.target.value)} /></label>
    </div>
    {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>}
    <div className="flex justify-end gap-2 border-t border-line pt-4"><button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button><button type="submit" className="btn-primary">{product ? "Save changes" : "Add product"}</button></div>
  </form>;
}
