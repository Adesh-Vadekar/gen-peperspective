import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Bookmark } from "lucide-react";
import { toast } from "sonner";
import { Shell } from "@/components/Shell";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/topics/$slug")({
  head: () => ({
    meta: [
      { title: `Topic — ${BRAND.name}` },
      { name: "description", content: "Explore every perspective on this topic and think for yourself." },
      { property: "og:title", content: `Topic — ${BRAND.name}` },
      { property: "og:description", content: "Explore every perspective on this topic and think for yourself." },
    ],
  }),
  component: TopicPage,
});

function TopicPage() {
  const { slug } = Route.useParams();
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ["topic", slug],
    queryFn: async () => {
      const { data: topic } = await supabase.from("topics").select("*").eq("slug", slug).maybeSingle();
      if (!topic) return null;
      const { data: perspectives } = await supabase
        .from("perspectives")
        .select("*")
        .eq("topic_id", topic.id)
        .order("display_order");
      return { topic, perspectives: perspectives ?? [] };
    },
  });

  const save = async () => {
    if (!user || !data) return toast.error("Sign in to save topics.");
    const { error } = await supabase
      .from("saved_items")
      .insert({ user_id: user.id, item_type: "topic", item_id: data.topic.id });
    if (error) toast.error("Already saved or could not save.");
    else toast.success("Topic saved.");
  };

  if (isLoading) return <Shell>{null}</Shell>;
  if (!data) return <Shell><EmptyState title="Topic not found" /></Shell>;

  return (
    <Shell title={data.topic.title}>
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">{BRAND.tagline}</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-tight">{data.topic.title}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{data.topic.description}</p>
        <Button variant="outline" size="sm" className="mt-5" onClick={save}>
          <Bookmark className="size-4" /> Save topic
        </Button>
        <h2 className="mt-10 font-display text-xl font-semibold">
          {data.perspectives.length} perspectives
        </h2>
        <div className="mt-4 grid gap-4">
          {data.perspectives.map((p, i) => (
            <Link
              key={p.id}
              to="/perspectives/$id"
              params={{ id: p.id }}
              className="panel group flex items-start gap-4 p-5 hover:border-primary/60"
            >
              <span className="font-display text-2xl font-bold text-primary">{String.fromCharCode(65 + i)}</span>
              <div className="flex-1">
                <h3 className="font-display text-lg font-semibold group-hover:text-primary">{p.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
              </div>
              <ArrowRight className="mt-1 size-4 text-muted-foreground" />
            </Link>
          ))}
        </div>
      </div>
    </Shell>
  );
}
