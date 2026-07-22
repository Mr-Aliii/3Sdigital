import { Link } from "@tanstack/react-router";
import { useRef, useEffect, useState } from "react";
import type { BreakingHeadline } from "@/lib/types";

function HeadlineLink({ headline }: { headline: Pick<BreakingHeadline, "title" | "category" | "linkUrl"> }) {
  const inner = (
    <>
      <span className="font-mono text-[10px] uppercase text-cyan-brand mr-2">{headline.category}</span>
      {headline.title}
    </>
  );

  if (headline.linkUrl.startsWith("http")) {
    return (
      <a href={headline.linkUrl} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap text-muted-foreground hover:text-foreground">
        {inner}
      </a>
    );
  }

  if (headline.linkUrl.startsWith("/article/")) {
    const slug = headline.linkUrl.replace("/article/", "").replace(/\/+$/, "");
    if (slug) {
      return (
        <Link to="/article/$slug" params={{ slug }} className="whitespace-nowrap text-muted-foreground hover:text-foreground">
          {inner}
        </Link>
      );
    }
    return (
      <a href={headline.linkUrl} className="whitespace-nowrap text-muted-foreground hover:text-foreground">
        {inner}
      </a>
    );
  }

  return (
    <a href={headline.linkUrl} className="whitespace-nowrap text-muted-foreground hover:text-foreground">
      {inner}
    </a>
  );
}

export function BreakingBanner({ headlines }: { headlines: Pick<BreakingHeadline, "id" | "title" | "category" | "linkUrl">[] }) {
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || headlines.length === 0) return;

    const halfWidth = track.scrollWidth / 2;
    if (halfWidth === 0) return;
    const speed = 80;

    let animOffset = offset;

    const animate = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const delta = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      if (!isPaused) {
        animOffset -= (speed * delta) / 1000;
        if (Math.abs(animOffset) >= halfWidth) {
          animOffset += halfWidth;
        }
        setOffset(animOffset);
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      lastTimeRef.current = 0;
    };
  }, [headlines.length, isPaused]);

  if (headlines.length === 0) return null;

  const loop = [...headlines, ...headlines];

  return (
    <div className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 text-sm">
        <span className="inline-flex shrink-0 items-center gap-2 rounded bg-breaking px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-white">
          <span className="live-dot bg-white/90" />Breaking
        </span>
        <div
          className="relative flex-1 overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div
            ref={trackRef}
            className="flex w-max gap-10"
            style={{ transform: `translateX(${offset}px)` }}
          >
            {loop.map((h, i) => (
              <HeadlineLink key={`${h.id}-${i}`} headline={h} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
