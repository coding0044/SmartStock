"use client";

import Link from "next/link";
import Image from "next/image";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { memo } from "react";
import type { Category, Product } from "@/types";
import { formatCurrency } from "@/lib/utils";

type ViewMode = "table" | "grid";

export const ProductTable = memo(function ProductTable({ products, categories, onEdit, onDelete, page, pageSize, onPageChange, viewMode }: {
  products: Product[];
  categories: Category[];
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  viewMode: ViewMode;
}) {
  const categoriesById = new Map(categories.map((category) => [category.id, category]));
  const visibleProducts = products.slice((page - 1) * pageSize, page * pageSize);
  const pageCount = Math.max(1, Math.ceil(products.length / pageSize));

  return <section className="panel overflow-hidden">
    {viewMode === "table"
      ? <div className="overflow-x-auto">
        <table className="w-full min-w-[790px] text-left text-xs">
          <thead className="border-b border-line bg-slate-50/80 text-[10px] uppercase tracking-[.08em] text-slate-500"><tr><th className="px-5 py-3.5">Product</th><th className="px-4 py-3.5">Category</th><th className="px-4 py-3.5">SKU</th><th className="px-4 py-3.5">Stock status</th><th className="px-4 py-3.5">In stock</th><th className="px-4 py-3.5">Price</th><th className="px-4 py-3.5 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-line">
            {visibleProducts.map((product) => <tr key={product.id} className="group transition hover:bg-slate-50/70">
              <td className="px-5 py-3.5"><ProductLink product={product} /></td>
              <td className="px-4 py-3.5"><span className="inline-flex items-center gap-1.5 text-slate-600"><i className="h-2 w-2 rounded-full" style={{ backgroundColor: categoriesById.get(product.categoryId)?.color ?? "#94a3b8" }} />{categoriesById.get(product.categoryId)?.name ?? "Uncategorized"}</span></td>
              <td className="px-4 py-3.5 font-mono text-[11px] text-slate-500">{product.sku}</td>
              <td className="px-4 py-3.5"><StatusBadge product={product} /></td>
              <td className="px-4 py-3.5 font-semibold">{product.quantity} <span className="font-normal text-muted">units</span></td>
              <td className="px-4 py-3.5 font-medium text-slate-600">{formatCurrency(product.sellingPrice)}</td>
              <td className="px-4 py-3.5"><ProductActions product={product} onEdit={onEdit} onDelete={onDelete} /></td>
            </tr>)}
            {!visibleProducts.length && <tr><td colSpan={7}><EmptyProducts /></td></tr>}
          </tbody>
        </table>
      </div>
      : <div className="grid gap-3 p-3 sm:grid-cols-2 xl:grid-cols-3">
        {visibleProducts.map((product) => <article key={product.id} className="rounded-xl border border-line p-4 transition hover:border-brand/30 hover:shadow-card">
          <div className="flex items-start gap-3">
            <ProductThumbnail product={product} size="large" />
            <div className="min-w-0 flex-1"><Link href={`/products/${product.id}`} className="block truncate text-sm font-semibold text-ink hover:text-brand">{product.name}</Link><p className="mt-1 truncate font-mono text-[10px] text-muted">{product.sku}</p><p className="mt-1 truncate text-[10px] text-muted">{categoriesById.get(product.categoryId)?.name ?? "Uncategorized"}</p></div>
            <StatusBadge product={product} />
          </div>
          <p className="mt-3 min-h-8 line-clamp-2 text-[11px] leading-relaxed text-slate-500">{product.description || "No description"}</p>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3"><span className="text-[11px] text-muted">{product.quantity} units in stock</span><strong className="text-sm">{formatCurrency(product.sellingPrice)}</strong></div>
          <div className="mt-3 flex justify-end"><ProductActions product={product} onEdit={onEdit} onDelete={onDelete} /></div>
        </article>)}
        {!visibleProducts.length && <div className="col-span-full"><EmptyProducts /></div>}
      </div>}
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-[11px] text-muted">
      <span>Showing <strong className="text-ink">{products.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, products.length)}</strong> of <strong className="text-ink">{products.length}</strong> products</span>
      <div className="flex items-center gap-2"><button type="button" className="btn-secondary px-2.5 py-1.5 text-[11px]" disabled={page <= 1} onClick={() => onPageChange(Math.max(1, page - 1))}>Previous</button><span aria-live="polite">Page {page} of {pageCount}</span><button type="button" className="btn-secondary px-2.5 py-1.5 text-[11px]" disabled={page >= pageCount} onClick={() => onPageChange(Math.min(pageCount, page + 1))}>Next</button></div>
    </div>
  </section>;
});

function ProductLink({ product }: { product: Product }) {
  return <Link href={`/products/${product.id}`} className="flex items-center gap-3 hover:text-brand">
    <ProductThumbnail product={product} />
    <span><span className="block font-semibold text-ink">{product.name}</span><span className="mt-1 block max-w-[190px] truncate text-[10px] text-muted">{product.description || "No description"}</span></span>
  </Link>;
}

function ProductThumbnail({ product, size = "small" }: { product: Product; size?: "small" | "large" }) {
  const sizeClass = size === "large" ? "h-12 w-12 rounded-lg" : "h-9 w-9 rounded-lg";
  return product.imageUrl
    ? <Image unoptimized loading="lazy" decoding="async" width={size === "large" ? 48 : 36} height={size === "large" ? 48 : 36} src={product.imageUrl} alt="" className={`${sizeClass} shrink-0 object-cover`} />
    : <span aria-hidden className={`flex ${sizeClass} shrink-0 items-center justify-center bg-indigo-50 font-semibold text-indigo-600`}>{product.name.slice(0, 1).toUpperCase()}</span>;
}

function StatusBadge({ product }: { product: Product }) {
  const label = product.quantity === 0 ? "Out of stock" : product.quantity <= product.minimumStock ? "Low stock" : "In stock";
  const style = product.quantity === 0 ? "bg-rose-50 text-rose-700" : product.quantity <= product.minimumStock ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700";
  return <span className={`inline-flex shrink-0 rounded-full px-2 py-1 text-[9px] font-semibold ${style}`}>{label}</span>;
}

function ProductActions({ product, onEdit, onDelete }: { product: Product; onEdit: (product: Product) => void; onDelete: (product: Product) => void }) {
  return <div className="flex justify-end gap-1">
    <Link href={`/products/${product.id}`} aria-label={`View ${product.name}`} className="rounded-md p-2 text-slate-500 hover:bg-brand-soft hover:text-brand"><Eye size={14} /></Link>
    <button type="button" aria-label={`Edit ${product.name}`} onClick={() => onEdit(product)} className="rounded-md p-2 text-slate-500 hover:bg-brand-soft hover:text-brand"><Pencil size={14} /></button>
    <button type="button" aria-label={`Delete ${product.name}`} onClick={() => onDelete(product)} className="rounded-md p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={14} /></button>
  </div>;
}

function EmptyProducts() {
  return <div className="px-6 py-12 text-center"><p className="font-semibold text-ink">No products match</p><p className="mt-1 text-xs text-muted">Try adjusting your search or filters.</p></div>;
}
