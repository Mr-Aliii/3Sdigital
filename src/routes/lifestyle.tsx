import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/category-page";
import { getPublishedArticlesByCategory } from "@/lib/api";

export const Route = createFileRoute("/lifestyle")({
  loader: async () => {
    const [lifestyle, tech] = await Promise.all([
      getPublishedArticlesByCategory("Lifestyle"),
      getPublishedArticlesByCategory("Technology"),
    ]);
    return [...lifestyle, ...tech].sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
  },
  head: () => ({
    meta: [
      { title: "Lifestyle — 3S Digital" },
      { name: "description", content: "Culture, health, technology and modern life from 3S Digital." },
      { property: "og:title", content: "Lifestyle — 3S Digital" },
      { property: "og:url", content: "/lifestyle" },
    ],
    links: [{ rel: "canonical", href: "/lifestyle" }],
  }),
  component: LifestylePage,
});

function LifestylePage() {
  const list = Route.useLoaderData();
  return <CategoryPage title="Lifestyle" eyebrow="Culture, Health, Tech" description="Culture, cities, wellness and the way we live now." list={list} />;
}
