import { createFileRoute } from "@tanstack/react-router";
import { ArticleForm } from "@/components/admin/article-form";
import { adminGetAuthors } from "@/fns/admin";

export const Route = createFileRoute("/admin/articles/new")({
  loader: async () => {
    const authors = await adminGetAuthors();
    return authors.map((a) => ({ id: a.id, name: a.name, slug: a.slug }));
  },
  component: NewArticlePage,
});

function NewArticlePage() {
  const authors = Route.useLoaderData();
  return (
    <div className="p-8">
      <h1 className="mb-8 font-display text-3xl font-bold">New article</h1>
      <ArticleForm authors={authors} />
    </div>
  );
}
