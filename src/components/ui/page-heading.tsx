import type { ReactNode } from "react";

export function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
    <div>{eyebrow && <div className="mb-2 text-[10px] font-bold uppercase tracking-[.17em] text-brand">{eyebrow}</div>}<h1 className="text-[25px] font-bold tracking-[-.04em] text-ink md:text-[28px]">{title}</h1>{description && <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted">{description}</p>}</div>
    {action && <div className="flex items-center gap-2">{action}</div>}
  </div>;
}
