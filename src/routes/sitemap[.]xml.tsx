import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SITE_URL } from "@/lib/seo";
import { getSitemapData } from "@/lib/api";

const BASE_URL = SITE_URL;

interface SitemapEntry { path: string; lastmod?: string; changefreq?: "daily" | "weekly" | "monthly"; priority?: string; }

const STATIC_ENTRIES: SitemapEntry[] = [
  { path: "/", changefreq: "daily", priority: "1.0" },
  { path: "/latest", changefreq: "daily", priority: "0.9" },
  { path: "/politics", changefreq: "daily", priority: "0.8" },
  { path: "/sports", changefreq: "daily", priority: "0.8" },
  { path: "/lifestyle", changefreq: "daily", priority: "0.8" },
  { path: "/podcasts", changefreq: "weekly", priority: "0.8" },
  { path: "/opinion", changefreq: "weekly", priority: "0.7" },
  { path: "/originals", changefreq: "weekly", priority: "0.9" },
  { path: "/about", changefreq: "monthly", priority: "0.5" },
  { path: "/contact", changefreq: "monthly", priority: "0.4" },
  { path: "/newsletter", changefreq: "monthly", priority: "0.5" },
  { path: "/editorial-policy", changefreq: "monthly", priority: "0.3" },
  { path: "/corrections-policy", changefreq: "monthly", priority: "0.3" },
  { path: "/fact-checking-policy", changefreq: "monthly", priority: "0.3" },
  { path: "/privacy", changefreq: "monthly", priority: "0.3" },
  { path: "/terms", changefreq: "monthly", priority: "0.3" },
];

function generateSitemapXml(entries: SitemapEntry[]): string {
  const urls = entries.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ].filter(Boolean).join("\n"),
  );

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

function generateMinimalSitemap(): string {
  const minimalEntries: SitemapEntry[] = [
    { path: "/", changefreq: "daily", priority: "1.0" },
    { path: "/latest", changefreq: "daily", priority: "0.9" },
    { path: "/podcasts", changefreq: "weekly", priority: "0.8" },
    { path: "/about", changefreq: "monthly", priority: "0.5" },
    { path: "/contact", changefreq: "monthly", priority: "0.4" },
    { path: "/privacy", changefreq: "monthly", priority: "0.3" },
  ];
  return generateSitemapXml(minimalEntries);
}

export const Route = createFileRoute("/sitemap.xml")({
  component: SitemapComponent,
});

function SitemapComponent() {
  const { data, isError } = useQuery({
    queryKey: ['sitemap'],
    queryFn: getSitemapData,
  });

  let xml: string;

  if (isError || !data) {
    xml = generateMinimalSitemap();
  } else {
    const entries: SitemapEntry[] = [
      ...STATIC_ENTRIES,
      ...data.articles.map((a) => ({
        path: `/article/${a.slug}`,
        lastmod: a.publishedAt.slice(0, 10),
        changefreq: "weekly" as const,
        priority: "0.7",
      })),
      ...data.authors.map((a) => ({
        path: `/author/${a.slug}`,
        changefreq: "weekly" as const,
        priority: "0.5",
      })),
    ];
    xml = generateSitemapXml(entries);
  }

  return (
    <pre style={{ margin: 0, padding: 0 }}>
      {xml}
    </pre>
  );
}
