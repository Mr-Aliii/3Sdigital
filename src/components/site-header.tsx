import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Search, Moon, Sun, Menu, X, Mail } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import logo from "@/assets/logo.png";
import { useTheme } from "./theme-provider";
import { Button } from "@/components/ui/button";

const NAV = [
  { label: "Home", to: "/" },
  { label: "Latest", to: "/latest" },
  { label: "Politics", to: "/politics" },
  { label: "Sports", to: "/sports" },
  { label: "Lifestyle", to: "/lifestyle" },
  { label: "Podcasts", to: "/podcasts" },
  { label: "Opinion", to: "/opinion" },
  { label: "3S Originals", to: "/originals" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
] as const;

export function SiteHeader() {
  const { theme, toggle } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  const handleEscape = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") {
      setOpen(false);
      setSearchOpen(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [handleEscape]);

  const isActive = (to: string) => path === to || (to !== "/" && path.startsWith(to));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate({ to: "/search", search: { q } });
    setSearchOpen(false);
    setOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all ${
        scrolled
          ? "border-b border-border bg-background/85 backdrop-blur-xl shadow-card"
          : "bg-background"
      }`}
    >
      <div className="border-b border-border/60 bg-gradient-brand text-primary-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 text-xs">
          <div className="flex items-center gap-2 font-mono uppercase tracking-wider">
            <span className="live-dot" /> Live
            <span className="opacity-70">·</span>
            <span className="opacity-90">Swift · Solid · Stream</span>
          </div>
          <div className="hidden sm:block opacity-90">{new Date().toUTCString().slice(0, 22)}</div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <img src={logo} alt="3S Digital logo" width={40} height={40} className="h-10 w-10 object-contain" />
          <div className="leading-tight">
            <div className="font-display text-xl font-bold tracking-tight">3S Digital</div>
            <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground">Swift Solid Stream</div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-0.5" aria-label="Main navigation">
          {NAV.map((n) => {
            const active = isActive(n.to);
            return (
              <Link
                key={n.to}
                to={n.to}
                aria-current={active ? "page" : undefined}
                className={`relative px-3 py-2 text-sm font-medium transition-colors ${
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {n.label}
                {active && <span className="absolute inset-x-3 -bottom-0.5 h-0.5 bg-gradient-cyan" aria-hidden="true" />}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Search" onClick={() => setSearchOpen((s) => !s)}>
            <Search />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={toggle}>
            {theme === "dark" ? <Sun /> : <Moon />}
          </Button>
          <Button asChild size="sm" className="hidden md:inline-flex bg-gradient-cyan text-primary-foreground hover:opacity-90">
            <Link to="/newsletter"><Mail className="mr-1.5" />Subscribe</Link>
          </Button>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu">
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-border bg-background">
          <form onSubmit={submit} className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3">
            <Search className="size-4 text-muted-foreground" />
            <input
              ref={searchInputRef}
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search stories, podcasts, authors…"
              aria-label="Search stories, podcasts, and authors"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <Button type="submit" size="sm">Search</Button>
          </form>
        </div>
      )}

      {open && (
        <div id="mobile-menu" ref={mobileMenuRef} role="dialog" aria-label="Mobile navigation" className="lg:hidden border-t border-border bg-background">
          <nav className="mx-auto grid max-w-7xl grid-cols-2 gap-1 p-3">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                aria-current={isActive(n.to) ? "page" : undefined}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-secondary"
              >
                {n.label}
              </Link>
            ))}
            <Link
              to="/newsletter"
              onClick={() => setOpen(false)}
              className="col-span-2 mt-1 rounded-md bg-gradient-cyan px-3 py-2.5 text-center text-sm font-semibold text-primary-foreground"
            >
              Subscribe to Newsletter
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
