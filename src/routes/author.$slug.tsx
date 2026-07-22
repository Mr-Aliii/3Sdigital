import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { type Author } from "@/lib/data";
import { absoluteUrl, getSeoHead } from "@/lib/seo";
import { ArticleCard } from "@/components/article-card";
import { getAuthorBySlug, getPublishedArticlesByAuthor } from "@/lib/api";

export const Route = createFileRoute("/author/$slug")({
  loader: async ({ params }) => {
    const author = await getAuthorBySlug(params.slug);
    if (!author) throw notFound();
    const articles = await getPublishedArticlesByAuthor(params.slug);
    return { author, articles };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [], links: [] };

    const authorUrl = absoluteUrl(`/author/${loaderData.author.slug}`);
    const authorSeo = getSeoHead({
      title: `${loaderData.author.name} — 3S Digital`,
      description: `${loaderData.author.name}, ${loaderData.author.role} at 3S Digital. ${loaderData.author.bio}`,
      path: `/author/${loaderData.author.slug}`,
      image: "/images/hero-stream.jpg",
      type: "profile",
    });

    return {
      meta: authorSeo.meta,
      links: authorSeo.links,
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: loaderData.author.name,
            url: authorUrl,
            description: loaderData.author.bio,
            sameAs: loaderData.author.twitter ? `https://twitter.com/${loaderData.author.twitter.replace(/^@/, "")}` : undefined,
          }),
        },
      ],
    };
  },
  component: AuthorPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-bold">Author not found</h1>
      <Link to="/" className="mt-6 inline-flex text-cyan-brand">Return home →</Link>
    </div>
  ),
});

function AuthorPage() {
  const { author, articles } = Route.useLoaderData();
  const a = author as Author;

  return (
    <>
      <section className="border-b border-border bg-gradient-hero text-white">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:py-20">
          <div className="flex items-start gap-6">
            <div className="grid size-20 shrink-0 place-items-center rounded-full bg-gradient-brand font-display text-2xl font-bold text-primary-foreground">{a.initials}</div>
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-brand">Journalist</div>
              <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">{a.name}</h1>
              <p className="mt-1 text-lg opacity-85">{a.role}</p>
              <p className="mt-4 max-w-2xl opacity-80">{a.bio}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="mb-6 font-display text-2xl font-bold border-b border-border pb-3">Stories by {a.name}</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => <ArticleCard key={article.slug} article={article} />)}
        </div>
      </div>
    </>
  );
}
