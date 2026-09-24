import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { timeAgo } from "@/lib/time";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({
    meta: [
      { title: `Notifications — ${BRAND.name}` },
      { name: "description", content: "Replies, reactions, follows and updates." },
      { property: "og:title", content: `Notifications — ${BRAND.name}` },
      { property: "og:description", content: "Replies, reactions, follows and updates." },
    ],
  }),
  component: Notifications,
});

function Notifications() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["notifications", user?.id],
    queryFn: async () =>
      (await supabase.from("notifications").select("*").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(100)).data ?? [],
  });
  const markAll = async () => {
    await supabase.from("notifications").update({ read: true }).eq("user_id", user!.id).eq("read", false);
    qc.invalidateQueries({ queryKey: ["notifications"] });
    qc.invalidateQueries({ queryKey: ["unread-notifications"] });
  };
  return (
    <AppShell title="Notifications">
      <div className="mx-auto max-w-2xl space-y-3">
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={markAll}>
            Mark all as read
          </Button>
        </div>
        {data?.map((n) => {
          const inner = (
            <div className={cn("panel p-4", !n.read && "border-primary/50")}>
              <p className="text-sm font-semibold">{n.title}</p>
              {n.body ? <p className="text-sm text-muted-foreground">{n.body}</p> : null}
              <p className="mt-1 text-xs text-muted-foreground">{timeAgo(n.created_at)}</p>
            </div>
          );
          return n.link ? (
            <Link key={n.id} to={n.link} className="block">
              {inner}
            </Link>
          ) : (
            <div key={n.id}>{inner}</div>
          );
        })}
        {!isLoading && data?.length === 0 ? <EmptyState title="You're all caught up" /> : null}
      </div>
    </AppShell>
  );
}
