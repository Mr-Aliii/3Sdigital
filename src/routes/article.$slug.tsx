import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronRight, Clock, Eye, Facebook, Twitter, Linkedin, Mail } from "lucide-react";
import { ArticleCard } from "@/components/article-card";
import { NewsletterCTA } from "@/components/newsletter-cta";
import { type Article, relativeTime } from "@/lib/data";
import { absoluteUrl, getSeoHead } from "@/lib/seo";
import { getAuthorBySlug, getPublishedArticleBySlug, getPublishedArticlesByCategory } from "@/lib/api";

export const Route = createFileRoute("/article/$slug")({
  loader: async ({ params }) => {
    const article = await getPublishedArticleBySlug(params.slug);
    if (!article) throw notFound();
    const related = await getPublishedArticlesByCategory(article.category);
    const author = await getAuthorBySlug(article.authorSlug);
    return {
      article,
      author,
      related: related.filter((a) => a.slug !== article.slug).slice(0, 3),
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [], links: [], scripts: [] };

    const articleUrl = absoluteUrl(`/article/${loaderData.article.slug}`);
    const imageUrl = loaderData.article.image.startsWith("http") ? loaderData.article.image : absoluteUrl(loaderData.article.image);
    const articleSeo = getSeoHead({
      title: `${loaderData.article.title} | 3S Digital`,
      description: loaderData.article.excerpt,
      path: `/article/${loaderData.article.slug}`,
      image: imageUrl,
      type: "article",
    });

    return {
      meta: articleSeo.meta,
      links: articleSeo.links,
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "NewsArticle",
            headline: loaderData.article.title,
            description: loaderData.article.excerpt,
            mainEntityOfPage: {
              "@type": "WebPage",
              "@id": articleUrl,
            },
            datePublished: loaderData.article.publishedAt,
            author: {
              "@type": "Person",
              name: loaderData.author?.name ?? loaderData.article.authorName,
            },
            publisher: {
              "@type": "Organization",
              name: "3S Digital",
            },
            image: [imageUrl],
          }),
        },
      ],
    };
  },
  component: ArticlePage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-bold">Story not found</h1>
      <Link to="/" className="mt-6 inline-flex text-cyan-brand">Return home →</Link>
    </div>
  ),
});

function ArticlePage() {
  const { article, author, related } = Route.useLoaderData();

  return (
    <article>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <nav className="mb-6 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="size-3" />
          <span className="text-foreground">{article.category}</span>
        </nav>

        <span className="inline-flex rounded bg-gradient-cyan px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-primary-foreground">{article.category}</span>
        <h1 className="mt-4 font-display text-3xl font-bold leading-[1.1] tracking-tight sm:text-5xl">{article.title}</h1>
        <p className="mt-4 text-lg text-muted-foreground sm:text-xl">{article.subtitle}</p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
          <Link to="/author/$slug" params={{ slug: article.authorSlug }} className="group flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-full bg-gradient-brand font-display text-sm font-bold text-primary-foreground">{author?.initials ?? article.authorInitials}</div>
            <div>
              <div className="text-sm font-semibold group-hover:text-cyan-brand">{author?.name ?? article.authorName}</div>
              <div className="text-xs text-muted-foreground">{author?.role}</div>
            </div>
          </Link>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span>{relativeTime(article.publishedAt)}</span><span>·</span>
            <span className="inline-flex items-center gap-1"><Clock className="size-3" />{article.readMinutes} min read</span><span>·</span>
            <span className="inline-flex items-center gap-1"><Eye className="size-3" />{article.views.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4">
        <img src={article.image} alt={article.title} width={1600} height={900} className="aspect-[16/9] w-full rounded-2xl object-cover shadow-elevated" />
      </div>

      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="space-y-5 text-lg leading-relaxed">
          {article.body.map((p, i) => <p key={i}>{p}</p>)}
          {article.body[1] && (
            <blockquote className="my-8 border-l-4 border-cyan-brand bg-card py-5 pl-6 pr-4 font-display text-2xl font-medium italic">
              "{article.body[1].split(".")[0]}."
            </blockquote>
          )}
          <p className="text-muted-foreground">— Reporting by {author?.name ?? article.authorName}.</p>
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          {article.tags.map((t) => (
            <span key={t} className="rounded-full border border-border px-3 py-1 text-xs font-medium">#{t}</span>
          ))}
        </div>

        <div className="mt-8 flex items-center gap-3 border-y border-border py-4">
          <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Share</span>
          <div className="flex gap-2">
            {[Facebook, Twitter, Linkedin, Mail].map((I, i) => (
              <button key={i} aria-label="share" className="grid size-9 place-items-center rounded-full border border-border transition-all hover:border-cyan-brand hover:bg-gradient-cyan hover:text-primary-foreground">
                <I className="size-4" />
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10"><NewsletterCTA variant="inline" /></div>

        <div className="mt-10 flex items-center gap-3 border-y border-border py-4">
          <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Comments</span>
          <button className="mt-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Sign in to comment</button>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mx-auto max-w-7xl px-4 py-12">
          <h3 className="mb-6 font-display text-2xl font-bold border-b border-border pb-3">Related</h3>
          <div className="grid gap-6 md:grid-cols-3">{related.map((a: Article) => <ArticleCard key={a.slug} article={a} />)}</div>
        </div>
      )}
    </article>
  );
}