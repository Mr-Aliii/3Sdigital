import type { ReactNode } from "react";

export function PolicyLayout({ eyebrow, title, updated, children }: { eyebrow: string; title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <section className="border-b border-border bg-gradient-hero text-white">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-brand">{eyebrow}</div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-3 text-sm opacity-70">Last updated: {updated}</p>
        </div>
      </section>
      <article className="mx-auto max-w-3xl px-4 py-12 prose-policy">
        <div className="space-y-5 leading-relaxed [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-2 [&_p]:text-muted-foreground [&_li]:text-muted-foreground [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5">
          {children}
        </div>
      </article>
    </>
  );
}
