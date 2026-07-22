import { createFileRoute } from "@tanstack/react-router";
import { PodcastCard } from "@/components/podcast-card";
import { NewsletterCTA } from "@/components/newsletter-cta";
import { getPodcasts } from "@/lib/api";

export const Route = createFileRoute("/podcasts")({
  loader: () => getPodcasts(),
  head: () => ({
    meta: [
      { title: "Podcasts — 3S Digital" },
      { name: "description", content: "Watch and listen to 3S Digital podcasts. Episodes embedded directly — no need to leave the page." },
      { property: "og:title", content: "Podcasts — 3S Digital" },
      { property: "og:description", content: "Watch and listen — embedded podcasts from 3S Digital." },
      { property: "og:url", content: "/podcasts" },
    ],
    links: [{ rel: "canonical", href: "/podcasts" }],
  }),
  component: PodcastsPage,
});

function PodcastsPage() {
  const podcasts = Route.useLoaderData();
  const featured = podcasts[0];
  const rest = podcasts.slice(1);
  const cats = Array.from(new Set(podcasts.map((p) => p.category)));

  return (
    <>
      <section className="border-b border-border bg-gradient-hero text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:py-20">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-brand">Listen & Watch</div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-6xl">Podcasts</h1>
          <p className="mt-3 max-w-2xl text-lg opacity-85">In-depth conversations with the people, policy-makers and reporters behind the day's biggest stories.</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 space-y-12">
        {featured && (
          <section>
            <h2 className="mb-4 font-display text-xl font-bold uppercase tracking-wider text-muted-foreground">Featured Episode</h2>
            <PodcastCard {...featured} featured />
          </section>
        )}

        <section>
          <h2 className="mb-2 font-display text-2xl font-bold border-b border-border pb-3">Latest Episodes</h2>
          <div className="mt-6 flex flex-wrap gap-2">
            {cats.map((c) => (
              <span key={c} className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium">{c}</span>
            ))}
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => <PodcastCard key={p.id} {...p} />)}
          </div>
        </section>

        <NewsletterCTA />
      </div>
    </>
  );
}
