import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ArticleCard } from "@/components/article-card";
import { searchPublishedArticles } from "@/lib/api";

const searchSchema = z.object({ q: z.string().optional().catch("") });

export const Route = createFileRoute("/search")({
  validateSearch: searchSchema,
  loaderDeps: ({ search: { q } }) => ({ q: q ?? "" }),
  loader: async ({ deps: { q } }) => {
    const term = q.trim();
    if (!term) return { q: term, results: [] };
    const results = await searchPublishedArticles(term);
    return { q: term, results };
  },
  head: () => ({
    meta: [
      { title: "Search — 3S Digital" },
      { name: "description", content: "Search articles, podcasts and authors across 3S Digital." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q, results } = Route.useLoaderData();
  const term = q.trim();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-brand">Search</div>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">{term ? `Results for "${term}"` : "Search 3S Digital"}</h1>
      <p className="mt-2 text-muted-foreground">{term ? `${results.length} matching ${results.length === 1 ? "story" : "stories"}` : "Try a keyword in the search bar above to find stories, podcasts and authors."}</p>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {results.map((a) => <ArticleCard key={a.slug} article={a} />)}
      </div>
    </div>
  );
}
