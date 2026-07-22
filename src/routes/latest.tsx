import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/category-page";
import { getPublishedArticles } from "@/lib/api";

export const Route = createFileRoute("/latest")({
  loader: () => getPublishedArticles(),
  head: () => ({
    meta: [
      { title: "Latest News — 3S Digital" },
      { name: "description", content: "The latest stories from 3S Digital across politics, sports, lifestyle, business and world news." },
      { property: "og:title", content: "Latest News — 3S Digital" },
      { property: "og:description", content: "The latest stories from 3S Digital." },
      { property: "og:url", content: "/latest" },
    ],
    links: [{ rel: "canonical", href: "/latest" }],
  }),
  component: LatestPage,
});

function LatestPage() {
  const articles = Route.useLoaderData();
  return <CategoryPage title="Latest News" eyebrow="The Stream" description="Real-time stories from across the 3S Digital newsroom." list={articles} />;
}
