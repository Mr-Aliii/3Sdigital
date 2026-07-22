import { createFileRoute, Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { ArticleCard } from "@/components/article-card";
import { NewsletterCTA } from "@/components/newsletter-cta";
import { getPublishedArticlesByCategory } from "@/lib/api";

export const Route = createFileRoute("/originals")({
  loader: () => getPublishedArticlesByCategory("3S Originals"),
  head: () => ({
    meta: [
      { title: "3S Originals — Investigative Reporting & Long-form Journalism" },
      { name: "description", content: "Investigative reports, exclusive interviews and long-form journalism from 3S Digital's flagship desk." },
      { property: "og:title", content: "3S Originals" },
      { property: "og:description", content: "Investigations, interviews and long-form journalism." },
      { property: "og:url", content: "/originals" },
    ],
    links: [{ rel: "canonical", href: "/originals" }],
  }),
  component: OriginalsPage,
});

function OriginalsPage() {
  const originals = Route.useLoaderData();
  const featured = originals[0];

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-hero text-white">
        <div className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-cyan-brand/30 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:py-24">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 backdrop-blur">
            <Star className="size-3.5 text-cyan-brand" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em]">Signature Desk</span>
          </div>
          <h1 className="mt-4 font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl">3S Originals</h1>
          <p className="mt-4 max-w-2xl text-lg opacity-85">Investigative reports, exclusive interviews, feature stories and long-form journalism. Stories that take the time to get it right.</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 space-y-12">
        {featured && (
          <Link to="/article/$slug" params={{ slug: featured.slug }} className="group grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div className="overflow-hidden rounded-2xl shadow-elevated">
              <img src={featured.image} alt="" width={1200} height={750} className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
            <div>
              <span className="inline-flex rounded-full bg-gradient-cyan px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-primary-foreground">Featured Investigation</span>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{featured.title}</h2>
              <p className="mt-3 text-lg text-muted-foreground">{featured.excerpt}</p>
              <div className="mt-4 text-sm text-muted-foreground">{featured.authorName} · {featured.readMinutes} min read</div>
            </div>
          </Link>
        )}

        <div>
          <h3 className="mb-6 font-display text-2xl font-bold border-b border-border pb-3">All Originals</h3>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {originals.map((a) => <ArticleCard key={a.slug} article={a} />)}
          </div>
        </div>

        <NewsletterCTA />
      </div>
    </>
  );
}
