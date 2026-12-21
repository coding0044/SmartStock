"use client";

import Link from "next/link";
import { ArrowDownUp, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import type { Category, Product } from "@/types";
import { formatCurrency } from "@/lib/utils";

export function ProductTable({ products, categories, onEdit, onDelete, page, pageSize, onPageChange }: { products: Product[]; categories: Category[]; onEdit: (product: Product) => void; onDelete: (product: Product) => void; page: number; pageSize: number; onPageChange: (page: number) => void }) {
  const [sortKey, setSortKey] = useState<"name" | "quantity" | "value">("name");
  const [ascending, setAscending] = useState(true);
  const sorted = useMemo(() => [...products].sort((a, b) => {
    const av = sortKey === "name" ? a.name.toLowerCase() : sortKey === "quantity" ? a.quantity : a.purchasePrice * a.quantity;
    const bv = sortKey === "name" ? b.name.toLowerCase() : sortKey === "quantity" ? b.quantity : b.purchasePrice * b.quantity;
    return (av < bv ? -1 : av > bv ? 1 : 0) * (ascending ? 1 : -1);
  }), [products, sortKey, ascending]);
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const visibleProducts = sorted.slice((page - 1) * pageSize, page * pageSize);
  function sort(key: typeof sortKey) { if (sortKey === key) setAscending((value) => !value); else { setSortKey(key); setAscending(true); } }
  const heading = (label: string, key: typeof sortKey) => <button onClick={() => sort(key)} className="inline-flex items-center gap-1 font-semibold hover:text-brand">{label}<ArrowDownUp size={12} /></button>;
  return <div className="panel overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-xs">
        <thead className="border-b border-line bg-slate-50/80 text-[10px] uppercase tracking-[.08em] text-slate-500"><tr><th className="px-5 py-3.5">{heading("Product", "name")}</th><th className="px-4 py-3.5">Category</th><th className="px-4 py-3.5">SKU</th><th className="px-4 py-3.5">{heading("In stock", "quantity")}</th><th className="px-4 py-3.5">Unit price</th><th className="px-4 py-3.5">{heading("Stock value", "value")}</th><th className="px-4 py-3.5 text-right">Actions</th></tr></thead>
        <tbody className="divide-y divide-line">
          {visibleProducts.map((product) => {
            const category = categories.find((item) => item.id === product.categoryId);
            const status = product.quantity === 0 ? ["Out of stock", "bg-rose-50 text-rose-700"] : product.quantity <= product.minimumStock ? ["Low stock", "bg-amber-50 text-amber-700"] : ["In stock", "bg-emerald-50 text-emerald-700"];
            return <tr key={product.id} className="group transition hover:bg-slate-50/70">
              <td className="px-5 py-3.5"><Link href={`/products/${product.id}`} className="flex items-center gap-3 hover:text-brand">{product.imageUrl ? <img src={product.imageUrl} alt="" className="h-9 w-9 rounded-lg object-cover" /> : <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 font-semibold text-indigo-600">{product.name.slice(0, 1).toUpperCase()}</span>}<span><span className="block font-semibold text-ink">{product.name}</span><span className="mt-1 block max-w-[190px] truncate text-[10px] text-muted">{product.description || "No description"}</span></span></Link></td>
              <td className="px-4 py-3.5"><span className="inline-flex items-center gap-1.5 text-slate-600"><i className="h-2 w-2 rounded-full" style={{ backgroundColor: category?.color ?? "#94a3b8" }} />{category?.name ?? "Uncategorized"}</span></td>
              <td className="px-4 py-3.5 font-mono text-[11px] text-slate-500">{product.sku}</td>
              <td className="px-4 py-3.5"><div className="font-semibold">{product.quantity} <span className="font-normal text-muted">units</span></div><span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[9px] font-semibold ${status[1]}`}>{status[0]}</span></td>
              <td className="px-4 py-3.5 font-medium text-slate-600">{formatCurrency(product.sellingPrice)}</td>
              <td className="px-4 py-3.5 font-semibold">{formatCurrency(product.purchasePrice * product.quantity)}</td>
              <td className="px-4 py-3.5"><div className="flex justify-end gap-1 opacity-70 transition group-hover:opacity-100"><Link href={`/products/${product.id}`} aria-label={`View ${product.name}`} className="rounded-md p-2 text-slate-500 hover:bg-brand-soft hover:text-brand"><MoreHorizontal size={15} /></Link><button aria-label={`Edit ${product.name}`} onClick={() => onEdit(product)} className="rounded-md p-2 text-slate-500 hover:bg-brand-soft hover:text-brand"><Pencil size={14} /></button><button aria-label={`Delete ${product.name}`} onClick={() => onDelete(product)} className="rounded-md p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={14} /></button></div></td>
            </tr>;
          })}
          {sorted.length === 0 && <tr><td colSpan={7} className="px-6 py-14 text-center"><div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400"><PackageIcon /></div><p className="font-semibold text-ink">No products match</p><p className="mt-1 text-xs text-muted">Try adjusting your search or filters.</p></td></tr>}
        </tbody>
      </table>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-[11px] text-muted"><span>Showing <strong className="text-ink">{sorted.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, sorted.length)}</strong> of <strong className="text-ink">{sorted.length}</strong> products</span><div className="flex items-center gap-2"><button className="btn-secondary px-2.5 py-1.5 text-[11px]" disabled={page <= 1} onClick={() => onPageChange(Math.max(1, page - 1))}>Previous</button><span>Page {page} of {pageCount}</span><button className="btn-secondary px-2.5 py-1.5 text-[11px]" disabled={page >= pageCount} onClick={() => onPageChange(Math.min(pageCount, page + 1))}>Next</button></div></div>
  </div>;
}

function PackageIcon() { return <MoreHorizontal size={18} />; }
