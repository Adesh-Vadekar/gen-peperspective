import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { UserAvatar } from "@/components/UserAvatar";
import { FollowButton } from "@/components/FollowButton";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/_authenticated/discover")({
  head: () => ({
    meta: [
      { title: `Discover minds — ${BRAND.name}` },
      { name: "description", content: "Find people who share your interests or challenge your views." },
      { property: "og:title", content: `Discover minds — ${BRAND.name}` },
      { property: "og:description", content: "Find people who share your interests or challenge your views." },
    ],
  }),
  component: Discover,
});

function Discover() {
  const { user, profile } = useAuth();
  const { data } = useQuery({
    queryKey: ["discover", user?.id],
    queryFn: async () =>
      (await supabase.from("profiles").select("*").neq("id", user!.id).eq("account_status", "active").order("created_at", { ascending: false }).limit(60)).data ?? [],
  });
  const mine = new Set(profile?.interests ?? []);
  const sorted = [...(data ?? [])].sort(
    (a, b) => b.interests.filter((i) => mine.has(i)).length - a.interests.filter((i) => mine.has(i)).length,
  );

  return (
    <AppShell title="Discover minds">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((p) => {
          const shared = p.interests.filter((i) => mine.has(i));
          return (
            <div key={p.id} className="panel flex flex-col gap-3 p-5">
              <div className="flex items-center gap-3">
                <UserAvatar name={p.display_name} url={p.avatar_url} className="size-11" />
                <div className="min-w-0 flex-1">
                  <Link to="/u/$username" params={{ username: p.username }} className="font-semibold hover:underline">
                    {p.display_name}
                  </Link>
                  <p className="text-xs text-muted-foreground">@{p.username}</p>
                </div>
                <FollowButton targetId={p.id} />
              </div>
              {p.bio ? <p className="line-clamp-2 text-sm text-muted-foreground">{p.bio}</p> : null}
              <div className="flex flex-wrap gap-1">
                {p.interests.slice(0, 5).map((i) => (
                  <Badge key={i} variant={shared.includes(i) ? "default" : "secondary"}>
                    {i}
                  </Badge>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {sorted.length === 0 ? <p className="text-sm text-muted-foreground">No other members yet.</p> : null}
    </AppShell>
  );
}
