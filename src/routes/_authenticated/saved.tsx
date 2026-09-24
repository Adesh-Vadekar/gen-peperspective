import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { TopicCard } from "@/components/TopicCard";
import { PostCard, usePosts } from "@/components/PostCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/_authenticated/saved")({
  head: () => ({
    meta: [
      { title: `Saved — ${BRAND.name}` },
      { name: "description", content: "Posts and topics you saved for later." },
      { property: "og:title", content: `Saved — ${BRAND.name}` },
      { property: "og:description", content: "Posts and topics you saved for later." },
    ],
  }),
  component: Saved,
});

function Saved() {
  const { user } = useAuth();
  const { data: saved } = useQuery({
    queryKey: ["saved", user?.id],
    queryFn: async () => (await supabase.from("saved_items").select("*").eq("user_id", user!.id)).data ?? [],
  });
  const topicIds = saved?.filter((s) => s.item_type === "topic").map((s) => s.item_id) ?? [];
  const postIds = saved?.filter((s) => s.item_type === "post").map((s) => s.item_id) ?? [];
  const { data: topics } = useQuery({
    queryKey: ["saved-topics", topicIds.join()],
    enabled: topicIds.length > 0,
    queryFn: async () => (await supabase.from("topics").select("*").in("id", topicIds)).data ?? [],
  });
  const { data: posts, refetch } = usePosts(["saved-posts", postIds.join()], async () =>
    postIds.length ? supabase.from("posts").select("*").in("id", postIds) : { data: [] },
  );

  return (
    <AppShell title="Saved">
      {saved?.length === 0 ? <EmptyState title="Nothing saved yet" description="Save posts and topics to find them here." /> : null}
      {topics?.length ? (
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((t) => <TopicCard key={t.id} topic={t} />)}
        </div>
      ) : null}
      <div className="max-w-2xl space-y-4">
        {posts?.posts.map((p) => (
          <PostCard key={p.id} post={p} author={posts.profiles[p.author_id]} reactions={posts.reactions.filter((r) => r.target_id === p.id)} onChange={() => void refetch()} />
        ))}
      </div>
    </AppShell>
  );
}
