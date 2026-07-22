import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/category-page";
import { getPublishedArticlesByCategory } from "@/lib/api";

export const Route = createFileRoute("/opinion")({
  loader: () => getPublishedArticlesByCategory("Opinion"),
  head: () => ({
    meta: [
      { title: "Opinion — 3S Digital" },
      { name: "description", content: "Opinion and commentary from the 3S Digital newsroom." },
      { property: "og:title", content: "Opinion — 3S Digital" },
      { property: "og:url", content: "/opinion" },
    ],
    links: [{ rel: "canonical", href: "/opinion" }],
  }),
  component: OpinionPage,
});

function OpinionPage() {
  const list = Route.useLoaderData();
  return <CategoryPage title="Opinion" eyebrow="Views & Voices" description="Commentary, analysis and perspectives on the stories that matter." list={list} />;
}
