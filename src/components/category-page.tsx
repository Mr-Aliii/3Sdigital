import { ArticleCard } from "@/components/article-card";
import { NewsletterCTA } from "@/components/newsletter-cta";
import { type Article } from "@/lib/data";

export function CategoryPage({ title, eyebrow, description, list }: { title: string; eyebrow: string; description: string; list: Article[] }) {
  const featured = list[0];
  const rest = list.slice(1);
  return (
    <>
      <section className="border-b border-border bg-gradient-hero text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:py-20">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-brand">{eyebrow}</div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-6xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-lg opacity-85">{description}</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 space-y-12">
        {featured && <ArticleCard article={featured} variant="feature" />}
        {rest.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((a) => <ArticleCard key={a.slug} article={a} />)}
          </div>
        )}
        <NewsletterCTA />
      </div>
    </>
  );
}
