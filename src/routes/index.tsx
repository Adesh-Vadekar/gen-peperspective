import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Compass, MessagesSquare, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublicHeader } from "@/components/Shell";
import { TopicCard } from "@/components/TopicCard";
import { supabase } from "@/integrations/supabase/client";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${BRAND.name} — ${BRAND.headline}` },
      { name: "description", content: BRAND.description },
      { property: "og:title", content: `${BRAND.name} — ${BRAND.headline}` },
      { property: "og:description", content: BRAND.description },
    ],
  }),
  component: Landing,
});

const STEPS = [
  { icon: Compass, title: "Pick a topic", text: "Every topic is laid out as several distinct perspectives — never one verdict." },
  { icon: MessagesSquare, title: "Enter a perspective", text: "Read the reasoning and sources, then discuss it live with others." },
  { icon: Users, title: "Discover minds", text: "Follow people who challenge and sharpen how you think." },
];

function Landing() {
  const { data: topics } = useQuery({
    queryKey: ["featured-topics"],
    queryFn: async () => {
      const { data } = await supabase
        .from("topics")
        .select("*")
        .eq("status", "published")
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(3);
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <section className="relative overflow-hidden">
        <div className="aura absolute inset-0 -z-0" />
        <div className="relative mx-auto max-w-5xl px-4 pb-20 pt-24 text-center">
          <p className="eyebrow">{BRAND.tagline}</p>
          <h1 className="mt-5 font-display text-5xl font-bold leading-tight tracking-tight sm:text-7xl">
            Discover minds.
            <br />
            <span className="text-gradient-violet">Explore perspectives.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">{BRAND.description}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/auth" search={{ mode: "signup" }}>
                Join the community <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/explore">Explore topics</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-4 pb-20 sm:grid-cols-3">
        {STEPS.map((s, i) => (
          <div key={s.title} className="panel p-6">
            <div className="flex items-center gap-3">
              <span className="font-display text-sm text-primary">0{i + 1}</span>
              <s.icon className="size-5 text-primary" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
          </div>
        ))}
      </section>

      {topics && topics.length > 0 ? (
        <section className="mx-auto max-w-5xl px-4 pb-24">
          <div className="mb-5 flex items-end justify-between">
            <h2 className="font-display text-2xl font-semibold">Live topics</h2>
            <Link to="/explore" className="text-sm text-primary hover:underline">
              See all
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {topics.map((t) => (
              <TopicCard key={t.id} topic={t} />
            ))}
          </div>
        </section>
      ) : null}

      <footer className="border-t border-border py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {BRAND.name}. {BRAND.tagline}
      </footer>
    </div>
  );
}
