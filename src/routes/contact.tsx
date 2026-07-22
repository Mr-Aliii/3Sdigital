import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitContactMessage } from "@/lib/api";
import { getSeoHead } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () =>
    getSeoHead({
      title: "Contact — 3S Digital",
      description:
        "Get in touch with the 3S Digital newsroom. Story tips, feedback, partnerships and press inquiries — we read every message.",
      path: "/contact",
    }),
  component: ContactPage,
});

function ContactPage() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return;
    setLoading(true);
    setError("");
    try {
      await submitContactMessage(form);
      setSent(true);
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="border-b border-border bg-gradient-hero text-white">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:py-20">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-brand">Get in touch</div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-6xl">Contact the newsroom</h1>
          <p className="mt-3 max-w-2xl text-lg opacity-85">Story tips, feedback, partnerships and press inquiries — we read every message.</p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-card">
            <h2 className="font-display text-xl font-bold">Send us a message</h2>
            {error && <p className="mt-3 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field label="Name" type="text" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
              <Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
            </div>
            <div className="mt-4"><Field label="Subject" type="text" value={form.subject} onChange={(v) => setForm({ ...form, subject: v })} /></div>
            <div className="mt-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Message</span>
                <textarea required rows={6} maxLength={2000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-ring" />
              </label>
            </div>
            <div className="absolute left-[-9999px]" aria-hidden="true">
              <label tabIndex={-1} htmlFor="website">Leave this empty</label>
              <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
            </div>
            <Button type="submit" disabled={loading} className="mt-5 bg-gradient-cyan text-primary-foreground hover:opacity-90">
              <Send className="size-4" /> {sent ? "Message sent" : loading ? "Sending..." : "Send message"}
            </Button>
          </form>

          <aside className="space-y-6">
            <Info Icon={Mail} title="Newsroom" lines={["newsroom@3sdigital.com", "tips@3sdigital.com"]} />
            <Info Icon={Phone} title="Press desk" lines={["+1 (212) 555-0193", "Mon–Fri, 9am–6pm"]} />
            <Info Icon={MapPin} title="Office" lines={["3S Digital Tower", "404 Stream Avenue, Floor 12"]} />

            <div id="feedback" className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-display text-lg font-bold">Feedback & corrections</h3>
              <p className="mt-1 text-sm text-muted-foreground">Spotted an error? Email <a className="text-cyan-brand underline" href="mailto:corrections@3sdigital.com">corrections@3sdigital.com</a>.</p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

function Field({ label, type, value, onChange }: { label: string; type: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input type={type} required maxLength={200} value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-ring" />
    </label>
  );
}

function Info({ Icon, title, lines }: { Icon: React.ComponentType<{ className?: string }>; title: string; lines: string[] }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center gap-2 text-cyan-brand"><Icon className="size-4" /><span className="font-mono text-[10px] uppercase tracking-wider">{title}</span></div>
      <div className="mt-2 space-y-0.5 text-sm">{lines.map((l) => <div key={l}>{l}</div>)}</div>
    </div>
  );
}
