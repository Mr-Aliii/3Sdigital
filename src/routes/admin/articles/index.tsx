import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Pencil, Trash2, ExternalLink, Sparkles, Archive } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { adminDeleteArticle, adminGetArticles, adminUpdateArticle } from "@/fns/admin";

export const Route = createFileRoute("/admin/articles/")({
  loader: () => adminGetArticles(),
  component: AdminArticlesPage,
});

function AdminArticlesPage() {
  const initial = Route.useLoaderData();
  const [articles, setArticles] = useState(initial);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const categories = useMemo(() => Array.from(new Set(initial.map((article) => article.category))).sort(), [initial]);

  const visibleArticles = useMemo(() => {
    return articles.filter((article) => {
      const matchesSearch = [article.title, article.slug, article.authorName, article.category]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesStatus = statusFilter === "ALL" || article.status === statusFilter;
      const matchesCategory = categoryFilter === "ALL" || article.category === categoryFilter;
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [articles, search, statusFilter, categoryFilter]);

  const remove = async (id: string) => {
    if (!confirm("Delete this article?")) return;
    await adminDeleteArticle(id);
    setArticles((prev) => prev.filter((a) => a.id !== id));
  };

  const togglePublish = async (article: (typeof initial)[number]) => {
    const nextStatus = article.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const updated = await adminUpdateArticle({
      id: article.id,
      title: article.title,
      subtitle: article.subtitle,
      excerpt: article.excerpt,
      body: article.body,
      category: article.category,
      tags: article.tags,
      image: article.image,
      authorId: article.authorId,
      authorName: article.authorName,
      authorSlug: article.authorSlug,
      authorInitials: article.authorInitials,
      publishedAt: article.publishedAt,
      readMinutes: article.readMinutes,
      views: article.views,
      isBreaking: article.isBreaking,
      isOriginal: article.isOriginal,
      status: nextStatus,
      slug: article.slug,
    });
    setArticles((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Articles</h1>
          <p className="mt-1 text-muted-foreground">{initial.length} total articles · {visibleArticles.length} visible</p>
        </div>
        <Button asChild className="bg-gradient-cyan text-primary-foreground">
          <Link to="/admin/articles/new"><Plus className="size-4" /> New article</Link>
        </Button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Input placeholder="Search title, author, slug..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="PUBLISHED">Published</SelectItem>
            <SelectItem value="DRAFT">Draft</SelectItem>
            <SelectItem value="ARCHIVED">Archived</SelectItem>
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger>
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All categories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>{category}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-8 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Author</th>
              <th className="px-4 py-3 font-medium">Published</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleArticles.map((a) => (
              <tr key={a.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                <td className="px-4 py-3">
                  <div className="font-medium">{a.title}</div>
                  <div className="text-xs text-muted-foreground">/{a.slug}</div>
                </td>
                <td className="px-4 py-3">{a.category}</td>
                <td className="px-4 py-3">{a.authorName}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(a.publishedAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <Badge variant={a.status === "PUBLISHED" ? "default" : a.status === "ARCHIVED" ? "secondary" : "outline"}>{a.status}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-1">
                    <Button size="icon" variant="ghost" asChild>
                      <a href={`/article/${a.slug}`} target="_blank" rel="noreferrer"><ExternalLink className="size-4" /></a>
                    </Button>
                    <Button size="icon" variant="ghost" asChild>
                      <Link to="/admin/articles/$id" params={{ id: a.id }}><Pencil className="size-4" /></Link>
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => togglePublish(a)}>
                      {a.status === "PUBLISHED" ? <Archive className="size-4" /> : <Sparkles className="size-4" />}
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => remove(a.id)}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {visibleArticles.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">No articles match your filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
