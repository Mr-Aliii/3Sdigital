import { Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import { type Article, relativeTime } from "@/lib/data";

export function ArticleCard({ article, variant = "default" }: { article: Article; variant?: "default" | "compact" | "feature" | "horizontal" }) {

  if (variant === "compact") {
    return (
      <Link to="/article/$slug" params={{ slug: article.slug }} className="group flex gap-3 py-3 border-b border-border last:border-0">
        <img src={article.image} alt="" loading="lazy" width={120} height={90} className="h-20 w-28 shrink-0 rounded-md object-cover" />
        <div className="min-w-0">
          <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-brand">{article.category}</div>
          <h3 className="mt-1 line-clamp-3 text-sm font-semibold leading-snug group-hover:text-gradient-brand">{article.title}</h3>
          <div className="mt-1.5 text-xs text-muted-foreground">{relativeTime(article.publishedAt)}</div>
        </div>
      </Link>
    );
  }

  if (variant === "horizontal") {
    return (
      <Link to="/article/$slug" params={{ slug: article.slug }} className="group grid gap-5 sm:grid-cols-[minmax(0,1fr)_1.2fr]">
        <div className="overflow-hidden rounded-xl">
          <img src={article.image} alt="" loading="lazy" width={800} height={500} className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        </div>
        <div className="flex min-w-0 flex-col justify-center">
          <div className="text-xs font-mono uppercase tracking-wider text-cyan-brand">{article.category}</div>
          <h3 className="mt-2 font-display text-2xl font-bold leading-tight tracking-tight group-hover:text-gradient-brand sm:text-3xl">{article.title}</h3>
          <p className="mt-3 line-clamp-3 text-muted-foreground">{article.excerpt}</p>
          <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{article.authorName}</span>
            <span>·</span>
            <span>{relativeTime(article.publishedAt)}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1"><Clock className="size-3" />{article.readMinutes} min</span>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "feature") {
    return (
      <Link to="/article/$slug" params={{ slug: article.slug }} className="group relative block overflow-hidden rounded-2xl shadow-elevated">
        <img src={article.image} alt="" loading="lazy" width={1600} height={900} className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
          {article.isOriginal && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-brand/90 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-navy">3S Originals</span>
          )}
          {!article.isOriginal && (
            <span className="inline-flex rounded bg-white/15 px-2 py-1 text-[10px] font-mono uppercase tracking-wider backdrop-blur">{article.category}</span>
          )}
          <h2 className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight sm:text-4xl">{article.title}</h2>
          <p className="mt-2 hidden max-w-2xl text-white/80 sm:block">{article.excerpt}</p>
          <div className="mt-3 flex items-center gap-3 text-xs text-white/70">
            <span>{article.authorName}</span><span>·</span><span>{relativeTime(article.publishedAt)}</span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to="/article/$slug" params={{ slug: article.slug }} className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card transition-all hover:-translate-y-1 hover:shadow-elevated">
      <div className="overflow-hidden">
        <img src={article.image} alt="" loading="lazy" width={800} height={500} className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-brand">{article.category}</div>
        <h3 className="mt-2 line-clamp-2 font-display text-lg font-bold leading-snug tracking-tight">{article.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{article.excerpt}</p>
        <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground">
          <span>{article.authorName}</span>
          <span className="inline-flex items-center gap-1"><Clock className="size-3" />{article.readMinutes} min</span>
        </div>
      </div>
    </Link>
  );
}
