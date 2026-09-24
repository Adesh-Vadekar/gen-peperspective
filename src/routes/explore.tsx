import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { TopicCard } from "@/components/TopicCard";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: `Explore topics — ${BRAND.name}` },
      { name: "description", content: "Browse topics, each broken down into distinct perspectives." },
      { property: "og:title", content: `Explore topics — ${BRAND.name}` },
      { property: "og:description", content: "Browse topics, each broken down into distinct perspectives." },
    ],
  }),
  component: Explore,
});

function Explore() {
  const [cat, setCat] = useState<string | null>(null);
  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await supabase.from("categories").select("*").order("name")).data ?? [],
  });
  const { data: topics, isLoading } = useQuery({
    queryKey: ["topics", cat],
    queryFn: async () => {
      let q = supabase.from("topics").select("*").eq("status", "published").order("created_at", { ascending: false });
      if (cat) q = q.eq("category_id", cat);
      return (await q).data ?? [];
    },
  });

  return (
    <Shell title="Explore topics">
      <p className="eyebrow">{BRAND.tagline}</p>
      <h1 className="mt-2 font-display text-3xl font-bold">Explore topics</h1>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button size="sm" variant={cat ? "outline" : "default"} onClick={() => setCat(null)}>
          All
        </Button>
        {categories?.map((c) => (
          <Button key={c.id} size="sm" variant={cat === c.id ? "default" : "outline"} onClick={() => setCat(c.id)}>
            {c.name}
          </Button>
        ))}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topics?.map((t) => <TopicCard key={t.id} topic={t} />)}
      </div>
      {!isLoading && topics?.length === 0 ? (
        <EmptyState title="No topics here yet" description="Check back soon for new perspectives." />
      ) : null}
    </Shell>
  );
}
