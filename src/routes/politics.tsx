import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/category-page";
import { getPublishedArticlesByCategory } from "@/lib/api";

export const Route = createFileRoute("/politics")({
  loader: async () => {
    const [politics, world] = await Promise.all([
      getPublishedArticlesByCategory("Politics"),
      getPublishedArticlesByCategory("World"),
    ]);
    return [...politics, ...world].sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
  },
  head: () => ({
    meta: [
      { title: "Politics — 3S Digital" },
      { name: "description", content: "Political coverage, election analysis and constitutional affairs from the 3S Digital newsroom." },
      { property: "og:title", content: "Politics — 3S Digital" },
      { property: "og:description", content: "Political coverage and analysis." },
      { property: "og:url", content: "/politics" },
    ],
    links: [{ rel: "canonical", href: "/politics" }],
  }),
  component: PoliticsPage,
});

function PoliticsPage() {
  const list = Route.useLoaderData();
  return <CategoryPage title="Politics" eyebrow="Power & Policy" description="Elections, parliaments and the people shaping public policy." list={list} />;
}
