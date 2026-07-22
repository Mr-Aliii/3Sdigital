import { Play } from "lucide-react";

export function PodcastCard({ id, title, category, description, featured = false }: { id: string; title: string; category: string; description: string; featured?: boolean }) {
  return (
    <article className={`group overflow-hidden rounded-xl border border-border bg-card shadow-card ${featured ? "lg:col-span-2" : ""}`}>
      <div className="relative aspect-video w-full overflow-hidden bg-navy">
        <iframe
          src={`https://www.youtube.com/embed/${id}`}
          title={title}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-cyan-brand">
          <Play className="size-3" /> {category} · Podcast
        </div>
        <h3 className="mt-2 font-display text-lg font-bold leading-snug">{title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">{description}</p>
      </div>
    </article>
  );
}
