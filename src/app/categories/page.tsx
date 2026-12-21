"use client";

import { useState, type FormEvent } from "react";
import { Boxes, Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { Modal } from "@/components/ui/modal";
import { useInventory } from "@/hooks/use-inventory";

export default function CategoriesPage() {
  const { categories, products, addCategory, editCategory, removeCategory } = useInventory();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  function showAdd() { setEditing(null); setName(""); setError(""); setOpen(true); }
  function showEdit(id: string, value: string) { setEditing(id); setName(value); setError(""); setOpen(true); }
  function submit(event: FormEvent) {
    event.preventDefault();
    try { if (editing) editCategory(editing, name); else addCategory(name); setOpen(false); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to save category."); }
  }
  function remove(id: string, label: string) {
    if (!window.confirm(`Delete category "${label}"?`)) return;
    try { removeCategory(id); } catch (reason) { window.alert(reason instanceof Error ? reason.message : "Unable to delete category."); }
  }
  return <div>
    <PageHeading eyebrow="Organization" title="Categories" description="Group products into clear, useful collections." action={<button onClick={showAdd} className="btn-primary"><Plus size={16} /> Add category</button>} />
    <div className="mb-5 grid gap-4 sm:grid-cols-3">
      <div className="panel flex items-center gap-4 p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand"><Tags size={18} /></span><div><div className="text-[11px] text-muted">Total categories</div><div className="mt-1 text-xl font-bold">{categories.length}</div></div></div>
      <div className="panel flex items-center gap-4 p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Boxes size={18} /></span><div><div className="text-[11px] text-muted">Products organized</div><div className="mt-1 text-xl font-bold">{products.filter((p) => categories.some((c) => c.id === p.categoryId)).length}</div></div></div>
      <div className="panel flex items-center gap-4 p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><Tags size={18} /></span><div><div className="text-[11px] text-muted">Uncategorized</div><div className="mt-1 text-xl font-bold">{products.filter((p) => !categories.some((c) => c.id === p.categoryId)).length}</div></div></div>
    </div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {categories.map((category) => {
        const items = products.filter((p) => p.categoryId === category.id);
        const units = items.reduce((sum, item) => sum + item.quantity, 0);
        const value = items.reduce((sum, item) => sum + item.quantity * item.purchasePrice, 0);
        return <article key={category.id} className="panel p-5 transition hover:-translate-y-0.5 hover:shadow-card">
          <div className="flex items-start justify-between"><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: `${category.color}18`, color: category.color }}><Tags size={18} /></span><div><h2 className="font-bold">{category.name}</h2><p className="mt-1 text-[10px] text-muted">{items.length} {items.length === 1 ? "product" : "products"}</p></div></div><div className="flex"><button aria-label={`Edit ${category.name}`} onClick={() => showEdit(category.id, category.name)} className="rounded-md p-2 text-slate-400 hover:bg-brand-soft hover:text-brand"><Pencil size={14} /></button><button aria-label={`Delete ${category.name}`} onClick={() => remove(category.id, category.name)} className="rounded-md p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={14} /></button></div></div>
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4"><div><div className="text-[10px] text-muted">Stock units</div><div className="mt-1 text-sm font-bold">{units.toLocaleString()}</div></div><div><div className="text-[10px] text-muted">Stock value</div><div className="mt-1 text-sm font-bold">${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div></div></div>
        </article>;
      })}
      {categories.length === 0 && <div className="panel col-span-full p-12 text-center"><Tags className="mx-auto mb-3 text-slate-300" size={26} /><h2 className="font-semibold">No categories yet</h2><p className="mt-1 text-xs text-muted">Create a category to organize your products.</p></div>}
    </div>
    <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit category" : "Add category"} size="max-w-md"><form onSubmit={submit}><label><span className="label">Category name *</span><input autoFocus className="input" placeholder="e.g. Accessories" value={name} onChange={(event) => setName(event.target.value)} /></label>{error && <p role="alert" className="mt-3 text-xs text-rose-600">{error}</p>}<div className="mt-5 flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={() => setOpen(false)}>Cancel</button><button type="submit" className="btn-primary">{editing ? "Save category" : "Add category"}</button></div></form></Modal>
  </div>;
}
