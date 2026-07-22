import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Twitter, Youtube, Linkedin } from "lucide-react";
import logo from "@/assets/logo.png";

const cols = [
  { title: "Company", links: [["About Us", "/about"], ["Our Team", "/about#team"], ["Contact Us", "/contact"], ["Feedback", "/contact#feedback"]] },
  { title: "Sections", links: [["Latest News", "/latest"], ["Politics", "/politics"], ["Sports", "/sports"], ["Lifestyle", "/lifestyle"], ["Podcasts", "/podcasts"], ["Opinion", "/opinion"], ["3S Originals", "/originals"]] },
  { title: "Policies", links: [["Privacy Policy", "/privacy"], ["Terms & Conditions", "/terms"], ["Editorial Policy", "/editorial-policy"], ["Corrections Policy", "/corrections-policy"], ["Fact-Checking Policy", "/fact-checking-policy"]] },
] as const;

const socials = [
  { Icon: Facebook, href: "https://facebook.com", label: "Facebook" },
  { Icon: Instagram, href: "https://instagram.com", label: "Instagram" },
  { Icon: Twitter, href: "https://twitter.com", label: "X / Twitter" },
  { Icon: Youtube, href: "https://youtube.com", label: "YouTube" },
  { Icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-gradient-hero text-white">
      <div className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5">
              <img src={logo} alt="" width={48} height={48} className="h-12 w-12" />
              <div className="leading-tight">
                <div className="font-display text-2xl font-bold">3S Digital</div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-80">Swift Solid Stream</div>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm opacity-80">
              A future-ready newsroom built for credibility, depth and speed. Independent journalism for the digital era.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {socials.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="rounded-full border border-white/20 p-2.5 transition-all hover:border-white/60 hover:bg-white/10 hover:-translate-y-0.5"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {cols.map((c) => (
            <div key={c.title}>
              <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider opacity-90">{c.title}</h3>
              <ul className="space-y-2.5 text-sm opacity-80">
                {c.links.map(([label, href]) => (
                  <li key={href}>
                    <a href={href} className="transition-colors hover:opacity-100 hover:text-cyan-brand">{label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs opacity-70 sm:flex-row sm:items-center">
          <div>© {new Date().getFullYear()} 3S Digital — Swift Solid Stream. All Rights Reserved.</div>
          <div className="font-mono uppercase tracking-wider">Independent Journalism · Built Digital-First</div>
        </div>
      </div>
    </footer>
  );
}
