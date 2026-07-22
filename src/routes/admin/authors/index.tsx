import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { adminCreateAuthor, adminDeleteAuthor, adminGetAuthors } from "@/fns/admin";

export interface AdminAuthor {
  id: string;
  slug: string;
  name: string;
  role: string;
  bio: string;
  initials: string;
  twitter?: string;
  linkedin?: string;
  articleCount?: number;
}

export const Route = createFileRoute("/admin/authors/")({
  loader: () => adminGetAuthors(),
  component: AdminAuthorsPage,
});

function AdminAuthorsPage() {
  const initial = Route.useLoaderData();
  const [authors, setAuthors] = useState<AdminAuthor[]>(initial);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", role: "", bio: "", initials: "", twitter: "", linkedin: "" });

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const row = await adminCreateAuthor(form);
    setAuthors((prev) => [...prev, { ...row, articleCount: 0 }]);
    setOpen(false);
    setForm({ name: "", role: "", bio: "", initials: "", twitter: "", linkedin: "" });
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this author?")) return;
    try {
      await adminDeleteAuthor(id);
      setAuthors((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Cannot delete author");
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Authors</h1>
          <p className="mt-1 text-muted-foreground">{authors.length} journalists</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-cyan text-primary-foreground"><Plus className="size-4" /> Add author</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New author</DialogTitle></DialogHeader>
            <form onSubmit={create} className="space-y-3">
              <div><Label>Name</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><Label>Role</Label><Input required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} /></div>
              <div><Label>Initials</Label><Input required maxLength={4} value={form.initials} onChange={(e) => setForm({ ...form, initials: e.target.value })} /></div>
              <div><Label>Bio</Label><Textarea required value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></div>
              <Button type="submit" className="w-full">Create</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {authors.map((a) => (
          <div key={a.id} className="flex items-start justify-between rounded-xl border border-border bg-card p-5">
            <div>
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-full bg-gradient-brand font-display text-sm font-bold text-primary-foreground">{a.initials}</div>
                <div>
                  <div className="font-semibold">{a.name}</div>
                  <div className="text-xs text-muted-foreground">{a.role}</div>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{a.bio}</p>
              <div className="mt-2 text-xs text-muted-foreground">{a.articleCount || 0} articles · /{a.slug}</div>
            </div>
            <Button size="icon" variant="ghost" onClick={() => remove(a.id)}>
              <Trash2 className="size-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}