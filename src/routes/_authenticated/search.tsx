import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { TopicCard } from "@/components/TopicCard";
import { UserAvatar } from "@/components/UserAvatar";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/_authenticated/search")({
  head: () => ({
    meta: [
      { title: `Search — ${BRAND.name}` },
      { name: "description", content: "Search people, topics and posts." },
      { property: "og:title", content: `Search — ${BRAND.name}` },
      { property: "og:description", content: "Search people, topics and posts." },
    ],
  }),
  component: Search,
});

function Search() {
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setTerm(q.trim().replace(/[%,()]/g, "")), 300);
    return () => clearTimeout(t);
  }, [q]);
  const { data } = useQuery({
    queryKey: ["search", term],
    enabled: term.length > 1,
    queryFn: async () => {
      const like = `%${term}%`;
      const [people, topics, posts] = await Promise.all([
        supabase.from("profiles").select("id, username, display_name, avatar_url").or(`username.ilike.${like},display_name.ilike.${like}`).limit(10),
        supabase.from("topics").select("*").eq("status", "published").ilike("title", like).limit(10),
        supabase.from("posts").select("id, title, body, type").or(`body.ilike.${like},title.ilike.${like}`).limit(10),
      ]);
      return { people: people.data ?? [], topics: topics.data ?? [], posts: posts.data ?? [] };
    },
  });

  return (
    <AppShell title="Search">
      <div className="mx-auto max-w-3xl space-y-8">
        <Input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search people, topics, posts…" className="h-12 text-base" />
        {data ? (
          <>
            <section>
              <p className="eyebrow">People</p>
              <div className="mt-3 space-y-2">
                {data.people.map((p) => (
                  <Link key={p.id} to="/u/$username" params={{ username: p.username }} className="panel flex items-center gap-3 p-3 hover:border-primary/60">
                    <UserAvatar name={p.display_name} url={p.avatar_url} />
                    <span className="font-semibold">{p.display_name}</span>
                    <span className="text-sm text-muted-foreground">@{p.username}</span>
                  </Link>
                ))}
                {!data.people.length ? <p className="text-sm text-muted-foreground">No people found.</p> : null}
              </div>
            </section>
            <section>
              <p className="eyebrow">Topics</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {data.topics.map((t) => <TopicCard key={t.id} topic={t} />)}
              </div>
              {!data.topics.length ? <p className="mt-3 text-sm text-muted-foreground">No topics found.</p> : null}
            </section>
            <section>
              <p className="eyebrow">Posts</p>
              <div className="mt-3 space-y-2">
                {data.posts.map((p) => (
                  <div key={p.id} className="panel p-3">
                    {p.title ? <p className="font-semibold">{p.title}</p> : null}
                    <p className="line-clamp-2 text-sm text-muted-foreground">{p.body}</p>
                  </div>
                ))}
                {!data.posts.length ? <p className="text-sm text-muted-foreground">No posts found.</p> : null}
              </div>
            </section>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
