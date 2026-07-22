import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { Clock, TrendingUp, Eye, Star, ArrowRight, Facebook, Instagram, Twitter, Youtube, Linkedin } from "lucide-react";
import { relativeTime } from "@/lib/data";
import { getSeoHead } from "@/lib/seo";
import { ArticleCard } from "@/components/article-card";
import { BreakingBanner } from "@/components/breaking-banner";
import { SectionHeading } from "@/components/section-heading";
import { getPublishedArticles, getPodcasts, getBreakingHeadlines } from "@/lib/api";
import heroBg from "@/assets/hero-stream.jpg";

const NewsletterCTA = lazy(() => import("@/components/newsletter-cta").then((m) => ({ default: m.NewsletterCTA })));
const PodcastCard = lazy(() => import("@/components/podcast-card").then((m) => ({ default: m.PodcastCard })));

export const Route = createFileRoute("/")({
  head: () =>
    getSeoHead({
      title: "3S Digital — Swift Solid Stream Hub",
      description:
        "Breaking news, in-depth analysis, investigative journalism and podcasts. Stay informed with 3S Digital — independent, ad-free news.",
      path: "/",
    }),
  component: HomePage,
});

const socials = [
  { Icon: Facebook, href: "https://facebook.com", label: "Facebook" },
  { Icon: Instagram, href: "https://instagram.com", label: "Instagram" },
  { Icon: Twitter, href: "https://twitter.com", label: "X" },
  { Icon: Youtube, href: "https://youtube.com", label: "YouTube" },
  { Icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
];

function SectionFallback() {
  return (
    <div className="animate-pulse rounded-2xl bg-secondary/50 p-8">
      <div className="h-6 w-48 rounded bg-secondary mb-3" />
      <div className="h-4 w-64 rounded bg-secondary" />
    </div>
  );
}

function HomePage() {
  const { data: articles = [], isLoading: articlesLoading } = useQuery({
    queryKey: ['articles'],
    queryFn: getPublishedArticles,
  });

  const { data: podcasts = [] } = useQuery({
    queryKey: ['podcasts'],
    queryFn: getPodcasts,
  });

  const { data: breakingHeadlines = [] } = useQuery({
    queryKey: ['breakingHeadlines'],
    queryFn: getBreakingHeadlines,
  });

  const featured = articles.find((a) => a.isBreaking) ?? articles[0];
  const topStories = articles.filter((a) => a.slug !== featured?.slug).slice(0, 4);
  const latest = articles.slice(0, 6);
  const politics = articles.filter((a) => a.category === "Politics" || a.category === "World").slice(0, 3);
  const sports = articles.filter((a) => a.category === "Sports").slice(0, 3);
  const lifestyle = articles.filter((a) => a.category === "Lifestyle" || a.category === "Technology").slice(0, 3);
  const originals = articles.filter((a) => a.isOriginal);
  const trending = [...articles].sort((a, b) => b.views - a.views).slice(0, 5);
  const mostRead = [...articles].sort((a, b) => b.views - a.views).slice(0, 5);
  const editorsPicks = articles.slice(2, 5);

  if (articlesLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <div className="animate-pulse">
          <div className="h-8 bg-secondary rounded w-48 mx-auto mb-4"></div>
          <div className="h-4 bg-secondary rounded w-64 mx-auto"></div>
        </div>
      </div>
    );
  }

  if (!featured) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Welcome to 3S Digital</h1>
        <p className="mt-3 text-muted-foreground">No published articles yet. Add content from the admin dashboard.</p>
        <a href="/admin" className="mt-6 inline-flex text-cyan-brand">Go to admin →</a>
      </div>
    );
  }

  return (
    <>
      <BreakingBanner headlines={breakingHeadlines} />

      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0">
          <img src={heroBg} alt="" className="h-full w-full object-cover opacity-30 dark:opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/85 to-background" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
            <Link to="/article/$slug" params={{ slug: featured.slug }} className="group block animate-fade-up">
              <div className="overflow-hidden rounded-2xl shadow-elevated">
                <img src={featured.image} alt="" width={1600} height={900} className="aspect-[16/9] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              </div>
              <div className="mt-5">
                <div className="flex flex-wrap items-center gap-2">
                  {featured.isBreaking && (
                    <span className="inline-flex items-center gap-1.5 rounded bg-breaking px-2 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-white">
                      <span className="live-dot bg-white/90" />Breaking
                    </span>
                  )}
                  <span className="rounded bg-secondary px-2 py-1 text-[10px] font-mono uppercase tracking-wider">{featured.category}</span>
                </div>
                <h1 className="mt-3 font-display text-3xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                  {featured.title}
                </h1>
                <p className="mt-3 max-w-2xl text-base text-muted-foreground sm:text-lg">{featured.subtitle}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">{featured.authorName}</span>
                  <span>·</span><span>{relativeTime(featured.publishedAt)}</span>
                  <span>·</span><span className="inline-flex items-center gap-1"><Clock className="size-3.5" />{featured.readMinutes} min read</span>
                </div>
              </div>
            </Link>

            <aside className="space-y-1">
              <div className="mb-3 flex items-center gap-2 text-cyan-brand">
                <TrendingUp className="size-4" />
                <span className="font-mono text-xs uppercase tracking-wider">Top Stories</span>
              </div>
              {topStories.map((a) => (
                <ArticleCard key={a.slug} article={a} variant="compact" />
              ))}
            </aside>
          </div>

          <div className="mt-10 flex flex-wrap gap-2">
            {[
              ["Politics", "/politics"], ["Sports", "/sports"], ["Lifestyle", "/lifestyle"],
              ["Podcasts", "/podcasts"], ["Opinion", "/opinion"], ["3S Originals", "/originals"],
            ].map(([label, href]) => (
              <a key={href} href={href} className="rounded-full border border-border bg-card/60 px-4 py-1.5 text-xs font-medium backdrop-blur transition-all hover:border-cyan-brand hover:text-cyan-brand">
                {label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 space-y-16">
        <section className="grid gap-10 lg:grid-cols-[1fr_320px]">
          <div>
            <SectionHeading eyebrow="Real-time" title="Latest News" viewAllHref="/latest" />
            <div className="grid gap-6 sm:grid-cols-2">
              {latest.map((a) => <ArticleCard key={a.slug} article={a} />)}
            </div>
          </div>
          <aside className="space-y-8">
            <div>
              <div className="mb-4 flex items-center gap-2 text-breaking">
                <TrendingUp className="size-4" />
                <span className="font-mono text-xs uppercase tracking-wider">Trending</span>
              </div>
              <ol className="space-y-4">
                {trending.map((a, i) => (
                  <li key={a.slug} className="flex gap-4">
                    <span className="font-display text-3xl font-bold text-gradient-brand leading-none">{String(i + 1).padStart(2, "0")}</span>
                    <Link to="/article/$slug" params={{ slug: a.slug }} className="line-clamp-3 text-sm font-medium leading-snug hover:text-cyan-brand">{a.title}</Link>
                  </li>
                ))}
              </ol>
            </div>
            <Suspense fallback={<SectionFallback />}>
              <NewsletterCTA variant="inline" />
            </Suspense>
          </aside>
        </section>

        {originals.length > 0 && (
          <section className="relative overflow-hidden rounded-3xl bg-gradient-hero p-6 text-white shadow-elevated sm:p-10">
            <div className="pointer-events-none absolute -right-20 top-0 size-72 rounded-full bg-cyan-brand/30 blur-3xl" />
            <div className="relative mb-8 flex items-end justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-brand">
                  <Star className="size-3.5" /> Signature
                </div>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">3S Originals</h2>
                <p className="mt-1 max-w-xl text-sm opacity-80">Investigative reports, exclusive interviews, long-form journalism. Our flagship reporting.</p>
              </div>
              <Link to="/originals" className="group hidden items-center gap-1 text-sm opacity-80 hover:opacity-100 sm:inline-flex">
                All Originals <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="relative grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              {originals[0] && (
                <Link to="/article/$slug" params={{ slug: originals[0].slug }} className="group block overflow-hidden rounded-2xl">
                  <div className="overflow-hidden rounded-2xl">
                    <img src={originals[0].image} alt="" width={1200} height={750} className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <div className="mt-4">
                    <span className="inline-flex rounded-full bg-cyan-brand px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-navy">Investigation</span>
                    <h3 className="mt-3 font-display text-2xl font-bold leading-tight sm:text-3xl">{originals[0].title}</h3>
                    <p className="mt-2 opacity-80">{originals[0].excerpt}</p>
                    <div className="mt-3 text-xs opacity-70">{originals[0].authorName} · {originals[0].readMinutes} min read</div>
                  </div>
                </Link>
              )}
              <div className="space-y-5">
                {originals.slice(1).map((a) => (
                  <Link key={a.slug} to="/article/$slug" params={{ slug: a.slug }} className="group block border-b border-white/15 pb-5 last:border-0">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-brand">Exclusive</div>
                    <h4 className="mt-1.5 font-display text-lg font-bold leading-snug group-hover:text-cyan-brand">{a.title}</h4>
                    <p className="mt-1.5 line-clamp-2 text-sm opacity-75">{a.excerpt}</p>
                    <div className="mt-2 text-xs opacity-60">{a.authorName} · {a.readMinutes} min</div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {politics.length > 0 && (
          <section>
            <SectionHeading eyebrow="Power & Policy" title="Politics" viewAllHref="/politics" />
            <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
              <ArticleCard article={politics[0]} variant="feature" />
              <div className="space-y-5">
                {politics.slice(1).map((a) => <ArticleCard key={a.slug} article={a} variant="horizontal" />)}
              </div>
            </div>
          </section>
        )}

        {sports.length > 0 && (
          <section>
            <SectionHeading eyebrow="On the Field" title="Sports" viewAllHref="/sports" />
            <div className="grid gap-6 md:grid-cols-3">
              {sports.map((a) => <ArticleCard key={a.slug} article={a} />)}
            </div>
          </section>
        )}

        {lifestyle.length > 0 && (
          <section>
            <SectionHeading eyebrow="Culture, Health, Tech" title="Lifestyle" viewAllHref="/lifestyle" />
            <div className="grid gap-6 md:grid-cols-3">
              {lifestyle.map((a) => <ArticleCard key={a.slug} article={a} />)}
            </div>
          </section>
        )}

        {podcasts.length > 0 && (
          <section>
            <SectionHeading eyebrow="Listen & Watch" title="Podcasts" viewAllHref="/podcasts" />
            <div className="grid gap-6 lg:grid-cols-3">
              <Suspense fallback={<SectionFallback />}>
                {podcasts.slice(0, 3).map((p, i) => <PodcastCard key={p.id} {...p} featured={i === 0} />)}
              </Suspense>
            </div>
          </section>
        )}

        <section className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Reader Favourites" title="Most Read" />
            <ol className="space-y-5">
              {mostRead.map((a, i) => (
                <li key={a.slug} className="flex gap-5 border-b border-border pb-5 last:border-0">
                  <span className="font-display text-4xl font-bold text-gradient-brand leading-none">{String(i + 1).padStart(2, "0")}</span>
                  <Link to="/article/$slug" params={{ slug: a.slug }} className="group min-w-0 flex-1">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-brand">{a.category}</div>
                    <h3 className="mt-1 font-display text-base font-bold leading-snug group-hover:text-gradient-brand">{a.title}</h3>
                    <div className="mt-1.5 inline-flex items-center gap-1 text-xs text-muted-foreground"><Eye className="size-3" />{a.views.toLocaleString()} reads</div>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <SectionHeading eyebrow="Hand-picked" title="Editor's Picks" />
            <div className="space-y-5">
              {editorsPicks.map((a) => <ArticleCard key={a.slug} article={a} variant="horizontal" />)}
            </div>
          </div>
        </section>

        <Suspense fallback={<SectionFallback />}>
          <NewsletterCTA />
        </Suspense>

        <section className="rounded-2xl border border-border bg-card p-8 sm:p-10">
          <div className="grid items-center gap-6 sm:grid-cols-[1fr_auto]">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-brand">Follow</div>
              <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Join the stream on every platform</h2>
              <p className="mt-1 text-muted-foreground">Be first to see breaking stories, podcast drops and Originals.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {socials.map(({ Icon, href, label }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="group flex size-12 items-center justify-center rounded-xl border border-border transition-all hover:-translate-y-1 hover:border-cyan-brand hover:bg-gradient-cyan hover:text-primary-foreground">
                  <Icon className="size-5" />
                </a>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
