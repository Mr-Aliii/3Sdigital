import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function SectionHeading({ eyebrow, title, viewAllHref }: { eyebrow?: string; title: string; viewAllHref?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 border-b border-border pb-3">
      <div>
        {eyebrow && <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan-brand">{eyebrow}</div>}
        <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
      </div>
      {viewAllHref && (
        <Link to={viewAllHref} className="group inline-flex shrink-0 items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
          View all <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
