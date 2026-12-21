"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Boxes, ChevronDown, CircleHelp, LayoutDashboard, Menu, Package, Search, Tags, X, ArrowLeftRight, ChartNoAxesCombined } from "lucide-react";
import { useState } from "react";
import { useInventory } from "@/hooks/use-inventory";
import { cn } from "@/lib/utils";

const navigation = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Products", href: "/products", icon: Package },
  { label: "Categories", href: "/categories", icon: Tags },
  { label: "Stock control", href: "/stock", icon: Boxes },
  { label: "Activity history", href: "/history", icon: ArrowLeftRight },
  { label: "Reports", href: "/reports", icon: ChartNoAxesCombined },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { products, toast, toastIsError, dismissToast } = useInventory();
  const [mobileOpen, setMobileOpen] = useState(false);
  const page = navigation.find((item) => item.href === pathname)?.label ?? (pathname.startsWith("/products/") ? "Product details" : "SmartStock");
  const alerts = products.filter((product) => product.quantity <= product.minimumStock).length;

  return (
    <div className="min-h-screen">
      <aside className={cn("fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-line bg-white transition-transform lg:translate-x-0", mobileOpen ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex h-[76px] items-center justify-between border-b border-line px-6">
          <Link href="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white"><Boxes size={20} /></span>
            <span><span className="block text-[17px] font-bold tracking-tight">SmartStock</span><span className="text-[10px] font-medium uppercase tracking-[.15em] text-muted">Inventory workspace</span></span>
          </Link>
          <button aria-label="Close menu" onClick={() => setMobileOpen(false)} className="rounded-md p-1 text-slate-500 lg:hidden"><X size={18} /></button>
        </div>
        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Workspace</p>
          <nav className="space-y-1">
            {navigation.map(({ label, href, icon: Icon }) => {
              const active = pathname === href || (href === "/products" && pathname.startsWith("/products/"));
              return <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition", active ? "bg-brand-soft text-brand" : "text-slate-600 hover:bg-slate-50 hover:text-ink")}>
                <Icon size={17} strokeWidth={active ? 2.2 : 1.8} /><span className="flex-1">{label}</span>
                {href === "/stock" && alerts > 0 && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">{alerts}</span>}
              </Link>;
            })}
          </nav>
        </div>
        <div className="mt-auto border-t border-line p-4">
          <div className="mb-3 rounded-xl bg-slate-50 p-3.5">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-700"><CircleHelp size={15} className="text-brand" /> Quick tip</div>
            <p className="text-[11px] leading-relaxed text-slate-500">Your data stays in this browser. Export a report to keep a backup.</p>
            <Link href="/reports" className="mt-2 inline-flex text-[11px] font-semibold text-brand hover:underline">View reports <span aria-hidden> →</span></Link>
          </div>
          <div className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-slate-500"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Browser storage <span className="ml-auto text-[10px]">Local only</span></div>
          <div className="mt-3 flex items-center gap-3 border-t border-line pt-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600">SS</span>
            <div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold">Store workspace</div><div className="text-[10px] text-muted">Local account</div></div>
            <ChevronDown size={15} className="text-slate-400" />
          </div>
        </div>
      </aside>

      {mobileOpen && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <main className="min-h-screen lg:ml-[248px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-line bg-white/95 px-5 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button aria-label="Open menu" onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"><Menu size={19} /></button>
            <div className="text-[13px] text-muted">Workspace <span className="mx-1.5 text-slate-300">/</span><span className="font-semibold text-ink">{page}</span></div>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <Link href="/products" className="hidden items-center gap-2 rounded-lg border border-line bg-slate-50 px-3 py-2 text-xs text-slate-400 sm:flex"><Search size={14} /> Search inventory <kbd className="ml-6 rounded border bg-white px-1.5 py-0.5 text-[10px]">⌘ K</kbd></Link>
            <Link href="/stock" aria-label="Stock alerts" className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"><Bell size={18} />{alerts > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full border border-white bg-rose-500" />}</Link>
            <div className="hidden h-7 w-px bg-line sm:block" />
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft text-[11px] font-bold text-brand">SS</div>
          </div>
        </header>
        <div className="mx-auto max-w-[1440px] px-5 py-7 md:px-8 md:py-9">{children}</div>
      </main>
      {toast && <div role={toastIsError ? "alert" : "status"} className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-xl px-4 py-3 text-sm text-white shadow-pop ${toastIsError ? "bg-rose-700" : "bg-slate-900"}`}><span className={`h-2 w-2 rounded-full ${toastIsError ? "bg-rose-200" : "bg-emerald-400"}`} />{toast}<button aria-label="Dismiss notification" onClick={dismissToast} className="ml-2 text-slate-300 hover:text-white"><X size={15} /></button></div>}
    </div>
  );
}
