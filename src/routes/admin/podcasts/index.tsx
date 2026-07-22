import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { adminCreatePodcast, adminDeletePodcast, adminGetPodcasts } from "@/fns/admin";

export const Route = createFileRoute("/admin/podcasts/")({
  loader: () => adminGetPodcasts(),
  component: AdminPodcastsPage,
});

function AdminPodcastsPage() {
  const initial = Route.useLoaderData();
  const [podcasts, setPodcasts] = useState(initial);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ youtubeId: "", title: "", category: "", description: "" });

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const row = await adminCreatePodcast(form);
    setPodcasts((prev) => [row, ...prev]);
    setOpen(false);
    setForm({ youtubeId: "", title: "", category: "", description: "" });
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this podcast?")) return;
    await adminDeletePodcast(id);
    setPodcasts((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Podcasts</h1>
          <p className="mt-1 text-muted-foreground">{podcasts.length} episodes</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-cyan text-primary-foreground"><Plus className="size-4" /> Add podcast</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New podcast</DialogTitle></DialogHeader>
            <form onSubmit={create} className="space-y-3">
              <div><Label>YouTube ID</Label><Input required placeholder="dQw4w9WgXcQ" value={form.youtubeId} onChange={(e) => setForm({ ...form, youtubeId: e.target.value })} /></div>
              <div><Label>Title</Label><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
              <div><Label>Category</Label><Input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
              <div><Label>Description</Label><Textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <Button type="submit" className="w-full">Create</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mt-8 space-y-3">
        {podcasts.map((p) => (
          <div key={p.id} className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4">
            <div className="min-w-0 flex-1">
              <div className="font-medium">{p.title}</div>
              <div className="text-xs text-muted-foreground">{p.category} · {p.youtubeId}</div>
              <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
            </div>
            <Button size="icon" variant="ghost" onClick={() => remove(p.id)}>
              <Trash2 className="size-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
