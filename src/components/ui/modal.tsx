"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";

export function Modal({ open, onClose, title, children, size = "max-w-xl" }: { open: boolean; onClose: () => void; title: string; children: ReactNode; size?: string }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="modal-title" className={`max-h-[92vh] w-full ${size} overflow-y-auto rounded-2xl bg-white shadow-pop`}>
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-6 py-4"><h2 id="modal-title" className="text-base font-bold">{title}</h2><button aria-label="Close dialog" onClick={onClose} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-ink"><X size={18} /></button></div>
      <div className="p-6">{children}</div>
    </section>
  </div>;
}
