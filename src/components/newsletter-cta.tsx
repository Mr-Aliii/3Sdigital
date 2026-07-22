import { useState } from "react";
import { Mail, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { subscribeNewsletter } from "@/lib/api";

export function   NewsletterCTA({ variant = "default" }: { variant?: "default" | "inline" }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return;
    if (!email.includes("@")) return;
    setError("");
    try {
      await subscribeNewsletter(email);
      setDone(true);
      setEmail("");
    } catch {
      setError("Could not subscribe. Please try again.");
    }
  };

  if (variant === "inline") {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 text-cyan-brand"><Mail className="size-4" /><span className="font-mono text-xs uppercase tracking-wider">The Stream</span></div>
        <h3 className="mt-2 font-display text-xl font-bold">Get the morning briefing</h3>
        <p className="mt-1 text-sm text-muted-foreground">Five stories that matter, delivered before 7am.</p>
        {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
        <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <div className="absolute left-[-9999px]" aria-hidden="true">
            <label tabIndex={-1} htmlFor="newsletter-website">Leave this empty</label>
            <input id="newsletter-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </div>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className="flex-1 w-2.5  rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-ring" />
          <Button type="submit" className="bg-gradient-cyan  text-primary-foreground hover:opacity-90">{done ? <><Check />Subscribed</> : "Subscribe"}</Button>
        </form>
      </div>
    );
  }

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-hero p-8 text-white shadow-elevated sm:p-12">
      <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-cyan-brand/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-royal/40 blur-3xl" />
      <div className="relative grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-center">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.2em] opacity-80">Newsletter</div>
          <h2 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">The day's most important stories — in five minutes.</h2>
          <p className="mt-3 max-w-xl text-base opacity-85">Join 240,000 readers receiving the 3S Digital morning briefing. Independent, ad-free, no fluff.</p>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <div className="absolute left-[-9999px]" aria-hidden="true">
            <label tabIndex={-1} htmlFor="newsletter-website-hero">Leave this empty</label>
            <input id="newsletter-website-hero" name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </div>
          {error && <p className="text-xs text-red-200">{error}</p>}
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email"
            className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-3.5 text-sm placeholder:text-white/60 backdrop-blur outline-none focus:border-cyan-brand" />
          <Button type="submit" size="lg" className="w-full bg-cyan-brand text-navy hover:bg-cyan-brand/90 font-semibold">
            {done ? <><Check />You're subscribed</> : "Subscribe to The Stream"}
          </Button>
          <p className="text-[11px] opacity-60">By subscribing you agree to our Privacy Policy. Unsubscribe anytime.</p>
        </form>
      </div>
    </section>
  );
}
