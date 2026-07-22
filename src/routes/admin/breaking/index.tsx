import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2, Pencil, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  adminCreateBreakingHeadline,
  adminDeleteBreakingHeadline,
  adminGetArticles,
  adminGetBreakingHeadlines,
  adminUpdateBreakingHeadline,
} from "@/fns/admin";

export const Route = createFileRoute("/admin/breaking/")({
  loader: async () => {
    const [headlines, articles] = await Promise.all([
      adminGetBreakingHeadlines(),
      adminGetArticles(),
    ]);
    return { headlines, articles };
  },
  component: AdminBreakingPage,
});

type HeadlineRow = Awaited<ReturnType<typeof adminGetBreakingHeadlines>>[number];

const emptyForm = {
  title: "",
  category: "Breaking",
  linkUrl: "",
  sortOrder: 0,
  isActive: true,
};

function AdminBreakingPage() {
  const { headlines: initial, articles } = Route.useLoaderData();
  const [headlines, setHeadlines] = useState(initial);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<HeadlineRow | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [articlePick, setArticlePick] = useState("");

  const publishedArticles = articles.filter((a) => a.status === "PUBLISHED");

  const resetForm = () => {
    setForm(emptyForm);
    setEditing(null);
    setArticlePick("");
  };

  const openCreate = () => {
    resetForm();
    setForm({ ...emptyForm, sortOrder: headlines.length });
    setOpen(true);
  };

  const openEdit = (row: HeadlineRow) => {
    setEditing(row);
    setForm({
      title: row.title,
      category: row.category,
      linkUrl: row.linkUrl,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    });
    setOpen(true);
  };

  const applyArticle = (slug: string) => {
    setArticlePick(slug);
    const article = publishedArticles.find((a) => a.slug === slug);
    if (!article) return;
    setForm((f) => ({
      ...f,
      title: article.title,
      category: article.category,
      linkUrl: `/article/${article.slug}`,
    }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      const row = await adminUpdateBreakingHeadline({ ...form, id: editing.id });
      setHeadlines((prev) => prev.map((h) => (h.id === row.id ? row : h)).sort((a, b) => a.sortOrder - b.sortOrder));
    } else {
      const row = await adminCreateBreakingHeadline(form);
      setHeadlines((prev) => [...prev, row].sort((a, b) => a.sortOrder - b.sortOrder));
    }
    setOpen(false);
    resetForm();
  };

  const remove = async (id: string) => {
    if (!confirm("Remove this breaking headline from the ticker?")) return;
    await adminDeleteBreakingHeadline(id);
    setHeadlines((prev) => prev.filter((h) => h.id !== id));
  };

  const toggleActive = async (row: HeadlineRow) => {
    const updated = await adminUpdateBreakingHeadline({
      id: row.id,
      title: row.title,
      category: row.category,
      linkUrl: row.linkUrl,
      sortOrder: row.sortOrder,
      isActive: !row.isActive,
    });
    setHeadlines((prev) => prev.map((h) => (h.id === updated.id ? updated : h)));
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-breaking">
            <Radio className="size-5" />
            <h1 className="font-display text-3xl font-bold">Breaking Headlines</h1>
          </div>
          <p className="mt-1 max-w-2xl text-muted-foreground">
            Manage the scrolling breaking news ticker at the top of the homepage. Lower sort order appears first.
          </p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
          <DialogTrigger asChild>
            <Button onClick={openCreate} className="bg-gradient-cyan text-primary-foreground">
              <Plus className="size-4" /> Add headline
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit headline" : "New breaking headline"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
              {!editing && publishedArticles.length > 0 && (
                <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-3">
                  <Label>Quick fill from article (optional)</Label>
                  <Select value={articlePick} onValueChange={applyArticle}>
                    <SelectTrigger><SelectValue placeholder="Pick a published article" /></SelectTrigger>
                    <SelectContent>
                      {publishedArticles.map((a) => (
                        <SelectItem key={a.id} value={a.slug}>{a.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="title">Headline text</Label>
                <Input id="title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="category">Category label</Label>
                  <Input id="category" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Politics, Sports..." />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sortOrder">Sort order</Label>
                  <Input id="sortOrder" type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="linkUrl">Link URL</Label>
                <Input id="linkUrl" required value={form.linkUrl} onChange={(e) => setForm({ ...form, linkUrl: e.target.value })} placeholder="/article/your-story-slug" />
                <p className="text-xs text-muted-foreground">Use `/article/slug` for internal stories or a full https:// URL for external links.</p>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
                Show on homepage ticker
              </label>
              <Button type="submit" className="w-full bg-gradient-cyan text-primary-foreground">
                {editing ? "Save changes" : "Add to ticker"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mt-8 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium">Headline</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Link</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {headlines.map((h) => (
              <tr key={h.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 font-mono text-muted-foreground">{h.sortOrder}</td>
                <td className="px-4 py-3 max-w-xs">
                  <div className="line-clamp-2 font-medium">{h.title}</div>
                </td>
                <td className="px-4 py-3">{h.category}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground max-w-[140px] truncate">{h.linkUrl}</td>
                <td className="px-4 py-3">
                  <button type="button" onClick={() => toggleActive(h)}>
                    <Badge variant={h.isActive ? "default" : "secondary"}>{h.isActive ? "Live" : "Hidden"}</Badge>
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(h)}>
                      <Pencil className="size-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => remove(h.id)}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {headlines.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                  No breaking headlines yet. Add one to populate the homepage ticker.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-6 rounded-xl border border-dashed border-border bg-card/50 p-4 text-sm text-muted-foreground">
        <strong className="text-foreground">Preview tip:</strong> Only headlines marked <em>Live</em> appear in the scrolling banner. The ticker loops continuously on the homepage.
      </div>
    </div>
  );
}
