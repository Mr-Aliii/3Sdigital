import { createFileRoute } from "@tanstack/react-router";
import { adminGetMessages } from "@/fns/admin";

export const Route = createFileRoute("/admin/messages")({
  loader: () => adminGetMessages(),
  component: AdminMessagesPage,
});

function AdminMessagesPage() {
  const messages = Route.useLoaderData();

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="font-display text-3xl font-bold">Contact messages</h1>
      <p className="mt-1 text-muted-foreground">{messages.length} messages</p>

      <div className="mt-8 space-y-4">
        {messages.map((m) => (
          <div key={m.id} className="rounded-xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="font-semibold">{m.name}</div>
                <div className="text-sm text-muted-foreground">{m.email}</div>
              </div>
              <div className="text-xs text-muted-foreground">{new Date(m.createdAt).toLocaleString()}</div>
            </div>
            <div className="mt-2 font-medium">{m.subject}</div>
            <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">{m.message}</p>
          </div>
        ))}
        {messages.length === 0 && (
          <p className="text-center text-muted-foreground py-12">No messages yet</p>
        )}
      </div>
    </div>
  );
}
