"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight, Boxes, CalendarDays, Pencil, Tag } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { PageHeading } from "@/components/ui/page-heading";
import { Modal } from "@/components/ui/modal";
import { ProductForm } from "@/components/products/product-form";
import { useInventory } from "@/hooks/use-inventory";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { ProductInput } from "@/types";

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const { products, categories, transactions, ready, editProduct } = useInventory();
  const [editOpen, setEditOpen] = useState(false);
  const product = products.find((item) => item.id === params.id);
  if (!ready) return <div className="panel p-12 text-center text-sm text-muted">Loading product…</div>;
  if (!product) return <div><Link href="/products" className="btn-secondary mb-5"><ArrowLeft size={15} /> Back to products</Link><div className="panel p-12 text-center"><h1 className="font-bold">Product not found</h1><p className="mt-2 text-sm text-muted">It may have been removed from this inventory.</p></div></div>;
  const category = categories.find((item) => item.id === product.categoryId);
  const history = transactions.filter((item) => item.productId === product.id).slice(0, 8);
  const status = product.quantity === 0 ? "Out of stock" : product.quantity <= product.minimumStock ? "Low stock" : "Healthy stock";
  const productId = product.id;
  function saveProduct(input: ProductInput) {
    editProduct(productId, input);
    setEditOpen(false);
  }
  return <div><Link href="/products" className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-brand"><ArrowLeft size={14} /> Products</Link>
    <PageHeading eyebrow="Product details" title={product.name} description={product.description || "No description provided."} action={<><Link href="/stock" className="btn-secondary"><Boxes size={15} /> Adjust stock</Link><button onClick={() => setEditOpen(true)} className="btn-primary"><Pencil size={15} /> Edit product</button></>} />
    <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
      <section className="panel p-6"><div className="mb-6 flex items-start justify-between gap-4">{product.imageUrl ? <Image unoptimized width={64} height={64} src={product.imageUrl} alt={product.name} className="h-16 w-16 rounded-2xl object-cover" /> : <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-xl font-bold text-brand">{product.name.slice(0, 1)}</div>}<span className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${product.quantity === 0 ? "bg-rose-50 text-rose-700" : product.quantity <= product.minimumStock ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>{status}</span></div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-5">{[[<Tag size={14} key="i" />, "Category", category?.name ?? "Uncategorized"], ["SKU", "SKU", product.sku], ["Available", "Available quantity", `${product.quantity} units`], ["Minimum", "Minimum stock", `${product.minimumStock} units`], ["Cost", "Purchase price", formatCurrency(product.purchasePrice)], ["Sale", "Selling price", formatCurrency(product.sellingPrice)], ["Value", "Stock value", formatCurrency(product.purchasePrice * product.quantity)], ["Date", "Added", formatDate(product.createdAt)]].map(([icon, label, value]) => <div key={label as string}><div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">{typeof icon === "string" ? null : icon}{label}</div><div className="text-sm font-semibold">{value}</div></div>)}</div>
      </section>
      <section className="panel overflow-hidden"><div className="border-b border-line px-5 py-4"><h2 className="text-sm font-bold">Recent stock activity</h2><p className="mt-1 text-[11px] text-muted">Movements recorded for this item</p></div>{history.length ? <div className="divide-y divide-line">{history.map((item) => <div key={item.id} className="flex items-center justify-between px-5 py-4"><div className="flex items-center gap-3"><span className={`flex h-8 w-8 items-center justify-center rounded-lg ${item.type === "Stock In" ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"}`}><ArrowUpRight size={15} /></span><div><div className="text-xs font-semibold">{item.type} <span className="font-normal text-muted">· {item.notes || "No notes"}</span></div><div className="mt-1 flex items-center gap-1 text-[10px] text-muted"><CalendarDays size={11} />{formatDate(item.createdAt)}</div></div></div><div className="text-right"><div className="text-xs font-bold">{item.type === "Stock In" ? "+" : "−"}{item.quantity} units</div><div className="mt-1 text-[10px] text-muted">{item.previousStock} → {item.newStock}</div></div></div>)}</div> : <p className="p-10 text-center text-xs text-muted">No stock movements have been recorded for this product.</p>}</section>
    </div>
    <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit product"><ProductForm categories={categories} product={product} onSubmit={saveProduct} onCancel={() => setEditOpen(false)} /></Modal>
  </div>;
}
