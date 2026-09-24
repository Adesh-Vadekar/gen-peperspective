import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { PostCard, usePosts } from "@/components/PostCard";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { BRAND, POST_TYPES } from "@/lib/brand";

export const Route = createFileRoute("/_authenticated/feed")({
  head: () => ({
    meta: [
      { title: `Feed — ${BRAND.name}` },
      { name: "description", content: "Questions, thoughts and ideas from the community." },
      { property: "og:title", content: `Feed — ${BRAND.name}` },
      { property: "og:description", content: "Questions, thoughts and ideas from the community." },
    ],
  }),
  component: Feed,
});

function Feed() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [tab, setTab] = useState<"all" | "following">("all");
  const [type, setType] = useState<string>(POST_TYPES[1]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const { data: announcements } = useQuery({
    queryKey: ["announcements"],
    queryFn: async () => (await supabase.from("announcements").select("*").eq("active", true).order("created_at", { ascending: false }).limit(2)).data ?? [],
  });

  const { data, isLoading, refetch } = usePosts(["feed", tab, user?.id], async () => {
    let q = supabase.from("posts").select("*").order("created_at", { ascending: false }).limit(50);
    if (tab === "following" && user) {
      const { data: f } = await supabase.from("follows").select("following_id").eq("follower_id", user.id);
      const ids = (f ?? []).map((x) => x.following_id);
      if (!ids.length) return { data: [] };
      q = q.in("author_id", ids);
    }
    return q;
  });

  const post = async () => {
    if (!user || !body.trim()) return;
    const { error } = await supabase
      .from("posts")
      .insert({ author_id: user.id, type, title: title.trim() || null, body: body.trim().slice(0, 5000) });
    if (error) return toast.error("Could not publish.");
    setTitle("");
    setBody("");
    qc.invalidateQueries({ queryKey: ["feed"] });
  };

  return (
    <AppShell title="Feed">
      <div className="mx-auto max-w-2xl space-y-5">
        {announcements?.map((a) => (
          <div key={a.id} className="panel border-primary/40 p-4">
            <p className="eyebrow">Announcement</p>
            <p className="mt-1 font-semibold">{a.title}</p>
            <p className="text-sm text-muted-foreground">{a.body}</p>
          </div>
        ))}
        <div className="panel space-y-3 p-4">
          <div className="flex gap-2">
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {POST_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input placeholder="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <Textarea placeholder="What are you thinking about?" value={body} onChange={(e) => setBody(e.target.value)} />
          <div className="flex justify-end">
            <Button onClick={post} disabled={!body.trim()}>
              Publish
            </Button>
          </div>
        </div>
        <Tabs value={tab} onValueChange={(v) => setTab(v as "all" | "following")}>
          <TabsList>
            <TabsTrigger value="all">Everyone</TabsTrigger>
            <TabsTrigger value="following">Following</TabsTrigger>
          </TabsList>
        </Tabs>
        {data?.posts.map((p) => (
          <PostCard
            key={p.id}
            post={p}
            author={data.profiles[p.author_id]}
            reactions={data.reactions.filter((r) => r.target_id === p.id)}
            onChange={() => void refetch()}
          />
        ))}
        {!isLoading && data?.posts.length === 0 ? (
          <EmptyState title="Nothing here yet" description="Share the first thought, or follow people in Discover." />
        ) : null}
      </div>
    </AppShell>
  );
}
