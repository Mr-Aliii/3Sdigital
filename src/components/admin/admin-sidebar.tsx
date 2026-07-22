import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  FileText,
  Users,
  Podcast,
  Mail,
  MessageSquare,
  LogOut,
  ExternalLink,
  Radio,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { logout } from "@/fns/auth";

const nav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/articles", label: "Articles", icon: FileText },
  { to: "/admin/breaking", label: "Breaking", icon: Radio },
  { to: "/admin/authors", label: "Authors", icon: Users },
  { to: "/admin/podcasts", label: "Podcasts", icon: Podcast },
  { to: "/admin/newsletter", label: "Newsletter", icon: Mail },
  { to: "/admin/messages", label: "Messages", icon: MessageSquare },
];

export function AdminSidebar({
  userName,
  open,
  onOpen,
  onClose,
}: {
  userName: string;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const handleLogout = async () => {
    await logout();
    window.location.href = "/admin/login";
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className={`fixed left-3 top-3 z-50 lg:hidden ${open ? "hidden" : ""}`}
        onClick={onOpen}
        aria-label="Open sidebar"
      >
        <Menu className="size-5" />
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-border bg-card transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="border-b border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-brand">3S Digital</div>
              <h1 className="mt-1 font-display text-lg font-bold">Admin CMS</h1>
              <p className="mt-1 truncate text-xs text-muted-foreground">{userName}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X className="size-5" />
            </Button>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {nav.map(({ to, label, icon: Icon, exact }) => {
            const active = exact ? pathname === to : pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                onClick={onClose}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active ? "bg-gradient-cyan text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-border p-3">
          <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
            <ExternalLink className="size-4" /> View site
          </a>
          <Button variant="ghost" className="w-full justify-start gap-2" onClick={handleLogout}>
            <LogOut className="size-4" /> Log out
          </Button>
        </div>
      </aside>
    </>
  );
}
