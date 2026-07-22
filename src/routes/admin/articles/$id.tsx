import { createFileRoute, notFound } from "@tanstack/react-router";
import { ArticleForm } from "@/components/admin/article-form";
import { adminGetArticle, adminGetAuthors } from "@/fns/admin";

export const Route = createFileRoute("/admin/articles/$id")({
  loader: async ({ params }) => {
    const [article, authors] = await Promise.all([
      adminGetArticle(params.id),
      adminGetAuthors(),
    ]);
    if (!article) throw notFound();
    return {
      article,
      authors: authors.map((a) => ({ id: a.id, name: a.name, slug: a.slug })),
    };
  },
  component: EditArticlePage,
});

function EditArticlePage() {
  const { article, authors } = Route.useLoaderData();
  return (
    <div className="p-8">
      <h1 className="mb-8 font-display text-3xl font-bold">Edit article</h1>
      <ArticleForm article={article} authors={authors} />
    </div>
  );
}
