import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Users, Podcast, Mail, MessageSquare, Eye, Plus, Radio, Clock, Sparkles, CalendarCheck, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adminGetDashboard } from "@/fns/admin";

export const Route = createFileRoute("/admin/")({
  loader: () => adminGetDashboard(),
  component: AdminDashboard,
});

const cards = [
  { key: "published", label: "Published", icon: FileText, color: "text-cyan-brand" },
  { key: "breaking", label: "Breaking Live", icon: Radio, color: "text-red-500" },
  { key: "drafts", label: "Drafts", icon: FileText, color: "text-amber-500" },
  { key: "authors", label: "Authors", icon: Users, color: "text-violet-500" },
  { key: "podcasts", label: "Podcasts", icon: Podcast, color: "text-pink-500" },
  { key: "subscribers", label: "Subscribers", icon: Mail, color: "text-emerald-500" },
  { key: "messages", label: "Messages", icon: MessageSquare, color: "text-orange-500" },
] as const;

function AdminDashboard() {
  const { stats, recentArticles, reminders } = Route.useLoaderData();

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Dashboard</h1>
          <p className="mt-1 text-muted-foreground">Manage your newsroom with the latest editorial insights and reminders.</p>
        </div>
        <Button asChild className="bg-gradient-cyan text-primary-foreground">
          <Link to="/admin/articles/new"><Plus className="size-4" /> New article</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ key, label, icon: Icon, color }) => (
          <div key={key} className="rounded-xl border border-border bg-card p-5 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{label}</span>
              <Icon className={`size-4 ${color}`} />
            </div>
            <div className="mt-2 font-display text-3xl font-bold">{stats[key]}</div>
          </div>
        ))}
        <div className="rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total views</span>
            <Eye className="size-4 text-cyan-brand" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold">{stats.totalViews.toLocaleString()}</div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <section className="rounded-xl border border-border bg-card p-6 shadow-card">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Recent activity</p>
              <h2 className="mt-1 text-2xl font-semibold">Recent articles</h2>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
              <Clock className="size-4" /> Updated first
            </div>
          </div>

          <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-background">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/50 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Published</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentArticles.map((article) => (
                  <tr key={article.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                    <td className="px-4 py-3">
                      <div className="font-medium line-clamp-2">{article.title}</div>
                      <div className="text-xs text-muted-foreground">/{article.slug}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-1 text-[11px] font-semibold ${article.status === "PUBLISHED" ? "bg-emerald-100 text-emerald-700" : article.status === "ARCHIVED" ? "bg-slate-100 text-slate-700" : "bg-amber-100 text-amber-700"}`}>
                        {article.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(article.publishedAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Button asChild size="icon" variant="ghost">
                          <Link to="/admin/articles/$id" params={{ id: article.id }}><Plus className="size-4 rotate-45" /></Link>
                        </Button>
                        <Button asChild size="icon" variant="ghost">
                          <a href={`/article/${article.slug}`} target="_blank" rel="noreferrer"><Sparkles className="size-4" /></a>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <div className="flex items-center gap-3 text-cyan-brand">
              <CalendarCheck className="size-5" />
              <div>
                <p className="text-sm font-semibold">Scheduled publishes</p>
                <p className="text-xs text-muted-foreground">Future articles ready to go live</p>
              </div>
            </div>
            <div className="mt-5 text-3xl font-display font-bold">{reminders.scheduledCount}</div>
            <div className="mt-4 space-y-3 text-sm text-muted-foreground">
              {reminders.scheduledArticles.length > 0 ? (
                reminders.scheduledArticles.map((article) => (
                  <div key={article.id} className="rounded-2xl border border-border bg-background px-3 py-2">
                    <div className="font-medium">{article.title}</div>
                    <div className="text-xs text-muted-foreground">Publishes {new Date(article.publishedAt).toLocaleDateString()}</div>
                  </div>
                ))
              ) : (
                <p>No scheduled publishes found.</p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <div className="flex items-center gap-3 text-orange-500">
              <AlertCircle className="size-5" />
              <div>
                <p className="text-sm font-semibold">Publishing reminders</p>
                <p className="text-xs text-muted-foreground">Drafts that may need attention</p>
              </div>
            </div>
            <div className="mt-5 text-3xl font-display font-bold">{reminders.staleDraftCount}</div>
            <div className="mt-4 space-y-3 text-sm text-muted-foreground">
              {reminders.staleDrafts.length > 0 ? (
                reminders.staleDrafts.map((article) => (
                  <div key={article.id} className="rounded-2xl border border-border bg-background px-3 py-2">
                    <div className="font-medium">{article.title}</div>
                    <div className="text-xs text-muted-foreground">Updated {new Date(article.updatedAt).toLocaleDateString()}</div>
                  </div>
                ))
              ) : (
                <p>No stale drafts at the moment.</p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
