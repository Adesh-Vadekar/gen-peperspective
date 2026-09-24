import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { TopicCard } from "@/components/TopicCard";
import { PostCard, usePosts } from "@/components/PostCard";
import { supabase } from "@/integrations/supabase/client";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/_authenticated/trending")({
  head: () => ({
    meta: [
      { title: `Trending — ${BRAND.name}` },
      { name: "description", content: "The topics and posts people are exploring right now." },
      { property: "og:title", content: `Trending — ${BRAND.name}` },
      { property: "og:description", content: "The topics and posts people are exploring right now." },
    ],
  }),
  component: Trending,
});

function Trending() {
  const { data: topics } = useQuery({
    queryKey: ["trending-topics"],
    queryFn: async () =>
      (await supabase.from("topics").select("*").eq("status", "published").order("featured", { ascending: false }).order("view_count", { ascending: false }).limit(6)).data ?? [],
  });
  const since = new Date(Date.now() - 7 * 864e5).toISOString();
  const { data, refetch } = usePosts(["trending-posts"], () =>
    supabase.from("posts").select("*").gte("created_at", since).order("created_at", { ascending: false }).limit(60),
  );
  const ranked = data
    ? [...data.posts].sort(
        (a, b) =>
          data.reactions.filter((r) => r.target_id === b.id).length - data.reactions.filter((r) => r.target_id === a.id).length,
      ).slice(0, 10)
    : [];

  return (
    <AppShell title="Trending">
      <h2 className="font-display text-xl font-semibold">Trending topics</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topics?.map((t) => <TopicCard key={t.id} topic={t} />)}
      </div>
      <h2 className="mt-10 font-display text-xl font-semibold">Top posts this week</h2>
      <div className="mt-4 max-w-2xl space-y-4">
        {ranked.map((p) => (
          <PostCard key={p.id} post={p} author={data!.profiles[p.author_id]} reactions={data!.reactions.filter((r) => r.target_id === p.id)} onChange={() => void refetch()} />
        ))}
        {ranked.length === 0 ? <p className="text-sm text-muted-foreground">No posts this week yet.</p> : null}
      </div>
    </AppShell>
  );
}
