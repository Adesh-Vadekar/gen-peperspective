import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { toast } from "sonner";
import { Shell } from "@/components/Shell";
import { UserAvatar } from "@/components/UserAvatar";
import { FollowButton } from "@/components/FollowButton";
import { EmptyState } from "@/components/EmptyState";
import { PostCard, usePosts } from "@/components/PostCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { findOrCreateConversation } from "@/lib/data";
import { BRAND } from "@/lib/brand";
import { formatDate } from "@/lib/time";

export const Route = createFileRoute("/u/$username")({
  head: ({ params }) => ({
    meta: [
      { title: `@${params.username} — ${BRAND.name}` },
      { name: "description", content: `See @${params.username}'s ideas and interests on ${BRAND.name}.` },
      { property: "og:title", content: `@${params.username} — ${BRAND.name}` },
      { property: "og:description", content: `See @${params.username}'s ideas and interests on ${BRAND.name}.` },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { username } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ["profile-page", username],
    queryFn: async () => {
      const { data: p } = await supabase.from("profiles").select("*").eq("username", username).maybeSingle();
      if (!p) return null;
      const [a, b] = await Promise.all([
        supabase.from("follows").select("follower_id", { count: "exact", head: true }).eq("following_id", p.id),
        supabase.from("follows").select("following_id", { count: "exact", head: true }).eq("follower_id", p.id),
      ]);
      return { p, followers: a.count ?? 0, following: b.count ?? 0 };
    },
  });
  const pid = data?.p.id;
  const { data: posts, refetch } = usePosts(["user-posts", pid], async () =>
    pid ? supabase.from("posts").select("*").eq("author_id", pid).order("created_at", { ascending: false }).limit(30) : { data: [] },
  );

  const message = async () => {
    if (!user || !pid) return;
    try {
      const c = await findOrCreateConversation(user.id, pid);
      navigate({ to: "/messages", search: { c } });
    } catch {
      toast.error("Could not start conversation.");
    }
  };

  if (isLoading) return <Shell>{null}</Shell>;
  if (!data) return <Shell><EmptyState title="Member not found" /></Shell>;
  const { p } = data;

  return (
    <Shell title={p.display_name}>
      <div className="mx-auto max-w-2xl">
        <div className="panel relative overflow-hidden p-6">
          <div className="aura absolute inset-0 opacity-60" />
          <div className="relative flex flex-wrap items-center gap-4">
            <UserAvatar name={p.display_name} url={p.avatar_url} className="size-20 text-lg" />
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-2xl font-bold">{p.display_name}</h1>
              <p className="text-sm text-muted-foreground">@{p.username} · Joined {formatDate(p.created_at)}</p>
              <p className="mt-1 text-sm">
                <b>{data.followers}</b> followers · <b>{data.following}</b> following
              </p>
            </div>
            {user && user.id !== p.id ? (
              <div className="flex gap-2">
                <FollowButton targetId={p.id} />
                <Button size="sm" variant="outline" onClick={message}>
                  Message
                </Button>
              </div>
            ) : null}
          </div>
          {p.bio ? <p className="relative mt-4 text-sm">{p.bio}</p> : null}
          {p.location ? (
            <p className="relative mt-2 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="size-3" /> {p.location}
            </p>
          ) : null}
          <div className="relative mt-4 flex flex-wrap gap-1">
            {p.interests.map((i) => <Badge key={i}>{i}</Badge>)}
            {p.skills.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}
          </div>
        </div>
        <div className="mt-6 space-y-4">
          {posts?.posts.map((post) => (
            <PostCard key={post.id} post={post} author={posts.profiles[post.author_id]} reactions={posts.reactions.filter((r) => r.target_id === post.id)} onChange={() => void refetch()} />
          ))}
          {posts?.posts.length === 0 ? <EmptyState title="No posts yet" /> : null}
        </div>
      </div>
    </Shell>
  );
}
