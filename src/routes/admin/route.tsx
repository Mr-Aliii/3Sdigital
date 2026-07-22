import { createFileRoute, Outlet, redirect, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { getSessionUser } from "@/fns/auth";

export const Route = createFileRoute("/admin")({
  beforeLoad: async ({ location }) => {
    if (location.pathname === "/admin/login") return {};

    const localUser = await getSessionUser();
    if (!localUser) throw redirect({ to: "/admin/login" });
    return { user: localUser };
  },
  component: AdminLayout,
});

function AdminLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user } = Route.useRouteContext();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (pathname === "/admin/login") {
    return <Outlet />;
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar
        userName={user?.name ?? "Admin"}
        open={sidebarOpen}
        onOpen={() => setSidebarOpen(true)}
        onClose={() => setSidebarOpen(false)}
      />
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
