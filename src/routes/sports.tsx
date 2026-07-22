import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/category-page";
import { getPublishedArticlesByCategory } from "@/lib/api";

export const Route = createFileRoute("/sports")({
  loader: () => getPublishedArticlesByCategory("Sports"),
  head: () => ({
    meta: [
      { title: "Sports — 3S Digital" },
      { name: "description", content: "Sports coverage, match reports and analysis from the 3S Digital newsroom." },
      { property: "og:title", content: "Sports — 3S Digital" },
      { property: "og:url", content: "/sports" },
    ],
    links: [{ rel: "canonical", href: "/sports" }],
  }),
  component: SportsPage,
});

function SportsPage() {
  const list = Route.useLoaderData();
  return <CategoryPage title="Sports" eyebrow="On the Field" description="Match reports, transfers and the business of sport." list={list} />;
}
