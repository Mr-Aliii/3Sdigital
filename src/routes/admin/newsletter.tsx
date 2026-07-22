import { createFileRoute } from "@tanstack/react-router";
import { adminGetSubscribers } from "@/fns/admin";

export const Route = createFileRoute("/admin/newsletter")({
  loader: () => adminGetSubscribers(),
  component: AdminNewsletterPage,
});

function AdminNewsletterPage() {
  const subscribers = Route.useLoaderData();

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="font-display text-3xl font-bold">Newsletter subscribers</h1>
      <p className="mt-1 text-muted-foreground">{subscribers.length} subscribers</p>

      <div className="mt-8 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Subscribed</th>
            </tr>
          </thead>
          <tbody>
            {subscribers.map((s) => (
              <tr key={s.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">{s.email}</td>
                <td className="px-4 py-3 text-muted-foreground">{new Date(s.createdAt).toLocaleString()}</td>
              </tr>
            ))}
            {subscribers.length === 0 && (
              <tr><td colSpan={2} className="px-4 py-8 text-center text-muted-foreground">No subscribers yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
