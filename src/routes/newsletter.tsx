import { createFileRoute } from "@tanstack/react-router";
import { NewsletterCTA } from "@/components/newsletter-cta";

export const Route = createFileRoute("/newsletter")({
  head: () => ({
    meta: [
      { title: "Newsletter — 3S Digital" },
      { name: "description", content: "Subscribe to The Stream — the 3S Digital morning briefing. Five stories that matter, before 7am." },
      { property: "og:title", content: "Subscribe — 3S Digital" },
      { property: "og:description", content: "The morning briefing from 3S Digital." },
      { property: "og:url", content: "/newsletter" },
    ],
    links: [{ rel: "canonical", href: "/newsletter" }],
  }),
  component: () => (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <NewsletterCTA />
      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        {[
          ["Daily", "The morning briefing — 5 stories before 7am."],
          ["Weekly", "Originals digest — every Sunday."],
          ["Breaking", "Major stories, the moment they break."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-xl border border-border bg-card p-5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-brand">{t}</div>
            <p className="mt-2 text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </div>
    </div>
  ),
});
