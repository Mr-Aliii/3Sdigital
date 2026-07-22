import { createFileRoute } from "@tanstack/react-router";
import { getAuthors } from "@/lib/api";

export const Route = createFileRoute("/about")({
  loader: () => getAuthors(),
  head: () => ({
    meta: [
      { title: "About — 3S Digital" },
      { name: "description", content: "3S Digital is an independent digital newsroom built for credibility, depth and speed. Meet the team behind Swift Solid Stream." },
      { property: "og:title", content: "About 3S Digital" },
      { property: "og:description", content: "Independent journalism, built digital-first." },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

function AboutPage() {
  const authors = Route.useLoaderData();

  return (
    <>
      <section className="border-b border-border bg-gradient-hero text-white">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:py-24">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-brand">About</div>
          <h1 className="mt-2 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">Built for the way the world reads now.</h1>
          <p className="mt-5 max-w-2xl text-lg opacity-85">3S Digital is an independent digital newsroom delivering credible, fast and future-ready journalism. Three principles guide everything we publish: <strong>Swift</strong>. <strong>Solid</strong>. <strong>Stream</strong>.</p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-14 space-y-14">
        <div className="grid gap-8 md:grid-cols-2">
          <section>
            <h2 className="font-display text-2xl font-bold">Our Mission</h2>
            <p className="mt-3 text-muted-foreground">To deliver journalism that is fast enough to matter, solid enough to trust, and continuous enough to follow a story from spark to consequence.</p>
          </section>
          <section>
            <h2 className="font-display text-2xl font-bold">Our Vision</h2>
            <p className="mt-3 text-muted-foreground">A digital-first newsroom where investigative depth, multimedia reporting and real-time coverage live under one editorial standard.</p>
          </section>
        </div>

        <section>
          <h2 className="font-display text-2xl font-bold border-b border-border pb-3">Editorial Standards</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              ["Independence", "We answer to readers, not advertisers or owners. Sponsored content is always labelled."],
              ["Verification", "Every claim is sourced. Anonymous sourcing requires editor approval and a paper trail."],
              ["Corrections", "We correct openly, promptly, and on the same page where the error appeared."],
            ].map(([t, d]) => (
              <li key={t} className="rounded-xl border border-border bg-card p-5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-brand">{t}</div>
                <p className="mt-2 text-sm text-muted-foreground">{d}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="team">
          <h2 className="font-display text-2xl font-bold border-b border-border pb-3">The Team</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {authors.map((a) => (
              <a key={a.slug} href={`/author/${a.slug}`} className="group rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:shadow-elevated">
                <div className="grid size-14 place-items-center rounded-full bg-gradient-brand font-display text-lg font-bold text-primary-foreground">{a.initials}</div>
                <div className="mt-3 font-display text-lg font-bold group-hover:text-cyan-brand">{a.name}</div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{a.role}</div>
                <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{a.bio}</p>
              </a>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
